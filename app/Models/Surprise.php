<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Surprise extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'relationship',
        'unlock_time',
        'plan',
        'secret_note',
        'bg_music',
        'images',
    ];

    protected $casts = [
        'images' => 'array',
        'unlock_time' => 'datetime',
    ];
}
