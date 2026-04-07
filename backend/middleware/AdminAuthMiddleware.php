<?php

class AdminAuthMiddleware
{
    private string $secret;

    public function __construct(string $secret)
    {
        $this->secret = $secret;
    }

    public function __invoke(Request $request): void
    {
        $header = $request->header('Authorization');
        if (!$header || !str_starts_with($header, 'Bearer ')) {
            throw new ApiException('Missing bearer token', 401);
        }

        $token = substr($header, 7);
        $payload = JwtHelper::decode($token, $this->secret);

        if (($payload['role'] ?? '') !== 'admin') {
            throw new ApiException('Forbidden', 403);
        }

        $request->setAttribute('admin', $payload);
    }
}
