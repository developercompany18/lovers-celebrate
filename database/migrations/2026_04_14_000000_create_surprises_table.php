<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('surprises', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('relationship');
            $table->dateTime('unlock_time');
            $table->string('plan')->default('free');
            $table->text('secret_note')->nullable();
            $table->string('bg_music')->nullable();
            $table->json('images');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('surprises');
    }
};
