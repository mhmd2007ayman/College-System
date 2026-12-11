<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class GradeSubmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // access control is done by route middleware and policies
    }

    public function rules(): array
    {
        return [
            // The real ceiling is the publication's max_grade; checked in SubmissionService.
            'grade' => ['required', 'integer', 'min:0', 'max:1000'],
            'feedback' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
