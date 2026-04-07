<?php

class AdminAttemptController
{
    public function __construct(private AttemptModel $attemptModel)
    {
    }

    public function index(Request $request): void
    {
        $limit = (int) $request->query('limit', 100);
        $attempts = $this->attemptModel->listAttempts($limit);
        Response::success($attempts, 'Attempts loaded');
    }
}
