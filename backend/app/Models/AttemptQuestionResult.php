<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AttemptQuestionResult extends Model
{
    protected $fillable = ['attempt_id', 'question_id', 'points_awarded'];

    protected function casts(): array
    {
        return ['points_awarded' => 'decimal:2'];
    }
}
