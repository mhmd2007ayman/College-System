<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Laravel\Socialite\Facades\Socialite;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class AuthGoogleController extends Controller
{
    // ✅ إعادة التوجيه لصفحة Google OAuth
    public function redirectToGoogle()
    {
        try {
            return Socialite::driver('google')->stateless()->redirect();
        } catch (\Exception $e) {
            Log::error('Google redirect error', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'فشل الاتصال بخدمة Google'], 500);
        }
    }

    // ✅ معالجة الرد من Google
    public function handleGoogleCallback(Request $request)
    {
        try {
            $googleUser = Socialite::driver('google')->stateless()->user();
        } catch (\Exception $e) {
            Log::error('Google callback error', ['error' => $e->getMessage()]);
            $frontendUrl = config('app.frontend_url', 'http://localhost:3000');
            return redirect()->away($frontendUrl . '/login?error=google_auth_failed');
        }

        // ✅ التحقق من وجود البريد الإلكتروني
        if (!$googleUser->getEmail()) {
            Log::error('Google user has no email');
            $frontendUrl = config('app.frontend_url', 'http://localhost:3000');
            return redirect()->away($frontendUrl . '/login?error=no_email');
        }

        // ✅ البحث عن المستخدم الحالي
        $user = User::where('email', $googleUser->getEmail())->first();

        if ($user) {
            return $this->handleExistingUser($user, $googleUser, $request);
        }

        // ✅ مستخدم جديد - إعادة توجيه لصفحة إكمال التسجيل
        return $this->handleNewUser($googleUser, $request);
    }

    // ✅ معالجة المستخدم الموجود
    private function handleExistingUser(User $user, $googleUser, Request $request)
    {
        try {
            // ✅ تحديث بيانات Google
            $user->update([
                'google_id'     => $googleUser->getId(),
                'avatar'        => $googleUser->getAvatar(),
                'google_token'  => $googleUser->token,
                'last_login_ip' => $request->ip(),
            ]);

            // ✅ تفعيل البريد إذا لم يكن مفعلاً
            if (!$user->hasVerifiedEmail()) {
                $user->markEmailAsVerified();
            }

            // ✅ حذف التوكنات القديمة
            $user->tokens()->delete();

            // ✅ إنشاء توكن جديد
            $expiresAt = now()->addDays(7);
            $token = $user->createToken('google-auth', ['*'], $expiresAt)->plainTextToken;

            Log::info('Existing user logged in via Google', [
                'user_id' => $user->id,
                'email' => $user->email
            ]);

            $frontendUrl = config('app.frontend_url', 'http://localhost:3000');
            $redirectUrl = $frontendUrl . '/google-success?token=' . $token;

            return redirect()->away($redirectUrl);
        } catch (\Exception $e) {
            Log::error('Handle existing Google user error', ['error' => $e->getMessage()]);
            $frontendUrl = config('app.frontend_url', 'http://localhost:3000');
            return redirect()->away($frontendUrl . '/login?error=server_error');
        }
    }

    // ✅ معالجة مستخدم جديد
    private function handleNewUser($googleUser, Request $request)
    {
        try {
            // ✅ إنشاء توكن مؤقت مشفر
            $tempData = [
                'name'         => $googleUser->getName(),
                'email'        => $googleUser->getEmail(),
                'google_id'    => $googleUser->getId(),
                'avatar'       => $googleUser->getAvatar(),
                'google_token' => $googleUser->token,
                'ip'           => $request->ip(),
                'expires_at'   => now()->addMinutes(30)->timestamp,
            ];

            $tempToken = Crypt::encrypt($tempData);

            Log::info('New Google user redirecting to set password', [
                'email' => $googleUser->getEmail()
            ]);

            $frontendUrl = config('app.frontend_url', 'http://localhost:3000');
            $redirectUrl = $frontendUrl . '/set-password?temp_token=' . urlencode($tempToken);

            return redirect()->away($redirectUrl);
        } catch (\Exception $e) {
            Log::error('Handle new Google user error', ['error' => $e->getMessage()]);
            $frontendUrl = config('app.frontend_url', 'http://localhost:3000');
            return redirect()->away($frontendUrl . '/login?error=server_error');
        }
    }

    // ✅ إكمال التسجيل بعد تعيين كلمة المرور
    public function completeGoogleRegistration(Request $request)
    {
        try {
            // ✅ التحقق من البيانات المدخلة
            $validated = $request->validate([
                'temp_token'              => 'required|string',
                'password'                => ['required', 'confirmed', Rules\Password::defaults()],
                'role'                    => 'required|in:student,doctor',
                'password_confirmation'   => 'required',
            ]);

            // ✅ فك تشفير التوكن المؤقت
            try {
                $tempData = Crypt::decrypt($request->temp_token);
            } catch (\Exception $e) {
                Log::error('Failed to decrypt temp token', ['error' => $e->getMessage()]);
                return response()->json([
                    'message' => 'الرابط غير صالح أو منتهي الصلاحية.'
                ], 400);
            }

            // ✅ التحقق من انتهاء الصلاحية
            if (now()->timestamp > $tempData['expires_at']) {
                return response()->json([
                    'message' => 'انتهت صلاحية الرابط. يرجى المحاولة مرة أخرى.'
                ], 400);
            }

            // ✅ التحقق من عدم وجود البريد مسبقاً
            if (User::where('email', $tempData['email'])->exists()) {
                return response()->json([
                    'message' => 'البريد الإلكتروني مستخدم بالفعل.'
                ], 400);
            }

            // ✅ إنشاء المستخدم الجديد
            $user = User::create([
                'name'              => $tempData['name'],
                'email'             => $tempData['email'],
                'password'          => Hash::make($validated['password']),
                'role'              => $validated['role'],
                'google_id'         => $tempData['google_id'],
                'avatar'            => $tempData['avatar'],
                'google_token'      => $tempData['google_token'],
                'registration_ip'   => $tempData['ip'],
                'email_verified_at' => now(),
            ]);

            // ✅ إنشاء توكن المصادقة
            $expiresAt = now()->addDays(7);
            $token = $user->createToken('google-auth', ['*'], $expiresAt)->plainTextToken;

            Log::info('Google registration completed', [
                'user_id' => $user->id,
                'email' => $user->email,
                'role' => $user->role
            ]);

            return response()->json([
                'message'    => 'تم إنشاء الحساب بنجاح.',
                'user'       => $user->fresh(),
                'token'      => $token,
                'expires_at' => $expiresAt->toISOString(),
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => 'فشل التحقق من البيانات',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Complete Google registration error', ['error' => $e->getMessage()]);
            return response()->json([
                'message' => 'حدث خطأ أثناء إكمال التسجيل',
            ], 500);
        }
    }

    // ✅ تعيين كلمة المرور للمستخدم المسجل
    public function setPassword(Request $request)
    {
        try {
            $validated = $request->validate([
                'password' => ['required', 'confirmed', Rules\Password::defaults()],
                'role'     => 'required|in:student,doctor',
            ]);

            $user = $request->user();

            if (!$user) {
                return response()->json(['message' => 'المستخدم غير مسجل الدخول'], 401);
            }

            // ✅ التحقق من عدم وجود كلمة مرور مسبقة
            if ($user->password !== null) {
                return response()->json([
                    'message' => 'كلمة المرور معينة بالفعل. استخدم تغيير كلمة المرور.'
                ], 400);
            }

            $user->update([
                'password' => Hash::make($validated['password']),
                'role'     => $validated['role'],
            ]);

            Log::info('Password set', ['user_id' => $user->id]);

            return response()->json([
                'message' => 'تم تعيين كلمة المرور والدور بنجاح.',
                'user'    => $user->fresh(),
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => 'فشل التحقق',
                'errors'  => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Set password error', ['error' => $e->getMessage()]);
            return response()->json(['message' => 'حدث خطأ'], 500);
        }
    }

    
}