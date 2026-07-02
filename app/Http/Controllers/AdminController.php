<?php

namespace App\Http\Controllers;

use App\Repositories\GejalaRepository;
use App\Repositories\PenyakitRepository;
use App\Repositories\ConsultationRepository;
use App\Services\DashboardService;
use App\Services\KnowledgeBaseService;
use App\Models\Konsultasi;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class AdminController extends Controller
{
    protected $gejalaRepo;
    protected $penyakitRepo;
    protected $consultationRepo;
    protected $dashboardService;
    protected $knowledgeService;

    public function __construct(
        GejalaRepository $gejalaRepo,
        PenyakitRepository $penyakitRepo,
        ConsultationRepository $consultationRepo,
        DashboardService $dashboardService,
        KnowledgeBaseService $knowledgeService
    ) {
        $this->gejalaRepo = $gejalaRepo;
        $this->penyakitRepo = $penyakitRepo;
        $this->consultationRepo = $consultationRepo;
        $this->dashboardService = $dashboardService;
        $this->knowledgeService = $knowledgeService;
    }

    /**
     * Display the Admin Statistics Dashboard.
     */
    public function dashboard(): Response
    {
        $stats = $this->dashboardService->getAdminStats();
        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats
        ]);
    }

    /**
     * Display symptoms CRUD index.
     */
    public function gejalaIndex(): Response
    {
        $gejalas = $this->gejalaRepo->all();

        // Calculate nextCode based on existing symptom codes (G001, G002, etc.)
        $maxNumber = 0;
        foreach ($gejalas as $g) {
            if (preg_match('/G(\d+)/i', $g->kode_gejala, $matches)) {
                $num = (int) $matches[1];
                if ($num > $maxNumber) {
                    $maxNumber = $num;
                }
            }
        }
        $nextCode = 'G' . str_pad($maxNumber + 1, 3, '0', STR_PAD_LEFT);

        return Inertia::render('Admin/Gejala/Index', [
            'gejalas' => $gejalas,
            'nextCode' => $nextCode
        ]);
    }

    /**
     * Store new symptom.
     */
    public function gejalaStore(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'kode_gejala' => 'required|string|unique:gejalas,kode_gejala',
            'nama_gejala' => 'required|string|max:255|unique:gejalas,nama_gejala',
            'priority_score' => 'required|integer|min:1',
        ]);

        $this->gejalaRepo->create($data);
        return redirect()->route('admin.gejala.index')->with('success', 'Gejala berhasil ditambahkan.');
    }

    /**
     * Update existing symptom.
     */
    public function gejalaUpdate(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'kode_gejala' => 'required|string|unique:gejalas,kode_gejala,' . $id,
            'nama_gejala' => 'required|string|max:255|unique:gejalas,nama_gejala,' . $id,
            'priority_score' => 'required|integer|min:1',
        ]);

        $this->gejalaRepo->update($id, $data);
        return redirect()->route('admin.gejala.index')->with('success', 'Gejala berhasil diperbarui.');
    }

    /**
     * Delete symptom.
     */
    public function gejalaDestroy(int $id): RedirectResponse
    {
        $this->gejalaRepo->delete($id);
        return redirect()->route('admin.gejala.index')->with('success', 'Gejala berhasil dihapus.');
    }

    /**
     * Display diseases CRUD index.
     */
    public function penyakitIndex(): Response
    {
        $penyakits = $this->penyakitRepo->all();

        // Calculate nextCode based on existing disease codes safely in PHP (engine independent)
        $maxNumber = 0;
        foreach ($penyakits as $p) {
            if (preg_match('/P(\d+)/i', $p->kode_penyakit, $matches)) {
                $num = (int) $matches[1];
                if ($num > $maxNumber) {
                    $maxNumber = $num;
                }
            }
        }
        $nextCode = 'P' . str_pad($maxNumber + 1, 2, '0', STR_PAD_LEFT);

        return Inertia::render('Admin/Penyakit/Index', [
            'penyakits' => $penyakits,
            'nextCode' => $nextCode
        ]);
    }

    /**
     * Store new disease.
     */
    public function penyakitStore(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'kode_penyakit' => 'required|string|unique:penyakits,kode_penyakit',
            'nama_penyakit' => 'required|string|max:255|unique:penyakits,nama_penyakit',
            'deskripsi' => 'nullable|string',
            'penyebab' => 'nullable|string',
            'pencegahan' => 'nullable|string',
            'solusi' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ]);

        if (!isset($data['is_active'])) {
            $data['is_active'] = true;
        }

        $this->penyakitRepo->create($data);
        return redirect()->route('admin.penyakit.index')->with('success', 'Penyakit berhasil ditambahkan.');
    }

    /**
     * Update existing disease.
     */
    public function penyakitUpdate(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'kode_penyakit' => 'required|string|unique:penyakits,kode_penyakit,' . $id,
            'nama_penyakit' => 'required|string|max:255|unique:penyakits,nama_penyakit,' . $id,
            'deskripsi' => 'nullable|string',
            'penyebab' => 'nullable|string',
            'pencegahan' => 'nullable|string',
            'solusi' => 'nullable|string',
            'is_active' => 'required|boolean',
        ]);

        $this->penyakitRepo->update($id, $data);
        return redirect()->route('admin.penyakit.index')->with('success', 'Penyakit berhasil diperbarui.');
    }

    /**
     * Delete disease.
     */
    public function penyakitDestroy(int $id): RedirectResponse
    {
        $this->penyakitRepo->delete($id);
        return redirect()->route('admin.penyakit.index')->with('success', 'Penyakit berhasil dihapus.');
    }

    /**
     * Display knowledge rules CRUD index.
     */
    public function knowledgeIndex(): Response
    {
        $rules = $this->knowledgeService->all();
        $penyakits = $this->penyakitRepo->all();
        $gejalas = $this->gejalaRepo->all();

        return Inertia::render('Admin/KnowledgeBase/Index', [
            'rules' => $rules,
            'penyakits' => $penyakits,
            'gejalas' => $gejalas,
        ]);
    }

    /**
     * Link symptom and disease with expert CF weight.
     */
    public function knowledgeStore(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'penyakit_id' => 'required|integer|exists:penyakits,id',
            'gejala_id' => 'required|integer|exists:gejalas,id',
            'cf_pakar' => 'required|numeric|between:-1,1',
        ]);

        $this->knowledgeService->linkSymptomToDisease(
            $data['penyakit_id'],
            $data['gejala_id'],
            (float) $data['cf_pakar']
        );

        return redirect()->route('admin.knowledge.index')->with('success', 'Aturan basis pengetahuan berhasil ditambahkan/diperbarui.');
    }

    /**
     * Update expert CF weight for a rule.
     */
    public function knowledgeUpdate(Request $request, int $id): RedirectResponse
    {
        $data = $request->validate([
            'cf_pakar' => 'required|numeric|between:-1,1',
        ]);

        $this->knowledgeService->updateCfPakar($id, (float) $data['cf_pakar']);
        return redirect()->route('admin.knowledge.index')->with('success', 'Aturan basis pengetahuan berhasil diperbarui.');
    }

    /**
     * Unlink symptom from disease.
     */
    public function knowledgeDestroy(int $id): RedirectResponse
    {
        $this->knowledgeService->unlinkSymptomFromDisease($id);
        return redirect()->route('admin.knowledge.index')->with('success', 'Aturan basis pengetahuan berhasil dihapus.');
    }

    /**
     * Display all users' consultation history index.
     */
    public function historyIndex(): Response
    {
        $history = $this->consultationRepo->allWithUsers();
        return Inertia::render('Admin/History/Index', [
            'history' => $history
        ]);
    }

    /**
     * Export consultation history as CSV with date filtering.
     */
    public function historyExportCsv(Request $request)
    {
        $request->validate([
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
        ]);

        $query = Konsultasi::with('user');

        if ($request->filled('start_date')) {
            $query->whereDate('tanggal_konsultasi', '>=', $request->input('start_date'));
        }

        if ($request->filled('end_date')) {
            $query->whereDate('tanggal_konsultasi', '<=', $request->input('end_date'));
        }

        $data = $query->orderBy('tanggal_konsultasi', 'desc')->get();

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="riwayat-konsultasi.csv"',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        $callback = function() use ($data) {
            $file = fopen('php://output', 'w');
            
            // Add UTF-8 BOM for Excel alignment compatibility
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));
            
            // CSV Header Row
            fputcsv($file, [
                'No', 
                'ID Konsultasi', 
                'Nama Ibu Hamil', 
                'Tanggal Konsultasi', 
                'Hasil Diagnosis Utama', 
                'Nilai Kepastian (CF)', 
                'Persentase Keyakinan'
            ]);

            foreach ($data as $index => $row) {
                fputcsv($file, [
                    $index + 1,
                    'KONS-' . str_pad($row->id, 5, '0', STR_PAD_LEFT),
                    $row->user ? $row->user->name : 'Tamu / Umum',
                    $row->tanggal_konsultasi ? $row->tanggal_konsultasi->format('d-m-Y H:i') : '-',
                    $row->hasil_utama ?? 'Tidak terdeteksi',
                    number_format($row->cf_hasil, 4),
                    number_format($row->cf_hasil * 100, 2) . '%',
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Print consultation history as a clean layout view for PDF saving.
     */
    public function historyPrint(Request $request)
    {
        $request->validate([
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
        ]);

        $query = Konsultasi::with('user');

        if ($request->filled('start_date')) {
            $query->whereDate('tanggal_konsultasi', '>=', $request->input('start_date'));
        }

        if ($request->filled('end_date')) {
            $query->whereDate('tanggal_konsultasi', '<=', $request->input('end_date'));
        }

        $data = $query->orderBy('tanggal_konsultasi', 'desc')->get();

        return view('admin.history-print', [
            'data' => $data,
            'startDate' => $request->input('start_date'),
            'endDate' => $request->input('end_date'),
        ]);
    }

    /**
     * Display details of a user's consultation.
     */
    public function historyShow(int $id): Response
    {
        $consultation = $this->consultationRepo->getDetails($id);

        if (!$consultation) {
            abort(404, 'Konsultasi tidak ditemukan.');
        }

        return Inertia::render('Admin/History/Show', [
            'consultation' => $consultation
        ]);
    }
}
