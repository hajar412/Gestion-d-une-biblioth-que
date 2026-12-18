<?php

use App\Http\Controllers\Api\LivreController;
use Illuminate\Support\Facades\Route;

Route::apiResource('livres', LivreController::class);