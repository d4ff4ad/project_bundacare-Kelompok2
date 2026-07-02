<?php

namespace Tests\Feature\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Gejala;
use Illuminate\Foundation\Testing\RefreshDatabase;

class AdminGejalaTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::create([
            'name' => 'Admin BundaCare',
            'email' => 'admin@bundacare.com',
            'password' => bcrypt('password'),
            'role' => 'admin'
        ]);
    }

    /**
     * Test unique symptom name when creating a new symptom.
     */
    public function test_cannot_create_symptom_with_duplicate_name()
    {
        // Pre-create a symptom
        Gejala::create([
            'kode_gejala' => 'G001',
            'nama_gejala' => 'Mual',
            'priority_score' => 3,
        ]);

        // Attempt to create another symptom with the same name but different code
        $response = $this->actingAs($this->admin)
            ->post(route('admin.gejala.store'), [
                'kode_gejala' => 'G002',
                'nama_gejala' => 'Mual', // Same name
                'priority_score' => 5,
            ]);

        $response->assertSessionHasErrors(['nama_gejala']);
        $this->assertDatabaseCount('gejalas', 1);
    }

    /**
     * Test successful creation of symptom with unique name.
     */
    public function test_can_create_symptom_with_unique_name()
    {
        $response = $this->actingAs($this->admin)
            ->post(route('admin.gejala.store'), [
                'kode_gejala' => 'G001',
                'nama_gejala' => 'Mual',
                'priority_score' => 3,
            ]);

        $response->assertRedirect(route('admin.gejala.index'));
        $this->assertDatabaseHas('gejalas', [
            'nama_gejala' => 'Mual'
        ]);
    }

    /**
     * Test unique symptom name on update when attempting to change to another existing symptom's name.
     */
    public function test_cannot_update_symptom_to_existing_duplicate_name()
    {
        $g1 = Gejala::create([
            'kode_gejala' => 'G001',
            'nama_gejala' => 'Mual',
            'priority_score' => 3,
        ]);

        $g2 = Gejala::create([
            'kode_gejala' => 'G002',
            'nama_gejala' => 'Muntah',
            'priority_score' => 5,
        ]);

        // Attempt to update g2's name to g1's name ('Mual')
        $response = $this->actingAs($this->admin)
            ->put(route('admin.gejala.update', $g2->id), [
                'kode_gejala' => 'G002',
                'nama_gejala' => 'Mual', // Same as g1
                'priority_score' => 5,
            ]);

        $response->assertSessionHasErrors(['nama_gejala']);
        
        // Assert name was not updated
        $this->assertDatabaseHas('gejalas', [
            'id' => $g2->id,
            'nama_gejala' => 'Muntah'
        ]);
    }

    /**
     * Test that updating a symptom to its own name is allowed.
     */
    public function test_can_update_symptom_retaining_its_own_name()
    {
        $g = Gejala::create([
            'kode_gejala' => 'G001',
            'nama_gejala' => 'Mual',
            'priority_score' => 3,
        ]);

        $response = $this->actingAs($this->admin)
            ->put(route('admin.gejala.update', $g->id), [
                'kode_gejala' => 'G001',
                'nama_gejala' => 'Mual', // same name
                'priority_score' => 7, // modified score
            ]);

        $response->assertRedirect(route('admin.gejala.index'));
        
        $this->assertDatabaseHas('gejalas', [
            'id' => $g->id,
            'nama_gejala' => 'Mual',
            'priority_score' => 7
        ]);
    }
}
