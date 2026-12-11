<?php

use App\Http\Controllers\AssignmentController;
use App\Http\Controllers\AttemptController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\AuthGoogleController;
use App\Http\Controllers\ClassroomContentController;
use App\Http\Controllers\ClassroomController;
use App\Http\Controllers\EnrollmentController;
use App\Http\Controllers\ExamController;
use App\Http\Controllers\FileController;
use App\Http\Controllers\ManagerController;
use App\Http\Controllers\PhotoController;
use App\Http\Controllers\QuestionController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\AuditLogController;
/*
| All routes here are prefixed with /api (see bootstrap/app.php).
| Roles: student, doctor (teacher), admin.
|
|   template    = assignments / exams        (title, description, questions, attachment)
|   publication = classroom_assignments / classroom_exams  (classroom, dates, deadline, code)
*/

// ---------------------------------------------------------------- public ----

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register'])->middleware('throttle:register');
    Route::post('login', [AuthController::class, 'login']);
    Route::post('verify-email', [AuthController::class, 'verifyEmail']);
    Route::post('resend-verification', [AuthController::class, 'resendVerification'])->middleware('throttle:register');
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('reset-password', [AuthController::class, 'resetPassword']);

    Route::get('google/redirect', [AuthGoogleController::class, 'redirectToGoogle']);
    Route::get('google/callback', [AuthGoogleController::class, 'handleGoogleCallback'])->name('google.callback');
    Route::post('complete-google-registration', [AuthGoogleController::class, 'completeGoogleRegistration']);
});

// ------------------------------------------------------------- signed in ----

