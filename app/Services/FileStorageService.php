<?php

namespace App\Services;

use App\Models\File;
use App\Models\Photo;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * All uploads go to the PRIVATE disk (storage/app/private), under a random name.
 * They are only served through FileController / PhotoController after a policy check.
 */
class FileStorageService
{
    public const DISK = 'local';

    /** Allowed extensions for documents. */
    public const MIMES = 'pdf,doc,docx,ppt,pptx,xls,xlsx,txt,zip,jpg,jpeg,png';

    /** Allowed extensions for question images. */
    public const IMAGE_MIMES = 'jpg,jpeg,png,webp';

    /** A document that lives in a unit: subject > semester > unit > files. */
    public function storeInUnit(UploadedFile $file, User $owner, Unit $unit): File
    {
        return File::create([
            'owner_id' => $owner->id,
            'unit_id' => $unit->id,
            'path' => $this->put($file, 'units/' . $unit->id, $owner),
            // Only used for display and the download header, never for the path on disk.
            'original_name' => mb_substr(basename($file->getClientOriginalName()), 0, 200),
            'mime' => $file->getMimeType() ?: 'application/octet-stream',
            'size' => $file->getSize(),
            'sha256' => hash_file('sha256', $file->getRealPath()),
        ]);
    }

    /** An image attached to another row (a question, later an option or a classroom). */
    public function storePhoto(UploadedFile $file, User $owner): Photo
    {
        return Photo::create([
            'owner_id' => $owner->id,
            'path' => $this->put($file, 'photos', $owner),
            'original_name' => mb_substr(basename($file->getClientOriginalName()), 0, 200),
            'mime' => $file->getMimeType() ?: 'application/octet-stream',
            'size' => $file->getSize(),
            'sha256' => hash_file('sha256', $file->getRealPath()),
        ]);
    }

    public function download(File $file): StreamedResponse
    {
        abort_unless(Storage::disk(self::DISK)->exists($file->path), 404);

        return Storage::disk(self::DISK)->download($file->path, $file->original_name, [
            'X-Content-Type-Options' => 'nosniff',
            'Content-Security-Policy' => "default-src 'none'; sandbox",
        ]);
    }

    public function photo(Photo $photo): StreamedResponse
    {
        abort_unless(Storage::disk(self::DISK)->exists($photo->path), 404);

        return Storage::disk(self::DISK)->download($photo->path, $photo->original_name, [
            'X-Content-Type-Options' => 'nosniff',
            'Content-Security-Policy' => "default-src 'none'; sandbox",
        ]);
    }

    public function delete(File $file): void
    {
        Storage::disk(self::DISK)->delete($file->path);
        $file->delete();
    }

    public function deletePhoto(Photo $photo): void
    {
        Storage::disk(self::DISK)->delete($photo->path);
        $photo->delete();
    }

    private function put(UploadedFile $file, string $folder, User $owner): string
    {
        // store() picks a random name and guesses the extension from the real content.
        return $file->store($folder . '/' . $owner->id, self::DISK);
    }
}
