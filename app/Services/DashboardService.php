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

        // 1. Generate all 12 months for 2026
        $monthsList = [];
        $monthsIndo = [
            '01' => 'Januari', '02' => 'Februari', '03' => 'Maret', '04' => 'April',
            '05' => 'Mei', '06' => 'Juni', '07' => 'Juli', '08' => 'Agustus',
            '09' => 'September', '10' => 'Oktober', '11' => 'November', '12' => 'Desember'
        ];
        for ($m = 1; $m <= 12; $m++) {
            $monthStr = str_pad($m, 2, '0', STR_PAD_LEFT);
            $key = "2026-$monthStr";
            $monthsList[] = [
                'key' => $key,
                'label' => $monthsIndo[$monthStr] . " 2026"
            ];
        }

        // Selected month is current month if in 2026, otherwise June 2026
        $selectedMonth = now()->format('Y-m');
        if (substr($selectedMonth, 0, 4) !== '2026') {
            $selectedMonth = '2026-06';
        }

        // Fetch daily data for the selected month
        $monthlyData = $this->getDailyStatsForMonth($selectedMonth);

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
                'months_list' => $monthsList,
                'selected_month' => $selectedMonth,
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

    /**
     * Get daily consultations count for a given month.
     */
    public function getDailyStatsForMonth(string $monthKey): array
    {
        list($year, $month) = explode('-', $monthKey);
        $daysInMonth = (int) date('t', strtotime("$monthKey-01"));

        // Initialize daily counts with 0
        $dailyData = [];
        for ($d = 1; $d <= $daysInMonth; $d++) {
            $dayStr = str_pad($d, 2, '0', STR_PAD_LEFT);
            $dailyData[$dayStr] = 0;
        }

        $driver = DB::connection()->getDriverName();
        if ($driver === 'sqlite') {
            $results = Konsultasi::select(
                DB::raw("strftime('%d', tanggal_konsultasi) as day"),
                DB::raw("count(id) as count")
            )
                ->whereRaw("strftime('%Y-%m', tanggal_konsultasi) = ?", [$monthKey])
                ->groupBy('day')
                ->get();
        } else {
            $results = Konsultasi::select(
                DB::raw("DATE_FORMAT(tanggal_konsultasi, '%d') as day"),
                DB::raw("count(id) as count")
            )
                ->whereRaw("DATE_FORMAT(tanggal_konsultasi, '%Y-%m') = ?", [$monthKey])
                ->groupBy('day')
                ->get();
        }

        foreach ($results as $row) {
            $dayKey = str_pad((int)$row->day, 2, '0', STR_PAD_LEFT);
            if (isset($dailyData[$dayKey])) {
                $dailyData[$dayKey] = (int)$row->count;
            }
        }

        // Format for Recharts AreaChart
        $formatted = [];
        foreach ($dailyData as $day => $count) {
            $formatted[] = [
                'name' => (int)$day,
                'consultations' => $count
            ];
        }

        return $formatted;
    }

    /**
     * Format year-month key into Indonesian Month Year label.
     */
    private function formatMonthLabel(string $monthKey): string
    {
        list($year, $month) = explode('-', $monthKey);
        $monthsIndo = [
            '01' => 'Januari', '02' => 'Februari', '03' => 'Maret', '04' => 'April',
            '05' => 'Mei', '06' => 'Juni', '07' => 'Juli', '08' => 'Agustus',
            '09' => 'September', '10' => 'Oktober', '11' => 'November', '12' => 'Desember'
        ];
        $monthName = $monthsIndo[$month] ?? 'Bulan';
        return "$monthName $year";
    }
}
