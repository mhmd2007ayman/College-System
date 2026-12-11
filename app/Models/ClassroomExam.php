<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

class ClassroomExam extends Model
{
    protected $fillable = [
        'exam_id', 'classroom_id', 'created_by', 'access_code',
        'start_at', 'end_at', 'duration_min', 'show_answers_after',
    ];

    protected function casts(): array
    {
        return [
            'start_at'           => 'datetime',
            'end_at'             => 'datetime',
            'show_answers_after' => 'boolean',
        ];
    }

    public function exam()      { return $this->belongsTo(Exam::class); }
    public function classroom() { return $this->belongsTo(Classroom::class); }
    public function creator()   { return $this->belongsTo(User::class, 'created_by'); }
    public function attempts()  { return $this->hasMany(Attempt::class); }

    public function isOpen(): bool
    {
        return now()->between($this->start_at, $this->end_at);
    }





    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }





    /** The publication wins when it sets the flag, otherwise the template's default. */
    public function showsAnswers(): bool
    {
        return $this->show_answers_after ?? (bool) $this->exam->show_answers_after;
    }

    /** A student must stop at the earlier of his own duration and the closing time. */
    public function deadlineFor(Attempt $attempt): Carbon
    {
        $end = $this->end_at->copy();

        if ($this->duration_min === null) {
            return $end;
        }

        $byDuration = $attempt->started_at->copy()->addMinutes($this->duration_min);

        return $byDuration->lessThan($end) ? $byDuration : $end;
    }
}
