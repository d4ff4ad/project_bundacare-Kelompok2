<?php

namespace App\Services;

use App\Repositories\ConsultationRepository;
use App\Models\Gejala;
use App\Models\Penyakit;
use Illuminate\Support\Facades\Session;

class ConsultationService
{
    protected $cfService;
    protected $adaptiveService;
    protected $consultationRepo;

    public function __construct(
        CertaintyFactorService $cfService,
        AdaptiveQuestionService $adaptiveService,
        ConsultationRepository $consultationRepo
    ) {
        $this->cfService = $cfService;
        $this->adaptiveService = $adaptiveService;
        $this->consultationRepo = $consultationRepo;
    }

    /**
     * Start/Reset a consultation session.
     */
    public function startSession(): void
    {
        Session::put('consultation_stage', 'screening');
        Session::put('consultation_answers', []);
        Session::put('consultation_asked', []);
        Session::put('screening_asked', []);
        Session::put('candidate_diseases', Penyakit::where('is_active', true)->pluck('id')->toArray());
        Session::put('consultation_history', []);
    }

    /**
     * Answer a symptom question.
     */
    public function answerQuestion(int $gejalaId, float $cfUser): void
    {
        $stage = Session::get('consultation_stage', 'screening');
        $answers = Session::get('consultation_answers', []);
        $asked = Session::get('consultation_asked', []);
        $screeningAsked = Session::get('screening_asked', []);
        $candidateDiseases = Session::get('candidate_diseases', []);
        $history = Session::get('consultation_history', []);

        // Save current state into history before making changes
        $history[] = [
            'stage' => $stage,
            'answers' => $answers,
            'asked' => $asked,
            'screening_asked' => $screeningAsked,
            'candidate_diseases' => $candidateDiseases,
        ];
        Session::put('consultation_history', $history);

        // Record the new answer
        $answers[$gejalaId] = $cfUser;
        if (!in_array($gejalaId, $asked)) {
            $asked[] = $gejalaId;
        }

        if ($stage === 'screening') {
            if (!in_array($gejalaId, $screeningAsked)) {
                $screeningAsked[] = $gejalaId;
            }

            // Update candidate diseases by keeping/eliminating diseases based on YA (1.0) / TIDAK (0.0)
            $candidateDiseases = $this->adaptiveService->updateCandidateDiseases($candidateDiseases, $gejalaId, $cfUser);

            // Check if we should transition from screening to validation
            if ($this->adaptiveService->shouldStopScreening($candidateDiseases, $asked, $screeningAsked)) {
                $stage = 'validation';
            }
        } elseif ($stage === 'validation') {
            // Check if there are no more symptoms to ask for candidate diseases
            $candidateSymptoms = $this->adaptiveService->getCandidateSymptoms($candidateDiseases);
            $remainingSymptoms = $this->adaptiveService->removeAskedSymptoms($candidateSymptoms, $asked);
            if (empty($remainingSymptoms)) {
                $stage = 'diagnosis';
            }
        }

        Session::put('consultation_answers', $answers);
        Session::put('consultation_asked', $asked);
        Session::put('screening_asked', $screeningAsked);
        Session::put('candidate_diseases', $candidateDiseases);
        Session::put('consultation_stage', $stage);
    }

    /**
     * Pop/Rollback the last answered question (for Back action).
     */
    public function popLastQuestion(): void
    {
        $history = Session::get('consultation_history', []);

        if (!empty($history)) {
            $lastState = array_pop($history);
            Session::put('consultation_stage', $lastState['stage']);
            Session::put('consultation_answers', $lastState['answers']);
            Session::put('consultation_asked', $lastState['asked']);
            Session::put('screening_asked', $lastState['screening_asked']);
            Session::put('candidate_diseases', $lastState['candidate_diseases']);
            Session::put('consultation_history', $history);
        }
    }

