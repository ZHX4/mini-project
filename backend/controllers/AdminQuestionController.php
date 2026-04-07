<?php

class AdminQuestionController
{
    public function __construct(private QuestionModel $questionModel)
    {
    }

    public function index(Request $request): void
    {
        $questions = $this->questionModel->listAll();
        Response::success($questions, 'Questions loaded');
    }

    public function store(Request $request): void
    {
        $payload = $request->body();
        Validator::validateQuestionPayload($payload);

        $payload['question_text'] = Validator::sanitizeText((string) $payload['question_text']);
        $payload['category_id'] = isset($payload['category_id']) ? (int) $payload['category_id'] : null;

        $questionId = $this->questionModel->create($payload);
        Response::success(['question_id' => $questionId], 'Question created', 201);
    }

    public function update(Request $request, array $params): void
    {
        $questionId = (int) ($params['id'] ?? 0);
        if ($questionId <= 0) {
            throw new ApiException('Invalid question id', 422);
        }

        $payload = $request->body();
        Validator::validateQuestionPayload($payload);

        $payload['question_text'] = Validator::sanitizeText((string) $payload['question_text']);
        $payload['category_id'] = isset($payload['category_id']) ? (int) $payload['category_id'] : null;

        $this->questionModel->update($questionId, $payload);
        Response::success(['question_id' => $questionId], 'Question updated');
    }

    public function delete(Request $request, array $params): void
    {
        $questionId = (int) ($params['id'] ?? 0);
        if ($questionId <= 0) {
            throw new ApiException('Invalid question id', 422);
        }

        $this->questionModel->softDelete($questionId);
        Response::success(['question_id' => $questionId], 'Question deleted');
    }
}
