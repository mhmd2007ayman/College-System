<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/** Changing the deadline or the max grade of an assignment already sent. */
class UpdateClassroomAssignmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'due_at' => ['sometimes', 'nullable', 'date'],
            'max_grade' => ['sometimes', 'nullable', 'integer', 'min:1', 'max:1000'],
        ];
    }
}
