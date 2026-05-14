<?php

namespace Database\Seeders;

use App\Models\Lga;
use App\Models\Ward;
use Illuminate\Database\Seeder;

class LgaAndWardSeeder extends Seeder
{
    public function run(): void
    {
        // The 27 authentic LGAs of Jigawa State
        $lgas = [
            'Auyo', 'Babura', 'Biriniwa', 'Birnin Kudu', 'Buji', 'Dutse', 
            'Gagarawa', 'Garki', 'Gumel', 'Guri', 'Gwaram', 'Gwiwa', 'Hadejia', 
            'Jahun', 'Kafin Hausa', 'Kaugama', 'Kazaure', 'Kiri Kasama', 'Kiyawa', 
            'Maigatari', 'Malam Madori', 'Miga', 'Ringim', 'Roni', 'Sule Tankarkar', 
            'Taura', 'Yankwashi'
        ];

        foreach ($lgas as $lgaName) {
            // Create the LGA
            $lga = Lga::create(['name' => $lgaName]);

            // Create 3 sample Wards for each LGA to give us data to play with
            Ward::insert([
                ['lga_id' => $lga->id, 'name' => $lgaName . ' Central Ward', 'created_at' => now(), 'updated_at' => now()],
                ['lga_id' => $lga->id, 'name' => $lgaName . ' North Ward', 'created_at' => now(), 'updated_at' => now()],
                ['lga_id' => $lga->id, 'name' => $lgaName . ' South Ward', 'created_at' => now(), 'updated_at' => now()],
            ]);
        }
    }
}