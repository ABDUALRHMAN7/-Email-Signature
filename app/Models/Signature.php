<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class Signature extends Model
{
     use HasFactory;

    protected $fillable = [
        'full_name',
        'job_title',
        'department',
        'phone',
        'email',
        'website',
        'signature_title',
        'message',
        'user_id',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
