<?php

namespace App\Repositories;

use App\Models\Penyakit;
use Illuminate\Database\Eloquent\Collection;

class PenyakitRepository
{
    /**
     * Get all diseases.
     */
    public function all(): Collection
    {
        return Penyakit::orderBy('kode_penyakit', 'asc')->get();
    }

    /**
     * Get all diseases with eager loaded symptoms rules.
     */
    public function allWithGejalas(): Collection
    {
        return Penyakit::with('gejalas')->orderBy('kode_penyakit', 'asc')->get();
    }

    /**
     * Find a disease by ID.
     */
    public function find(int $id): ?Penyakit
    {
        return Penyakit::find($id);
    }

    /**
     * Find a disease by code.
     */
    public function findByKode(string $kode): ?Penyakit
    {
        return Penyakit::where('kode_penyakit', $kode)->first();
    }

    /**
     * Create a new disease.
     */
    public function create(array $data): Penyakit
    {
        return Penyakit::create($data);
    }

    /**
     * Update a disease.
     */
    public function update(int $id, array $data): bool
    {
        $penyakit = Penyakit::find($id);
        if ($penyakit) {
            return $penyakit->update($data);
        }
        return false;
    }

    /**
     * Delete a disease.
     */
    public function delete(int $id): bool
    {
        $penyakit = Penyakit::find($id);
        if ($penyakit) {
            return $penyakit->delete();
        }
        return false;
    }
}
