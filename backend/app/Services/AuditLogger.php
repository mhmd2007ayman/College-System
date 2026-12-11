<?php

namespace App\Services;

use App\Models\AuditLog;

class AuditLogger
{
    public function log(?int $userId, string $action, string $entity, ?int $entityId = null): void
    {
        AuditLog::create([
            'user_id' => $userId,
            'action' => $action,
            'entity' => $entity,
            'entity_id' => $entityId,
        ]);
    }
}
