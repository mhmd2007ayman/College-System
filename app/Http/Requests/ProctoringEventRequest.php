<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use App\Services\FileStorageService;

class ProctoringEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // access control is done by route middleware and policies
    }

    public function rules(): array
    {
        return [
            'type' => ['required', 'in:tab_switch,copy,paste,fullscreen_exit,blur'],
        ];
    }
}
