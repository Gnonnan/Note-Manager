<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['nom', 'coefficient', 'classe_id'])]
class Subject extends Model
{
    public function classe(): BelongsTo
    {
        return $this->belongsTo(Classe::class);
    }

    public function teachers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'teacher_subjects', 'subject_id', 'user_id');
    }

    public function grades(): HasMany
    {
        return $this->hasMany(Grade::class);
    }
}
