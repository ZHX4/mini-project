<?php

class QuizController
{
    public function __construct(private QuizService $quizService)
    {
    }

    public function random(Request $request): void
    {
        $attemptId = (int) $request->query('attemptId', 0);
        $sessionToken = (string) $request->query('sessionToken', '');

        if ($attemptId <= 0 || $sessionToken === '') {
            throw new ApiException('attemptId and sessionToken are required', 422);
        }

        $data = $this->quizService->getQuestions($attemptId, $sessionToken);
        Response::success($data, 'Questions loaded');
    }

    public function submit(Request $request): void
    {
        $payload = $request->body();
        Validator::requireFields($payload, ['attempt_id', 'session_token', 'answers']);

        $attemptId = (int) $payload['attempt_id'];
        $sessionToken = (string) $payload['session_token'];
        $answers = is_array($payload['answers']) ? $payload['answers'] : [];

        $data = $this->quizService->submit($attemptId, $sessionToken, $answers);
        Response::success($data, 'Quiz submitted');
    }

    public function results(Request $request, array $params): void
    {
        $attemptId = (int) ($params['attemptId'] ?? 0);
        if ($attemptId <= 0) {
            throw new ApiException('Invalid attempt id', 422);
        }

        $data = $this->quizService->getResult($attemptId);
        Response::success($data, 'Result loaded');
    }
}
