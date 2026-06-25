<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ConsultationController;
use App\Http\Controllers\DiseaseController;
use App\Http\Controllers\AdminController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Welcome Page
Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

// Authenticated Routes
Route::middleware(['auth', 'verified'])->group(function () {
    
    // User Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Profile Settings
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Consultation Chatbot
    Route::prefix('consultation')->group(function () {
        Route::get('/', [ConsultationController::class, 'index'])->name('consultation.index');
        Route::get('/chat', [ConsultationController::class, 'chat'])->name('consultation.chat');
        Route::post('/answer', [ConsultationController::class, 'answer'])->name('consultation.answer');
        Route::post('/back', [ConsultationController::class, 'back'])->name('consultation.back');
        Route::post('/submit', [ConsultationController::class, 'submit'])->name('consultation.submit');
        Route::get('/result/{id}', [ConsultationController::class, 'result'])->name('consultation.result');
        Route::get('/history', [ConsultationController::class, 'history'])->name('consultation.history');
        Route::get('/show/{id}', [ConsultationController::class, 'show'])->name('consultation.show');
    });

    // Pregnancy Disease Education Catalog
    Route::prefix('diseases')->group(function () {
        Route::get('/', [DiseaseController::class, 'index'])->name('diseases.index');
        Route::get('/show/{id}', [DiseaseController::class, 'show'])->name('diseases.show');
    });

    // Admin Panel (Protected by role:admin)
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/', [AdminController::class, 'dashboard'])->name('admin.dashboard');
        Route::get('/dashboard/daily-chart', [AdminController::class, 'dailyChartData'])->name('admin.dashboard.daily-chart');
        
        // Gejala CRUD
        Route::get('/gejala', [AdminController::class, 'gejalaIndex'])->name('admin.gejala.index');
        Route::post('/gejala', [AdminController::class, 'gejalaStore'])->name('admin.gejala.store');
        Route::put('/gejala/{id}', [AdminController::class, 'gejalaUpdate'])->name('admin.gejala.update');
        Route::delete('/gejala/{id}', [AdminController::class, 'gejalaDestroy'])->name('admin.gejala.destroy');

        // Penyakit CRUD
        Route::get('/penyakit', [AdminController::class, 'penyakitIndex'])->name('admin.penyakit.index');
        Route::post('/penyakit', [AdminController::class, 'penyakitStore'])->name('admin.penyakit.store');
        Route::put('/penyakit/{id}', [AdminController::class, 'penyakitUpdate'])->name('admin.penyakit.update');
        Route::delete('/penyakit/{id}', [AdminController::class, 'penyakitDestroy'])->name('admin.penyakit.destroy');

        // Basis Pengetahuan CRUD (Rules & Expert weights)
        Route::get('/knowledge', [AdminController::class, 'knowledgeIndex'])->name('admin.knowledge.index');
        Route::post('/knowledge', [AdminController::class, 'knowledgeStore'])->name('admin.knowledge.store');
        Route::put('/knowledge/{id}', [AdminController::class, 'knowledgeUpdate'])->name('admin.knowledge.update');
        Route::delete('/knowledge/{id}', [AdminController::class, 'knowledgeDestroy'])->name('admin.knowledge.destroy');

        // Users Consultation History Logs
        Route::get('/history', [AdminController::class, 'historyIndex'])->name('admin.history.index');
        Route::get('/history/export', [AdminController::class, 'historyExportCsv'])->name('admin.history.export');
        Route::get('/history/print', [AdminController::class, 'historyPrint'])->name('admin.history.print');
        Route::get('/history/{id}', [AdminController::class, 'historyShow'])->name('admin.history.show');
    });

});

require __DIR__.'/auth.php';
