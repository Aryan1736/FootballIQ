<div align="center">

# ⚽ FootballIQ

**A full-stack football analytics platform delivering live league standings, matchday fixtures, club performance insights, player profiles, and personalized favorites.**

[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.6-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

[Live Demo](https://football-iq-tau.vercel.app/) · [Repository](https://github.com/Aryan1736/FootballIQ) · [Report Bug](https://github.com/Aryan1736/FootballIQ/issues)

</div>

---

## Overview

**FootballIQ** is a full-stack football intelligence and analytics web application built with **React**, **Spring Boot**, **PostgreSQL**, and **Redis**. It aggregates live competition data across Europe's top five domestic leagues—**Premier League**, **La Liga**, **Bundesliga**, **Serie A**, and **Ligue 1**—and presents it through a fast, dark-themed matchday interface.

### What It Solves
- **Unified Matchday View:** Brings together league tables, upcoming fixtures, recent results, and golden boot races in one responsive command center instead of scattered pages.
- **Rate-Limit-Aware API Proxy:** Shields the external `football-data.org` API behind a Spring Boot backend with two-tier caching (in-memory + optional Redis) to reduce latency and avoid upstream `429` rate limits.
- **Personalized Tracking:** Lets authenticated users bookmark favorite clubs and players into a persistent **My FootballIQ** workspace backed by PostgreSQL and stateless JWT authentication.

---

## Features

### 📊 Football Analytics & Matchday Data
- **Multi-League Command Center:** Switch seamlessly between **Premier League (`PL`)**, **La Liga (`PD`)**, **Bundesliga (`BL1`)**, **Serie A (`SA`)**, and **Ligue 1 (`FL1`)** with league selection persisted in `localStorage`.
- **Dashboard KPIs:** Instant summary cards for **League Leader**, **Next Kickoff**, and **Golden Boot** leader.
- **Full League Standings:** Complete table displaying position, club crest, matches played, wins, draws, losses, goals for/against, goal difference, and points.
- **Fixtures & Results:** Matchday-grouped schedules with an **Upcoming** (`TIMED`) and **Results** (`FINISHED`) toggle.
- **Club Profile & Team Analytics:** Club metadata (venue, founded year, coach, club colors), **Recharts** Wins/Draws/Losses donut visualization, goal metrics, **Recent Form** (`W`/`D`/`L`) badges, last 10 finished matches, and clickable squad roster.
- **Player Profiles:** Detailed player view with position, nationality, shirt number, date of birth, current club, contract dates, and active competitions.
- **Top Scorers Leaderboard:** Ranked league goal-scoring leaders linking directly to player profiles.

### 🔍 Discovery & Personalization
- **Live Entity Search:** Navbar search querying clubs across all five supported leagues and dynamically indexed players.
- **JWT Authentication:** Stateless user registration and login powered by Spring Security, BCrypt password hashing, and custom HMAC-SHA256 JWT tokens.
- **My FootballIQ Favorites:** Authenticated users can save and remove favorite teams and players, synced with PostgreSQL and surfaced on the dashboard.

### ⚡ Performance & Resilience
- **Two-Tier Caching:** 5-minute in-memory service caches backed by an optional configurable Redis cache (`StringRedisTemplate` + Jackson) with graceful fallback.
- **Loading & Empty States:** Dedicated skeleton loaders (`DashboardSkeleton`, `TeamSkeleton`) and contextual `EmptyState` components when data is unavailable.

---

## Screenshots / Application Preview

> [!NOTE]
> No screenshots are currently committed to the repository. Add screenshots to a `docs/screenshots/` directory and link them below using relative paths.

**Recommended views to capture:**
1. **Main Dashboard (`/`)** — Desktop view showing the `My FootballIQ` card, KPI cards, standings preview, upcoming fixtures, top scorers, and latest results.
2. **Team Profile & Analytics (`/team/57/PL`)** — Club header, Recharts W/D/L donut chart, `Recent Form` badges, and squad table.
3. **Full Standings (`/standings`)** — Complete 20-club league table.
4. **Matches View (`/matches`)** — Matchday-grouped cards with the `Upcoming` / `Results` toggle.
5. **Live Search & Auth (`/login`, `/register`)** — Navbar search dropdown and authentication screen.

<!-- Example once added:
![FootballIQ Dashboard](docs/screenshots/dashboard.png)
-->

---

## Tech Stack

| Category | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, Axios, Recharts 3 |
| **Backend** | Java 21, Spring Boot 4.0.6 (Web, Data JPA, Data Redis, Security), Jackson, Lombok, Maven (`mvnw`) |
| **Database** | PostgreSQL (hosted on Neon in production) |
| **Caching** | In-memory `HashMap` TTL cache + optional Redis (`StringRedisTemplate`) |
| **External API** | [football-data.org API v4](https://www.football-data.org/) |
| **Deployment & Infra** | Vercel (Frontend), Render + Docker (`eclipse-temurin:21-jdk`) (Backend), Neon (PostgreSQL) |

---

## System Architecture

```mermaid
flowchart LR
    User["User (Browser)"] -->|"HTTPS / SPA"| Frontend["React + Vite Frontend\n(Vercel)"]
    Frontend -->|"REST + Bearer JWT"| Backend["Spring Boot Backend\n(Render / Docker)"]

    subgraph BackendLayers["Backend Services & Persistence"]
        Backend --> Security["Spring Security + JwtFilter"]
        Backend --> Cache["L1 In-Memory Cache\n(5 min TTL)"]
        Cache -->|"Cache Miss"| Redis["L2 Redis Cache\n(Optional, 30 min TTL)"]
        Backend --> DB[("PostgreSQL (Neon)\nusers, favorites")]
    end

    Redis -->|"Cache Miss"| ExtAPI["football-data.org\nREST API v4"]
```

---

## Data Flow

1. **Client Request:** The React frontend (`apiClient.js`) sends HTTP requests via Axios, automatically attaching `Authorization: Bearer <token>` from `localStorage` when authenticated.
2. **Security & Routing:** Spring Security (`SecurityConfig`) permits public access to `/auth/**` and `/api/football/**` while enforcing JWT validation via `JwtFilter` on `/favorites/**`.
3. **Two-Tier Cache Lookup:**
   - **L1 (In-Memory):** `FootballService`, `TeamService`, and `PlayerService` first check local `HashMap` caches (5-minute / `300,000 ms` TTL).
   - **L2 (Redis):** On L1 miss, `RedisCacheService` checks Redis if `app.redis-cache.enabled=true` (configurable TTL, default `30` minutes).
4. **External API Fetch & Transformation:** On cache miss, the backend calls `https://api.football-data.org/v4/...` with the `X-Auth-Token` header, parses the JSON tree with Jackson `ObjectMapper`, maps the payload into clean DTOs (`StandingDTO`, `MatchDTO`, `TopScorerDTO`, `PlayerDTO`, `TeamMatchDTO`), and populates both cache layers.
5. **User Persistence:** Auth and favorite operations read/write directly to PostgreSQL via Spring Data JPA repositories (`UserRepository`, `FavoriteTeamRepository`, `FavoritePlayerRepository`).

---

## Project Structure

```text
FootballIQ/
├── backened/                                  # Spring Boot backend (Maven + Docker)
│   ├── src/main/java/com/footballiq/backened/
│   │   ├── Config/                            # Security & CORS configuration
│   │   ├── Controller/                        # REST controllers (Auth, Football, Team, Player, Search, Favorite)
│   │   ├── DTO/                               # Request/response data transfer objects
│   │   ├── Entity/                            # JPA entities (User, FavoriteTeam, FavoritePlayer)
│   │   ├── Repository/                        # Spring Data JPA repositories
│   │   ├── Security/                          # JwtService, JwtFilter, CustomUserDetailsService
│   │   ├── Service/                           # Business logic, football-data.org client, Redis cache
│   │   └── BackenedApplication.java           # Spring Boot entry point
│   ├── src/main/resources/
│   │   └── application.properties             # Datasource, JWT, Redis, and API key config
│   ├── Dockerfile                             # Multi-step JDK 21 container build
│   └── pom.xml                                # Maven dependencies & plugins
├── frontend/                                  # React + Vite frontend
│   ├── src/
│   │   ├── components/                        # AppShell, Navbar, StandingsTable, TeamAnalytics, skeletons, etc.
│   │   ├── context/                           # AuthProvider & auth context hooks
│   │   ├── hooks/                             # useFavorites hook
│   │   ├── lib/                               # Supported league definitions (PL, PD, BL1, SA, FL1)
│   │   ├── pages/                             # Dashboard, StandingsPage, MatchesPage, TeamDetails, PlayerPage, AuthPage
│   │   ├── services/                          # Axios client, auth, football, favorite, and token storage services
│   │   └── App.jsx                            # React Router route definitions
│   ├── package.json
│   └── vite.config.js
└── docs/                                      # Project reference notes
```

---

## Getting Started

### Prerequisites

- **Java 21** (JDK)
- **Node.js 18+** and **npm**
- **PostgreSQL** (local instance or cloud database such as [Neon](https://neon.tech/))
- **football-data.org API Key** ([free registration](https://www.football-data.org/client/register))
- **Redis** *(optional — caching is disabled by default)*

### 1. Clone the Repository

```bash
git clone https://github.com/Aryan1736/FootballIQ.git
cd FootballIQ
```

### 2. Backend Setup

Navigate to the `backened` directory:

```bash
cd backened
```

Export the required environment variables (see [Environment Variables](#environment-variables) for details), then run the application using the included Maven Wrapper:

**Linux / macOS:**
```bash
./mvnw spring-boot:run
```

**Windows (PowerShell):**
```powershell
.\mvnw.cmd spring-boot:run
```

The backend server starts on `http://localhost:8080`.

### 3. Frontend Setup

In a new terminal, navigate to the `frontend` directory and install dependencies:

```bash
cd frontend
npm install
```

> [!IMPORTANT]
> `frontend/src/services/apiClient.js` currently sets `baseURL` to the production Render URL (`https://footballiq-2mzi.onrender.com`). To point the frontend at your local backend during development, update `baseURL` in `frontend/src/services/apiClient.js` to `http://localhost:8080`.

Start the Vite development server:

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173` (which is pre-configured in backend CORS).

---

## Environment Variables

### Backend (`backened/src/main/resources/application.properties`)

```env
# PostgreSQL Connection (Required)
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/footballiq
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=your_db_password

# External Football Data API (Required)
FOOTBALL_API_KEY=your_football_data_org_api_key

# JWT Authentication (Required)
JWT_SECRET=your_long_random_hmac_secret_key
JWT_EXPIRATION_MS=86400000

# Redis Caching (Optional)
REDIS_CACHE_ENABLED=false
REDIS_URL=redis://localhost:6379
REDIS_CACHE_TTL_MINUTES=30
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `SPRING_DATASOURCE_URL` | Yes | — | JDBC connection string for PostgreSQL |
| `SPRING_DATASOURCE_USERNAME` | Yes | — | PostgreSQL username |
| `SPRING_DATASOURCE_PASSWORD` | Yes | — | PostgreSQL password |
| `FOOTBALL_API_KEY` | Yes | — | API token for `football-data.org` (`X-Auth-Token` header) |
| `JWT_SECRET` | Yes | — | Secret key used to sign/verify HMAC-SHA256 JWTs |
| `JWT_EXPIRATION_MS` | No | `86400000` | JWT validity duration in milliseconds (24 hours) |
| `REDIS_CACHE_ENABLED` | No | `false` | Enables L2 Redis caching when set to `true` |
| `REDIS_URL` | No | `redis://localhost:6379` | Redis connection URL |
| `REDIS_CACHE_TTL_MINUTES` | No | `30` | Redis cache entry expiration in minutes |

### Frontend

The frontend currently does not use `.env` variables; the API base URL is configured directly in `frontend/src/services/apiClient.js`.

---

## API Documentation

### Authentication (`/auth` — Public)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Register a new user (`username`, `email`, `password`) and return a JWT |
| `POST` | `/auth/login` | Authenticate an existing user (`email`, `password`) and return a JWT |

### Football Data (`/api/football` — Public)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/football/standings/{leagueCode}` | Get league standings table (`PL`, `PD`, `BL1`, `SA`, `FL1`) |
| `GET` | `/api/football/matches/{leagueCode}` | Get upcoming (`TIMED`) matches for a league |
| `GET` | `/api/football/results/{leagueCode}` | Get up to 15 most recent `FINISHED` matches for a league |
| `GET` | `/api/football/scorers/{leagueCode}` | Get top goal scorers for a league |
| `GET` | `/api/football/team/{id}` | Get raw team details and squad JSON for a club |
| `GET` | `/api/football/team/{id}/matches` | Get the last 5 matches (raw JSON) for a club |
| `GET` | `/api/football/team/{teamId}/previous-matches` | Get the last 10 `FINISHED` matches (`TeamMatchDTO`) for a club |
| `GET` | `/api/football/player/{id}` | Get player profile, club, contract, and competition details |
| `GET` | `/api/football/search?query={query}` | Search clubs across all 5 leagues and indexed players |

### Favorites (`/favorites` — Requires `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/favorites/teams` | List the authenticated user's saved favorite teams |
| `POST` | `/favorites/team` | Save a team (`teamId`, `teamName`, `teamLogo`) to favorites |
| `DELETE` | `/favorites/team/{id}` | Remove a team from favorites |
| `GET` | `/favorites/players` | List the authenticated user's saved favorite players |
| `POST` | `/favorites/player` | Save a player (`playerId`, `playerName`) to favorites |
| `DELETE` | `/favorites/player/{id}` | Remove a player from favorites |

---

## Database

FootballIQ uses **PostgreSQL** with **Spring Data JPA / Hibernate** (`spring.jpa.hibernate.ddl-auto=update`) to persist user accounts and personalized favorites. Match, standings, team, and player statistics are **not** stored in PostgreSQL—they are fetched from `football-data.org` and cached in memory/Redis.

```mermaid
erDiagram
    USERS {
        bigint id PK
        varchar username
        varchar email UK
        varchar password
    }
    FAVORITE_TEAMS {
        bigint id PK
        bigint user_id FK
        int team_id
        varchar team_name
        varchar team_logo
        timestamp created_at
    }
    FAVORITE_PLAYERS {
        bigint id PK
        bigint user_id FK
        int player_id
        varchar player_name
        timestamp created_at
    }

    USERS ||--o{ FAVORITE_TEAMS : "saves"
    USERS ||--o{ FAVORITE_PLAYERS : "saves"
```

- **Unique Constraints:** `(user_id, team_id)` on `favorite_teams` and `(user_id, player_id)` on `favorite_players` prevent duplicate bookmarks.

---

## External API Integration

FootballIQ integrates with the **football-data.org REST API v4** (`https://api.football-data.org/v4`) using Spring's `RestTemplate` and `X-Auth-Token` header authentication.

- **Retrieved Data:** Competition standings, competition matches (`TIMED` and `FINISHED`), top scorers, team details/squads, team match history, and person/player profiles.
- **Rate-Limit Considerations:** As documented in `PlayerIndexService.java`, bulk startup player indexing across all league squads was intentionally disabled after hitting `football-data.org` free-tier `429 Too Many Requests` limits. Instead, players are indexed dynamically into `SearchService` when Top Scorers are loaded or when a user visits a Team Details page.
- **Error Handling:** Service methods wrap external calls and JSON parsing in `try/catch` blocks, returning empty collections or `null` on failure so the frontend can display contextual `EmptyState` messages rather than crashing.

---

## Caching and Performance

FootballIQ implements a **two-tier caching strategy** across its football data services:

1. **L1 — In-Memory Cache (`HashMap`):**
   - `FootballService` caches standings, upcoming matches, finished results, and top scorers per `leagueCode` for **5 minutes (`300,000 ms`)**.
   - `TeamService` and `PlayerService` cache team details and player profiles by ID for **5 minutes**.
2. **L2 — Distributed Cache (`RedisCacheService`):**
   - Backed by Spring Data Redis (`StringRedisTemplate`) with JSON serialization via Jackson.
   - Controlled by `REDIS_CACHE_ENABLED` (default `false`) and `REDIS_CACHE_TTL_MINUTES` (default `30`).
   - Keys follow the pattern `footballiq:<resource>:<identifier>` (e.g., `footballiq:standings:PL`, `footballiq:player:4832`).
   - Cache read/write errors are caught and logged without failing the request, ensuring graceful degradation if Redis is unavailable.

---

## Deployment

| Component | Platform | Details |
|---|---|---|
| **Frontend** | [Vercel](https://football-iq-tau.vercel.app/) | React + Vite SPA |
| **Backend** | [Render](https://footballiq-2mzi.onrender.com) | Dockerized Spring Boot 4 (`backened/Dockerfile` using `eclipse-temurin:21-jdk`, exposing port `8080`) |
| **Database** | Neon | Managed serverless PostgreSQL |

- **CORS:** `SecurityConfig.java` explicitly allows requests from `https://football-iq-tau.vercel.app` and `http://localhost:5173`.
- **Note on Render Free Tier:** Initial requests after inactivity may experience a brief cold-start delay while the backend container wakes up.

---

## Future Improvements

The following items are **planned improvements** based on the current codebase:

- **Configurable Frontend API URL:** Move the hardcoded `baseURL` in `frontend/src/services/apiClient.js` to a `VITE_API_BASE_URL` environment variable for seamless local/production switching.
- **Vercel SPA Routing Fallback:** Add a `vercel.json` rewrite rule so direct navigation or page refreshes on subroutes (e.g., `/standings`, `/matches`) resolve to `index.html` instead of returning a `404`.
- **Global Exception Handling & Validation:** Add a `@RestControllerAdvice` handler and Bean Validation annotations on DTOs for consistent structured error responses.
- **Automated Testing:** Expand unit and integration tests for backend services, JWT security, and React components.
- **Expanded Competitions & Analytics:** Add European competitions (e.g., Champions League), head-to-head comparisons, and player-vs-player statistical charts.

---

## Contributing

Contributions are welcome! To contribute:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/your-feature`)
3. **Commit** your changes (`git commit -m "Add your feature"`)
4. **Push** to your branch (`git push origin feature/your-feature`)
5. **Open** a Pull Request

---

## License

This project currently has **no declared license** (`LICENSE` file is not present in the repository).

---

## Author

**Aryan** — [@Aryan1736](https://github.com/Aryan1736)
