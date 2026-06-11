<?php

namespace App\Http\Controllers;

use App\Repositories\PenyakitRepository;
use Inertia\Inertia;
use Inertia\Response;

class DiseaseController extends Controller
{
    protected $penyakitRepo;

    public function __construct(PenyakitRepository $penyakitRepo)
    {
        $this->penyakitRepo = $penyakitRepo;
    }

    /**
     * Display a list of pregnancy diseases for user education.
     */
    public function index(): Response
    {
        $diseases = $this->penyakitRepo->all();
        
        return Inertia::render('Diseases/Index', [
            'diseases' => $diseases
        ]);
    }

    /**
     * Display detailed information of a specific pregnancy disease.
     */
    public function show(int $id): Response
    {
        $disease = $this->penyakitRepo->find($id);

        if (!$disease) {
            abort(404, 'Informasi penyakit tidak ditemukan.');
        }

        return Inertia::render('Diseases/Show', [
            'disease' => $disease
        ]);
    }
}
