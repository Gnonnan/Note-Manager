<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $json = file_get_contents('/home/xiru/.gemini/antigravity/brain/58b86fae-9e1f-473e-a8bc-2ca208a83408/scratch/data.json');
        $data = json_decode($json, true);

        // 1. Classes
        foreach ($data['CLASSES'] as $cls) {
            \Illuminate\Support\Facades\DB::table('classes')->insert([
                'id' => $cls['id'],
                'nom' => $cls['nom'],
                'niveau' => $cls['cycle'], // Mapping cycle to niveau
                'serie' => 'Unique', // Default
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 2. Subjects
        foreach ($data['SUBS'] as $classId => $subjects) {
            foreach ($subjects as $sub) {
                \Illuminate\Support\Facades\DB::table('subjects')->insert([
                    'id' => $sub['id'],
                    'nom' => $sub['nom'],
                    'coefficient' => $sub['coeff'],
                    'classe_id' => $classId,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        // 3. Students
        foreach ($data['STUDENTS'] as $classId => $students) {
            foreach ($students as $stu) {
                \Illuminate\Support\Facades\DB::table('students')->insert([
                    'id' => $stu['id'],
                    'nom' => $stu['nom'],
                    'prenom' => $stu['prenom'],
                    'classe_id' => $classId,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        // 4. Users & Teacher_Subjects
        foreach ($data['USERS'] as $user) {
            $userId = $user['id'];
            \Illuminate\Support\Facades\DB::table('users')->insert([
                'id' => $userId,
                'nom' => $user['name'],
                'login' => $user['login'],
                'role' => $user['role'],
                'password' => \Illuminate\Support\Facades\Hash::make('password'), // default password
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Teacher Assignments
            if (isset($user['assignments'])) {
                foreach ($user['assignments'] as $assign) {
                    // Find subject ID by classId and subjectNom
                    $subject = \Illuminate\Support\Facades\DB::table('subjects')
                        ->where('classe_id', $assign['classId'])
                        ->where('nom', $assign['subjectNom'])
                        ->first();
                    
                    if ($subject) {
                        \Illuminate\Support\Facades\DB::table('teacher_subjects')->insert([
                            'user_id' => $userId,
                            'subject_id' => $subject->id,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                    }
                }
            }
        }
    }
}