    /**
     * Get the current status of the consultation.
     */
    public function getStatus(): array
    {
        $stage = Session::get('consultation_stage', 'screening');
        $answers = Session::get('consultation_answers', []);
        $asked = Session::get('consultation_asked', []);
        $screeningAsked = Session::get('screening_asked', []);
        $candidateDiseases = Session::get('candidate_diseases', []);

        // Dynamic transition to diagnosis if validation stage has no more questions
        if ($stage === 'validation') {
            $candidateSymptoms = $this->adaptiveService->getCandidateSymptoms($candidateDiseases);
            $remainingSymptoms = $this->adaptiveService->removeAskedSymptoms($candidateSymptoms, $asked);
            if (empty($remainingSymptoms)) {
                $stage = 'diagnosis';
                Session::put('consultation_stage', $stage);
            }
        }

        // Determine next question
        $nextQuestion = null;
        if ($stage !== 'diagnosis') {
            $nextQuestion = $this->adaptiveService->getNextQuestion($candidateDiseases, $asked, $stage);
            if (!$nextQuestion) {
                $stage = 'diagnosis'; // Transition to diagnosis stage if no questions left
                Session::put('consultation_stage', $stage);
            }
        }

        // Get candidate diseases models
        $candidateDiseaseModels = Penyakit::whereIn('id', $candidateDiseases)->get();

        // Calculate CF current results for the remaining candidate diseases
        $cfResults = $this->cfService->calculate($answers);
        $filteredCfResults = [];
        foreach ($cfResults as $res) {
            if (in_array($res['penyakit']->id, $candidateDiseases)) {
                $filteredCfResults[] = $res;
            }
        }

        // Fallback to all if candidate diseases list is empty
        if (empty($filteredCfResults) && empty($candidateDiseases)) {
            $filteredCfResults = $cfResults;
        }

        // Progress percentage calculation
        if ($stage === 'screening') {
            $progress = min(round((count($screeningAsked) / 10) * 100), 100);
        } else {
            $candidateSymptoms = $this->adaptiveService->getCandidateSymptoms($candidateDiseases);
            $totalExpected = count($screeningAsked) + count($this->adaptiveService->removeAskedSymptoms($candidateSymptoms, $screeningAsked));
            $totalExpected = max($totalExpected, 1);
            $progress = min(round((count($asked) / $totalExpected) * 100), 100);
        }

        return [
            'stage' => $stage,
            'answers' => $answers,
            'asked' => $asked,
            'screening_asked' => $screeningAsked,
            'candidate_diseases' => $candidateDiseaseModels->toArray(),
            'next_question' => $nextQuestion,
            'cf_results' => array_slice($filteredCfResults, 0, 3), // Top 3
            'should_stop' => ($stage === 'diagnosis'),
            'progress' => (int) $progress,
        ];
    }

    /**
     * Finalize and save the consultation into the database.
     */
    public function finalize(int $userId = null): array
    {
        $answers = Session::get('consultation_answers', []);
        $candidateDiseases = Session::get('candidate_diseases', []);

        if (empty($answers)) {
            throw new \Exception("Tidak ada gejala yang dijawab.");
        }

        // Calculate final CF results using the existing CF service formulas
        $cfResults = $this->cfService->calculate($answers);
        
        $filteredResults = [];
        foreach ($cfResults as $res) {
            if (in_array($res['penyakit']->id, $candidateDiseases)) {
                $filteredResults[] = $res;
            }
        }

        // Fallback to unfiltered results if candidate list is empty
        if (empty($filteredResults)) {
            $filteredResults = $cfResults;
        }

        // Top disease is the primary result
        $topResult = $filteredResults[0];
        $hasilUtama = $topResult['penyakit']->nama_penyakit;
        $cfHasil = $topResult['cf_hasil'];

        // If the top Certainty Factor is 0 or less, override primary result to "Tidak Ada Penyakit Terdeteksi"
        if ($cfHasil <= 0.0) {
            $hasilUtama = 'Tidak Ada Penyakit Terdeteksi';
            $cfHasil = 0.0;
        }

        // Prepare data for DB
        $consultationData = [
            'user_id' => $userId,
            'tanggal_konsultasi' => now(),
            'hasil_utama' => $hasilUtama,
            'cf_hasil' => $cfHasil,
        ];

        // Format rankings for HasilDiagnosis
        $diagnosisRankings = [];
        foreach ($filteredResults as $idx => $res) {
            $diagnosisRankings[] = [
                'penyakit_id' => $res['penyakit']->id,
                'cf_hasil' => $res['cf_hasil'],
                'ranking' => $idx + 1,
            ];
        }

        // Save using repository
        $konsultasi = $this->consultationRepo->create($consultationData, $answers, $diagnosisRankings);

        // Clear session state
        Session::forget([
            'consultation_stage',
            'consultation_answers',
            'consultation_asked',
            'screening_asked',
            'candidate_diseases',
            'consultation_history'
        ]);

        return [
            'konsultasi' => $konsultasi,
            'results' => $filteredResults,
        ];
    }
}
