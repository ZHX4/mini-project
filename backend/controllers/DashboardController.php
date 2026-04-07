<?php

class DashboardController
{
    public function __construct(private DashboardModel $dashboardModel)
    {
    }

    public function stats(Request $request): void
    {
        Response::success($this->dashboardModel->getStats(), 'Dashboard stats loaded');
    }
}
