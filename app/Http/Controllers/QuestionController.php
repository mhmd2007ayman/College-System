<?php

namespace App\Http\Controllers;

use App\Http\Requests\QuestionRequest;
use App\Models\Question;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QuestionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $questions = Question::with('options')
            ->where('is_deleted', false)
            ->when($request->filled('type'), fn ($q) => $q->where('type', $request->type))
            ->when($request->filled('search'), fn ($q) => $q->where('body', 'like', '%' . $request->search . '%'))
            ->latest()
            ->paginate(20);

        return response()->json($questions);
    }

    public function store(QuestionRequest $request): JsonResponse
    {
        $data = $request->validated();

        $question = DB::transaction(function () use ($data) {
            $question = Question::create([
                'type' => $data['type'],
                'body' => $data['body'],
                'difficulty' => $data['difficulty'] ?? 'medium',
                'points' => $data['points'] ?? 1,
            ]);

            $this->saveOptions($question, $data['options'] ?? []);

            return $question;
        });

        return response()->json(['question' => $question->load('options')], 201);
    }

    public function update(QuestionRequest $request, Question $question): JsonResponse
    {
        $data = $request->validated();

        DB::transaction(function () use ($question, $data) {
            $question->update([
                'type' => $data['type'],
                'body' => $data['body'],
                'difficulty' => $data['difficulty'] ?? $question->difficulty,
                'points' => $data['points'] ?? $question->points,
            ]);

            $question->options()->delete();
            $this->saveOptions($question, $data['options'] ?? []);
        });

        return response()->json(['question' => $question->fresh('options')]);
    }

    public function destroy(Question $question): JsonResponse
    {
        $question->update(['is_deleted' => true]);

        return response()->json(['message' => 'تم حذف السؤال']);
    }

    private function saveOptions(Question $question, array $options): void
    {
        foreach ($options as $option) {
            $question->options()->create([
                'text' => $option['text'],
                'is_correct' => $option['is_correct'],
            ]);
        }
    }
}