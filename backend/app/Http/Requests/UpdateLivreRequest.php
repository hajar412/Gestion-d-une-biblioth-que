<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateLivreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // PUT : tous les champs obligatoires. PATCH : seulement ceux envoyés.
        $presence = $this->isMethod('PUT') ? ['required'] : ['sometimes', 'required'];

        return [
            'titre'    => [...$presence, 'string', 'max:255'],
            'auteur'   => [...$presence, 'string', 'max:150'],
            'prix'     => [...$presence, 'numeric', 'min:0', 'max:99999999.99'],
            'quantite' => [...$presence, 'integer', 'min:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'titre.required'    => 'Le titre est obligatoire.',
            'auteur.required'   => "L'auteur est obligatoire.",
            'prix.required'     => 'Le prix est obligatoire.',
            'prix.numeric'      => 'Le prix doit être un nombre.',
            'prix.min'          => 'Le prix doit être positif ou nul.',
            'quantite.required' => 'La quantité est obligatoire.',
            'quantite.integer'  => 'La quantité doit être un nombre entier.',
            'quantite.min'      => 'La quantité doit être positive ou nulle.',
        ];
    }
}
