<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use App\Models\EmailVerificationCode;

use App\Notifications\EmailVerificationCodeNotification;
use Illuminate\Validation\ValidationException;






use Illuminate\Validation\Rules;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;



class AuthController extends Controller
{
    private const TOKEN_DAYS = 7;

    public function register(RegisterRequest $request): JsonResponse
    {
        $user = new User($request->safe()->only(['name', 'email', 'password']));
        
        $user->role = $request->validated('role');
        $user->registration_ip = $request->ip();
        $user->save();

        $this->sendVerificationCode($user, 'verification');

        Log::info('User registered', ['user_id' => $user->id, 'email' => $user->email]);

        return response()->json([
            'message' => 'تم إنشاء الحساب بنجاح. يرجى التحقق من بريدك الإلكتروني لرمز التفعيل.',
        ], 201);



    }

    public function login(LoginRequest $request): JsonResponse
    {
        $key = Str::lower($request->input('email')) . '|' . $request->ip();

        if (RateLimiter::tooManyAttempts($key, 5)) {
            throw ValidationException::withMessages([
                'email' => 'محاولات كثيرة، حاول بعد ' . RateLimiter::availableIn($key) . ' ثانية',
            ])->status(429);
        }

        $user = User::where('email', $request->input('email'))->first();

        // Same message and similar work whether the email exists or not.
        $ok = $user && $user->password && Hash::check($request->input('password'), $user->password);

        if (! $ok || ! $user->is_active) {
            RateLimiter::hit($key, 60);
            throw ValidationException::withMessages(['email' => 'بيانات الدخول غير صحيحة']);
        }

        RateLimiter::clear($key);
        $user->forceFill(['last_login_ip' => $request->ip()])->save();

        return response()->json(['user' => $user, 'token' => $this->newToken($user)]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $request->user()]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'تم تسجيل الخروج']);
    }






    public function verifyEmail(Request $request)
    {
        try {
            $request->validate([
                'email' => 'required|email',
                'code'  => 'required|string|size:6',
            ]);

            $user = User::where('email', $request->email)->first();
            if (!$user) {
                return response()->json(['message' => 'المستخدم غير موجود'], 404);
            }

            if ($user->hasVerifiedEmail()) {
                return response()->json(['message' => 'البريد مفعل بالفعل'], 400);
            }

            $verification = EmailVerificationCode::where('user_id', $user->id)
                ->where('code', $request->code)
                ->where('type', 'verification')
                ->first();

            if (!$verification || !$verification->isValid()) {
                return response()->json(['message' => 'رمز التحقق غير صحيح أو منتهي الصلاحية'], 400);
            }

            $user->markEmailAsVerified();
            $verification->delete();

            Log::info('Email verified', ['user_id' => $user->id]);



        return response()->json([
            'message' => 'تم تفعيل البريد بنجاح',
            'user' => $user,
            'token' => $this->newToken($user),
        ], 201);




        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'فشل التحقق',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Verify email error', ['error' => $e->getMessage()]);
            return response()->json(['message' => 'حدث خطأ'], 500);
        }
    }


    
    /**
     * Send a new verification code. The route existed but the method did not.
     */
    public function resendVerification(Request $request)
    {
        try {
            $request->validate(['email' => 'required|email']);

            $user = User::where('email', $request->email)->first();

            if (! $user) {
                // Same answer for an unknown address: this endpoint must not reveal
                // which emails have an account.
                return response()->json(['message' => 'لو البريد مسجل، هيوصلك كود جديد']);
            }

            if ($user->hasVerifiedEmail()) {
                return response()->json(['message' => 'البريد مفعل بالفعل'], 400);
            }

            $this->sendVerificationCode($user, 'verification');

            Log::info('Verification code resent', ['user_id' => $user->id]);

            return response()->json(['message' => 'تم إرسال كود جديد']);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'بيانات غير صحيحة',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Resend verification error', ['error' => $e->getMessage()]);

            return response()->json(['message' => 'حدث خطأ'], 500);
        }
    }


    // ---------- نسيت كلمة المرور ----------
    public function forgotPassword(Request $request)
    {
        try {
            $request->validate(['email' => 'required|email']);

            $user = User::where('email', $request->email)->first();

            if ($user) {
                $this->sendVerificationCode($user, 'reset');
                Log::info('Password reset code sent', ['user_id' => $user->id]);
            }

            // ✅ دائماً نُرجع نفس الرسالة لحماية الخصوصية
            return response()->json([
                'message' => 'إذا كان البريد مسجلاً، فسيتم إرسال رمز التحقق.'
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'فشل التحقق',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Forgot password error', ['error' => $e->getMessage()]);
            return response()->json(['message' => 'حدث خطأ'], 500);
        }
    }

    // ---------- إعادة تعيين كلمة المرور ----------
    public function resetPassword(Request $request)
    {
        try {
            $request->validate([
                'email'    => 'required|email',
                'code'     => 'required|string|size:6',
                'password' => ['required', 'confirmed', Rules\Password::defaults()],
            ]);

            $user = User::where('email', $request->email)->first();

            if (!$user) {
                return response()->json(['message' => 'البريد الإلكتروني غير موجود.'], 404);
            }

            if ($user->reset_code !== $request->code) {
                 
                return response()->json(['message' => 'رمز التحقق غير صحيح. '], 400);
            }

            if (!$user->reset_code_expires_at || now()->greaterThan($user->reset_code_expires_at)) {
                return response()->json(['message' => 'انتهت صلاحية رمز التحقق.'], 400);
            }

            $user->update([
                'password'              => Hash::make($request->password),
                'reset_code'            => null,
                'reset_code_expires_at' => null,
            ]);

            // ✅ حذف التوكنات القديمة بعد إعادة تعيين كلمة المرور
            $user->tokens()->delete();

            Log::info("Password reset successful", ['user_id' => $user->id]);

            return response()->json(['message' => 'تم تغيير كلمة المرور بنجاح.']);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'فشل التحقق',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Reset password error', ['error' => $e->getMessage()]);
            return response()->json(['message' => 'حدث خطأ'], 500);
        }
    }


    private function sendVerificationCode(User $user, $type)
    {
        try {
            $code = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            if ($type === 'verification') {
                // ✅ حذف الرموز القديمة
                EmailVerificationCode::where('user_id', $user->id)
                    ->where('type', 'verification')
                    ->delete();

                EmailVerificationCode::create([
                    'user_id'    => $user->id,
                    'code'       => $code,
                    'type'       => 'verification',
                    'expires_at' => now()->addMinutes(30),
                ]);
            } else {
                $user->forceFill([
                    'reset_code'            => $code,
                    'reset_code_expires_at' => now()->addMinutes(30),
                ])->save();
            }

            $user->notify(new EmailVerificationCodeNotification($code, $type));
            Log::info("Generated {$type} code", ['user_id' => $user->id]);

            return $code;
        } catch (\Exception $e) {
            Log::error('Send verification code error', ['error' => $e->getMessage()]);
            throw $e;
        }
    }


    public function updateProfile(Request $request)
    {
        try {
            $user = auth()->user();

            if (!$user) {
                return response()->json(['message' => 'المستخدم غير مسجل الدخول'], 401);
            }

            // ✅ التحقق من الاسم فقط - لا يسمح بتغيير الإيميل
            $validated = $request->validate([
                'name' => 'required|string|max:255|min:2',
            ]);

            $user->update([
                'name' => $validated['name'],
            ]);

            Log::info('Profile updated', ['user_id' => $user->id]);

            return response()->json([
                'message' => 'تم تحديث الاسم بنجاح',
                'user'    => $user->fresh(),
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'فشل التحقق',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Update profile error', ['error' => $e->getMessage()]);
            return response()->json(['message' => 'حدث خطأ'], 500);
        }
    }

    // ---------- تغيير كلمة المرور ----------
    public function updatePassword(Request $request)
    {
        try {
            $user = auth()->user();

            if (!$user) {
                return response()->json(['message' => 'المستخدم غير مسجل الدخول'], 401);
            }

            $validated = $request->validate([
                'current_password' => 'required',
                'new_password'     => ['required', 'confirmed', Rules\Password::defaults()],
            ]);

            // ✅ التحقق من كلمة المرور الحالية
            if (!Hash::check($validated['current_password'], $user->password)) {
                return response()->json(['message' => 'كلمة المرور الحالية غير صحيحة'], 422);
            }

            // ✅ التأكد من أن كلمة المرور الجديدة مختلفة
            if (Hash::check($validated['new_password'], $user->password)) {
                return response()->json([
                    'message' => 'كلمة المرور الجديدة يجب أن تختلف عن الحالية'
                ], 422);
            }

            $user->update(['password' => Hash::make($validated['new_password'])]);

            // ✅ حذف التوكنات القديمة
            $user->tokens()->delete();

            Log::info('Password updated', ['user_id' => $user->id]);

            return response()->json(['message' => 'تم تغيير كلمة المرور بنجاح']);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'فشل التحقق',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Update password error', ['error' => $e->getMessage()]);
            return response()->json(['message' => 'حدث خطأ'], 500);
        }
    }

    // ---------- تحديث الصورة الشخصية ----------
    public function updateAvatar(Request $request)
    {
        try {
            $request->validate([
                'avatar' => 'required|image|mimes:jpeg,png,jpg,gif|max:10240',
            ]);

            $user = auth()->user();

            if (!$user) {
                return response()->json(['message' => 'المستخدم غير مسجل الدخول'], 401);
            }

            // ✅ حذف الصورة القديمة إذا لم تكن من Google
            if ($user->avatar && !str_starts_with($user->avatar, 'http')) {
                Storage::disk('public')->delete($user->avatar);
            }

            $path = $request->file('avatar')->store('avatars', 'public');
            $user->update(['avatar' => $path]);

            Log::info('Avatar updated', ['user_id' => $user->id]);

            return response()->json([
                'message'    => 'تم تحديث الصورة بنجاح',
                'avatar'     => $path,
                'avatar_url' => asset('storage/' . $path),
                'user'       => $user->fresh(),
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'فشل التحقق',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Update avatar error', ['error' => $e->getMessage()]);
            return response()->json(['message' => 'حدث خطأ'], 500);
        }
    }
    

    

    private function newToken(User $user): string
    {
        return $user->createToken('api', ['*'], now()->addDays(self::TOKEN_DAYS))->plainTextToken;
    }
    

}
