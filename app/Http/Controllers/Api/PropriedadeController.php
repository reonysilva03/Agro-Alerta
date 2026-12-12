<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Propriedade;
use Illuminate\Http\Request;

class PropriedadeController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            $request->user()->propriedades()->orderBy('id')->get()
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nome' => 'required|string|max:255',
            'codigo_car' => 'nullable|string|max:100',
            'municipio' => 'nullable|string|max:150',
            'area_ha' => 'required|numeric|min:0',
            'perimetro_km' => 'required|numeric|min:0',
            'poligono' => 'required|array|min:3',
        ]);

        $propriedade = $request->user()->propriedades()->create([
            'nome' => $data['nome'],
            'codigo_car' => $data['codigo_car'] ?? null,
            'municipio' => $data['municipio'] ?? 'Caxias - MA',
            'area_ha' => $data['area_ha'],
            'perimetro_km' => $data['perimetro_km'],
            'poligono' => $data['poligono'],
        ]);

        return response()->json($propriedade, 201);
    }

    public function update(Request $request, Propriedade $propriedade)
    {
        if ($propriedade->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Não autorizado.'], 403);
        }

        $data = $request->validate([
            'nome' => 'sometimes|string|max:255',
            'codigo_car' => 'nullable|string|max:100',
            'area_ha' => 'sometimes|numeric|min:0',
            'perimetro_km' => 'sometimes|numeric|min:0',
            'poligono' => 'sometimes|array|min:3',
        ]);

        $propriedade->update($data);

        return response()->json($propriedade);
    }
}
