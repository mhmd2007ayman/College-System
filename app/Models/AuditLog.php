<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    // الجدول فيه created_at بس
    const UPDATED_AT = null;

    protected $fillable = ['user_id', 'action', 'entity', 'entity_id'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}