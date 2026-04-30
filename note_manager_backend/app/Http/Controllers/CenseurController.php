<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Classe;
use App\Models\Student;
use App\Models\User;
use App\Models\Grade;
use App\Models\AverageLog;
use App\Models\Subject;
use Illuminate\Support\Facades\DB;

class CenseurController extends Controller
{
    public function dashboardStats(Request $request)
    {
        $classesCount = Classe::count();
        $studentsCount = Student::count();
        $teachersCount = User::where('role', 'enseignant')->count();
        $gradesCount = Grade::count();

        // Classes grouped by niveau
        $classesByCycle = Classe::all()->groupBy('niveau');

        return response()->json([
            'stats' => [
                'classes' => $classesCount,
                'students' => $studentsCount,
                'teachers' => $teachersCount,
                'grades' => $gradesCount,
            ],
            'classesByCycle' => $classesByCycle
        ]);
    }

    public function globalRankings(Request $request)
    {
        $query = AverageLog::with(['student.classe']);

        if ($request->has('class_id') && $request->class_id) {
            $query->whereHas('student', function ($q) use ($request) {
                $q->where('classe_id', $request->class_id);
            });
        }

        if ($request->has('cycle') && $request->cycle) {
            $query->whereHas('student.classe', function ($q) use ($request) {
                $q->where('cycle', $request->cycle);
            });
        }

        if ($request->has('search') && $request->search) {
            $searchTerm = $request->search;
            $query->whereHas('student', function ($q) use ($searchTerm) {
                $q->where('nom', 'LIKE', "%{$searchTerm}%")
                  ->orWhere('prenom', 'LIKE', "%{$searchTerm}%");
            });
        }

        $rankings = $query->orderBy('moyenne', 'desc')->get();
        return response()->json($rankings);
    }

    public function getSubjects(Request $request)
    {
        $classes = Classe::with('subjects')->get();
        return response()->json($classes);
    }

    public function updateCoefficient(Request $request, $id)
    {
        $request->validate([
            'coefficient' => 'required|numeric|min:0.5',
        ]);

        $subject = Subject::findOrFail($id);
        $subject->coefficient = $request->coefficient;
        $subject->save();

        return response()->json(['message' => 'Coefficient mis à jour', 'subject' => $subject]);
    }

    public function recalculateAverages(Request $request)
    {
        AverageLog::truncate();

        $students = Student::with(['classe.subjects', 'grades'])->get();
        $averages = [];

        foreach ($students as $student) {
            $totalMoyenneCoeff = 0;
            $totalCoeff = 0;

            foreach ($student->classe->subjects as $subject) {
                $grades = $student->grades->where('subject_id', $subject->id);
                if ($grades->count() > 0) {
                    $subjectAvg = $grades->avg('valeur');
                    $totalMoyenneCoeff += $subjectAvg * $subject->coefficient;
                    $totalCoeff += $subject->coefficient;
                }
            }

            if ($totalCoeff > 0) {
                $generalAvg = $totalMoyenneCoeff / $totalCoeff;
                $averages[] = [
                    'student_id' => $student->id,
                    'moyenne' => round($generalAvg, 2),
                    'moyenne_coeff' => $totalMoyenneCoeff,
                ];
            }
        }

        usort($averages, function ($a, $b) {
            return $b['moyenne'] <=> $a['moyenne'];
        });

        foreach ($averages as $index => $avgData) {
            AverageLog::create([
                'student_id' => $avgData['student_id'],
                'moyenne' => $avgData['moyenne'],
                'moyenne_coeff' => $avgData['moyenne_coeff'],
                'rang' => $index + 1,
            ]);
        }

        return response()->json(['message' => 'Moyennes recalculées avec succès']);
    }

    public function storeClass(Request $request)
    {
        $request->validate([
            'nom' => 'required|string|max:255',
            'niveau' => 'required|string|max:255',
            'cycle' => 'required|string|max:255',
        ]);

        $classe = Classe::create([
            'nom' => $request->nom,
            'niveau' => $request->niveau,
            'serie' => $request->cycle ?? $request->niveau,
        ]);

        return response()->json(['message' => 'Classe créée', 'classe' => $classe], 201);
    }

    public function destroyClass($id)
    {
        $classe = Classe::findOrFail($id);
        // We could add more logic here to handle cascading deletes if not in DB
        $classe->delete();
        return response()->json(['message' => 'Classe supprimée']);
    }

    public function getClassDetails($id)
    {
        $classe = Classe::with(['students.grades.subject', 'subjects'])->findOrFail($id);
        
        $studentsData = [];
        foreach ($classe->students as $student) {
            $avgs = [];
            foreach ($classe->subjects as $subject) {
                $grades = $student->grades->where('subject_id', $subject->id);
                $avgs[$subject->id] = $grades->count() > 0 ? round($grades->avg('valeur'), 2) : '-';
            }
            $studentsData[] = [
                'id' => $student->id,
                'nom' => $student->nom,
                'prenom' => $student->prenom,
                'averages' => $avgs,
            ];
        }

        return response()->json([
            'id' => $classe->id,
            'nom' => $classe->nom,
            'niveau' => $classe->niveau,
            'subjects' => $classe->subjects,
            'students' => $studentsData,
        ]);
    }

    public function storeTeacher(Request $request)
    {
        $request->validate([
            'nom' => 'required|string|max:255',
            'login' => 'required|string|unique:users,login|max:255',
            'password' => 'required|string|min:6',
        ]);

        $teacher = User::create([
            'nom' => $request->nom,
            'login' => $request->login,
            'password' => \Illuminate\Support\Facades\Hash::make($request->password),
            'role' => 'enseignant',
        ]);

        return response()->json(['message' => 'Enseignant créé', 'teacher' => $teacher], 201);
    }

    public function destroyTeacher($id)
    {
        $teacher = User::findOrFail($id);
        if ($teacher->role !== 'enseignant') {
            return response()->json(['message' => 'Can only delete teachers'], 400);
        }
        $teacher->delete();
        return response()->json(['message' => 'Enseignant supprimé']);
    }

    public function getTeachers(Request $request)
    {
        $teachers = User::where('role', 'enseignant')->with(['subjects.classe'])->get();
        return response()->json($teachers);
    }

    public function getStudents(Request $request)
    {
        $students = Student::with('classe')->orderBy('nom')->get();
        return response()->json($students);
    }

    public function assignTeacher(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'classe_id' => 'required|exists:classes,id',
            'subject_nom' => 'required|string',
        ]);

        // Find or create subject for that class
        $subject = Subject::firstOrCreate([
            'classe_id' => $request->classe_id,
            'nom' => $request->subject_nom
        ], [
            'coefficient' => 1.0
        ]);

        // Assign to teacher subject link
        DB::table('teacher_subjects')->updateOrInsert([
            'user_id' => $request->user_id,
            'subject_id' => $subject->id
        ]);

        return response()->json(['message' => 'Enseignant assigné avec succès']);
    }
}
