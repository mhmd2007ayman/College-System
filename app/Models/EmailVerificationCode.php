<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EmailVerificationCode extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'code',
        'expires_at',
        'type'
    ];

    protected $casts = [
        'expires_at' => 'datetime',
    ];

    /**
     * العلاقة مع المستخدم
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * التحقق مما إذا كان الرمز لا يزال صالحاً (لم تنته صلاحيته)
     */
    public function isValid(): bool
    {
        return $this->expires_at->isFuture();
    }
}