<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Ward;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Web Portal Users (Using standard emails)
        User::create([
            'name'     => 'System Administrator',
            'email'    => 'admin@jigawaelections.com',
            'password' => Hash::make('securepassword123'),
            'role'     => 'admin',
        ]);

        User::create([
            'name'     => 'Principal Executive',
            'email'    => 'executive@jigawaelections.com',
            'password' => Hash::make('securepassword123'),
            'role'     => 'executive',
        ]);

        User::create([
            'name'     => 'War Room Supervisor 1',
            'email'    => 'supervisor1@jigawaelections.com',
            'password' => Hash::make('securepassword123'),
            'role'     => 'supervisor',
        ]);

        // 2. Create Field Agents (Using Agent IDs and PINs)
        // We will grab the first two wards generated from the LgaSeeder
        $ward1 = Ward::first();
        $ward2 = Ward::skip(1)->first();

        User::create([
            'name'     => 'Musa Ibrahim',
            'agent_id' => 'JIG-AGT-001',
            'pin'      => Hash::make('123456'), // 6-digit PIN
            'role'     => 'agent',
            'ward_id'  => $ward1->id,
            // Notice: device_uuid is null. It will be bound on their first login!
        ]);

        User::create([
            'name'     => 'Aisha Bello',
            'agent_id' => 'JIG-AGT-002',
            'pin'      => Hash::make('123456'),
            'role'     => 'agent',
            'ward_id'  => $ward2->id,
        ]);
    }
}