<?php

namespace App\DTO;

class CreateLivreDTO
{
    public function __construct(
        public readonly string $titre,
        public readonly string $auteur,
        public readonly float $prix,
        public readonly int $quantite,
    ) {
    }

    public static function fromArray(array $data): self
    {
        return new self(
            $data['titre'],
            $data['auteur'],
            (float) $data['prix'],
            (int) $data['quantite'],
        );
    }
}