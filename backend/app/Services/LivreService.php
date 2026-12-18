<?php

namespace App\Services;

use App\Models\Livre;
use Illuminate\Database\Eloquent\Collection;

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
}