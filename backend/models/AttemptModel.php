<?php

class AttemptModel
{
    public function __construct(private PDO $db)
    {
    }

    public function createAttempt(string $username, int $totalQuestions, int $timerSeconds, array $settingsSnapshot): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO attempts (username, total_questions, max_points, timer_seconds, settings_snapshot)
             VALUES (:username, :total_questions, :max_points, :timer_seconds, :settings_snapshot)'
        );
        $stmt->execute([
            'username' => $username,
            'total_questions' => $totalQuestions,
            'max_points' => (float) $totalQuestions,
            'timer_seconds' => $timerSeconds,
            'settings_snapshot' => json_encode($settingsSnapshot),
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function createSession(int $attemptId, string $username, string $sessionToken, string $expiresAt): void
    {
        $stmt = $this->db->prepare(
            'INSERT INTO user_sessions (attempt_id, username, session_token, expires_at, is_active)
             VALUES (:attempt_id, :username, :session_token, :expires_at, 1)'
        );
        $stmt->execute([
            'attempt_id' => $attemptId,
            'username' => $username,
            'session_token' => $sessionToken,
            'expires_at' => $expiresAt,
        ]);
    }

    public function getSession(int $attemptId, string $sessionToken): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT s.*, a.timer_seconds, a.started_at, a.status
             FROM user_sessions s
             INNER JOIN attempts a ON a.id = s.attempt_id
             WHERE s.attempt_id = :attempt_id AND s.session_token = :session_token
             LIMIT 1'
        );
        $stmt->execute([
            'attempt_id' => $attemptId,
            'session_token' => $sessionToken,
        ]);

        $session = $stmt->fetch();
        return $session ?: null;
    }

    public function getActiveSession(int $attemptId, string $sessionToken): ?array
    {
        $session = $this->getSession($attemptId, $sessionToken);
        if (!$session) {
            return null;
        }

        $isExpired = strtotime((string) $session['expires_at']) <= time();
        $isInactive = (int) $session['is_active'] !== 1;
        if ($isExpired || $isInactive) {
            return null;
        }

        return $session;
    }

    public function deactivateSession(int $attemptId): void
    {
        $stmt = $this->db->prepare('UPDATE user_sessions SET is_active = 0 WHERE attempt_id = :attempt_id');
        $stmt->execute(['attempt_id' => $attemptId]);
    }

    public function saveAttemptQuestions(int $attemptId, array $attemptQuestions): void
    {
        $stmt = $this->db->prepare(
            'INSERT INTO attempt_questions (attempt_id, question_id, question_order, option_order)
             VALUES (:attempt_id, :question_id, :question_order, :option_order)'
        );

        foreach ($attemptQuestions as $row) {
            $stmt->execute([
                'attempt_id' => $attemptId,
                'question_id' => $row['question_id'],
                'question_order' => $row['question_order'],
                'option_order' => json_encode($row['option_order']),
            ]);
        }
    }

    public function getAttemptQuestionsWithAnswers(int $attemptId): array
    {
        $stmt = $this->db->prepare(
            'SELECT aq.question_id, aq.question_order, aq.option_order,
                    q.question_text, q.question_type, q.difficulty_level, q.category_id,
                    c.name AS category_name
             FROM attempt_questions aq
             INNER JOIN questions q ON q.id = aq.question_id
             LEFT JOIN categories c ON c.id = q.category_id
             WHERE aq.attempt_id = :attempt_id
             ORDER BY aq.question_order ASC'
        );
        $stmt->execute(['attempt_id' => $attemptId]);
        $questions = $stmt->fetchAll();

        if (empty($questions)) {
            return [];
        }

        $questionIds = array_map(fn($q) => (int) $q['question_id'], $questions);
        $placeholders = implode(',', array_fill(0, count($questionIds), '?'));
        $answersStmt = $this->db->prepare(
            "SELECT id, question_id, answer_text, is_correct, display_order
             FROM answers
             WHERE question_id IN ({$placeholders})
             ORDER BY question_id ASC, display_order ASC"
        );
        $answersStmt->execute($questionIds);
        $answerRows = $answersStmt->fetchAll();

        $answersByQuestion = [];
        foreach ($answerRows as $answer) {
            $qid = (int) $answer['question_id'];
            $answersByQuestion[$qid][] = [
                'id' => (int) $answer['id'],
                'answer_text' => $answer['answer_text'],
                'is_correct' => (int) $answer['is_correct'],
                'display_order' => (int) $answer['display_order'],
            ];
        }

        foreach ($questions as &$question) {
            $qid = (int) $question['question_id'];
            $question['option_order'] = json_decode((string) $question['option_order'], true) ?: [];
            $question['answers'] = $answersByQuestion[$qid] ?? [];
        }

        return $questions;
    }

    public function upsertAttemptAnswer(
        int $attemptId,
        int $questionId,
        array $selectedAnswerIds,
        array $correctAnswerIds,
        array $optionOrder,
        float $earnedPoints,
        bool $isCorrect
    ): void {
        $stmt = $this->db->prepare(
            'INSERT INTO attempt_answers
                (attempt_id, question_id, selected_answer_ids, correct_answer_ids, option_order, earned_points, max_points, is_correct, answered_at)
             VALUES
                (:attempt_id, :question_id, :selected_answer_ids, :correct_answer_ids, :option_order, :earned_points, 1, :is_correct, CURRENT_TIMESTAMP)
             ON DUPLICATE KEY UPDATE
                selected_answer_ids = VALUES(selected_answer_ids),
                correct_answer_ids = VALUES(correct_answer_ids),
                option_order = VALUES(option_order),
                earned_points = VALUES(earned_points),
                is_correct = VALUES(is_correct),
                answered_at = CURRENT_TIMESTAMP'
        );

        $stmt->execute([
            'attempt_id' => $attemptId,
            'question_id' => $questionId,
            'selected_answer_ids' => json_encode(array_values($selectedAnswerIds)),
            'correct_answer_ids' => json_encode(array_values($correctAnswerIds)),
            'option_order' => json_encode(array_values($optionOrder)),
            'earned_points' => $earnedPoints,
            'is_correct' => $isCorrect ? 1 : 0,
        ]);
    }

    public function finalizeAttempt(int $attemptId, float $scorePoints, float $maxPoints, string $status = 'submitted'): void
    {
        $stmt = $this->db->prepare(
            'UPDATE attempts
             SET score_points = :score_points,
                 max_points = :max_points,
                 score_percent = :score_percent,
                 submitted_at = CURRENT_TIMESTAMP,
                 duration_seconds = TIMESTAMPDIFF(SECOND, started_at, CURRENT_TIMESTAMP),
                 status = :status
             WHERE id = :attempt_id'
        );
        $percent = $maxPoints > 0 ? round(($scorePoints / $maxPoints) * 100, 2) : 0.0;
        $stmt->execute([
            'attempt_id' => $attemptId,
            'score_points' => $scorePoints,
            'max_points' => $maxPoints,
            'score_percent' => $percent,
            'status' => $status,
        ]);
    }

    public function getResult(int $attemptId): ?array
    {
        $attemptStmt = $this->db->prepare(
            'SELECT id, username, total_questions, max_points, score_points, score_percent, started_at, submitted_at, duration_seconds, status
             FROM attempts
             WHERE id = :attempt_id
             LIMIT 1'
        );
        $attemptStmt->execute(['attempt_id' => $attemptId]);
        $attempt = $attemptStmt->fetch();

        if (!$attempt) {
            return null;
        }

        $answersStmt = $this->db->prepare(
            'SELECT aa.question_id, aa.selected_answer_ids, aa.correct_answer_ids, aa.earned_points, aa.max_points, aa.is_correct,
                    q.question_text, q.question_type, q.difficulty_level, c.name AS category_name,
                    aq.question_order
             FROM attempt_answers aa
             INNER JOIN questions q ON q.id = aa.question_id
             LEFT JOIN categories c ON c.id = q.category_id
             LEFT JOIN attempt_questions aq ON aq.attempt_id = aa.attempt_id AND aq.question_id = aa.question_id
             WHERE aa.attempt_id = :attempt_id
             ORDER BY aq.question_order ASC, aa.question_id ASC'
        );
        $answersStmt->execute(['attempt_id' => $attemptId]);
        $answers = $answersStmt->fetchAll();

        $questionIds = array_values(array_unique(array_map(fn($row) => (int) $row['question_id'], $answers)));
        $answerTextByQuestion = [];

        if (!empty($questionIds)) {
            $placeholders = implode(',', array_fill(0, count($questionIds), '?'));
            $allAnswerStmt = $this->db->prepare(
                "SELECT id, question_id, answer_text
                 FROM answers
                 WHERE question_id IN ({$placeholders})"
            );
            $allAnswerStmt->execute($questionIds);
            foreach ($allAnswerStmt->fetchAll() as $answerRow) {
                $qid = (int) $answerRow['question_id'];
                $aid = (int) $answerRow['id'];
                $answerTextByQuestion[$qid][$aid] = $answerRow['answer_text'];
            }
        }

        return [
            'attempt' => $attempt,
            'answers' => array_map(function (array $row) use ($answerTextByQuestion): array {
                $row['selected_answer_ids'] = json_decode((string) $row['selected_answer_ids'], true) ?: [];
                $row['correct_answer_ids'] = json_decode((string) $row['correct_answer_ids'], true) ?: [];

                $qid = (int) $row['question_id'];
                $texts = $answerTextByQuestion[$qid] ?? [];

                $row['selected_answer_texts'] = array_values(array_map(
                    fn($id) => $texts[(int) $id] ?? "Answer #{$id}",
                    $row['selected_answer_ids']
                ));
                $row['correct_answer_texts'] = array_values(array_map(
                    fn($id) => $texts[(int) $id] ?? "Answer #{$id}",
                    $row['correct_answer_ids']
                ));

                return $row;
            }, $answers),
        ];
    }

    public function listAttempts(int $limit = 100): array
    {
        $limit = max(1, min($limit, 500));
        $stmt = $this->db->prepare(
            'SELECT id, username, total_questions, score_points, max_points, score_percent, started_at, submitted_at, duration_seconds, status
             FROM attempts
             ORDER BY started_at DESC
             LIMIT :limit'
        );
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }
}
