<?php

namespace App\Http\Controllers;

use App\Repositories\GejalaRepository;
use App\Repositories\PenyakitRepository;
use App\Repositories\ConsultationRepository;
use App\Services\DashboardService;
use App\Services\KnowledgeBaseService;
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
        return Inertia::render('Admin/Gejala/Index', [
            'gejalas' => $gejalas
        ]);
    }

    /**
     * Store new symptom.
     */
    public function gejalaStore(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'kode_gejala' => 'required|string|unique:gejalas,kode_gejala',
            'nama_gejala' => 'required|string|max:255',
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
            'nama_gejala' => 'required|string|max:255',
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
        return Inertia::render('Admin/Penyakit/Index', [
            'penyakits' => $penyakits
        ]);
    }

    /**
     * Store new disease.
     */
    public function penyakitStore(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'kode_penyakit' => 'required|string|unique:penyakits,kode_penyakit',
            'nama_penyakit' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'penyebab' => 'nullable|string',
            'pencegahan' => 'nullable|string',
            'solusi' => 'nullable|string',
        ]);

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
            'nama_penyakit' => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'penyebab' => 'nullable|string',
            'pencegahan' => 'nullable|string',
            'solusi' => 'nullable|string',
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
