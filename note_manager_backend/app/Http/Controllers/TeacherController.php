<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Classe;
use App\Models\Subject;
use App\Models\Student;
use App\Models\Grade;

class TeacherController extends Controller
{
    public function getClasses(Request $request)
    {
        $user = $request->user();
        
        $subjects = $user->subjects()->with('classe')->get();

        $result = $subjects->map(function ($subject) {
            $classId = $subject->classe_id;
            $studentsCount = Student::where('classe_id', $classId)->count();
            
            // Get grades for this subject in this class
            $grades = Grade::where('subject_id', $subject->id)
                ->whereHas('student', function ($query) use ($classId) {
                    $query->where('classe_id', $classId);
                })->get();

            $nbGrades = $grades->count();
            $avg = $nbGrades > 0 ? $grades->avg('valeur') : null;

            return [
                'class_id' => $classId,
                'class_name' => $subject->classe->nom,
                'class_cycle' => $subject->classe->niveau,
                'subject_id' => $subject->id,
                'subject_name' => $subject->nom,
                'subject_coeff' => $subject->coefficient,
                'students_count' => $studentsCount,
                'grades_count' => $nbGrades,
                'average' => $avg ? round($avg, 2) : null,
            ];
        });

        return response()->json($result);
    }

    public function getStudents(Request $request, $classId, $subjectId)
    {
        // Verify teacher has access
        if (!$request->user()->subjects()->where('subject_id', $subjectId)->exists()) {
            return response()->json(['message' => 'Unauthorized access to this subject'], 403);
        }

        $students = Student::where('classe_id', $classId)->get();
        $grades = Grade::where('subject_id', $subjectId)
            ->whereIn('student_id', $students->pluck('id'))
            ->get();

        $result = $students->map(function ($student) use ($grades) {
            $studentGrades = $grades->where('student_id', $student->id)->values();
            $avg = $studentGrades->count() > 0 ? $studentGrades->avg('valeur') : null;
            
            return [
                'id' => $student->id,
                'nom' => $student->nom,
                'prenom' => $student->prenom,
                'grades' => $studentGrades,
                'average' => $avg ? round($avg, 2) : null,
            ];
        });

        return response()->json($result);
    }

    public function storeGrade(Request $request)
    {
        $request->validate([
            'student_id' => 'required|exists:students,id',
            'subject_id' => 'required|exists:subjects,id',
            'type_note' => 'required|in:interro,devoir',
            'valeur' => 'required|numeric|min:0|max:20',
            'date' => 'required|date',
        ]);

        // Validate max 2 devoirs
        if ($request->type_note === 'devoir') {
            $devoirsCount = Grade::where('student_id', $request->student_id)
                ->where('subject_id', $request->subject_id)
                ->where('type_note', 'devoir')
                ->count();
            
            if ($devoirsCount >= 2) {
                return response()->json(['message' => 'Maximum 2 devoirs par matière et par élève'], 422);
            }
        }

        $grade = Grade::create($request->all());

        return response()->json(['message' => 'Note enregistrée avec succès', 'grade' => $grade], 201);
    }

    public function deleteGrade(Request $request, $id)
    {
        $grade = Grade::findOrFail($id);
        
        // Ensure the teacher owns the subject
        if (!$request->user()->subjects()->where('subject_id', $grade->subject_id)->exists()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $grade->delete();

        return response()->json(['message' => 'Note supprimée']);
    }

    public function getRanking(Request $request, $classId, $subjectId)
    {
        // Verify teacher has access
        if (!$request->user()->subjects()->where('subject_id', $subjectId)->exists()) {
            return response()->json(['message' => 'Unauthorized access to this subject'], 403);
        }

        $students = Student::where('classe_id', $classId)->get();
        $grades = Grade::where('subject_id', $subjectId)
            ->whereIn('student_id', $students->pluck('id'))
            ->get();

        $ranking = $students->map(function ($student) use ($grades) {
            $studentGrades = $grades->where('student_id', $student->id);
            $avg = $studentGrades->count() > 0 ? $studentGrades->avg('valeur') : null;
            $devoirsCount = $studentGrades->where('type_note', 'devoir')->count();
            $interrosCount = $studentGrades->where('type_note', 'interro')->count();
            
            return [
                'id' => $student->id,
                'nom' => $student->nom,
                'prenom' => $student->prenom,
                'average' => $avg ? round($avg, 2) : null,
                'devoirs_count' => $devoirsCount,
                'interros_count' => $interrosCount,
            ];
        })->filter(function ($student) {
            return $student['average'] !== null;
        })->sortByDesc('average')->values();

        // Assign ranks
        $ranking = $ranking->map(function ($student, $index) {
            $student['rang'] = $index + 1;
            return $student;
        });

        return response()->json($ranking);
    }
}
