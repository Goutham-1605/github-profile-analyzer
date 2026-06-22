# GitHub Profile Analyzer API

A backend REST API built with **Node.js, Express.js, MySQL** that analyzes GitHub user profiles using the GitHub Public API and stores rich insights in a MySQL database.

---

## Features

- 🔍 **Analyze any GitHub user** — fetches profile + all public repos
- 📊 **Rich insights computed** — stars, forks, top languages, account age, completeness score, follower ratio, and more
- 💾 **Persisted in MySQL** — re-analyze to refresh data (upsert logic)
- 📋 **List all analyzed profiles** with pagination and multi-column sorting
- 👤 **Single profile lookup** by username
- ⚖️ **Compare profiles** side-by-side (bonus feature)
- 🗑️ **Delete profiles** from the database
- 🛡️ **Production-ready** — rate limiting, helmet security headers, CORS, error handling

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MySQL (via mysql2) |
| External API | GitHub REST API v3 |
| HTTP Client | Axios |
| Security | Helmet, express-rate-limit, CORS |

---

## Project Structure

```
github-analyzer/
├── index.js                    # Entry point — init DB then start server
├── .env.example                # Environment variable template
├── schema.sql                  # Database schema export
├── postman/
│   └── GitHub_Analyzer.postman_collection.json
└── src/
    ├── app.js                  # Express app, middleware, routes
    ├── config/
    │   ├── db.js               # MySQL connection pool
    │   └── schema.js           # Auto-create tables on startup
    ├── routes/
    │   └── profile.routes.js   # Route definitions
    ├── controllers/
    │   └── profile.controller.js  # Request handlers, business logic
    ├── models/
    │   └── profile.model.js    # All DB queries (upsert, select, delete)
    └── services/
        └── github.service.js   # GitHub API calls + insights computation
```

---

## Setup Instructions

### Prerequisites

- Node.js v18+
- MySQL 8.0+
- A GitHub account (for optional token)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/github-profile-analyzer.git
cd github-profile-analyzer
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the MySQL database

```sql
CREATE DATABASE github_analyzer;
```

Or import the schema directly:

```bash
mysql -u root -p < schema.sql
```

### 4. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=github_analyzer

# Optional but recommended — raises GitHub rate limit from 60 to 5000 req/hour
# Generate at: https://github.com/settings/tokens (no scopes needed)
GITHUB_TOKEN=your_github_token_here
```

### 5. Start the server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Tables are auto-created on first run. You'll see:
```
✅ Database tables initialized
✅ MySQL connected successfully
🚀 Server running on port 3000
```

---

## API Endpoints

### Base URL: `http://localhost:3000`

---

### `GET /`
Health check — lists all available endpoints.

---

### `POST /api/profiles/analyze/:username`
Fetches the GitHub profile + all public repos, computes insights, stores in DB.

**Example:**
```
POST /api/profiles/analyze/torvalds
```

**Response:**
```json
{
  "success": true,
  "message": "Profile for \"torvalds\" analyzed and stored successfully",
  "data": {
    "username": "torvalds",
    "name": "Linus Torvalds",
    "followers": 241000,
    "public_repos": 8,
    "total_stars": 220000,
    "top_languages": [{ "language": "C", "repo_count": 5 }],
    "account_age_days": 5234,
    "profile_completeness_score": 75,
    "follower_following_ratio": 60250,
    ...
  }
}
```

---

### `GET /api/profiles`
List all analyzed profiles with pagination and sorting.

**Query params:**

| Param | Default | Options |
|---|---|---|
| `page` | 1 | any number |
| `limit` | 10 | any number |
| `sortBy` | `analyzed_at` | `followers`, `public_repos`, `total_stars`, `profile_completeness_score` |
| `order` | `DESC` | `ASC`, `DESC` |

**Example:**
```
GET /api/profiles?page=1&limit=5&sortBy=followers&order=DESC
```

---

### `GET /api/profiles/:username`
Get stored insights for a specific user.

**Example:**
```
GET /api/profiles/torvalds
```

Returns 404 with a helpful message if the profile hasn't been analyzed yet.

---

### `GET /api/profiles/compare?users=user1,user2`
*(Bonus feature)* Compare multiple profiles side-by-side. Max 5 users.

**Example:**
```
GET /api/profiles/compare?users=torvalds,gaearon
```

---

### `DELETE /api/profiles/:username`
Remove a profile from the database.

---

## Insights Stored

| Field | Description |
|---|---|
| `public_repos` | Number of public repositories |
| `followers` / `following` | Follower and following counts |
| `total_stars` | Sum of stars across all repos |
| `total_forks` | Sum of forks across all repos |
| `top_languages` | Top 5 languages by repo count (JSON) |
| `most_starred_repo` | Name of their most starred repo |
| `account_age_days` | Days since account creation |
| `avg_repos_per_year` | Repos created per year on average |
| `follower_following_ratio` | followers ÷ following |
| `profile_completeness_score` | 0–100 score based on filled profile fields |
| `is_hireable` | Whether user is open to work |
| `has_website` | Whether user has a blog/website |

---

## Error Handling

All errors return consistent JSON:

```json
{ "error": "GitHub user \"xyz\" not found" }
```

Common errors:
- `404` — user not in DB (analyze first) or GitHub user doesn't exist
- `403` — GitHub rate limit hit (add `GITHUB_TOKEN` to `.env`)
- `429` — API rate limit (50 requests per 15 minutes)
- `500` — server/DB error

---

## Postman Collection

Import `postman/GitHub_Analyzer.postman_collection.json` into Postman.  
Set the `BASE_URL` variable to your server URL.

---

## Deployment (Railway / Render)

1. Push to GitHub
2. Create a new service on [Railway](https://railway.app) or [Render](https://render.com)
3. Add a MySQL plugin/database
4. Set environment variables (`DB_HOST`, `DB_USER`, etc.) in the dashboard
5. Set start command to `npm start`

---

## Author

**Goutham** — Node.js Intern Assignment
