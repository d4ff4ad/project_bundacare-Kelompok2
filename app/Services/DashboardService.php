<?php

namespace App\Services;

use App\Models\Konsultasi;
use App\Models\User;
use App\Models\Penyakit;
use App\Models\Gejala;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    /**
     * Get aggregate statistics and chart data for the Admin Dashboard.
     */
    public function getAdminStats(): array
    {
        $totalConsultations = Konsultasi::count();
        $totalUsers = User::where('role', 'user')->count();
        $totalDiseases = Penyakit::count();
        $totalSymptoms = Gejala::count();

        // 1. Monthly consultations trend (for Recharts Area/Bar Chart)
        $driver = DB::connection()->getDriverName();
        if ($driver === 'sqlite') {
            $monthlyData = Konsultasi::select(
                DB::raw("strftime('%Y-%m', tanggal_konsultasi) as month_key"),
                DB::raw("strftime('%m', tanggal_konsultasi) as month_name_num"),
                DB::raw("count(id) as count")
            )
                ->groupBy('month_key', 'month_name_num')
                ->orderBy('month_key', 'asc')
                ->take(12)
                ->get()
                ->map(function ($item) {
                    $monthNum = (int)$item->month_name_num;
                    $months = [
                        1=>'Jan', 2=>'Feb', 3=>'Mar', 4=>'Apr', 5=>'May', 6=>'Jun', 
                        7=>'Jul', 8=>'Aug', 9=>'Sep', 10=>'Oct', 11=>'Nov', 12=>'Dec'
                    ];
                    return [
                        'name' => $months[$monthNum] ?? 'Month',
                        'consultations' => (int) $item->count
                    ];
                })
                ->toArray();
        } else {
            $monthlyData = Konsultasi::select(
                DB::raw("DATE_FORMAT(tanggal_konsultasi, '%Y-%m') as month_key"),
                DB::raw("DATE_FORMAT(tanggal_konsultasi, '%b') as month_name"),
                DB::raw("count(id) as count")
            )
                ->groupBy('month_key', 'month_name')
                ->orderBy('month_key', 'asc')
                ->take(12)
                ->get()
                ->map(function ($item) {
                    return [
                        'name' => $item->month_name,
                        'consultations' => (int) $item->count
                    ];
                })
                ->toArray();
        }

        // Fallback placeholder data if history is empty
        if (empty($monthlyData)) {
            $monthlyData = [
                ['name' => now()->format('b'), 'consultations' => 0]
            ];
        }

        // 2. Most detected diseases (for Recharts Pie Chart)
        $diseaseStats = Konsultasi::select('hasil_utama as name', DB::raw('count(id) as value'))
            ->groupBy('hasil_utama')
            ->orderBy('value', 'desc')
            ->take(5)
            ->get()
            ->toArray();

        // 3. Recent activity logs (Top 5)
        $recentConsultations = Konsultasi::with('user')
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'user_name' => $item->user ? $item->user->name : 'Bunda Umum (Guest)',
                    'tanggal' => $item->tanggal_konsultasi->format('d M Y H:i'),
                    'hasil' => $item->hasil_utama,
                    'cf' => $item->cf_hasil,
                ];
            })
            ->toArray();

        return [
            'stats' => [
                'total_consultations' => $totalConsultations,
                'total_users' => $totalUsers,
                'total_diseases' => $totalDiseases,
                'total_symptoms' => $totalSymptoms,
            ],
            'charts' => [
                'monthly' => $monthlyData,
                'diseases' => $diseaseStats,
            ],
            'recent' => $recentConsultations,
        ];
    }

    /**
     * Get aggregate statistics for a specific User's Dashboard.
     */
    public function getUserStats(int $userId): array
    {
        $consultations = Konsultasi::where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->get();

        $totalConsultations = $consultations->count();
        $lastConsultation = $consultations->first();

        // Recent history list (Top 3)
        $recentHistory = $consultations->take(3)->map(function ($item) {
            return [
                'id' => $item->id,
                'tanggal' => $item->tanggal_konsultasi->format('d M Y H:i'),
                'hasil' => $item->hasil_utama,
                'cf' => $item->cf_hasil,
            ];
        })->toArray();

        return [
            'total_consultations' => $totalConsultations,
            'last_consultation' => $lastConsultation ? [
                'id' => $lastConsultation->id,
                'tanggal' => $lastConsultation->tanggal_konsultasi->format('d M Y H:i'),
                'hasil' => $lastConsultation->hasil_utama,
                'cf' => $lastConsultation->cf_hasil,
            ] : null,
            'recent_history' => $recentHistory,
        ];
    }
}
