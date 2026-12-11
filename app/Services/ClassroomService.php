<?php

namespace App\Services;

use App\Models\Classroom;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ClassroomService
{
    /**
     * ينشئ الفصل + الإعدادات + الأعضاء في transaction واحدة.
     *
     * @return array{classroom: Classroom, skipped: array<int, array{email: string, reason: string}>}
     */
    public function create(User $owner, array $data): array
    {
        $imagePath = null;
        if (isset($data['image']) && $data['image'] instanceof UploadedFile) {
            $imagePath = $data['image']->store('classrooms', 'public');
        }

        $students    = $data['students'] ?? [];
        $assistants  = $data['assistants'] ?? [];
        $addComments = (bool) ($data['add_comments'] ?? false);
        $addContents = (bool) ($data['add_contents'] ?? false);

        unset(
            $data['image'], $data['students'], $data['assistants'],
            $data['add_comments'], $data['add_contents']
        );

        try {
            return DB::transaction(function () use (
                $owner, $data, $imagePath, $students, $assistants, $addComments, $addContents
            ) {
                $classroom = new Classroom($data);
                $classroom->description = $data['description'] ?? '';
                $classroom->image = $imagePath;
                $classroom->owner_id = $owner->id;
                $classroom->code = $this->uniqueCode();
                $classroom->save();

                $classroom->settings()->create([
                    'add_comments' => $addComments,
                    'add_contents' => $addContents,
                ]);

                $skipped = $this->attachMembers($classroom, $assistants, $students);

                return [
                    'classroom' => $classroom->load('settings')->loadCount('enrollments'),
                    'skipped'   => $skipped,
                ];
            });
        } catch (\Throwable $e) {
            // لو أي حاجة فشلت امسح الصورة عشان ماتبقاش يتيمة
            if ($imagePath) {
                Storage::disk('public')->delete($imagePath);
            }
            throw $e;
        }
    }

    /**
     * يضيف المساعدين ثم الطلاب جوه الـ transaction.
     * الدور الأعلى بيكسب: لو نفس الإيميل في القائمتين يتضاف كمساعد.
     * يرجّع الإيميلات اللي اتخطت مع السبب.
     */
    private function attachMembers(Classroom $classroom, array $assistants, array $students): array
    {
        $skipped = [];

        $normalize = fn (array $list) => array_values(array_unique(
            array_filter(array_map(fn ($e) => strtolower(trim((string) $e)), $list))
        ));

        $assistants = $normalize($assistants);
        $students   = array_values(array_diff($normalize($students), $assistants));

        $emails = array_merge($assistants, $students);
        if (! $emails) {
            return $skipped;
        }

        $users = User::query()
            ->whereIn(DB::raw('LOWER(email)'), $emails)
            ->get()
            ->keyBy(fn ($u) => strtolower($u->email));

        foreach ([
            [Enrollment::ROLE_ASSISTANT, $assistants],
            [Enrollment::ROLE_STUDENT, $students],
        ] as [$role, $list]) {
            foreach ($list as $email) {
                $user = $users->get($email);

                if (! $user) {
                    $skipped[] = ['email' => $email, 'reason' => 'لا يوجد مستخدم بهذا البريد'];
                    continue;
                }

                if ($user->id === $classroom->owner_id) {
                    $skipped[] = ['email' => $email, 'reason' => 'هذا المستخدم هو مالك الفصل'];
                    continue;
                }

                Enrollment::create([
                    'classroom_id' => $classroom->id,
                    'user_id'      => $user->id,
                    'role'         => $role,
                ]);
            }
        }

        return $skipped;
    }

    /** Returns false when the user is already a member. */
    public function join(Classroom $classroom, User $user): bool
    {
        $enrollment = Enrollment::firstOrCreate(
            ['classroom_id' => $classroom->id, 'user_id' => $user->id],
            ['role' => Enrollment::ROLE_STUDENT],
        );

        return $enrollment->wasRecentlyCreated;
    }

    /** يضيف عضو واحد بعد إنشاء الفصل. يرمي ValidationException (422). */
    public function addMember(Classroom $classroom, string $email, string $role): Enrollment
    {
        $user = User::whereRaw('LOWER(email) = ?', [strtolower(trim($email))])->first();

        if (! $user) {
            throw ValidationException::withMessages(['email' => 'لا يوجد مستخدم بهذا البريد']);
        }

        if ($classroom->isOwnedBy($user)) {
            throw ValidationException::withMessages(['email' => 'هذا المستخدم هو مالك الفصل']);
        }

        $enrollment = Enrollment::firstOrCreate(
            ['classroom_id' => $classroom->id, 'user_id' => $user->id],
            ['role' => $role],
        );

        if (! $enrollment->wasRecentlyCreated) {
            throw ValidationException::withMessages(['email' => 'المستخدم منضم بالفعل']);
        }

        return $enrollment;
    }

    public function leave(Classroom $classroom, User $user): void
    {
        Enrollment::where('classroom_id', $classroom->id)->where('user_id', $user->id)->delete();
    }

    public function deleteImage(Classroom $classroom): void
    {
        if ($classroom->image) {
            Storage::disk('public')->delete($classroom->image);
        }
    }

    private function uniqueCode(): string
    {
        do {
            $code = Str::upper(Str::random(8));
        } while (Classroom::where('code', $code)->exists());

        return $code;
    }
}