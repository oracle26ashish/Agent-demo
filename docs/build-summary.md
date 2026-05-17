# NeuralFlow Build Summary

**Date:** 2026-05-17
**Project:** NeuralFlow AI Startup Landing Page + API

---

## Overview

NeuralFlow is a full-stack demo project consisting of a polished AI startup landing page served by a Node.js/Express backend. The project was built collaboratively by a multi-agent team (Frontend Dev, Backend Dev, QA).

---

## Frontend

**Files:**
- `src/index.html` — Main landing page
- `src/styles.css` — Dark theme stylesheet

**Sections:**
- **Hero** — Bold headline, subheadline, and CTA button to drive conversions
- **Features Grid** — 3 AI feature cards (Neural Processing, Real-time Analytics, Auto-scaling)
- **Pricing Table** — 3 tiers (Starter $29/mo, Pro $99/mo, Enterprise custom)
- **Contact Form** — Posts to `/api/contact` with name, email, and message fields

**Design decisions:**
- Dark theme chosen for AI/tech aesthetic — dark backgrounds convey sophistication and reduce eye strain for developer audiences
- Purple/blue accent palette — these colors are strongly associated with AI, data, and innovation
- Glassmorphism cards — modern translucent card style adds depth and a premium feel
- Smooth hover effects — improves perceived interactivity and polish

---

## Backend

**Files:**
- `src/server.js` — Express.js API server

**Endpoints:**
| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/features` | Returns 3 AI feature objects (id, name, description, icon) |
| `GET` | `/api/pricing` | Returns 3 pricing tier objects (id, name, price, features[], cta) |
| `POST` | `/api/contact` | Accepts name/email/message, logs submission, returns success JSON |
| `GET` | `/` | Serves `src/index.html` via static middleware |

**Key decisions:**
- **Express.js** was chosen for its minimal footprint, ubiquity in the Node.js ecosystem, and zero-config setup. It's the right tool for a lightweight API demo with no heavy ORM or authentication requirements.
- **Static file serving** is handled by `express.static` pointed at the `src/` directory, keeping the setup self-contained with a single server process.
- **JSON body parsing** via `express.json()` middleware — built into Express 4.16+, no need for `body-parser`.
- **Port 3000** — conventional local dev port, easy to remember and rarely conflicts.
- Input validation on `/api/contact` returns a 400 if required fields are missing.

---

## QA

**Recommended test scenarios:**
- `GET /api/features` → verify 3 items returned, each with id, name, description, icon fields
- `GET /api/pricing` → verify 3 tiers, each with id, name, price, features array, cta
- `POST /api/contact` with valid body → verify `{ success: true }` response
- `POST /api/contact` with missing fields → verify 400 status and error message
- `GET /` → verify `index.html` is served correctly
- Contact form submission in browser → verify network request hits `/api/contact`

---

## Architecture Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Runtime | Node.js | Consistent JS across frontend/backend, fast startup |
| Framework | Express.js | Minimal, well-known, perfect for small REST APIs |
| Frontend | Vanilla HTML/CSS | No build step needed, fast to iterate, easy to inspect |
| Theme | Dark (purple/blue) | Standard AI/tech industry aesthetic |
| Port | 3000 | Node.js convention for local development |
| Static serving | express.static | Eliminates need for a separate web server (nginx/caddy) |
| Deployment model | Single process | Simple to run with `node src/server.js`, no orchestration needed |

---

## How to Run

```bash
# Install dependencies
npm install

# Start the server
node src/server.js

# Open in browser
open http://localhost:3000
```

The landing page is served at `http://localhost:3000`. API endpoints are available under `/api/`.
