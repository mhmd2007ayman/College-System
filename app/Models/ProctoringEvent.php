<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProctoringEvent extends Model
{
    public $timestamps = false;

    protected $fillable = ['attempt_id', 'type'];
}
