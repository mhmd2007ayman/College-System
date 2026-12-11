<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/** Sending a template into a classroom: this is where the deadline is decided. */
class PublishAssignmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'classroom_id' => ['required', 'integer', 'exists:classrooms,id'],
            'due_at' => ['nullable', 'date'],
            'max_grade' => ['nullable', 'integer', 'min:1', 'max:1000'],
        ];
    }
}
