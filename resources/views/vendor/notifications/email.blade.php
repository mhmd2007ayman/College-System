<!-- @component('mail::message')
{{-- Greeting --}}
@if (! empty($greeting))
# {{ $greeting }}
@else
@if ($level === 'error')
# @lang('Whoops!')
@else
# @lang('مرحباً!')
@endif
@endif

{{-- Intro Lines --}}
@foreach ($introLines as $line)
{{ $line }}
@endforeach

{{-- Action (كود التحقق) --}}
@isset($actionText)
@component('mail::panel')
<div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #2d3748; text-align: center; margin: 20px 0;">
    {{ $actionText }}
</div>
@endcomponent
@endisset

{{-- Outro Lines --}}
@foreach ($outroLines as $line)
{{ $line }}
@endforeach

{{-- Salutation --}}
@if (! empty($salutation))
{{ $salutation }}
@else
@lang('Regards'),<br>
{{ config('app.name') }}
@endif

{{-- Subcopy --}}
@isset($actionText)
@slot('subcopy')
@lang(
    "إذا كنت تواجه مشكلة في إدخال الرمز، يمكنك نسخه يدوياً: \":actionText\"",
    [
        'actionText' => $actionText,
    ]
) <span class="break-all">[{{ $actionText }}]</span>
@endslot
@endisset
@endcomponent -->

@component('mail::message')
{{-- Greeting --}}
@if (! empty($greeting))
# {{ $greeting }}
@else
@if ($level === 'error')
# @lang('عذراً!')
@else
# @lang('مرحباً بك في جامعة بني سويف التكنولوجية')
@endif
@endif

{{-- Logo Image (Base64) --}}
@if (!empty($logoBase64))
<div style="text-align: center; margin-bottom: 25px;">
    <img src="{{ $logoBase64 }}" alt="جامعة بني سويف التكنولوجية" style="max-height: 70px; width: auto;">
</div>
@endif

{{-- Intro Lines --}}
@foreach ($introLines as $line)
{{ $line }}
@endforeach

{{-- Code Box --}}
@isset($actionText)
@component('mail::panel', ['bg' => '#0A2E5C'])
<div style="font-size: 36px; font-weight: bold; letter-spacing: 10px; color: #C9A03D; text-align: center; margin: 20px 0; font-family: 'Courier New', monospace;">
    {{ $actionText }}
</div>
@endcomponent
@endisset

{{-- Outro Lines --}}
@foreach ($outroLines as $line)
{{ $line }}
@endforeach

{{-- Salutation --}}
@if (! empty($salutation))
{{ $salutation }}
@else
@lang('مع أطيب التحيات'),<br>
{{ config('app.name', 'جامعة بني سويف التكنولوجية') }}
@endif

{{-- Subcopy --}}
@isset($actionText)
@slot('subcopy')
@lang(
    "إذا كنت تواجه مشكلة في إدخال الرمز، يمكنك نسخه يدوياً: \":actionText\"",
    [
        'actionText' => $actionText,
    ]
) <span class="break-all" style="color: #C9A03D;">[{{ $actionText }}]</span>
@endslot
@endisset
@endcomponent