<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Subject extends Model
{
    /** The subjects table has no created_at / updated_at columns. */
    public $timestamps = false;

    protected $fillable = ['title', 'code', 'description'];

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function semesters(): HasMany
    {
        return $this->hasMany(Semester::class)->orderBy('id');
    }
}
