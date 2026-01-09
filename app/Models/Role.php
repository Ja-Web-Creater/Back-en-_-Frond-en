<?php

namespace App\Models;

use Spatie\Permission\Models\Role as SpatieRole;

class Role extends SpatieRole
{
    // Es vital que estos nombres coincidan exactamente con la migración y el React
    protected $fillable = [
        'name',
        'guard_name',
        'descripcion',
        'nivel',
    ];
}