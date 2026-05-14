<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('wards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lga_id')->constrained()->cascadeOnDelete();
            $table->string('name'); // e.g., "Kazaure Ward", "Dabo"
            $table->timestamps();
            
            // Ensures a ward name isn't duplicated within the same LGA
            $table->unique(['lga_id', 'name']); 
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('wards');
    }
};