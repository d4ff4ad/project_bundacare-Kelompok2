<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Konsultasi extends Model
{
    protected $table = 'konsultasis';

    protected $fillable = [
        'user_id',
        'tanggal_konsultasi',
        'hasil_utama',
        'cf_hasil',
    ];

    protected $casts = [
        'tanggal_konsultasi' => 'datetime',
    ];

    /**
     * Relationship with User.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Relationship with DetailKonsultasi.
     */
    public function detailKonsultasis(): HasMany
    {
        return $this->hasMany(DetailKonsultasi::class, 'konsultasi_id');
    }

    /**
     * Relationship with HasilDiagnosis.
     */
    public function hasilDiagnoses(): HasMany
    {
        return $this->hasMany(HasilDiagnosis::class, 'konsultasi_id');
    }
}
