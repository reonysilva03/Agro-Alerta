<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'telefone')) {
                $table->string('telefone', 20)->nullable()->after('email');
            }
        });

        Schema::create('propriedades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('nome');
            $table->string('codigo_car')->nullable();
            $table->string('municipio')->default('Caxias - MA');
            $table->decimal('area_ha', 10, 2)->default(0);
            $table->decimal('perimetro_km', 10, 2)->default(0);
            $table->json('poligono'); // Array de coordenadas [[lat, lng], ...]
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('propriedades');
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('telefone');
        });
    }
};
