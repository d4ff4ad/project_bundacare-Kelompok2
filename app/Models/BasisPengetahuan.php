<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BasisPengetahuan extends Model
{
    protected $table = 'basis_pengetahuans';

    protected $fillable = [
        'penyakit_id',
        'gejala_id',
        'cf_pakar',
    ];

    /**
     * Relationship with Penyakit.
     */
    public function penyakit(): BelongsTo
    {
        return $this->belongsTo(Penyakit::class, 'penyakit_id');
    }

    /**
     * Relationship with Gejala.
     */
    public function gejala(): BelongsTo
    {
        return $this->belongsTo(Gejala::class, 'gejala_id');
    }
}
