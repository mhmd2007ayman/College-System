<?php

namespace App\Http\Requests;

use App\Services\FileStorageService;
use Illuminate\Foundation\Http\FormRequest;

class StorePhotoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // access control is done by route middleware and policies
    }

    public function rules(): array
    {
        return [
            'photo' => ['required', 'image', 'mimes:' . FileStorageService::IMAGE_MIMES, 'max:10240'],
            'position' => ['nullable', 'integer', 'min:0', 'max:1000'],
        ];
    }
}