Route::middleware('auth:sanctum')->group(function () {

    // Profile
    Route::prefix('user')->group(function () {
        Route::put('profile', [AuthController::class, 'updateProfile']);
        Route::put('password', [AuthController::class, 'updatePassword']);
        Route::post('avatar', [AuthController::class, 'updateAvatar']);
    });


    

Route::get('/contents/{content}/comments', [CommentController::class, 'index']);
Route::post('/contents/{content}/comments', [CommentController::class, 'store']);
Route::put('/comments/{comment}', [CommentController::class, 'update']);
Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);



    Route::prefix('auth')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
        Route::post('set-password', [AuthGoogleController::class, 'setPassword']);
    });

    // Private downloads (the policy decides who may read the file)
    Route::get('files/{file}', [FileController::class, 'show'])->name('files.show');
    Route::get('photos/{photo}', [PhotoController::class, 'show']);

    // ---------------------------------------------------------- classrooms ---
    Route::prefix('classrooms')->group(function () {
        Route::get('', [ClassroomController::class, 'index']);
        Route::post('', [ClassroomController::class, 'store'])->middleware('role:doctor,admin');

        // لازم قبل {classroom}
        Route::post('join', [ClassroomController::class, 'join'])->middleware('throttle:join-classroom');

        Route::get('{classroom}', [ClassroomController::class, 'show']);

        // PUT للتعديل العادي، POST (+ _method=PUT) للتعديل مع صورة
        Route::put('{classroom}', [ClassroomController::class, 'update'])->middleware('role:doctor,admin');
        Route::post('{classroom}', [ClassroomController::class, 'update'])->middleware('role:doctor,admin');

        Route::patch('{classroom}/settings', [ClassroomController::class, 'updateSettings'])->middleware('role:doctor,admin');
        Route::delete('{classroom}', [ClassroomController::class, 'destroy'])->middleware('role:doctor,admin');
        Route::delete('{classroom}/leave', [ClassroomController::class, 'leave']);

        // Members
        Route::get('{classroom}/members', [EnrollmentController::class, 'index']);
        Route::post('{classroom}/members', [EnrollmentController::class, 'store']);
        Route::patch('{classroom}/members/{user}', [EnrollmentController::class, 'update']);
        Route::delete('{classroom}/members/{user}', [EnrollmentController::class, 'destroy']);

        // What was sent to this classroom
        Route::get('{classroom}/contents', [ClassroomContentController::class, 'index']);
        Route::post('{classroom}/contents', [ClassroomContentController::class, 'store'])->middleware('throttle:uploads');
        Route::get('{classroom}/assignments', [AssignmentController::class, 'index']);
        Route::get('{classroom}/exams', [ExamController::class, 'classroomExams']);
    });

    Route::delete('contents/{content}', [ClassroomContentController::class, 'destroy']);

    // ------------------------------------------------------ classroom side ---
    Route::get('classroom-assignments/{publication}', [AssignmentController::class, 'show']);
    Route::get('classroom-assignments/{publication}/my-submission', [AssignmentController::class, 'mySubmission']);
    Route::post('classroom-assignments/{publication}/submit', [AssignmentController::class, 'submit'])
        ->middleware(['role:student', 'throttle:uploads']);
    Route::get('classroom-assignments/{publication}/submissions', [AssignmentController::class, 'submissions']);
    Route::patch('submissions/{submission}/grade', [AssignmentController::class, 'grade']);

    // Sitting an exam
    Route::post('exams/join', [AttemptController::class, 'join'])->middleware(['role:student', 'throttle:exam-start']);
    Route::get('my-attempts', [AttemptController::class, 'mine'])->middleware('role:student');
    Route::post('classroom-exams/{publication}/start', [AttemptController::class, 'start'])
        ->middleware(['role:student', 'throttle:exam-start']);
    Route::put('attempts/{attempt}/answers', [AttemptController::class, 'saveAnswer'])
        ->middleware(['role:student', 'throttle:exam-answers']);
    Route::post('attempts/{attempt}/submit', [AttemptController::class, 'submit'])->middleware('role:student');
    Route::post('attempts/{attempt}/events', [AttemptController::class, 'proctoringEvent'])
        ->middleware(['role:student', 'throttle:exam-answers']);
    Route::get('attempts/{attempt}/result', [AttemptController::class, 'result']);
    

    // ------------------------------------------------------------- manager ---
    Route::middleware('role:doctor,admin')->prefix('manager')->group(function () {
        Route::get('tree', [ManagerController::class, 'tree']);
        

        Route::get('audit-logs', [AuditLogController::class, 'index']);
        // subject > semester > unit
        Route::post('subjects', [ManagerController::class, 'storeSubject']);
        Route::put('subjects/{subject}', [ManagerController::class, 'updateSubject']);
        Route::delete('subjects/{subject}', [ManagerController::class, 'destroySubject']);
        Route::post('subjects/{subject}/semesters', [ManagerController::class, 'storeSemester']);
        Route::put('semesters/{semester}', [ManagerController::class, 'updateSemester']);
        Route::delete('semesters/{semester}', [ManagerController::class, 'destroySemester']);
        Route::post('semesters/{semester}/units', [ManagerController::class, 'storeUnit']);
        Route::get('units/{unit}', [ManagerController::class, 'showUnit']);
        Route::put('units/{unit}', [ManagerController::class, 'updateUnit']);
        Route::delete('units/{unit}', [ManagerController::class, 'destroyUnit']);

        // files
        Route::post('units/{unit}/files', [ManagerController::class, 'uploadFile'])->middleware('throttle:uploads');
        Route::get('library', [ManagerController::class, 'library']);
        Route::delete('files/{file}', [ManagerController::class, 'destroyFile']);

        // assignment templates and their publications
        Route::get('assignments', [ManagerController::class, 'assignments']);
        Route::post('assignments', [ManagerController::class, 'storeAssignment'])->middleware('throttle:uploads');
        Route::put('assignments/{assignment}', [ManagerController::class, 'updateAssignment'])->middleware('throttle:uploads');
        Route::delete('assignments/{assignment}', [ManagerController::class, 'destroyAssignment']);
        Route::post('assignments/{assignment}/publish', [ManagerController::class, 'publishAssignment']);
        Route::patch('publications/assignments/{publication}', [ManagerController::class, 'updatePublication']);
        Route::delete('publications/assignments/{publication}', [ManagerController::class, 'unpublish']);

        // exam templates and their sittings
        Route::get('exams', [ExamController::class, 'index']);
        Route::post('exams', [ExamController::class, 'store']);
        Route::get('exams/{exam}', [ExamController::class, 'show']);
        Route::put('exams/{exam}', [ExamController::class, 'update']);
        Route::delete('exams/{exam}', [ExamController::class, 'destroy']);
        Route::post('exams/{exam}/publish', [ExamController::class, 'publish']);
        Route::patch('publications/exams/{publication}', [ExamController::class, 'updatePublication']);
        Route::delete('publications/exams/{publication}', [ExamController::class, 'unpublish']);

        // questions
        Route::get('questions', [QuestionController::class, 'index']);
        Route::post('questions', [QuestionController::class, 'store']);
        Route::put('questions/{question}', [QuestionController::class, 'update']);
        Route::delete('questions/{question}', [QuestionController::class, 'destroy']);

        // question images
        Route::post('questions/{question}/photos', [PhotoController::class, 'store'])->middleware('throttle:uploads');
        Route::delete('photos/{photo}', [PhotoController::class, 'destroy']);
    });
});