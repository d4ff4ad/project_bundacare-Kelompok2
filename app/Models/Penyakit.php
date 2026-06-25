<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Penyakit extends Model
{
    protected $table = 'penyakits';

    protected $fillable = [
        'kode_penyakit',
        'nama_penyakit',
        'deskripsi',
        'penyebab',
        'pencegahan',
        'solusi',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Relationship with Gejala through BasisPengetahuan.
     */
    public function gejalas(): BelongsToMany
    {
        return $this->belongsToMany(Gejala::class, 'basis_pengetahuans', 'penyakit_id', 'gejala_id')
            ->withPivot('cf_pakar')
            ->withTimestamps();
    }

    /**
     * Relationship with HasilDiagnosis.
     */
    public function hasilDiagnoses(): HasMany
    {
        return $this->hasMany(HasilDiagnosis::class, 'penyakit_id');
    }
}
