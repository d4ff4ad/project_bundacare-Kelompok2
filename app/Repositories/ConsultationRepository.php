<?php

namespace App\Repositories;

use App\Models\Konsultasi;
use App\Models\DetailKonsultasi;
use App\Models\HasilDiagnosis;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Collection;

class ConsultationRepository
{
    /**
     * Create a new consultation record and save details + rankings inside a transaction.
     */
    public function create(array $consultationData, array $symptomDetails, array $diagnosisRankings): Konsultasi
    {
        return DB::transaction(function () use ($consultationData, $symptomDetails, $diagnosisRankings) {
            // 1. Create Konsultasi
            $konsultasi = Konsultasi::create($consultationData);

            // 2. Create DetailKonsultasis (answers)
            foreach ($symptomDetails as $gejalaId => $cfUser) {
                DetailKonsultasi::create([
                    'konsultasi_id' => $konsultasi->id,
                    'gejala_id' => $gejalaId,
                    'cf_user' => $cfUser,
                ]);
            }

            // 3. Create HasilDiagnosis rankings
            foreach ($diagnosisRankings as $ranking) {
                HasilDiagnosis::create([
                    'konsultasi_id' => $konsultasi->id,
                    'penyakit_id' => $ranking['penyakit_id'],
                    'cf_hasil' => $ranking['cf_hasil'],
                    'ranking' => $ranking['ranking'],
                ]);
            }

            return $konsultasi;
        });
    }

    /**
     * Get consultation history for a specific user.
     */
    public function getHistoryForUser(int $userId): Collection
    {
        return Konsultasi::where('user_id', $userId)
            ->with(['hasilDiagnoses.penyakit'])
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Get all consultation histories with user details (for Admin).
     */
    public function allWithUsers(): Collection
    {
        return Konsultasi::with(['user', 'hasilDiagnoses.penyakit'])
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Get full details of a specific consultation by ID.
     */
    public function getDetails(int $id): ?Konsultasi
    {
        return Konsultasi::with([
            'user',
            'detailKonsultasis.gejala',
            'hasilDiagnoses.penyakit.gejalas'
        ])->find($id);
    }
}
