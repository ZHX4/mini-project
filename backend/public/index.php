<?php

declare(strict_types=1);

date_default_timezone_set('UTC');

require_once __DIR__ . '/../config/env.php';
loadEnv(__DIR__ . '/../.env');

require_once __DIR__ . '/../config/cors.php';

spl_autoload_register(function (string $class): void {
    $directories = [
        __DIR__ . '/../core',
        __DIR__ . '/../config',
        __DIR__ . '/../models',
        __DIR__ . '/../services',
        __DIR__ . '/../controllers',
        __DIR__ . '/../middleware',
    ];

    foreach ($directories as $directory) {
        $file = $directory . '/' . $class . '.php';
        if (file_exists($file)) {
            require_once $file;
            return;
        }
    }
});

$request = new Request();

try {
    $db = Database::getConnection();

    $adminModel = new AdminModel($db);
    $settingsModel = new SettingsModel($db);
    $questionModel = new QuestionModel($db);
    $attemptModel = new AttemptModel($db);
    $dashboardModel = new DashboardModel($db);

    $quizService = new QuizService($questionModel, $attemptModel, $settingsModel);

    $jwtSecret = getenv('JWT_SECRET') ?: 'dev-secret-change-me';
    $jwtExpSeconds = (int) (getenv('JWT_EXP_SECONDS') ?: 28800);

    $authController = new AuthController($adminModel, $jwtSecret, $jwtExpSeconds);
    $sessionController = new SessionController($quizService);
    $quizController = new QuizController($quizService);
    $adminQuestionController = new AdminQuestionController($questionModel);
    $adminAttemptController = new AdminAttemptController($attemptModel);
    $adminSettingsController = new AdminSettingsController($settingsModel);
    $dashboardController = new DashboardController($dashboardModel);

    $adminAuthMiddleware = new AdminAuthMiddleware($jwtSecret);

    $router = new Router();
    require_once __DIR__ . '/../routes/api.php';
    registerApiRoutes($router, [
        'authController' => $authController,
        'sessionController' => $sessionController,
        'quizController' => $quizController,
        'adminQuestionController' => $adminQuestionController,
        'adminAttemptController' => $adminAttemptController,
        'adminSettingsController' => $adminSettingsController,
        'dashboardController' => $dashboardController,
        'adminAuthMiddleware' => $adminAuthMiddleware,
    ]);

    $router->dispatch($request);
} catch (ApiException $e) {
    Response::error($e->getMessage(), $e->getStatus(), $e->getDetails());
} catch (Throwable $e) {
    $debug = (getenv('APP_DEBUG') ?: 'false') === 'true';
    $errors = $debug
        ? ['exception' => $e->getMessage(), 'trace' => $e->getTraceAsString()]
        : [];
    Response::error('Internal server error', 500, $errors);
}
