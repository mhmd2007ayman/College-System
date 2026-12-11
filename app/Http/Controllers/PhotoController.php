<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePhotoRequest;
use App\Models\Photo;
use App\Models\Question;
use App\Services\FileStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PhotoController extends Controller
{
    public function __construct(private FileStorageService $files)
    {
    }

    public function show(Photo $photo): StreamedResponse
    {
        $this->authorize('view', $photo);

        return $this->files->photo($photo);
    }

    /** Attach an image to a question. */
    public function store(StorePhotoRequest $request, Question $question): JsonResponse
    {
        $this->authorize('create', [Photo::class, $question]);

        $photo = DB::transaction(function () use ($request, $question) {
            $photo = $this->files->storePhoto($request->file('photo'), $request->user());

            // الربط بالسؤال صراحةً (imageable_type مورفيك: App\Models\Question)
            $photo->imageable()->associate($question);

            if ($request->filled('position')) {
                $photo->position = (int) $request->validated('position');
            }

            $photo->save();

            return $photo;
        });

        return response()->json(['photo' => $photo], 201);
    }

    public function destroy(Photo $photo): JsonResponse
    {
        $this->authorize('delete', $photo);
        $this->files->deletePhoto($photo);

        return response()->json(['message' => 'تم حذف الصورة']);
    }
}