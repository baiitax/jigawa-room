<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('incidents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->foreignId('ward_id')->constrained();
            $table->enum('type', ['violence', 'material_delay', 'intimidation', 'other']);
            $table->text('description')->nullable();
            $table->string('evidence_image_path')->nullable();
            $table->decimal('latitude', 10, 8);
            $table->decimal('longitude', 11, 8);
            $table->enum('status', ['open', 'dispatched', 'resolved'])->default('open');
            $table->timestamps();
        });
    }
};