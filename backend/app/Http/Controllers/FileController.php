<?php

namespace App\Http\Controllers;

use App\Models\File;
use App\Services\FileStorageService;
use Symfony\Component\HttpFoundation\StreamedResponse;

class FileController extends Controller
{
    public function __construct(private FileStorageService $files)
    {
    }

    /** Private download: the policy decides who may read it. */
    public function show(File $file): StreamedResponse
    {
        $this->authorize('view', $file);

        return $this->files->download($file);
    }
}
