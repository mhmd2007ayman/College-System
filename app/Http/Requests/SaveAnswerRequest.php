<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use App\Services\FileStorageService;

class SaveAnswerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // access control is done by route middleware and policies
    }

    public function rules(): array
    {
        return [
            'question_id' => ['required', 'integer'],
            'option_ids' => ['nullable', 'array', 'max:10'],
            'option_ids.*' => ['integer'],
            'text_answer' => ['nullable', 'string', 'max:10000'],
        ];
    }
}
