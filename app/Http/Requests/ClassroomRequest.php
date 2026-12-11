<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ClassroomRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // access control is done by route middleware and policies
    }

    public function rules(): array
    {
        return [
            'name'        => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:2000'],
            'section'     => ['nullable', 'string', 'max:50'],
            'semester'    => ['nullable', 'string', 'max:50'],
            'level'       => ['nullable', 'string', 'max:50'],
            'icon'        => ['nullable', 'string', 'max:50'],
            'image'       => ['nullable', 'image', 'mimes:jpg,jpeg,png,gif', 'max:5120'],

            'add_comments' => ['sometimes', 'boolean'],
            'add_contents' => ['sometimes', 'boolean'],

            'students'     => ['sometimes', 'array', 'max:200'],
            'students.*'   => ['required', 'email', 'max:255'],
            'assistants'   => ['sometimes', 'array', 'max:50'],
            'assistants.*' => ['required', 'email', 'max:255'],
        ];
    }

    /** مع multipart الـ boolean بييجي كنص ("true"/"0")، فنحوله قبل التحقق. */
    protected function prepareForValidation(): void
    {
        foreach (['add_comments', 'add_contents'] as $key) {
            if ($this->has($key)) {
                $this->merge([
                    $key => filter_var($this->input($key), FILTER_VALIDATE_BOOLEAN),
                ]);
            }
        }
    }
}
