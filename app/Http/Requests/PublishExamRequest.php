<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/** Sending an exam template into a classroom: the dates, the duration and the code belong here. */
class PublishExamRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'classroom_id' => ['required', 'integer', 'exists:classrooms,id'],
            'start_at' => ['required', 'date'],
            'end_at' => ['required', 'date', 'after:start_at'],
            'duration_min' => ['nullable', 'integer', 'min:1', 'max:600'],
            'show_answers_after' => ['nullable', 'boolean'],
        ];
    }
}
