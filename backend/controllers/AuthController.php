<?php

class AuthController
{
    public function __construct(private AdminModel $adminModel, private string $jwtSecret, private int $jwtExpSeconds)
    {
    }

    public function login(Request $request): void
    {
        $payload = $request->body();
        Validator::requireFields($payload, ['username', 'password']);

        $username = Validator::sanitizeText((string) $payload['username']);
        $password = (string) $payload['password'];

        $admin = $this->adminModel->findByUsername($username);
        if (!$admin || !password_verify($password, $admin['password_hash'])) {
            throw new ApiException('Invalid username or password', 401);
        }

        $token = JwtHelper::encode([
            'sub' => (int) $admin['id'],
            'username' => $admin['username'],
            'role' => 'admin',
            'name' => $admin['full_name'],
        ], $this->jwtSecret, $this->jwtExpSeconds);

        Response::success([
            'token' => $token,
            'expires_in' => $this->jwtExpSeconds,
            'admin' => [
                'id' => (int) $admin['id'],
                'username' => $admin['username'],
                'full_name' => $admin['full_name'],
            ],
        ], 'Login successful');
    }

    public function logout(Request $request): void
    {
        Response::success(null, 'Logout successful');
    }
}
