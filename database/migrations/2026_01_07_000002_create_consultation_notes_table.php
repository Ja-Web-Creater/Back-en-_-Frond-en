<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('consultation_notes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('medical_record_id')->constrained('medical_records')->onDelete('cascade');
            $table->date('date');
            $table->string('reason');
            $table->text('diagnosis');
            $table->text('treatment');
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('consultation_notes');
    }
};
