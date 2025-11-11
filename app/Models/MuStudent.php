<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MuStudent extends Model
{
    protected $connection = 'oracle';
    protected $primaryKey = 'student_id';
}
