<?php

namespace Tests\Unit\Unit;

use Tests\TestCase;
use App\Services\CertaintyFactorService;
use App\Models\Penyakit;
use App\Models\Gejala;
use App\Models\BasisPengetahuan;
use Illuminate\Foundation\Testing\RefreshDatabase;

class CertaintyFactorServiceTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test Certainty Factor calculation and combination formula logic.
     */
    public function test_certainty_factor_combination_calculation()
    {
        // 1. Create dummy disease
        $penyakit = Penyakit::create([
            'kode_penyakit' => 'P99',
            'nama_penyakit' => 'Penyakit Uji',
        ]);

        // 2. Create dummy symptoms
        $gejala1 = Gejala::create(['kode_gejala' => 'G91', 'nama_gejala' => 'Gejala Uji 1']);
        $gejala2 = Gejala::create(['kode_gejala' => 'G92', 'nama_gejala' => 'Gejala Uji 2']);

        // 3. Create pivot rules (cf_pakar)
        BasisPengetahuan::create([
            'penyakit_id' => $penyakit->id,
            'gejala_id' => $gejala1->id,
            'cf_pakar' => 0.8
        ]);
        BasisPengetahuan::create([
            'penyakit_id' => $penyakit->id,
            'gejala_id' => $gejala2->id,
            'cf_pakar' => 0.6
        ]);

        // 4. Set answered symptoms:
        // G91: Sangat Yakin (1.0) -> CF1 = 0.8 * 1.0 = 0.8
        // G92: Yakin (0.75)        -> CF2 = 0.6 * 0.75 = 0.45
        // CF_combine = CF1 + CF2 * (1 - CF1) = 0.8 + 0.45 * (1 - 0.8) = 0.8 + 0.09 = 0.89 (89%)
        $answeredSymptoms = [
            $gejala1->id => 1.0,
            $gejala2->id => 0.75
        ];

        $service = new CertaintyFactorService();
        $results = $service->calculate($answeredSymptoms);

        // Find the dummy disease in the results array
        $targetResult = null;
        foreach ($results as $res) {
            if ($res['penyakit']->id === $penyakit->id) {
                $targetResult = $res;
                break;
            }
        }

        $this->assertNotNull($targetResult);
        $this->assertEquals(0.89, $targetResult['cf_hasil']);
        $this->assertEquals(89.0, $targetResult['percentage']);
    }
}
