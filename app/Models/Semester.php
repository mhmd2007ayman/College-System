<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Semester extends Model
{
    /** The semesters table has no created_at / updated_at columns. */
    public $timestamps = false;

    protected $fillable = ['subject_id', 'title'];

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function units(): HasMany
    {
        return $this->hasMany(Unit::class)->orderBy('id');
    }
}
