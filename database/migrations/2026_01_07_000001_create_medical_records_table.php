<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('medical_records', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('patientId')->unique();
            $table->date('dob');
            $table->string('gender');
            $table->text('allergies')->nullable();
            $table->text('chronicDiseases')->nullable();
            $table->text('pastSurgeries')->nullable();
            $table->timestamps();
        });
    }
    public function down(): void {
        Schema::dropIfExists('medical_records');
    }
};
