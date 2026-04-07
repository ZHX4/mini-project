<?php

class SessionController
{
    public function __construct(private QuizService $quizService)
    {
    }

    public function start(Request $request): void
    {
        $payload = $request->body();
        Validator::requireFields($payload, ['username']);

        $result = $this->quizService->startSession((string) $payload['username']);
        Response::success($result, 'Session started', 201);
    }
}
