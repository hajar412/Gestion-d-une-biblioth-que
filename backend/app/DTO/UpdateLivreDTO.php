<?php

namespace App\DTO;

class UpdateLivreDTO
{
    public function __construct(
        public readonly ?string $titre = null,
        public readonly ?string $auteur = null,
        public readonly ?float $prix = null,
        public readonly ?int $quantite = null,
    ) {
    }

    public static function fromArray(array $data): self
    {
        return new self(
            $data['titre'] ?? null,
            $data['auteur'] ?? null,
            isset($data['prix']) ? (float) $data['prix'] : null,
            isset($data['quantite']) ? (int) $data['quantite'] : null,
        );
    }

    public function toArray(): array
    {
        return array_filter([
            'titre'    => $this->titre,
            'auteur'   => $this->auteur,
            'prix'     => $this->prix,
            'quantite' => $this->quantite,
        ], fn ($valeur) => $valeur !== null);
    }
}