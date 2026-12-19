# Gestion d'une bibliothèque : API REST Laravel + interface web

- `backend/` : API REST Laravel (MariaDB)
- `frontend/` : interface HTML / Bootstrap / JavaScript

## Lancer le backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Créer la base `bibliotheque` dans phpMyAdmin, renseigner `DB_DATABASE`, `DB_USERNAME` et `DB_PASSWORD` dans `backend/.env`, puis :

```bash
php artisan migrate
php artisan serve
```

L'API est disponible sur `http://127.0.0.1:8000/api/livres`.

## Lancer le frontend

Ouvrir `frontend/index.html` avec l'extension Live Server de VS Code (adresse `http://127.0.0.1:5500`).