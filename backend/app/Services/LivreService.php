<?php

namespace App\Services;

use App\Models\Livre;
use Illuminate\Database\Eloquent\Collection;
use App\DTO\CreateLivreDTO;

class LivreService
{
    public function tous(): Collection
    {
        return Livre::all();
    }

    public function trouver(int $id): ?Livre
    {
        return Livre::find($id);
    }

    public function creer(CreateLivreDTO $dto): Livre
{
    return Livre::create([
        'titre'    => $dto->titre,
        'auteur'   => $dto->auteur,
        'prix'     => $dto->prix,
        'quantite' => $dto->quantite,
    ]);
}
}