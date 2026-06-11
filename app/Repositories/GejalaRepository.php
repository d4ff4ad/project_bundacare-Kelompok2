<?php

namespace App\Repositories;

use App\Models\Gejala;
use Illuminate\Database\Eloquent\Collection;

class GejalaRepository
{
    /**
     * Get all symptoms.
     */
    public function all(): Collection
    {
        return Gejala::orderBy('kode_gejala', 'asc')->get();
    }

    /**
     * Find a symptom by ID.
     */
    public function find(int $id): ?Gejala
    {
        return Gejala::find($id);
    }

    /**
     * Find a symptom by code.
     */
    public function findByKode(string $kode): ?Gejala
    {
        return Gejala::where('kode_gejala', $kode)->first();
    }

    /**
     * Create a new symptom.
     */
    public function create(array $data): Gejala
    {
        return Gejala::create($data);
    }

    /**
     * Update a symptom.
     */
    public function update(int $id, array $data): bool
    {
        $gejala = Gejala::find($id);
        if ($gejala) {
            return $gejala->update($data);
        }
        return false;
    }

    /**
     * Delete a symptom.
     */
    public function delete(int $id): bool
    {
        $gejala = Gejala::find($id);
        if ($gejala) {
            return $gejala->delete();
        }
        return false;
    }
}
