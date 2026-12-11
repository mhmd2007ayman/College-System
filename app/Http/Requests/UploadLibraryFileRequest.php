<?php

namespace App\Http\Requests;

use App\Services\FileStorageService;
use Illuminate\Foundation\Http\FormRequest;

class UploadLibraryFileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // access control is done by route middleware and policies
    }

    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'mimes:' . FileStorageService::MIMES, 'max:20480'],
        ];
    }
}
