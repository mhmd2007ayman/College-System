<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * The exam template: title, description and the questions.
 * The date, the duration and the access code live on ClassroomExam.
 */
class Exam extends Model
{
    protected $fillable = ['title', 'description', 'subject', 'grade_level', 'shuffle', 'show_answers_after'];

    protected function casts(): array
    {
        return ['shuffle' => 'boolean', 'show_answers_after' => 'boolean'];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function examQuestions(): HasMany
    {
        return $this->hasMany(ExamQuestion::class)->orderBy('position');
    }

    /** Every classroom this exam was sent to. */
    public function publications(): HasMany
    {
        return $this->hasMany(ClassroomExam::class);
    }

    public function totalPoints(): float
    {
        return (float) $this->examQuestions()->sum('points');
    }
}
