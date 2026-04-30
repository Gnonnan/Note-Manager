<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['nom', 'prenom', 'classe_id'])]
class Student extends Model
{
    public function classe(): BelongsTo
    {
        return $this->belongsTo(Classe::class);
    }

    public function grades(): HasMany
    {
        return $this->hasMany(Grade::class);
    }

    public function averageLogs(): HasMany
    {
        return $this->hasMany(AverageLog::class);
    }
}
