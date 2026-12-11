<?php

namespace App\Http\Requests;

use App\Services\FileStorageService;
use Illuminate\Foundation\Http\FormRequest;

/**
 * An assignment template: no classroom and no deadline here.
 * Both are chosen when the doctor sends it to a classroom.
 */
class StoreAssignmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // access control is done by route middleware and policies
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            // The file comes from ONE source: the doctor's computer or a file already on the site.
            'file' => ['nullable', 'prohibits:file_id', 'file', 'mimes:' . FileStorageService::MIMES, 'max:20480'],
            'file_id' => ['nullable', 'prohibits:file', 'integer', 'exists:files,id'],
        ];
    }
}
