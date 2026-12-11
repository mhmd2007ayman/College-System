<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/** Changing a sitting that is already published. */
class UpdateClassroomExamRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'start_at' => ['sometimes', 'date'],
            'end_at' => ['sometimes', 'date'],
            'duration_min' => ['sometimes', 'nullable', 'integer', 'min:1', 'max:600'],
            'show_answers_after' => ['sometimes', 'nullable', 'boolean'],
            'regenerate_code' => ['sometimes', 'boolean'],
        ];
    }
}
