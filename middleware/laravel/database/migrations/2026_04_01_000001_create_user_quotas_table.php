<?php
// ============================================================
// Laravel Migration: user_quotas // DIGITAL_IDENTITY_SCHEMA
// ============================================================

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('user_quotas', function (Blueprint $table) {
            $table->id();
            $table->string('user_id')->unique();
            // Default: 10 GB // DEFAULT_CYBER_SPACE
            $table->bigInteger('max_storage_bytes')->default(10 * 1024 * 1024 * 1024);
            $table->bigInteger('current_usage_bytes')->default(0);
            $table->string('culture_tag')->nullable();
            $table->string('region')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_quotas');
    }
};
