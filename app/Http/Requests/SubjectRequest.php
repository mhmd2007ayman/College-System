<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SubjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // access control is done by route middleware and policies
    }

    public function rules(): array
    {
        $subject = $this->route('subject');

        return [
            'title' => ['required', 'string', 'max:150'],
            'code' => [
                'required', 'string', 'max:20',
                // The subjects table makes code unique on its own, so two doctors
                // cannot both use "IT" for now.
                Rule::unique('subjects', 'code')->ignore($subject?->id),
            ],
            'description' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
