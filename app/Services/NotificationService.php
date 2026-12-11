<?php

namespace App\Services;

use App\Models\CustomNotification;
use Illuminate\Support\Collection;

class NotificationService
{
    /**
     * Create one notification per user id with a single insert.
     *
     * @param  iterable<int>  $userIds
     */
    public function send(iterable $userIds, string $title, string $body, string $type, ?int $referenceId = null, array $data = []): int
    {
        $now = now();
        $rows = Collection::make($userIds)->unique()->map(fn ($id) => [
            'user_id' => $id,
            'title' => $title,
            'body' => mb_substr($body, 0, 500),
            'type' => $type,
            'reference_id' => $referenceId,
            'data' => $data === [] ? null : json_encode($data, JSON_UNESCAPED_UNICODE),
            'created_at' => $now,
            'updated_at' => $now,
        ])->values();

        foreach ($rows->chunk(500) as $chunk) {
            CustomNotification::insert($chunk->all());
        }

        return $rows->count();
    }
}
