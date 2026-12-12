<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Propriedade extends Model
{
    protected $fillable = [
        'user_id',
        'nome',
        'codigo_car',
        'municipio',
        'area_ha',
        'perimetro_km',
        'poligono',
    ];

    protected $casts = [
        'poligono' => 'array',
        'area_ha' => 'float',
        'perimetro_km' => 'float',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}