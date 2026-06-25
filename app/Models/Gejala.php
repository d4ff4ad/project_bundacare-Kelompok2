<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Gejala extends Model
{
    protected $table = 'gejalas';

    protected $fillable = [
        'kode_gejala',
        'nama_gejala',
        'priority_score',
    ];

    protected $casts = [
        'priority_score' => 'integer',
    ];

    /**
     * Relationship with Penyakit through BasisPengetahuan.
     */
    public function penyakits(): BelongsToMany
    {
        return $this->belongsToMany(Penyakit::class, 'basis_pengetahuans', 'gejala_id', 'penyakit_id')
            ->withPivot('cf_pakar')
            ->withTimestamps();
    }

    /**
     * Relationship with DetailKonsultasi.
     */
    public function detailKonsultasis(): HasMany
    {
        return $this->hasMany(DetailKonsultasi::class, 'gejala_id');
    }
}
