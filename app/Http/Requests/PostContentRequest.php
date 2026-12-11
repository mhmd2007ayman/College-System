<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use App\Services\FileStorageService;

class PostContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // access control is done by route middleware and policies
    }

    public function rules(): array
    {
        return [
            'content' => ['required', 'string', 'max:5000'],
            'style' => ['nullable', 'string', 'max:50'],
            'file' => ['nullable', 'file', 'mimes:' . FileStorageService::MIMES, 'max:20480'],
        ];
    }
}
