<?php

namespace App\Http\Controllers;

use App\Services\DashboardService;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    protected $dashboardService;

    public function __construct(DashboardService $dashboardService)
    {
        $this->dashboardService = $dashboardService;
    }

    /**
     * Display the user dashboard with consultation history and summary stats.
     */
    public function index(): Response
    {
        $userId = Auth::id();
        $stats = $this->dashboardService->getUserStats($userId);

        return Inertia::render('Dashboard', [
            'stats' => $stats
        ]);
    }
}
