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
     * Test adaptive symptom filtering, question selection priority, and stop condition logic.
     */
    public function test_adaptive_symptom_filtering_and_stop_condition()
    {
        // 1. Create dummy diseases
        $p1 = Penyakit::create(['kode_penyakit' => 'P91', 'nama_penyakit' => 'Penyakit 1']);
        $p2 = Penyakit::create(['kode_penyakit' => 'P92', 'nama_penyakit' => 'Penyakit 2']);

        // 2. Create dummy symptoms
        $g1 = Gejala::create(['kode_gejala' => 'G91', 'nama_gejala' => 'Gejala 1']);
        $g2 = Gejala::create(['kode_gejala' => 'G92', 'nama_gejala' => 'Gejala 2']);
        $g3 = Gejala::create(['kode_gejala' => 'G93', 'nama_gejala' => 'Gejala 3']);

        // 3. Connect rules:
        // P91 has G91 (0.8) and G92 (0.6)
        // P92 has G92 (0.7) and G93 (0.9)
        // G92 is a general symptom (linked to 2 diseases), whereas G91/G93 are linked to 1.
        BasisPengetahuan::create(['penyakit_id' => $p1->id, 'gejala_id' => $g1->id, 'cf_pakar' => 0.8]);
        BasisPengetahuan::create(['penyakit_id' => $p1->id, 'gejala_id' => $g2->id, 'cf_pakar' => 0.6]);
        BasisPengetahuan::create(['penyakit_id' => $p2->id, 'gejala_id' => $g2->id, 'cf_pakar' => 0.7]);
        BasisPengetahuan::create(['penyakit_id' => $p2->id, 'gejala_id' => $g3->id, 'cf_pakar' => 0.9]);

        $service = new AdaptiveQuestionService();

        // Test 1: First question must be G92 (general symptom)
        $nextQuestion = $service->getNextQuestion([], []);
        $this->assertNotNull($nextQuestion);
        $this->assertEquals($g2->id, $nextQuestion->id);

        // Test 2: Rule out logic. If user answers 0.0 to all symptoms of P92 (G92 and G93), P92 should be ruled out.
        $answered = [
            $g2->id => 0.0,
            $g3->id => 0.0
        ];
        $possible = $service->filterPossibleDiseases($answered);
        $this->assertNotContains($p2->id, $possible);

        // Test 3: Stop condition checks
        // 15 asked questions -> should stop
        $asked15 = array_fill(0, 15, 1);
        $this->assertTrue($service->determineStopCondition([], $asked15, 0.5));

        // High confidence (>85%) -> should stop
        $this->assertTrue($service->determineStopCondition([], [1, 2], 0.88));

        // Normal limits -> should not stop
        $this->assertFalse($service->determineStopCondition([], [1, 2], 0.45));
    }
}
