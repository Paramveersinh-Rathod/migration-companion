# Migration Companion 🧳

A minimal, personal tool to help you prepare for your move to Prague.

## Tech Stack

- **Frontend:** HTML, CSS, Vanilla JavaScript (no frameworks)
- **Backend:** Node.js + Express.js
- **Database:** MongoDB + Mongoose

## Features

- **Dashboard** — countdown to departure, overall progress, tasks remaining, shopping items remaining, estimated cost, amount spent.
- **Smart Checklist** — add/edit/delete tasks, mark complete, search, filter by category, sort by priority or completion.
- **Shopping List** — add/edit/delete items, search, filter by category, track estimated cost vs. amount spent and purchase progress.

## Project Structure

```
migration-companion/
├── config/          # Database connection
├── controllers/      # Route handler logic
├── models/            # Mongoose schemas
├── routes/            # Express routers
├── middleware/        # Error handling
├── utils/             # Shared helpers (asyncHandler)
├── public/            # Frontend (HTML/CSS/JS)
│   ├── css/
│   ├── js/
│   └── images/
└── server.js          # App entry point
```

## Getting Started

### 1. Prerequisites

- Node.js 18+
- A running MongoDB instance (local or Atlas)

### 2. Install dependencies

```bash
cd migration-companion
npm install
```

### 3. Configure environment variables

Copy the example file and edit as needed:

```bash
cp .env.example .env
```

```
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/migration-companion
DEPARTURE_DATE=2026-12-01
```

Set `DEPARTURE_DATE` to your actual moving date — it powers the dashboard countdown.

### 4. Run the app

```bash
npm start
```

Or with auto-reload during development:

```bash
npm run dev
```

Visit **http://localhost:3000** in your browser.

## API Overview

### Checklist

| Method | Endpoint                     | Description                  |
|--------|-------------------------------|-------------------------------|
| GET    | /api/checklist                | List items (search/filter/sort via query params) |
| GET    | /api/checklist/stats/summary   | Completion stats for dashboard |
| GET    | /api/checklist/:id             | Get single item |
| POST   | /api/checklist                 | Create item |
| PUT    | /api/checklist/:id              | Update item |
| DELETE | /api/checklist/:id              | Delete item |

### Shopping List

| Method | Endpoint                     | Description                  |
|--------|-------------------------------|-------------------------------|
| GET    | /api/shopping                 | List items (search/filter via query params) |
| GET    | /api/shopping/stats/summary    | Cost & purchase stats for dashboard |
| GET    | /api/shopping/:id               | Get single item |
| POST   | /api/shopping                   | Create item |
| PUT    | /api/shopping/:id                | Update item |
| DELETE | /api/shopping/:id                | Delete item |

### Config

| Method | Endpoint     | Description                          |
|--------|--------------|----------------------------------------|
| GET    | /api/config  | Returns departure date & destination city |

## Notes

- The app is a simple multi-page site (`index.html`, `checklist.html`, `shopping.html`) served statically by Express — no templating engine or SPA framework needed.
- All styling lives in a single `public/css/style.css` using CSS variables for easy theming.
- Designed to feel like a personal tool: minimal clicks, clean whitespace, soft colors, and subtle animations.
