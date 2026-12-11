<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // General API limit is the framework default "api" limiter; these are the stricter ones.
        RateLimiter::for('api', fn (Request $r) => Limit::perMinute(120)->by($r->user()?->id ?: $r->ip()));
        RateLimiter::for('register', fn (Request $r) => Limit::perHour(10)->by($r->ip()));
        RateLimiter::for('join-classroom', fn (Request $r) => Limit::perMinute(10)->by($r->user()->id));
        RateLimiter::for('uploads', fn (Request $r) => Limit::perMinute(20)->by($r->user()->id));
        RateLimiter::for('exam-start', fn (Request $r) => Limit::perMinute(10)->by($r->user()->id));
        RateLimiter::for('exam-answers', fn (Request $r) => Limit::perMinute(120)->by($r->user()->id));
    }
}
