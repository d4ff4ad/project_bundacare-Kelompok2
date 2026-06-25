<?php

namespace App\Services;

use App\Models\Penyakit;

class CertaintyFactorService
{
    /**
     * Calculate Certainty Factor for all diseases based on user symptoms.
     * 
     * @param array $answeredSymptoms Array of [gejala_id => cf_user]
     * @return array Array of diseases with their calculated CF values, sorted descending
     */
    public function calculate(array $answeredSymptoms): array
    {
        // Fetch all diseases with their symptoms rules (cf_pakar)
        $penyakits = Penyakit::where('is_active', true)->with('gejalas')->get();
        $results = [];

        foreach ($penyakits as $penyakit) {
            $cfCombine = 0.0;
            $hasMatchedSymptom = false;

            foreach ($penyakit->gejalas as $gejala) {
                $gejalaId = $gejala->id;

                // Check if user answered this symptom
                if (isset($answeredSymptoms[$gejalaId])) {
                    $cfUser = (double) $answeredSymptoms[$gejalaId];
                    $cfPakar = (double) $gejala->pivot->cf_pakar;

                    // Calculate CF for this symptom: CF_gejala = CF_pakar * CF_user
                    $cfGejala = $cfPakar * $cfUser;

                    if ($cfGejala > 0) {
                        if (!$hasMatchedSymptom) {
                            $cfCombine = $cfGejala;
                            $hasMatchedSymptom = true;
                        } else {
                            // CF_combine = CF_old + (CF_new * (1 - CF_old))
                            $cfCombine = $cfCombine + ($cfGejala * (1.0 - $cfCombine));
                        }
                    }
                }
            }

            $results[] = [
                'penyakit' => $penyakit,
                'cf_hasil' => round($cfCombine, 4),
                'percentage' => round($cfCombine * 100, 2),
            ];
        }

        // Sort by CF descending
        usort($results, function ($a, $b) {
            if ($b['cf_hasil'] === $a['cf_hasil']) {
                return $a['penyakit']->kode_penyakit <=> $b['penyakit']->kode_penyakit;
            }
            return $b['cf_hasil'] <=> $a['cf_hasil'];
        });

        return $results;
    }
}
