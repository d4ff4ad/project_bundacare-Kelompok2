<?php

namespace Tests\Feature\Feature;

use Tests\TestCase;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test that guest users are redirected to the login screen.
     */
    public function test_guest_is_redirected_to_login()
    {
        $response = $this->get(route('admin.dashboard'));
        $response->assertRedirect(route('login'));
    }

    /**
     * Test that regular users receive a 403 Forbidden status when accessing admin panel.
     */
    public function test_regular_user_cannot_access_admin_dashboard()
    {
        $user = User::create([
            'name' => 'Bunda Maria',
            'email' => 'bunda@example.com',
            'password' => bcrypt('password'),
            'role' => 'user'
        ]);

        $response = $this->actingAs($user)->get(route('admin.dashboard'));
        $response->assertStatus(403);
    }

    /**
     * Test that authorized admin users can load the admin dashboard.
     */
    public function test_admin_can_access_admin_dashboard()
    {
        $admin = User::create([
            'name' => 'Admin Bidan',
            'email' => 'admin@example.com',
            'password' => bcrypt('password'),
            'role' => 'admin'
        ]);

        $response = $this->actingAs($admin)->get(route('admin.dashboard'));
        $response->assertStatus(200);
    }
}
