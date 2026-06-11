<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DetailKonsultasi extends Model
{
    protected $table = 'detail_konsultasis';

    protected $fillable = [
        'konsultasi_id',
        'gejala_id',
        'cf_user',
    ];

    /**
     * Relationship with Konsultasi.
     */
    public function konsultasi(): BelongsTo
    {
        return $this->belongsTo(Konsultasi::class, 'konsultasi_id');
    }

    /**
     * Relationship with Gejala.
     */
    public function gejala(): BelongsTo
    {
        return $this->belongsTo(Gejala::class, 'gejala_id');
    }
}
