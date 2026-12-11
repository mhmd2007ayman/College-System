<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

class Attempt extends Model
{
    protected $fillable = ['student_id', 'classroom_exam_id', 'started_at', 'submitted_at', 'score'];

    protected function casts(): array
    {
        return ['started_at' => 'datetime', 'submitted_at' => 'datetime', 'score' => 'decimal:2'];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    /** The sitting, not the template. */
    public function classroomExam(): BelongsTo
    {
        return $this->belongsTo(ClassroomExam::class);
    }

    public function answers(): HasMany
    {
        return $this->hasMany(AttemptAnswer::class);
    }

    public function results(): HasMany
    {
        return $this->hasMany(AttemptQuestionResult::class);
    }

    public function proctoringEvents(): HasMany
    {
        return $this->hasMany(ProctoringEvent::class);
    }

    public function isSubmitted(): bool
    {
        return $this->submitted_at !== null;
    }

    /** The moment the student must stop. */
    public function deadline(): Carbon
    {
        return $this->classroomExam->deadlineFor($this);
    }
}
