<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Question extends Model
{
    public const TYPES = ['single', 'multi', 'tf', 'essay'];

    protected $fillable = ['type', 'body', 'difficulty', 'points', 'is_deleted'];

    protected function casts(): array
    {
        return ['points' => 'decimal:2', 'is_deleted' => 'boolean'];
    }

    public function options(): HasMany
    {
        return $this->hasMany(QuestionOption::class);
    }

    /** Images shown with the question (one or more). */
    public function photos(): MorphMany
    {
        return $this->morphMany(Photo::class, 'imageable')->orderBy('position')->orderBy('id');
    }

    public function isChoice(): bool
    {
        return in_array($this->type, ['single', 'multi', 'tf'], true);
    }
}
