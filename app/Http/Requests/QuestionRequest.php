<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use App\Services\FileStorageService;

class QuestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // access control is done by route middleware and policies
    }

    public function rules(): array
    {
        return [
            'type' => ['required', 'in:single,multi,tf,essay'],
            'body' => ['required', 'string', 'max:5000'],
            'difficulty' => ['nullable', 'in:easy,medium,hard'],
            'points' => ['nullable', 'numeric', 'min:0', 'max:999'],
            'options' => ['required_unless:type,essay', 'array', 'max:10'],
            'options.*.text' => ['required', 'string', 'max:500'],
            'options.*.is_correct' => ['required', 'boolean'],
        ];
    }
}
