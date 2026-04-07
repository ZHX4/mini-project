<?php

class QuestionModel
{
    public function __construct(private PDO $db)
    {
    }

    public function listAll(): array
    {
        $stmt = $this->db->query(
            'SELECT q.id, q.category_id, q.question_text, q.question_type, q.difficulty_level, q.is_active,
                    c.name AS category_name
             FROM questions q
             LEFT JOIN categories c ON c.id = q.category_id
             ORDER BY q.id DESC'
        );
        $questions = $stmt->fetchAll();

        if (empty($questions)) {
            return [];
        }

        $ids = array_column($questions, 'id');
        $answersByQuestion = $this->getAnswersByQuestionIds($ids);

        foreach ($questions as &$question) {
            $question['answers'] = $answersByQuestion[$question['id']] ?? [];
        }

        return $questions;
    }

    public function getRandomActiveQuestions(int $limit): array
    {
        $limit = max(1, $limit);
        $stmt = $this->db->prepare(
            'SELECT q.id, q.category_id, q.question_text, q.question_type, q.difficulty_level
             FROM questions q
             WHERE q.is_active = 1
             ORDER BY RAND()
             LIMIT :limit'
        );
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();

        $questions = $stmt->fetchAll();
        if (empty($questions)) {
            return [];
        }

        $ids = array_column($questions, 'id');
        $answersByQuestion = $this->getAnswersByQuestionIds($ids);
        foreach ($questions as &$question) {
            $question['answers'] = $answersByQuestion[$question['id']] ?? [];
        }

        return $questions;
    }

    public function create(array $data): int
    {
        $this->db->beginTransaction();

        try {
            $stmt = $this->db->prepare(
                'INSERT INTO questions (category_id, question_text, question_type, difficulty_level, is_active)
                 VALUES (:category_id, :question_text, :question_type, :difficulty_level, 1)'
            );
            $stmt->execute([
                'category_id' => $data['category_id'] ?: null,
                'question_text' => $data['question_text'],
                'question_type' => strtoupper($data['question_type']),
                'difficulty_level' => strtolower($data['difficulty_level']),
            ]);

            $questionId = (int) $this->db->lastInsertId();
            $this->insertAnswers($questionId, $data['answers']);

            $this->db->commit();
            return $questionId;
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function update(int $id, array $data): void
    {
        $this->db->beginTransaction();

        try {
            $stmt = $this->db->prepare(
                'UPDATE questions
                 SET category_id = :category_id,
                     question_text = :question_text,
                     question_type = :question_type,
                     difficulty_level = :difficulty_level,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = :id'
            );
            $stmt->execute([
                'id' => $id,
                'category_id' => $data['category_id'] ?: null,
                'question_text' => $data['question_text'],
                'question_type' => strtoupper($data['question_type']),
                'difficulty_level' => strtolower($data['difficulty_level']),
            ]);

            $delete = $this->db->prepare('DELETE FROM answers WHERE question_id = :question_id');
            $delete->execute(['question_id' => $id]);

            $this->insertAnswers($id, $data['answers']);

            $this->db->commit();
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    public function softDelete(int $id): void
    {
        $stmt = $this->db->prepare('UPDATE questions SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = :id');
        $stmt->execute(['id' => $id]);
    }

    public function getCorrectAnswerIds(int $questionId): array
    {
        $stmt = $this->db->prepare('SELECT id FROM answers WHERE question_id = :question_id AND is_correct = 1 ORDER BY id ASC');
        $stmt->execute(['question_id' => $questionId]);

        return array_map('intval', array_column($stmt->fetchAll(), 'id'));
    }

    private function getAnswersByQuestionIds(array $questionIds): array
    {
        if (empty($questionIds)) {
            return [];
        }

        $placeholders = implode(',', array_fill(0, count($questionIds), '?'));
        $stmt = $this->db->prepare(
            "SELECT id, question_id, answer_text, is_correct, display_order
             FROM answers
             WHERE question_id IN ({$placeholders})
             ORDER BY question_id ASC, display_order ASC"
        );
        $stmt->execute($questionIds);
        $rows = $stmt->fetchAll();

        $grouped = [];
        foreach ($rows as $row) {
            $qid = (int) $row['question_id'];
            $grouped[$qid][] = [
                'id' => (int) $row['id'],
                'answer_text' => $row['answer_text'],
                'is_correct' => (int) $row['is_correct'],
                'display_order' => (int) $row['display_order'],
            ];
        }

        return $grouped;
    }

    private function insertAnswers(int $questionId, array $answers): void
    {
        $stmt = $this->db->prepare(
            'INSERT INTO answers (question_id, answer_text, is_correct, display_order)
             VALUES (:question_id, :answer_text, :is_correct, :display_order)'
        );

        $order = 1;
        foreach ($answers as $answer) {
            $stmt->execute([
                'question_id' => $questionId,
                'answer_text' => Validator::sanitizeText((string) ($answer['answer_text'] ?? '')),
                'is_correct' => !empty($answer['is_correct']) ? 1 : 0,
                'display_order' => $order,
            ]);
            $order++;
        }
    }
}
