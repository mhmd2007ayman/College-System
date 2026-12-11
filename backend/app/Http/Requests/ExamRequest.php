<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * An exam template: title, description and the questions.
 * The dates, the duration and the access code are set when it is sent to a classroom.
 */
class ExamRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // access control is done by route middleware and policies
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:5000'],
            'subject' => ['nullable', 'string', 'max:150'],
            'grade_level' => ['nullable', 'string', 'max:100'],
            'shuffle' => ['nullable', 'boolean'],
            'show_answers_after' => ['nullable', 'boolean'],
            'questions' => ['required', 'array', 'min:1', 'max:200'],
            'questions.*.question_id' => ['required', 'integer', 'distinct', 'exists:questions,id'],
            'questions.*.points' => ['nullable', 'numeric', 'min:0', 'max:999'],
        ];
    }
}
