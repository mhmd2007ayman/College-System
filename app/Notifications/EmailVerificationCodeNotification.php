<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\File;

class EmailVerificationCodeNotification extends Notification
{
    use Queueable;

    protected $code;
    protected $type;

    public function __construct($code, $type = 'verification')
    {
        $this->code = $code;
        $this->type = $type;
    }

    public function via($notifiable)
    {
        return ['mail'];
    }

    public function toMail($notifiable)
    {
        $isReset = $this->type === 'reset';
        $subject = $isReset ? 'رمز استعادة كلمة المرور' : 'رمز تفعيل البريد الإلكتروني';
        $line = $isReset 
            ? 'استخدم الرمز التالي لإعادة تعيين كلمة المرور:'
            : 'استخدم الرمز التالي لتفعيل بريدك الإلكتروني:';

        $logoPath = public_path('storage/images/navbarImage.png');
        $logoBase64 = '';
        if (File::exists($logoPath)) {
            $logoData = File::get($logoPath);
            $logoBase64 = 'data:image/png;base64,' . base64_encode($logoData);
        }

        return (new MailMessage)
            ->subject($subject)
            ->greeting('مرحباً ' . $notifiable->name)
            ->line($line)
            ->action($this->code, '#')
            ->line('الرمز صالح لمدة 30 دقيقة.')
            ->salutation('مع التحية، فريق ' . config('app.name'))
            ->with('logoBase64', $logoBase64);
    }
}