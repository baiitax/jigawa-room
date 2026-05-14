<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users'); // The agent who submitted
            $table->foreignId('ward_id')->constrained();
            $table->string('polling_unit_name');
            
            // Result Data
            $table->integer('registered_voters');
            $table->integer('accredited_voters');
            $table->integer('party_a_votes')->default(0); // Replace with actual party names
            $table->integer('party_b_votes')->default(0);
            
            // Evidence & Metadata
            $table->string('ec8a_image_path'); // URL to the image stored in Supabase Storage/S3
            $table->decimal('latitude', 10, 8); // GPS Tracking
            $table->decimal('longitude', 11, 8); // GPS Tracking
            
            // Verification Workflow
            $table->enum('status', ['pending', 'verified', 'flagged'])->default('pending');
            $table->foreignId('verified_by')->nullable()->constrained('users'); // Supervisor ID
            $table->timestamp('verified_at')->nullable();
            
            $table->timestamps();
        });
    }
};