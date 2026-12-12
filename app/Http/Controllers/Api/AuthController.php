<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'telefone' => 'nullable|string|max:20',
            'password' => 'required|string|min:6',
            'fazenda_nome' => 'nullable|string|max:255',
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'telefone' => $data['telefone'] ?? null,
            'password' => $data['password'],
        ]);

        // Cria uma propriedade inicial padrão para o produtor já começar usando o mapa
        $user->propriedades()->create([
            'nome' => $data['fazenda_nome'] ?: 'Fazenda ' . explode(' ', $user->name)[0],
            'municipio' => 'Caxias - MA',
            'area_ha' => 1420.5,
            'perimetro_km' => 15.1,
            'poligono' => [
                [-4.8720, -43.3720],
                [-4.8720, -43.3420],
                [-4.8980, -43.3420],
                [-4.8980, -43.3720],
            ],
        ]);

        $token = $user->createToken('agro-alerta-web')->plainTextToken;

        return response()->json([
            'user' => $user->load('propriedades'),
            'token' => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['E-mail ou senha incorretos.'],
            ]);
        }

        $token = $user->createToken('agro-alerta-web')->plainTextToken;

        return response()->json([
            'user' => $user->load('propriedades'),
            'token' => $token,
        ]);
    }

    public function me(Request $request)
    {
        return response()->json($request->user()->load('propriedades'));
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Sessão encerrada com sucesso.']);
    }
}