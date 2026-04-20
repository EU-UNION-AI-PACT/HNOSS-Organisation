# Laravel — Shadow Nexus

Enterprise-Backend für User-Management, Admin-Panel, E-Mail-Automation.
Kommuniziert mit der Bun-Middleware (Glitch-Gateway) per HTTP.

## Setup

```bash
composer install
cp ../../.env.example .env
php artisan key:generate
php artisan migrate --database=sqlite
php artisan serve --port=8000
```

## Endpunkte

| Methode | Pfad                          | Beschreibung                           |
|---------|-------------------------------|----------------------------------------|
| GET     | `/api/storage/{userId}/stats` | User-Speicher-Statistiken              |
| POST    | `/api/storage/{userId}/quota` | Admin: Speicher-Limit setzen           |
| GET     | `/api/health`                 | Liveness                               |

Das Scaffolding enthält nur die HCOS-spezifischen Klassen — ein
vollständiges Laravel-Projekt sollte per
`composer create-project laravel/laravel .` initialisiert und dann
die hier vorhandenen Dateien ins Projekt übernommen werden.
