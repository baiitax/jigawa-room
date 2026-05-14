<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Submission extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'ward_id',
        'polling_unit_name',
        'registered_voters',
        'accredited_voters',
        'party_a_votes',
        'party_b_votes',
        'ec8a_image_path',
        'latitude',
        'longitude',
        'status',
        'verified_by',
        'verified_at',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function ward()
    {
        return $this->belongsTo(Ward::class);
    }
}