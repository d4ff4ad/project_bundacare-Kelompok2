<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HasilDiagnosis extends Model
{
    protected $table = 'hasil_diagnoses';

    protected $fillable = [
        'konsultasi_id',
        'penyakit_id',
        'cf_hasil',
        'ranking',
    ];

    /**
     * Relationship with Konsultasi.
     */
    public function konsultasi(): BelongsTo
    {
        return $this->belongsTo(Konsultasi::class, 'konsultasi_id');
    }

    /**
     * Relationship with Penyakit.
     */
    public function penyakit(): BelongsTo
    {
        return $this->belongsTo(Penyakit::class, 'penyakit_id');
    }
}
