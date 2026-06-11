<?php

namespace App\Services;

use App\Models\Gejala;
use App\Models\Penyakit;
use App\Models\BasisPengetahuan;
use Illuminate\Support\Facades\DB;

class AdaptiveQuestionService
{
    /**
     * Get the next symptom question to ask.
     * 
     * @param array $answeredSymptoms Array of [gejala_id => cf_user]
     * @param array $askedSymptomIds Array of symptom IDs that have already been asked
     * @return Gejala|null
     */
    public function getNextQuestion(array $answeredSymptoms, array $askedSymptomIds): ?Gejala
    {
        // 1. Mulai dengan gejala umum (jika belum ada pertanyaan yang diajukan)
        // Gejala umum didefinisikan sebagai gejala yang paling banyak berelasi dengan penyakit
        if (empty($askedSymptomIds)) {
            $generalSymptomId = BasisPengetahuan::select('gejala_id', DB::raw('count(penyakit_id) as count'))
                ->groupBy('gejala_id')
                ->orderBy('count', 'desc')
                ->first()
                ?->gejala_id;

            if ($generalSymptomId) {
                return Gejala::find($generalSymptomId);
            }
        }

        // 2. Filter penyakit yang masih mungkin berdasarkan jawaban sejauh ini
        $possibleDiseases = $this->filterPossibleDiseases($answeredSymptoms);

        if (empty($possibleDiseases)) {
            // Jika tidak ada penyakit kandidat, ambil sembarang gejala yang belum ditanyakan
            return Gejala::whereNotIn('id', $askedSymptomIds)->first();
        }

        // 3. Hitung CF sementara untuk mencari kandidat penyakit terkemuka
        $cfService = new CertaintyFactorService();
        $cfResults = $cfService->calculate($answeredSymptoms);

        // Temukan penyakit terkemuka (leading disease) yang masih aktif dalam daftar kandidat
        $leadingDiseaseId = null;
        foreach ($cfResults as $result) {
            $diseaseId = $result['penyakit']->id;
            if (in_array($diseaseId, $possibleDiseases)) {
                $leadingDiseaseId = $diseaseId;
                break;
            }
        }

        if (!$leadingDiseaseId) {
            $leadingDiseaseId = $possibleDiseases[0];
        }

        // Tampilkan pertanyaan gejala berikutnya berdasarkan leading disease
        // Cari gejala yang berelasi dengan leading disease dan belum ditanyakan, urutkan dari CF Pakar terbesar
        $nextSymptomId = BasisPengetahuan::where('penyakit_id', $leadingDiseaseId)
            ->whereNotIn('gejala_id', $askedSymptomIds)
            ->orderBy('cf_pakar', 'desc')
            ->first()
            ?->gejala_id;

        if ($nextSymptomId) {
            return Gejala::find($nextSymptomId);
        }

        // Jika leading disease sudah tidak memiliki gejala lain untuk ditanyakan, cari di penyakit kandidat lain
        foreach ($possibleDiseases as $diseaseId) {
            $symptomId = BasisPengetahuan::where('penyakit_id', $diseaseId)
                ->whereNotIn('gejala_id', $askedSymptomIds)
                ->orderBy('cf_pakar', 'desc')
                ->first()
                ?->gejala_id;

            if ($symptomId) {
                return Gejala::find($symptomId);
            }
        }

        // Fallback: Ambil sembarang gejala yang belum ditanyakan
        return Gejala::whereNotIn('id', $askedSymptomIds)->first();
    }

    /**
     * Filter penyakit yang masih mungkin didiagnosis.
     * Penyakit tereliminasi jika semua gejalanya telah dijawab "Tidak" (0) oleh pengguna.
     * 
     * @param array $answeredSymptoms Array of [gejala_id => cf_user]
     * @return array Array of possible disease IDs
     */
    public function filterPossibleDiseases(array $answeredSymptoms): array
    {
        $penyakits = Penyakit::with('gejalas')->get();
        $possibleDiseaseIds = [];

        foreach ($penyakits as $penyakit) {
            $rulesCount = $penyakit->gejalas->count();
            $negatedCount = 0;

            foreach ($penyakit->gejalas as $gejala) {
                if (isset($answeredSymptoms[$gejala->id])) {
                    $cfUser = (double) $answeredSymptoms[$gejala->id];
                    if ($cfUser === 0.0) {
                        $negatedCount++;
                    }
                }
            }

            // Jika semua gejala dari penyakit ini telah dijawab "Tidak" (0), maka penyakit ini tereliminasi
            if ($rulesCount > 0 && $negatedCount === $rulesCount) {
                continue;
            }

            // Hitung Max Potential CF: Asumsikan gejala yang belum dijawab bernilai 1.0 (Sangat Yakin)
            $cfCombine = 0.0;
            $hasMatched = false;

            foreach ($penyakit->gejalas as $gejala) {
                $cfPakar = (double) $gejala->pivot->cf_pakar;
                $cfUser = isset($answeredSymptoms[$gejala->id]) ? (double) $answeredSymptoms[$gejala->id] : 1.0;

                $cfGejala = $cfPakar * $cfUser;
                if ($cfGejala > 0) {
                    if (!$hasMatched) {
                        $cfCombine = $cfGejala;
                        $hasMatched = true;
                    } else {
                        $cfCombine = $cfCombine + ($cfGejala * (1.0 - $cfCombine));
                    }
                }
            }

            // Jika potensi CF maksimal di atas 0, maka penyakit ini masih mungkin didekati
            if ($cfCombine > 0) {
                $possibleDiseaseIds[] = $penyakit->id;
            }
        }

        return $possibleDiseaseIds;
    }

    /**
     * Tentukan kondisi selesai konsultasi interaktif.
     * Berhenti jika:
     * 1. Jumlah pertanyaan mencapai limit (10-15).
     * 2. Tingkat keyakinan tertinggi mencapai >85% (0.85).
     * 3. Seluruh gejala di sistem sudah ditanyakan.
     * 4. Tidak ada penyakit kandidat yang tersisa.
     */
    public function determineStopCondition(array $answeredSymptoms, array $askedSymptomIds, float $currentTopCf): bool
    {
        // 1. Maksimal 15 pertanyaan
        if (count($askedSymptomIds) >= 15) {
            return true;
        }

        // 2. Keyakinan sudah cukup tinggi (>85%)
        if ($currentTopCf >= 0.85) {
            return true;
        }

        // 3. Semua gejala sudah ditanyakan
        $totalSymptomsCount = Gejala::count();
        if (count($askedSymptomIds) >= $totalSymptomsCount) {
            return true;
        }

        // 4. Tidak ada lagi kandidat penyakit yang mungkin
        $possibleDiseases = $this->filterPossibleDiseases($answeredSymptoms);
        if (empty($possibleDiseases)) {
            return true;
        }

        return false;
    }
}
