<?php

namespace App\Support;

/**
 * Pure scoring maths, kept free of the database so it is easy to unit test.
 *
 * Choice questions use partial scoring:
 *   max(0, (correct_chosen - wrong_chosen) / total_correct) * points
 */
final class ExamScoring
{
    public static function choice(int $correctChosen, int $wrongChosen, int $totalCorrect, float $points): float
    {
        if ($totalCorrect <= 0) {
            return 0.0;
        }

        $ratio = max(0, ($correctChosen - $wrongChosen) / $totalCorrect);

        return round(min(1, $ratio) * $points, 2);
    }
}
