<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            LgaAndWardSeeder::class, // Run geography first so wards exist
            UserSeeder::class,       // Run users second so they can attach to wards
        ]);
    }
}