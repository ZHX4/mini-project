<?php

class AdminSettingsController
{
    public function __construct(private SettingsModel $settingsModel)
    {
    }

    public function show(Request $request): void
    {
        Response::success($this->settingsModel->getAll(), 'Settings loaded');
    }

    public function update(Request $request): void
    {
        $payload = $request->body();
        if (!is_array($payload) || empty($payload)) {
            throw new ApiException('Provide at least one setting to update', 422);
        }

        $allowed = ['questions_per_quiz', 'timer_enabled', 'timer_minutes', 'allow_category_filter', 'platform_title'];
        $filtered = [];
        foreach ($payload as $key => $value) {
            if (in_array($key, $allowed, true)) {
                $filtered[$key] = (string) $value;
            }
        }

        if (empty($filtered)) {
            throw new ApiException('No valid setting keys provided', 422);
        }

        $this->settingsModel->updateMany($filtered);
        Response::success($this->settingsModel->getAll(), 'Settings updated');
    }
}
