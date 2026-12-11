<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SubmitAssignmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // access control is done by route middleware and policies
    }

    public function rules(): array
    {
        return [
            // نفس القائمة والحجم (50MB) اللي في AssignmentView
            'file' => ['required', 'file', 'mimes:pdf,doc,docx,zip,jpg,jpeg,png', 'max:51200'],
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'الرجاء اختيار ملف',
            'file.mimes'    => 'نوع الملف غير مدعوم (pdf, doc, docx, zip, jpg, png)',
            'file.max'      => 'حجم الملف يتجاوز 50 ميجابايت',
            'file.uploaded' => 'فشل رفع الملف، تأكد من إعدادات upload_max_filesize في php.ini',
        ];
    }
}