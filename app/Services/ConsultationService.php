<?php

namespace App\Services;

use App\Repositories\ConsultationRepository;
use App\Models\Gejala;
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
        Session::put('consultation_answers', []);
        Session::put('consultation_asked', []);
    }

    /**
     * Answer a symptom question.
     */
    public function answerQuestion(int $gejalaId, float $cfUser): void
    {
        $answers = Session::get('consultation_answers', []);
        $asked = Session::get('consultation_asked', []);

        $answers[$gejalaId] = $cfUser;
        if (!in_array($gejalaId, $asked)) {
            $asked[] = $gejalaId;
        }

        Session::put('consultation_answers', $answers);
        Session::put('consultation_asked', $asked);
    }

    /**
     * Pop/Rollback the last answered question (for Back action).
     */
    public function popLastQuestion(): void
    {
        $answers = Session::get('consultation_answers', []);
        $asked = Session::get('consultation_asked', []);

        if (!empty($asked)) {
            $lastId = array_pop($asked);
            unset($answers[$lastId]);
        }

        Session::put('consultation_answers', $answers);
        Session::put('consultation_asked', $asked);
    }

    /**
     * Get the current status of the consultation.
     */
    public function getStatus(): array
    {
        $answers = Session::get('consultation_answers', []);
        $asked = Session::get('consultation_asked', []);

        // Calculate CF current results
        $cfResults = $this->cfService->calculate($answers);
        $topCf = !empty($cfResults) ? $cfResults[0]['cf_hasil'] : 0.0;

        // Determine if stop condition is met
        $shouldStop = $this->adaptiveService->determineStopCondition($answers, $asked, $topCf);

        // Get next question if we shouldn't stop
        $nextQuestion = null;
        if (!$shouldStop) {
            $nextQuestion = $this->adaptiveService->getNextQuestion($answers, $asked);
            if (!$nextQuestion) {
                $shouldStop = true; // No more questions
            }
        }

        // Calculate progress percentage (based on max questions, e.g., 15)
        $maxQuestions = 15;
        $progress = min(round((count($asked) / $maxQuestions) * 100), 100);

        return [
            'answers' => $answers,
            'asked' => $asked,
            'next_question' => $nextQuestion,
            'cf_results' => array_slice($cfResults, 0, 3), // Top 3
            'should_stop' => $shouldStop,
            'progress' => (int) $progress,
        ];
    }

    /**
     * Finalize and save the consultation into the database.
     */
    public function finalize(int $userId = null): array
    {
        $answers = Session::get('consultation_answers', []);
        $asked = Session::get('consultation_asked', []);

        if (empty($answers)) {
            throw new \Exception("Tidak ada gejala yang dijawab.");
        }

        // Calculate final CF results
        $cfResults = $this->cfService->calculate($answers);

        if (empty($cfResults)) {
            throw new \Exception("Gagal menghitung hasil diagnosis.");
        }

        // Top disease is the primary result
        $topResult = $cfResults[0];

        // Prepare data for DB
        $consultationData = [
            'user_id' => $userId,
            'tanggal_konsultasi' => now(),
            'hasil_utama' => $topResult['penyakit']->nama_penyakit,
            'cf_hasil' => $topResult['cf_hasil'],
        ];

        // Format rankings for HasilDiagnosis
        $diagnosisRankings = [];
        foreach ($cfResults as $idx => $res) {
            $diagnosisRankings[] = [
                'penyakit_id' => $res['penyakit']->id,
                'cf_hasil' => $res['cf_hasil'],
                'ranking' => $idx + 1,
            ];
        }

        // Save using repository
        $konsultasi = $this->consultationRepo->create($consultationData, $answers, $diagnosisRankings);

        // Clear session state
        Session::forget(['consultation_answers', 'consultation_asked']);

        return [
            'konsultasi' => $konsultasi,
            'results' => $cfResults,
        ];
    }
}
