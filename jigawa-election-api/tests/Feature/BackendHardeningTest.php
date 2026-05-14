<?php

namespace Tests\Feature;

use App\Models\Incident;
use App\Models\Lga;
use App\Models\Submission;
use App\Models\User;
use App\Models\Ward;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BackendHardeningTest extends TestCase
{
    use RefreshDatabase;

    public function test_agent_login_binds_the_first_device_and_returns_a_token(): void
    {
        [, $ward] = $this->createGeography();

        $agent = User::factory()->agent($ward->id)->create([
            'agent_id' => 'JIG-KAZ-001',
            'pin' => Hash::make('123456'),
            'device_uuid' => null,
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'agent_id' => $agent->agent_id,
            'pin' => '123456',
            'device_uuid' => 'device-001',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.user.id', $agent->id);

        $this->assertNotEmpty($response->json('data.token'));
        $this->assertDatabaseHas('users', [
            'id' => $agent->id,
            'device_uuid' => 'device-001',
        ]);
    }

    public function test_agent_login_rejects_a_different_bound_device(): void
    {
        [, $ward] = $this->createGeography();

        $agent = User::factory()->agent($ward->id)->create([
            'agent_id' => 'JIG-KAZ-002',
            'pin' => Hash::make('123456'),
            'device_uuid' => 'device-locked',
        ]);

        $this->postJson('/api/v1/auth/login', [
            'agent_id' => $agent->agent_id,
            'pin' => '123456',
            'device_uuid' => 'device-other',
        ])
            ->assertForbidden()
            ->assertJsonPath('status', 'security_breach');
    }

    public function test_agent_cannot_access_supervisor_queue(): void
    {
        [, $ward] = $this->createGeography();
        $agent = User::factory()->agent($ward->id)->create();

        Sanctum::actingAs($agent);

        $this->getJson('/api/v1/submissions/pending')->assertForbidden();
    }

    public function test_supervisor_can_view_and_verify_pending_submissions(): void
    {
        [, $ward] = $this->createGeography();
        $agent = User::factory()->agent($ward->id)->create();
        $supervisor = User::factory()->supervisor()->create();

        $submission = Submission::create([
            'user_id' => $agent->id,
            'ward_id' => $ward->id,
            'polling_unit_name' => 'PU 004 Kazaure Primary',
            'registered_voters' => 500,
            'accredited_voters' => 380,
            'party_a_votes' => 120,
            'party_b_votes' => 240,
            'ec8a_image_path' => 'https://storage.example.com/ec8a.jpg',
            'latitude' => 11.00000000,
            'longitude' => 9.90000000,
            'status' => 'pending',
        ]);

        Sanctum::actingAs($supervisor);

        $this->getJson('/api/v1/submissions/pending')
            ->assertOk()
            ->assertJsonPath('data.0.id', $submission->id);

        $this->putJson("/api/v1/submissions/{$submission->id}/verify", [
            'status' => 'verified',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'verified');

        $this->assertDatabaseHas('submissions', [
            'id' => $submission->id,
            'status' => 'verified',
            'verified_by' => $supervisor->id,
        ]);
    }

    public function test_agent_submission_must_match_assigned_ward_and_jigawa_boundary(): void
    {
        [, $assignedWard] = $this->createGeography('Dutse', 'Dutse Ward');
        [, $otherWard] = $this->createGeography('Hadejia', 'Hadejia Ward');
        $agent = User::factory()->agent($assignedWard->id)->create();

        Sanctum::actingAs($agent);

        $this->postJson('/api/v1/submissions', [
            'ward_id' => $otherWard->id,
            'polling_unit_name' => 'PU 010',
            'registered_voters' => 500,
            'accredited_voters' => 300,
            'party_a_votes' => 100,
            'party_b_votes' => 150,
            'ec8a_image_path' => 'https://storage.example.com/result.jpg',
            'latitude' => 10.95000000,
            'longitude' => 10.15000000,
        ])->assertForbidden();

        $this->postJson('/api/v1/submissions', [
            'ward_id' => $assignedWard->id,
            'polling_unit_name' => 'PU 011',
            'registered_voters' => 500,
            'accredited_voters' => 300,
            'party_a_votes' => 100,
            'party_b_votes' => 150,
            'ec8a_image_path' => 'https://storage.example.com/result.jpg',
            'latitude' => 6.45000000,
            'longitude' => 3.39000000,
        ])->assertUnprocessable();

        $this->assertDatabaseCount('submissions', 0);
    }

    public function test_agent_can_submit_an_ec8a_result_with_image_path(): void
    {
        [, $ward] = $this->createGeography();
        $agent = User::factory()->agent($ward->id)->create();

        Sanctum::actingAs($agent);

        $response = $this->postJson('/api/v1/submissions', [
            'ward_id' => $ward->id,
            'polling_unit_name' => 'PU 025',
            'registered_voters' => 600,
            'accredited_voters' => 420,
            'party_a_votes' => 200,
            'party_b_votes' => 180,
            'ec8a_image_path' => 'https://storage.example.com/ec8a-pu-025.jpg',
            'latitude' => 10.95000000,
            'longitude' => 10.15000000,
        ]);

        $response->assertCreated()->assertJsonPath('status', 'success');

        $this->assertDatabaseHas('submissions', [
            'ward_id' => $ward->id,
            'polling_unit_name' => 'PU 025',
            'status' => 'pending',
        ]);
    }

    public function test_agent_incident_must_be_reported_from_within_jigawa(): void
    {
        [, $ward] = $this->createGeography();
        $agent = User::factory()->agent($ward->id)->create();

        Sanctum::actingAs($agent);

        $this->postJson('/api/v1/incidents', [
            'ward_id' => $ward->id,
            'type' => 'violence',
            'description' => 'Crowd unrest near polling unit.',
            'latitude' => 6.45000000,
            'longitude' => 3.39000000,
        ])
            ->assertUnprocessable()
            ->assertJsonPath('status', 'error');

        $this->assertDatabaseCount('incidents', 0);
    }

    public function test_supervisor_can_log_into_the_war_room_portal(): void
    {
        $supervisor = User::factory()->supervisor()->create([
            'email' => 'supervisor@example.com',
            'password' => Hash::make('secret-pass'),
        ]);

        $this->postJson('/api/v1/web-auth/login', [
            'email' => $supervisor->email,
            'password' => 'secret-pass',
        ])
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.user.id', $supervisor->id);
    }

    public function test_supervisor_can_dispatch_an_active_incident(): void
    {
        [, $ward] = $this->createGeography();
        $agent = User::factory()->agent($ward->id)->create();
        $supervisor = User::factory()->supervisor()->create();

        $incident = Incident::create([
            'user_id' => $agent->id,
            'ward_id' => $ward->id,
            'type' => 'violence',
            'description' => 'Threat reported near the queue.',
            'latitude' => 12.00000000,
            'longitude' => 9.00000000,
            'status' => 'open',
        ]);

        Sanctum::actingAs($supervisor);

        $this->putJson("/api/v1/incidents/{$incident->id}/dispatch")
            ->assertOk()
            ->assertJsonPath('data.status', 'dispatched');

        $this->assertDatabaseHas('incidents', [
            'id' => $incident->id,
            'status' => 'dispatched',
        ]);
    }

    private function createGeography(string $lgaName = 'Kazaure', string $wardName = 'Kazaure Central'): array
    {
        $lga = Lga::create(['name' => $lgaName . ' ' . uniqid()]);
        $ward = Ward::create([
            'lga_id' => $lga->id,
            'name' => $wardName . ' ' . uniqid(),
        ]);

        return [$lga, $ward];
    }
}
