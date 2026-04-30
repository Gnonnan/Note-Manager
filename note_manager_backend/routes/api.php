<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TeacherController;
use App\Http\Controllers\CenseurController;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/profile', [AuthController::class, 'updateProfile']);

    // Teacher API
    Route::get('/teacher/classes', [TeacherController::class, 'getClasses']);
    Route::get('/teacher/classes/{classId}/subjects/{subjectId}/students', [TeacherController::class, 'getStudents']);
    Route::get('/teacher/classes/{classId}/subjects/{subjectId}/ranking', [TeacherController::class, 'getRanking']);
    Route::post('/teacher/grades', [TeacherController::class, 'storeGrade']);
    Route::delete('/teacher/grades/{id}', [TeacherController::class, 'deleteGrade']);

    // Censeur routes (role check is done inside the controller)
    Route::get('/censeur/dashboard', [CenseurController::class, 'dashboardStats']);
    Route::post('/censeur/recalculate', [CenseurController::class, 'recalculateAverages']);
    Route::get('/censeur/rankings', [CenseurController::class, 'globalRankings']);

    Route::get('/censeur/subjects', [CenseurController::class, 'getSubjects']);
    Route::put('/censeur/subjects/{id}/coefficient', [CenseurController::class, 'updateCoefficient']);

    Route::post('/censeur/classes', [CenseurController::class, 'storeClass']);
    Route::delete('/censeur/classes/{id}', [CenseurController::class, 'destroyClass']);
    Route::get('/censeur/classes/{id}/details', [CenseurController::class, 'getClassDetails']);

    Route::post('/censeur/teachers', [CenseurController::class, 'storeTeacher']);
    Route::delete('/censeur/teachers/{id}', [CenseurController::class, 'destroyTeacher']);
    Route::get('/censeur/all-teachers', [CenseurController::class, 'getTeachers']);

    Route::post('/censeur/assign', [CenseurController::class, 'assignTeacher']);
    Route::get('/censeur/students', [CenseurController::class, 'getStudents']);
});
