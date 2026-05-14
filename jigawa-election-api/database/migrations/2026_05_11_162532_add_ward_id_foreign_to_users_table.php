<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // We safely add the foreign key constraint now that the 'wards' table exists
            $table->foreign('ward_id')
                  ->references('id')
                  ->on('wards')
                  ->onDelete('set null'); // If a ward is deleted, the user remains but ward_id becomes null
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['ward_id']);
        });
    }
};