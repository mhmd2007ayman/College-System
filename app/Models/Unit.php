<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Unit extends Model
{
    /** The units table has no created_at / updated_at columns. */
    public $timestamps = false;

    protected $fillable = ['semester_id', 'title'];

    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    public function files(): HasMany
    {
        return $this->hasMany(File::class)->latest('id');
    }

    /** Units that belong to one doctor, through subject > semester. */
    public function scopeOwnedBy(Builder $query, int $ownerId): Builder
    {
        return $query->whereHas('semester.subject', fn ($q) => $q->where('owner_id', $ownerId));
    }
}
