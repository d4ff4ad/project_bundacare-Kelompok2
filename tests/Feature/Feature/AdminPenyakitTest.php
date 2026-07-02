<?php

namespace Tests\Feature\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Penyakit;
use Illuminate\Foundation\Testing\RefreshDatabase;

class AdminPenyakitTest extends TestCase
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
     * Test unique disease name when creating a new disease.
     */
    public function test_cannot_create_disease_with_duplicate_name()
    {
        // Pre-create a disease
        Penyakit::create([
            'kode_penyakit' => 'P01',
            'nama_penyakit' => 'Preeklampsia',
            'deskripsi' => 'Penyakit preeklampsia',
            'penyebab' => 'Penyebab preeklampsia',
            'pencegahan' => 'Pencegahan preeklampsia',
            'solusi' => 'Solusi preeklampsia',
            'is_active' => true,
        ]);

        // Attempt to create another disease with the same name but different code
        $response = $this->actingAs($this->admin)
            ->post(route('admin.penyakit.store'), [
                'kode_penyakit' => 'P02',
                'nama_penyakit' => 'Preeklampsia', // Same name
                'deskripsi' => 'Deskripsi lain',
                'penyebab' => 'Penyebab lain',
                'pencegahan' => 'Pencegahan lain',
                'solusi' => 'Solusi lain',
                'is_active' => true,
            ]);

        $response->assertSessionHasErrors(['nama_penyakit']);
        $this->assertDatabaseCount('penyakits', 1);
    }

    /**
     * Test successful creation of disease with unique name.
     */
    public function test_can_create_disease_with_unique_name()
    {
        $response = $this->actingAs($this->admin)
            ->post(route('admin.penyakit.store'), [
                'kode_penyakit' => 'P01',
                'nama_penyakit' => 'Preeklampsia',
                'deskripsi' => 'Deskripsi',
                'penyebab' => 'Penyebab',
                'pencegahan' => 'Pencegahan',
                'solusi' => 'Solusi',
                'is_active' => true,
            ]);

        $response->assertRedirect(route('admin.penyakit.index'));
        $this->assertDatabaseHas('penyakits', [
            'nama_penyakit' => 'Preeklampsia'
        ]);
    }

    /**
     * Test unique disease name on update when attempting to change to another existing disease's name.
     */
    public function test_cannot_update_disease_to_existing_duplicate_name()
    {
        $p1 = Penyakit::create([
            'kode_penyakit' => 'P01',
            'nama_penyakit' => 'Preeklampsia',
            'deskripsi' => 'Deskripsi',
            'penyebab' => 'Penyebab',
            'pencegahan' => 'Pencegahan',
            'solusi' => 'Solusi',
            'is_active' => true,
        ]);

        $p2 = Penyakit::create([
            'kode_penyakit' => 'P02',
            'nama_penyakit' => 'Diabetes Gestasional',
            'deskripsi' => 'Deskripsi 2',
            'penyebab' => 'Penyebab 2',
            'pencegahan' => 'Pencegahan 2',
            'solusi' => 'Solusi 2',
            'is_active' => true,
        ]);

        // Attempt to update P2's name to P1's name ('Preeklampsia')
        $response = $this->actingAs($this->admin)
            ->put(route('admin.penyakit.update', $p2->id), [
                'kode_penyakit' => 'P02',
                'nama_penyakit' => 'Preeklampsia', // Same as P1
                'deskripsi' => 'Updated deskripsi',
                'penyebab' => 'Updated penyebab',
                'pencegahan' => 'Updated pencegahan',
                'solusi' => 'Updated solusi',
                'is_active' => true,
            ]);

        $response->assertSessionHasErrors(['nama_penyakit']);
        
        // Assert name was not updated
        $this->assertDatabaseHas('penyakits', [
            'id' => $p2->id,
            'nama_penyakit' => 'Diabetes Gestasional'
        ]);
    }

    /**
     * Test that updating a disease to its own name is allowed.
     */
    public function test_can_update_disease_retaining_its_own_name()
    {
        $p = Penyakit::create([
            'kode_penyakit' => 'P01',
            'nama_penyakit' => 'Preeklampsia',
            'deskripsi' => 'Deskripsi',
            'penyebab' => 'Penyebab',
            'pencegahan' => 'Pencegahan',
            'solusi' => 'Solusi',
            'is_active' => true,
        ]);

        $response = $this->actingAs($this->admin)
            ->put(route('admin.penyakit.update', $p->id), [
                'kode_penyakit' => 'P01',
                'nama_penyakit' => 'Preeklampsia', // same name
                'deskripsi' => 'New Description',
                'penyebab' => 'New Penyebab',
                'pencegahan' => 'New Pencegahan',
                'solusi' => 'New Solusi',
                'is_active' => false, // modified status
            ]);

        $response->assertRedirect(route('admin.penyakit.index'));
        
        $this->assertDatabaseHas('penyakits', [
            'id' => $p->id,
            'nama_penyakit' => 'Preeklampsia',
            'deskripsi' => 'New Description',
            'is_active' => false
        ]);
    }
}
