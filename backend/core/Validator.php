<?php

class Validator
{
    public static function requireFields(array $data, array $required): void
    {
        $missing = [];
        foreach ($required as $field) {
            if (!array_key_exists($field, $data) || $data[$field] === '' || $data[$field] === null) {
                $missing[$field] = ['This field is required'];
            }
        }

        if (!empty($missing)) {
            throw new ApiException('Validation failed', 422, $missing);
        }
    }

    public static function sanitizeText(?string $value): string
    {
        return trim(strip_tags((string) $value));
    }

    public static function validateQuestionPayload(array $data): void
    {
        self::requireFields($data, ['question_text', 'question_type', 'difficulty_level', 'answers']);

        $type = strtoupper((string) $data['question_type']);
        if (!in_array($type, ['SCQ', 'MCQ'], true)) {
            throw new ApiException('Invalid question_type. Use SCQ or MCQ', 422);
        }

        $difficulty = strtolower((string) $data['difficulty_level']);
        if (!in_array($difficulty, ['easy', 'medium', 'hard'], true)) {
            throw new ApiException('Invalid difficulty_level', 422);
        }

        if (!is_array($data['answers']) || count($data['answers']) < 2) {
            throw new ApiException('At least two answers are required', 422);
        }

        $correctCount = 0;
        foreach ($data['answers'] as $answer) {
            if (!is_array($answer) || empty(trim((string) ($answer['answer_text'] ?? '')))) {
                throw new ApiException('Each answer must include answer_text', 422);
            }
            if (!empty($answer['is_correct'])) {
                $correctCount++;
            }
        }

        if ($type === 'SCQ' && $correctCount !== 1) {
            throw new ApiException('SCQ requires exactly one correct answer', 422);
        }

        if ($type === 'MCQ' && $correctCount < 1) {
            throw new ApiException('MCQ requires at least one correct answer', 422);
        }
    }
}
