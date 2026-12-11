<?php

namespace App\Http\Controllers;

use App\Http\Requests\PostContentRequest;
use App\Models\Classroom;
use App\Models\ClassroomContent;
use App\Models\Unit;
use App\Services\FileStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ClassroomContentController extends Controller
{
    public function index(Request $request, Classroom $classroom): JsonResponse
    {
        $this->authorize('view', $classroom);

        $contents = $classroom->contents()
        ->with(['user:id,name,avatar,role', 'file'])
        ->withCount('comments')
        ->latest()
        ->paginate(20);
        
        return response()->json($contents);
    }

    public function store(PostContentRequest $request, Classroom $classroom, FileStorageService $files): JsonResponse
    {
        // The owner always may; an assistant or a student only when add_contents is on.
        $this->authorize('contribute', $classroom);

        $file = null;

        if ($request->hasFile('file')) {
            // files.unit_id is required, so classroom material goes into the doctor's first unit.
            $unit = Unit::ownedBy($classroom->owner_id)->orderBy('id')->first();

            if ($unit === null) {
                throw ValidationException::withMessages([
                    'file' => 'الدكتور لسه معملش وحدة في مادته، مش هينفع نرفع ملف على البوست',
                ]);
            }

            $file = $files->storeInUnit($request->file('file'), $request->user(), $unit);
        }

        $post = ClassroomContent::create([
            'classroom_id' => $classroom->id,
            'user_id' => $request->user()->id,
            'content' => $request->validated('content'),
            'style' => $request->validated('style'),
            'type' => ClassroomContent::TYPE_REGULAR,
            'file_id' => $file?->id,
        ]);

        return response()->json(['content' => $post->load('file')], 201);
    }

    /** The author may delete his own post, the classroom owner any post. */
    public function destroy(Request $request, ClassroomContent $content): JsonResponse
    {
        $user = $request->user();

        abort_unless(
            $user->isAdmin() || $content->user_id === $user->id || $content->classroom->isOwnedBy($user),
            403,
            'غير مصرح لك',
        );

        $content->delete();

        return response()->json(['message' => 'تم الحذف']);
    }
}
