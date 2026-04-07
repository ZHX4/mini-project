<?php

function registerApiRoutes(Router $router, array $deps): void
{
    $authController = $deps['authController'];
    $sessionController = $deps['sessionController'];
    $quizController = $deps['quizController'];
    $adminQuestionController = $deps['adminQuestionController'];
    $adminAttemptController = $deps['adminAttemptController'];
    $adminSettingsController = $deps['adminSettingsController'];
    $dashboardController = $deps['dashboardController'];
    $adminAuthMiddleware = $deps['adminAuthMiddleware'];

    $adminMiddlewareStack = [$adminAuthMiddleware];

    $router->post('/api/auth/login', fn(Request $request, array $params) => $authController->login($request));
    $router->post('/api/auth/logout', fn(Request $request, array $params) => $authController->logout($request));

    $router->post('/api/session/start', fn(Request $request, array $params) => $sessionController->start($request));
    $router->get('/api/questions/random', fn(Request $request, array $params) => $quizController->random($request));
    $router->post('/api/quiz/submit', fn(Request $request, array $params) => $quizController->submit($request));
    $router->get('/api/quiz/results/{attemptId}', fn(Request $request, array $params) => $quizController->results($request, $params));

    $router->get('/api/admin/questions', fn(Request $request, array $params) => $adminQuestionController->index($request), $adminMiddlewareStack);
    $router->post('/api/admin/questions', fn(Request $request, array $params) => $adminQuestionController->store($request), $adminMiddlewareStack);
    $router->put('/api/admin/questions/{id}', fn(Request $request, array $params) => $adminQuestionController->update($request, $params), $adminMiddlewareStack);
    $router->delete('/api/admin/questions/{id}', fn(Request $request, array $params) => $adminQuestionController->delete($request, $params), $adminMiddlewareStack);

    $router->get('/api/admin/attempts', fn(Request $request, array $params) => $adminAttemptController->index($request), $adminMiddlewareStack);
    $router->get('/api/admin/settings', fn(Request $request, array $params) => $adminSettingsController->show($request), $adminMiddlewareStack);
    $router->put('/api/admin/settings', fn(Request $request, array $params) => $adminSettingsController->update($request), $adminMiddlewareStack);

    $router->get('/api/admin/dashboard', fn(Request $request, array $params) => $dashboardController->stats($request), $adminMiddlewareStack);
}
