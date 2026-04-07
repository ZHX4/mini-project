<?php

class QuizService
{
    public function __construct(
        private QuestionModel $questionModel,
        private AttemptModel $attemptModel,
        private SettingsModel $settingsModel
    ) {
    }

    public function startSession(string $username): array
    {
        $username = Validator::sanitizeText($username);
        if (strlen($username) < 2 || strlen($username) > 50) {
            throw new ApiException('Username must be between 2 and 50 characters', 422);
        }

        $settings = $this->settingsModel->getAll();
        $questionCount = max(1, (int) ($settings['questions_per_quiz'] ?? 15));
        $timerEnabled = ((int) ($settings['timer_enabled'] ?? 1)) === 1;
        $timerMinutes = max(1, (int) ($settings['timer_minutes'] ?? 20));
        $timerSeconds = $timerEnabled ? $timerMinutes * 60 : 0;

        $questions = $this->questionModel->getRandomActiveQuestions($questionCount);
        if (count($questions) < 1) {
            throw new ApiException('No active questions available', 404);
        }

        $selectedQuestions = array_slice($questions, 0, min($questionCount, count($questions)));
        $actualQuestionCount = count($selectedQuestions);

        $attemptId = $this->attemptModel->createAttempt(
            $username,
            $actualQuestionCount,
            $timerSeconds,
            [
                'questions_per_quiz' => $actualQuestionCount,
                'timer_enabled' => $timerEnabled ? 1 : 0,
                'timer_minutes' => $timerMinutes,
            ]
        );

        $attemptQuestions = [];
        $order = 1;
        foreach ($selectedQuestions as $question) {
            $optionIds = array_map(fn($a) => (int) $a['id'], $question['answers']);
            shuffle($optionIds);

            $attemptQuestions[] = [
                'question_id' => (int) $question['id'],
                'question_order' => $order,
                'option_order' => $optionIds,
            ];
            $order++;
        }

        $this->attemptModel->saveAttemptQuestions($attemptId, $attemptQuestions);

        $sessionToken = bin2hex(random_bytes(24));
        $expiresAt = $timerEnabled
            ? gmdate('Y-m-d H:i:s', time() + $timerSeconds)
            : gmdate('Y-m-d H:i:s', time() + (2 * 60 * 60));

        $this->attemptModel->createSession($attemptId, $username, $sessionToken, $expiresAt);

        return [
            'attempt_id' => $attemptId,
            'username' => $username,
            'session_token' => $sessionToken,
            'total_questions' => $actualQuestionCount,
            'timer_seconds' => $timerSeconds,
            'expires_at' => gmdate('c', strtotime($expiresAt)),
        ];
    }

    public function getQuestions(int $attemptId, string $sessionToken): array
    {
        $session = $this->attemptModel->getActiveSession($attemptId, $sessionToken);
        if (!$session) {
            throw new ApiException('Session expired or invalid', 401);
        }

        $questions = $this->attemptModel->getAttemptQuestionsWithAnswers($attemptId);
        $now = time();
        $expiresAt = strtotime((string) $session['expires_at']);

        $safeQuestions = array_map(function (array $question): array {
            $answersById = [];
            foreach ($question['answers'] as $answer) {
                $answersById[(int) $answer['id']] = [
                    'id' => (int) $answer['id'],
                    'answer_text' => $answer['answer_text'],
                ];
            }

            $options = [];
            foreach ($question['option_order'] as $optionId) {
                if (isset($answersById[$optionId])) {
                    $options[] = $answersById[$optionId];
                }
            }

            return [
                'question_id' => (int) $question['question_id'],
                'question_order' => (int) $question['question_order'],
                'question_text' => $question['question_text'],
                'question_type' => $question['question_type'],
                'difficulty_level' => $question['difficulty_level'],
                'category_name' => $question['category_name'],
                'options' => $options,
            ];
        }, $questions);

        return [
            'attempt_id' => $attemptId,
            'questions' => $safeQuestions,
            'seconds_remaining' => max(0, $expiresAt - $now),
        ];
    }

    public function submit(int $attemptId, string $sessionToken, array $answers): array
    {
        $session = $this->attemptModel->getSession($attemptId, $sessionToken);
        if (!$session) {
            throw new ApiException('Session not found', 404);
        }

        if ((int) $session['is_active'] !== 1) {
            throw new ApiException('This session is no longer active', 409);
        }

        $questions = $this->attemptModel->getAttemptQuestionsWithAnswers($attemptId);
        if (empty($questions)) {
            throw new ApiException('No questions were assigned to this attempt', 404);
        }

        $indexedAnswers = [];
        foreach ($answers as $answer) {
            $qid = (int) ($answer['question_id'] ?? 0);
            if ($qid <= 0) {
                continue;
            }
            $selected = $answer['selected_answer_ids'] ?? [];
            $selected = is_array($selected) ? $selected : [];
            $indexedAnswers[$qid] = array_values(array_unique(array_map('intval', $selected)));
        }

        $scorePoints = 0.0;
        $maxPoints = 0.0;

        foreach ($questions as $question) {
            $questionId = (int) $question['question_id'];
            $questionType = strtoupper((string) $question['question_type']);
            $selectedIds = $indexedAnswers[$questionId] ?? [];

            $correctIds = array_values(array_map(
                fn($a) => (int) $a['id'],
                array_filter($question['answers'], fn($a) => (int) $a['is_correct'] === 1)
            ));
            sort($correctIds);

            $optionOrder = array_map('intval', $question['option_order']);
            $earned = $this->scoreQuestion($questionType, $selectedIds, $correctIds);
            $isCorrect = abs($earned - 1.0) < 0.0001;

            $this->attemptModel->upsertAttemptAnswer(
                $attemptId,
                $questionId,
                $selectedIds,
                $correctIds,
                $optionOrder,
                $earned,
                $isCorrect
            );

            $scorePoints += $earned;
            $maxPoints += 1.0;
        }

        $isTimedOut = strtotime((string) $session['expires_at']) <= time();
        $status = $isTimedOut ? 'timed_out' : 'submitted';
        $this->attemptModel->finalizeAttempt($attemptId, $scorePoints, $maxPoints, $status);
        $this->attemptModel->deactivateSession($attemptId);

        $scorePercent = $maxPoints > 0 ? round(($scorePoints / $maxPoints) * 100, 2) : 0.0;

        return [
            'attempt_id' => $attemptId,
            'score_points' => round($scorePoints, 2),
            'max_points' => round($maxPoints, 2),
            'score_percent' => $scorePercent,
            'status' => $status,
        ];
    }

    public function getResult(int $attemptId): array
    {
        $result = $this->attemptModel->getResult($attemptId);
        if (!$result) {
            throw new ApiException('Result not found', 404);
        }

        return $result;
    }

    private function scoreQuestion(string $questionType, array $selectedIds, array $correctIds): float
    {
        $selectedIds = array_values(array_unique(array_map('intval', $selectedIds)));
        sort($selectedIds);

        if ($questionType === 'SCQ') {
            if (count($selectedIds) !== 1 || count($correctIds) !== 1) {
                return 0.0;
            }
            return ($selectedIds[0] === $correctIds[0]) ? 1.0 : 0.0;
        }

        if (empty($correctIds)) {
            return 0.0;
        }

        $correctSet = array_flip($correctIds);
        $tp = 0;
        $fp = 0;
        foreach ($selectedIds as $id) {
            if (isset($correctSet[$id])) {
                $tp++;
            } else {
                $fp++;
            }
        }

        $score = ($tp - $fp) / count($correctIds);
        $score = max(0.0, min(1.0, $score));
        return round($score, 2);
    }
}
