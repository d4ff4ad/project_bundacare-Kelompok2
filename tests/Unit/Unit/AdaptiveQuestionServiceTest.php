<?php

namespace Tests\Unit\Unit;

use Tests\TestCase;
use App\Services\AdaptiveQuestionService;
use App\Models\Penyakit;
use App\Models\Gejala;
use App\Models\BasisPengetahuan;
use Illuminate\Foundation\Testing\RefreshDatabase;

class AdaptiveQuestionServiceTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test the new two-stage adaptive screening and validation logic.
     */
    public function test_new_adaptive_screening_and_validation()
    {
        // 1. Create dummy diseases (4 diseases to keep candidates count > 3)
        $p1 = Penyakit::create(['kode_penyakit' => 'P91', 'nama_penyakit' => 'Penyakit 1']);
        $p2 = Penyakit::create(['kode_penyakit' => 'P92', 'nama_penyakit' => 'Penyakit 2']);
        $p3 = Penyakit::create(['kode_penyakit' => 'P93', 'nama_penyakit' => 'Penyakit 3']);
        $p4 = Penyakit::create(['kode_penyakit' => 'P94', 'nama_penyakit' => 'Penyakit 4']);

        // 2. Create dummy symptoms with priority scores
        $g1 = Gejala::create(['kode_gejala' => 'G91', 'nama_gejala' => 'Gejala 1', 'priority_score' => 5]);
        $g2 = Gejala::create(['kode_gejala' => 'G92', 'nama_gejala' => 'Gejala 2', 'priority_score' => 10]);
        $g3 = Gejala::create(['kode_gejala' => 'G93', 'nama_gejala' => 'Gejala 3', 'priority_score' => 8]);

        // 3. Connect rules
        BasisPengetahuan::create(['penyakit_id' => $p1->id, 'gejala_id' => $g1->id, 'cf_pakar' => 0.8]);
        BasisPengetahuan::create(['penyakit_id' => $p1->id, 'gejala_id' => $g2->id, 'cf_pakar' => 0.6]);
        BasisPengetahuan::create(['penyakit_id' => $p2->id, 'gejala_id' => $g2->id, 'cf_pakar' => 0.7]);
        BasisPengetahuan::create(['penyakit_id' => $p2->id, 'gejala_id' => $g3->id, 'cf_pakar' => 0.9]);
        
        // Connect p3 and p4 to symptoms so they are considered candidate diseases with candidate symptoms
        BasisPengetahuan::create(['penyakit_id' => $p3->id, 'gejala_id' => $g1->id, 'cf_pakar' => 0.5]);
        BasisPengetahuan::create(['penyakit_id' => $p4->id, 'gejala_id' => $g3->id, 'cf_pakar' => 0.5]);

        $service = new AdaptiveQuestionService();

        $candidates = [$p1->id, $p2->id, $p3->id, $p4->id];

        // Test getCandidateSymptoms
        $symptoms = $service->getCandidateSymptoms($candidates);
        $this->assertContains($g1->id, $symptoms);
        $this->assertContains($g2->id, $symptoms);
        $this->assertContains($g3->id, $symptoms);

        // Test removeAskedSymptoms
        $remaining = $service->removeAskedSymptoms($symptoms, [$g1->id]);
        $this->assertNotContains($g1->id, $remaining);
        $this->assertContains($g2->id, $remaining);

        // Test sortByPriority (G92 has 10, G93 has 8, G91 has 5)
        $sorted = $service->sortByPriority($symptoms);
        $this->assertEquals($g2->id, $sorted[0]['id']);
        $this->assertEquals($g3->id, $sorted[1]['id']);
        $this->assertEquals($g1->id, $sorted[2]['id']);

        // Test getNextQuestion
        $next = $service->getNextQuestion($candidates, [], 'screening');
        $this->assertNotNull($next);
        $this->assertEquals($g2->id, $next->id); // Highest priority symptom

        // Test updateCandidateDiseases
        // If user answers YA (1.0) to G1 (which only P1 and P3 have)
        $updatedCandidates = $service->updateCandidateDiseases($candidates, $g1->id, 1.0);
        $this->assertContains($p1->id, $updatedCandidates);
        $this->assertContains($p3->id, $updatedCandidates);
        $this->assertNotContains($p2->id, $updatedCandidates);

        // If user answers TIDAK (0.0) to G2 (which P1 and P2 have)
        $updatedCandidates2 = $service->updateCandidateDiseases($candidates, $g2->id, 0.0);
        $this->assertNotContains($p1->id, $updatedCandidates2);
        $this->assertNotContains($p2->id, $updatedCandidates2);

        // Test shouldStopScreening
        // Under 3 candidate diseases -> should stop
        $this->assertTrue($service->shouldStopScreening([$p1->id], [], []));
        // 10 screening questions asked -> should stop
        $this->assertTrue($service->shouldStopScreening($candidates, [], array_fill(0, 10, 1)));
        // Normal state -> should not stop (candidates = 4, questions < 10, symptoms remaining)
        $this->assertFalse($service->shouldStopScreening($candidates, [], []));
    }

    /**
     * Test that inactive diseases are not included in initial candidate diseases and Certainty Factor results.
     */
    public function test_inactive_diseases_are_skipped_in_consultation()
    {
        // P81 active, P82 inactive
        $pActive = Penyakit::create(['kode_penyakit' => 'P81', 'nama_penyakit' => 'Penyakit Aktif', 'is_active' => true]);
        $pInactive = Penyakit::create(['kode_penyakit' => 'P82', 'nama_penyakit' => 'Penyakit Nonaktif', 'is_active' => false]);

        $g1 = Gejala::create(['kode_gejala' => 'G81', 'nama_gejala' => 'Gejala 1', 'priority_score' => 5]);

        BasisPengetahuan::create(['penyakit_id' => $pActive->id, 'gejala_id' => $g1->id, 'cf_pakar' => 0.8]);
        BasisPengetahuan::create(['penyakit_id' => $pInactive->id, 'gejala_id' => $g1->id, 'cf_pakar' => 0.7]);

        // Start session check
        $cfService = resolve(\App\Services\CertaintyFactorService::class);
        $consultationService = resolve(\App\Services\ConsultationService::class);

        $consultationService->startSession();
        $candidates = session('candidate_diseases');

        // PInactive should NOT be in candidate diseases session
        $this->assertContains($pActive->id, $candidates);
        $this->assertNotContains($pInactive->id, $candidates);

        // CF calculate should skip PInactive
        $cfResults = $cfService->calculate([$g1->id => 1.0]);
        
        $diseaseIdsInResults = array_map(fn($res) => $res['penyakit']->id, $cfResults);
        $this->assertContains($pActive->id, $diseaseIdsInResults);
        $this->assertNotContains($pInactive->id, $diseaseIdsInResults);
    }
}
