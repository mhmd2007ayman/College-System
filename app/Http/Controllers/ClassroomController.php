<?php

namespace App\Http\Controllers;

use App\Http\Requests\ClassroomRequest;
use App\Http\Requests\JoinClassroomRequest;
use App\Models\Classroom;
use App\Models\Enrollment;
use App\Services\ClassroomService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClassroomController extends Controller
{
    public function __construct(private ClassroomService $classrooms)
    {
    }

    /** الفصول اللي أملكها + الفصول اللي انضممت لها، منفصلين. */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $owned = Classroom::query()
            ->where('owner_id', $user->id)
            ->with('owner:id,name,avatar', 'settings')
            ->withCount('enrollments')
            ->latest()
            ->get();

        $joined = Classroom::query()
            ->where('owner_id', '!=', $user->id)
            ->whereHas('enrollments', fn ($e) => $e->where('user_id', $user->id))
            ->with('owner:id,name,avatar', 'settings')
            ->withCount('enrollments')
            ->latest()
            ->get();

        return response()->json([
            'classrooms'        => $owned,
            'joined_classrooms' => $joined,
        ]);
    }

    public function store(ClassroomRequest $request): JsonResponse
    {
        $result = $this->classrooms->create($request->user(), $request->validated());

        return response()->json([
            'classroom' => $result['classroom'],
            'skipped'   => $result['skipped'],
        ], 201);
    }

    public function show(Request $request, Classroom $classroom): JsonResponse
    {
        $this->authorize('view', $classroom);

        return response()->json([
            'classroom'       => $classroom->load('owner:id,name,avatar', 'settings')->loadCount('enrollments'),
            'can_manage'      => $request->user()->can('manage', $classroom),
            'can_contribute'  => $request->user()->can('contribute', $classroom),
            'can_view_grades' => $request->user()->can('viewGrades', $classroom),
        ]);
    }

    public function update(ClassroomRequest $request, Classroom $classroom): JsonResponse
    {
        $this->authorize('manage', $classroom);

        $data = $request->validated();
        unset($data['add_comments'], $data['add_contents'], $data['students'], $data['assistants']);

        if ($request->hasFile('image')) {
            $this->classrooms->deleteImage($classroom);
            $data['image'] = $request->file('image')->store('classrooms', 'public');
        } else {
            unset($data['image']);
        }

        $classroom->update($data);

        return response()->json(['classroom' => $classroom->fresh()->load('settings')]);
    }

    public function destroy(Classroom $classroom): JsonResponse
    {
        $this->authorize('manage', $classroom);

        $this->classrooms->deleteImage($classroom);
        $classroom->delete();

        return response()->json(['message' => 'تم حذف الفصل']);
    }

    public function join(JoinClassroomRequest $request): JsonResponse
    {
        $classroom = Classroom::where('code', strtoupper($request->validated('code')))->first();

        // Same answer for "no such code" to avoid helping someone guess codes.
        if (! $classroom) {
            return response()->json(['message' => 'كود غير صحيح'], 404);
        }

        if ($classroom->isOwnedBy($request->user())) {
            return response()->json(['message' => 'لا يمكنك الانضمام إلى فصل تملكه'], 403);
        }

        if (! $this->classrooms->join($classroom, $request->user())) {
            return response()->json(['message' => 'أنت منضم بالفعل'], 409);
        }

        return response()->json([
            'message'   => 'تم الانضمام بنجاح',
            'classroom' => $classroom->load('owner:id,name,avatar'),
        ]);
    }

    public function leave(Request $request, Classroom $classroom): JsonResponse
    {
        $this->classrooms->leave($classroom, $request->user());

        return response()->json(['message' => 'تم ترك الفصل']);
    }

    public function updateSettings(Request $request, Classroom $classroom): JsonResponse
    {
        $this->authorize('manage', $classroom);

        $data = $request->validate([
            'add_comments' => ['sometimes', 'boolean'],
            'add_contents' => ['sometimes', 'boolean'],
        ]);

        $classroom->settings()->updateOrCreate([], $data);

        return response()->json(['settings' => $classroom->fresh()->settings]);
    }

    public function addMember(Request $request, Classroom $classroom): JsonResponse
    {
        $this->authorize('manage', $classroom);

        $data = $request->validate([
            'email' => ['required', 'email'],
            'role'  => ['required', 'in:' . Enrollment::ROLE_STUDENT . ',' . Enrollment::ROLE_ASSISTANT],
        ]);

        $enrollment = $this->classrooms->addMember($classroom, $data['email'], $data['role']);

        return response()->json([
            'message'    => 'تمت الإضافة',
            'enrollment' => $enrollment,
        ], 201);
    }
}