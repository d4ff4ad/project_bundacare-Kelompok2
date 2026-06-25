<?php

namespace App\Http\Controllers;

use App\Services\ConsultationService;
use App\Repositories\ConsultationRepository;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class ConsultationController extends Controller
{
    protected $consultationService;
    protected $consultationRepo;

    public function __construct(
        ConsultationService $consultationService,
        ConsultationRepository $consultationRepo
    ) {
        $this->consultationService = $consultationService;
        $this->consultationRepo = $consultationRepo;
    }

    /**
     * Display the consultation start/index page.
     */
    public function index(): Response
    {
        return Inertia::render('Consultation/Index');
    }

    /**
     * Display the dynamic chatbot page.
     */
    public function chat(Request $request): Response
    {
        // Start a fresh session if not initialized or stage is missing
        if (!$request->session()->has('consultation_stage') || !$request->session()->has('consultation_answers')) {
            $this->consultationService->startSession();
        }

        $status = $this->consultationService->getStatus();
        $gejalas = \App\Models\Gejala::all();

        return Inertia::render('Consultation/Chat', [
            'status' => $status,
            'gejalas' => $gejalas,
        ]);
    }

    /**
     * Handle saving a symptom answer and advance the chatbot.
     */
    public function answer(Request $request): RedirectResponse
    {
        $request->validate([
            'gejala_id' => 'required|integer|exists:gejalas,id',
            'cf_user' => 'required|numeric|between:0,1',
        ]);

        $this->consultationService->answerQuestion(
            $request->input('gejala_id'),
            (float) $request->input('cf_user')
        );

        return redirect()->route('consultation.chat');
    }

    /**
     * Handle rolling back the last answered question.
     */
    public function back(): RedirectResponse
    {
        $this->consultationService->popLastQuestion();
        return redirect()->route('consultation.chat');
    }

    /**
     * Finalize the session and write findings to database.
     */
    public function submit(): RedirectResponse
    {
        try {
            $userId = Auth::id();
            $result = $this->consultationService->finalize($userId);
            
            return redirect()->route('consultation.result', [
                'id' => $result['konsultasi']->id
            ]);
        } catch (\Exception $e) {
            return redirect()->route('consultation.index')->with('error', $e->getMessage());
        }
    }

    /**
     * Show final top 3 diagnosis results screen.
     */
    public function result(int $id): Response
    {
        $consultation = $this->consultationRepo->getDetails($id);

        if (!$consultation) {
            abort(404, 'Hasil konsultasi tidak ditemukan.');
        }

        // Authorize ownership
        if ($consultation->user_id !== Auth::id()) {
            abort(403, 'Akses ditolak.');
        }

        return Inertia::render('Consultation/Result', [
            'consultation' => $consultation
        ]);
    }

    /**
     * Display historical consultations of user.
     */
    public function history(): Response
    {
        $userId = Auth::id();
        $history = $this->consultationRepo->getHistoryForUser($userId);

        return Inertia::render('History/Index', [
            'history' => $history
        ]);
    }

    /**
     * Display a single historical screening detail.
     */
    public function show(int $id): Response
    {
        $consultation = $this->consultationRepo->getDetails($id);

        if (!$consultation) {
            abort(404, 'Konsultasi tidak ditemukan.');
        }

        // Authorize ownership
        if ($consultation->user_id !== Auth::id()) {
            abort(403, 'Akses ditolak.');
        }

        return Inertia::render('History/Show', [
            'consultation' => $consultation
        ]);
    }
}
