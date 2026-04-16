# CinéZone

Application web de gestion et découverte de films. Catalogue, favoris, watchlist, notation, recommandations IA via Mistral et assistant conversationnel.

---

## Stack

| Couche | Technologie |
|---|---|
| Frontend | React 19, Vite, React Router v7 |
| Backend | Node.js, Express 5, Sequelize |
| Base de données | MariaDB 11 |
| IA | API Mistral (mistral-small) |
| Films | API TMDB |
| Reverse proxy | Nginx |
| Conteneurs | Docker Compose |

---

## Prérequis

- Docker Desktop installé et lancé
- Node.js 20+ (pour le dev local)
- Un compte TMDB → [themoviedb.org](https://www.themoviedb.org/settings/api)
- Un compte Mistral → [console.mistral.ai](https://console.mistral.ai/)

---

## Installation

### 1. Cloner le repo

```bash
git clone <url-du-repo>
cd N4-CineZone
```

### 2. Configurer les variables d'environnement

Copier `.env.example` en `.env` et remplir les valeurs :

```bash
cp .env.example .env
```

```env
DB_NAME=cinezone
DB_USER=root
DB_PASSWORD=ton_mot_de_passe
DB_HOST=db
JWT_SECRET=une_chaine_aleatoire_longue
JWT_EXPIRES_IN=7d
TMDB_API_KEY=ta_cle_tmdb
MISTRAL_API_KEY=ta_cle_mistral
PORT=8000
```

### 3. Lancer le projet

```bash
docker compose up --build
```

L'app est disponible sur [http://localhost](http://localhost)

---

## URLs

| Service | URL |
|---|---|
| App (nginx) | http://localhost |
| Frontend (dev) | http://localhost:3000 |
| API backend | http://localhost:8000/api |
| phpMyAdmin | http://localhost:8080 |

---

## API — Endpoints principaux

### Auth
| Méthode | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |
| GET | `/api/auth/me` | Profil connecté |

### Films
| Méthode | Route | Description |
|---|---|---|
| GET | `/api/films` | Liste avec filtres et pagination |
| GET | `/api/films/:id` | Détail d'un film |
| GET | `/api/films/categories` | Liste des catégories |

**Paramètres de filtrage pour `/api/films` :**
- `search` — recherche par titre
- `category` — filtrer par genre
- `minRating` — note minimale
- `sort` — `rating_desc`, `rating_asc`, `year_desc`, `title_asc`
- `page`, `limit`

### Espace membre (authentifié)
| Méthode | Route | Description |
|---|---|---|
| GET/POST/DELETE | `/api/me/favorites/:filmId` | Favoris |
| GET/POST/PUT/DELETE | `/api/me/watchlist/:filmId` | Watchlist |
| GET/POST/DELETE | `/api/me/ratings/:filmId` | Notes |
| GET | `/api/me/history` | Historique de consultation |

### IA
| Méthode | Route | Description |
|---|---|---|
| POST | `/api/ia/recommandations` | 5 recommandations personnalisées |
| POST | `/api/ia/chat` | Assistant conversationnel |

---

## Importer des films depuis TMDB

Via l'interface admin ou directement :

```bash
# ID TMDB d'un film (ex: Inception = 27205)
curl -X POST http://localhost:8000/api/admin/films/import-tmdb \
  -H "Authorization: Bearer <token_admin>" \
  -H "Content-Type: application/json" \
  -d '{"tmdbId": 27205}'
```

Ou via le script de seed :

```bash
docker exec cinezone_backend npm run seed
```

---

## Tests

### Tests unitaires (30 tests)

```bash
cd cinezone-backend
npm test
```

### Tests e2e (5 tests Playwright)

L'app doit tourner (`docker compose up`).

```bash
npm run test:e2e
```

---

## CI/CD

GitHub Actions configuré dans [.github/workflows/ci.yml](.github/workflows/ci.yml) :

- **Push sur `dev`** → tests backend
- **Push sur `main`** → tests backend + build frontend + tests e2e
- **PR vers `main`** → tests backend + build frontend

**Secrets GitHub à configurer :**
- `JWT_SECRET`
- `TMDB_API_KEY`
- `MISTRAL_API_KEY`

---

## Structure du projet

```
N4-CineZone/
├── cinezone-backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/        # tmdb.service.js, mistral.service.js
│   │   ├── utils/           # logger.js (Winston)
│   │   └── __tests__/       # 30 tests unitaires
│   └── Dockerfile
├── cinezone-frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── Dockerfile
├── e2e/                     # 5 tests Playwright
├── nginx/
├── .github/workflows/       # CI/CD
├── docker-compose.yml
└── .env.example
```
