<?php

namespace App\Http\Controllers;

use App\Models\ClassroomContent;
use App\Models\Comment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function index(ClassroomContent $content): JsonResponse
    {
        $this->authorize('view', $content->classroom);

        $comments = $content->comments()
            ->with('user:id,name,avatar')
            ->oldest()
            ->get();

        return response()->json(['comments' => $comments]);
    }

    public function store(Request $request, ClassroomContent $content): JsonResponse
    {
        $this->authorize('comment', $content->classroom);

        $data = $request->validate([
            'content' => ['required', 'string', 'max:2000'],
        ]);

        $comment = $content->comments()->create([
            'user_id' => $request->user()->id,
            'comment' => $data['content'],
        ]);

        return response()->json(['comment' => $comment->load('user:id,name,avatar')], 201);
    }

    public function update(Request $request, Comment $comment): JsonResponse
    {
        abort_unless($comment->user_id === $request->user()->id, 403, 'غير مصرح لك');

        $data = $request->validate([
            'content' => ['required', 'string', 'max:2000'],
        ]);

        $comment->update(['comment' => $data['content']]);

        return response()->json(['comment' => $comment->load('user:id,name,avatar')]);
    }

    public function destroy(Request $request, Comment $comment): JsonResponse
    {
        $user = $request->user();

        abort_unless(
            $user->isAdmin()
                || $comment->user_id === $user->id
                || $comment->content->classroom->isOwnedBy($user),
            403,
            'غير مصرح لك',
        );

        $comment->delete();

        return response()->json(['message' => 'تم حذف التعليق']);
    }
}