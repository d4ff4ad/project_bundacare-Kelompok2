<?php

namespace App\Services;

use App\Models\BasisPengetahuan;
use Illuminate\Database\Eloquent\Collection;

class KnowledgeBaseService
{
    /**
     * Get all knowledge rules with eager loaded diseases and symptoms.
     */
    public function all(): Collection
    {
        return BasisPengetahuan::with(['penyakit', 'gejala'])
            ->orderBy('penyakit_id', 'asc')
            ->orderBy('gejala_id', 'asc')
            ->get();
    }

    /**
     * Link/create or update a connection between a symptom and a disease.
     */
    public function linkSymptomToDisease(int $penyakitId, int $gejalaId, float $cfPakar): BasisPengetahuan
    {
        return BasisPengetahuan::updateOrCreate(
            [
                'penyakit_id' => $penyakitId,
                'gejala_id' => $gejalaId,
            ],
            [
                'cf_pakar' => $cfPakar,
            ]
        );
    }

    /**
     * Update only the cf_pakar value for a rule connection ID.
     */
    public function updateCfPakar(int $id, float $cfPakar): bool
    {
        $rule = BasisPengetahuan::find($id);
        if ($rule) {
            return $rule->update(['cf_pakar' => $cfPakar]);
        }
        return false;
    }

    /**
     * Unlink/delete a rule connection.
     */
    public function unlinkSymptomFromDisease(int $id): bool
    {
        $rule = BasisPengetahuan::find($id);
        if ($rule) {
            return $rule->delete();
        }
        return false;
    }
}
