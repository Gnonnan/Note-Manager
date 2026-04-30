<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('average_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->onUpdate('cascade')->onDelete('cascade');
            $table->decimal('moyenne', 5, 2);
            $table->decimal('moyenne_coeff', 7, 4);
            $table->smallInteger('rang')->unsigned()->nullable();
            $table->dateTime('date_calcul')->useCurrent();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('average_logs');
    }
};
