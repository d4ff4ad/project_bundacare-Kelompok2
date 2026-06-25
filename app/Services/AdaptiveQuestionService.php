<?php
 
namespace App\Services;
 
use App\Models\Gejala;
use App\Models\Penyakit;
use App\Models\BasisPengetahuan;
use Illuminate\Support\Facades\DB;
 
class AdaptiveQuestionService
{
    /**
     * Get all unique symptoms belonging to the candidate diseases.
     *
     * @param array $candidateDiseaseIds
     * @return array Array of symptom IDs
     */
    public function getCandidateSymptoms(array $candidateDiseaseIds): array
    {
        return BasisPengetahuan::whereIn('penyakit_id', $candidateDiseaseIds)
            ->pluck('gejala_id')
            ->unique()
            ->toArray();
    }
 
    /**
     * Remove already asked symptoms from the candidate symptoms list.
     *
     * @param array $symptomIds
     * @param array $askedSymptomIds
     * @return array Array of symptom IDs
     */
    public function removeAskedSymptoms(array $symptomIds, array $askedSymptomIds): array
    {
        return array_values(array_diff($symptomIds, $askedSymptomIds));
    }
 
    /**
     * Sort symptoms by priority_score descending.
     *
     * @param array $symptomIds
     * @return array Array of sorted symptoms as arrays
     */
    public function sortByPriority(array $symptomIds): array
    {
        if (empty($symptomIds)) {
            return [];
        }
 
        return Gejala::whereIn('id', $symptomIds)
            ->orderBy('priority_score', 'desc')
            ->orderBy('kode_gejala', 'asc') // secondary sort for consistency
            ->get()
            ->toArray();
    }
 
    /**
     * Get the next symptom question to ask.
     *
     * @param array $candidateDiseaseIds
     * @param array $askedSymptomIds
     * @param string $stage
     * @return Gejala|null
     */
    public function getNextQuestion(array $candidateDiseaseIds, array $askedSymptomIds, string $stage): ?Gejala
    {
        // For both screening and validation stages:
        // We get all symptoms associated with the candidate diseases,
        // filter out already asked ones, and sort them by priority score descending.
        $candidateSymptoms = $this->getCandidateSymptoms($candidateDiseaseIds);
        $remainingSymptoms = $this->removeAskedSymptoms($candidateSymptoms, $askedSymptomIds);
        
        if (empty($remainingSymptoms)) {
            return null;
        }
 
        $sortedSymptoms = $this->sortByPriority($remainingSymptoms);
 
        if (empty($sortedSymptoms)) {
            return null;
        }
 
        // Return first symptom model
        return Gejala::find($sortedSymptoms[0]['id']);
    }
 
    /**
     * Update candidate diseases based on user's answer (YA / TIDAK).
     * - YA (cf = 1.0): Keep only diseases that have this symptom.
     * - TIDAK (cf = 0.0): Eliminate diseases that have this symptom.
     *
     * @param array $candidateDiseaseIds
     * @param int $gejalaId
     * @param float $cfUser
     * @return array Updated array of candidate disease IDs
     */
    public function updateCandidateDiseases(array $candidateDiseaseIds, int $gejalaId, float $cfUser): array
    {
        // Find which diseases contain this symptom in their rules
        $diseasesWithSymptom = BasisPengetahuan::where('gejala_id', $gejalaId)
            ->pluck('penyakit_id')
            ->toArray();
 
        if ($cfUser > 0.0) {
            // YA: Keep only diseases that have this symptom
            return array_values(array_intersect($candidateDiseaseIds, $diseasesWithSymptom));
        } else {
            // TIDAK: Eliminate diseases that have this symptom
            return array_values(array_diff($candidateDiseaseIds, $diseasesWithSymptom));
        }
    }
 
    /**
     * Determine if we should stop the screening phase.
     *
     * @param array $candidateDiseaseIds
     * @param array $askedSymptomIds
     * @param array $screeningAskedIds
     * @return bool
     */
    public function shouldStopScreening(array $candidateDiseaseIds, array $askedSymptomIds, array $screeningAskedIds): bool
    {
        // Stop if candidate diseases <= 3
        if (count($candidateDiseaseIds) <= 3) {
            return true;
        }
 
        // Stop if screening questions count >= 10
        if (count($screeningAskedIds) >= 10) {
            return true;
        }
 
        // Stop if there are no more symptoms to ask for candidate diseases
        $candidateSymptoms = $this->getCandidateSymptoms($candidateDiseaseIds);
        $remainingSymptoms = $this->removeAskedSymptoms($candidateSymptoms, $askedSymptomIds);
        
        if (empty($remainingSymptoms)) {
            return true;
        }
 
        return false;
    }
}
