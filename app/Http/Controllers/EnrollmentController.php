<?php

namespace App\Http\Controllers;

use App\Models\Classroom;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Classroom members. Adding, changing and removing is the doctor's job only:
 * an assistant may not add other assistants, and may not remove anybody.
 */
class EnrollmentController extends Controller
{
    public function index(Classroom $classroom): JsonResponse
    {
        $this->authorize('view', $classroom);

        $members = $classroom->members()
            ->select('users.id', 'users.name', 'users.email', 'users.avatar')
            ->get();

        return response()->json([
            'students_count' => $members->where('pivot.role', 'student')->count(),
            'assistants_count' => $members->where('pivot.role', 'assistant')->count(),
            'members' => $members,
        ]);
    }

    public function store(Request $request, Classroom $classroom): JsonResponse
    {
        $this->authorize('manage', $classroom);

        $data = $request->validate([
            'email' => ['required', 'email', 'exists:users,email'],
            'role' => ['required', 'in:student,assistant'],
        ]);

        $user = User::where('email', $data['email'])->firstOrFail();

        if ($classroom->isOwnedBy($user)) {
            return response()->json(['message' => 'ده صاحب الفصل'], 422);
        }

        $classroom->members()->syncWithoutDetaching([$user->id => ['role' => $data['role']]]);

        return response()->json(['message' => 'تمت الإضافة'], 201);
    }

    public function update(Request $request, Classroom $classroom, User $user): JsonResponse
    {
        $this->authorize('manage', $classroom);

        if ($classroom->isOwnedBy($user)) {
            return response()->json(['message' => 'مش هينفع تغيّر دور صاحب الفصل'], 422);
        }

        $data = $request->validate(['role' => ['required', 'in:student,assistant']]);

        $classroom->members()->updateExistingPivot($user->id, ['role' => $data['role']]);

        return response()->json(['message' => 'تم تغيير الدور']);
    }

    public function destroy(Classroom $classroom, User $user): JsonResponse
    {
        $this->authorize('manage', $classroom);

        if ($classroom->isOwnedBy($user)) {
            return response()->json(['message' => 'مش هينفع تشيل صاحب الفصل'], 422);
        }

        $classroom->members()->detach($user->id);

        return response()->json(['message' => 'تمت الإزالة']);
    }
}
