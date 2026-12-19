<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LivreResource;
use App\Services\LivreService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\DTO\CreateLivreDTO;
use App\Http\Requests\StoreLivreRequest;
use App\DTO\UpdateLivreDTO;
use App\Http\Requests\UpdateLivreRequest;

class LivreController extends Controller
{
    public function __construct(private LivreService $livreService)
    {
    }

    public function index()
    {
        return LivreResource::collection($this->livreService->tous());
    }

    public function store(StoreLivreRequest $request): JsonResponse
{
    $dto = CreateLivreDTO::fromArray($request->validated());
    $livre = $this->livreService->creer($dto);

    return (new LivreResource($livre))
        ->response()
        ->setStatusCode(201);
}

    public function show(int $id): JsonResponse|LivreResource
    {
        $livre = $this->livreService->trouver($id);

        if (!$livre) {
            return response()->json(['message' => 'Livre introuvable.'], 404);
        }

        return new LivreResource($livre);
    }

    public function update(UpdateLivreRequest $request, int $id): JsonResponse|LivreResource
    {
        $livre = $this->livreService->trouver($id);

        if (!$livre) {
            return response()->json(['message' => 'Livre introuvable.'], 404);
        }

        $dto = UpdateLivreDTO::fromArray($request->validated());

        return new LivreResource($this->livreService->modifier($livre, $dto));
    }

    public function destroy(int $id): JsonResponse
    {
        $livre = $this->livreService->trouver($id);

        if (!$livre) {
            return response()->json(['message' => 'Livre introuvable.'], 404);
        }

        $this->livreService->supprimer($livre);

        return response()->json(null, 204);
    }

    
}
