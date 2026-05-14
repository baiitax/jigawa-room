<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    
    public function up(): void 
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            
            // Web Users (Admins, Supervisors, Executives)
            $table->string('email')->unique()->nullable();
            $table->string('password')->nullable(); // Standard hashed password for web
            
            // Field Agents
            $table->string('agent_id')->unique()->nullable(); // e.g., JIG-KAZ-014
            $table->string('pin')->nullable(); // Hashed 6-digit PIN. Nullable because Admins don't use PINs.
            $table->string('device_uuid')->nullable(); // Hardware locking for agents
            
            // Role & Relationships
            $table->enum('role', ['agent', 'supervisor', 'admin', 'executive']);
            
            // Notice: We do NOT use constrained() here yet to prevent migration crashes.
            // We just create the integer column. We will add the foreign key constraint later.
            $table->unsignedBigInteger('ward_id')->nullable(); 
            
            $table->boolean('is_active')->default(true);
            $table->rememberToken();
            $table->timestamps();
        });

        // Required by Laravel 11 for password resets
        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        // Required by Laravel 11 to handle Web Portal sessions securely
        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};