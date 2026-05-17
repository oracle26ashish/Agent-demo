# NeuralFlow

NeuralFlow is an AI startup landing page with a Express.js backend API. It features a polished dark-themed frontend with a hero section, features grid, pricing table, and contact form — all backed by a lightweight REST API.

## Install

```bash
npm install
```

## Run

```bash
node src/server.js
```

The server starts at [http://localhost:3000](http://localhost:3000).

## Endpoints

### `GET /api/features`
Returns an array of 3 AI features.

**Response:**
```json
[
  { "id": 1, "name": "Neural Processing", "description": "...", "icon": "brain" },
  { "id": 2, "name": "Real-time Analytics", "description": "...", "icon": "chart-line" },
  { "id": 3, "name": "Auto-scaling", "description": "...", "icon": "arrows-expand" }
]
```

### `GET /api/pricing`
Returns an array of 3 pricing tiers.

**Response:**
```json
[
  { "id": 1, "name": "Starter", "price": "$29/mo", "features": [...], "cta": "Get Started" },
  { "id": 2, "name": "Pro", "price": "$99/mo", "features": [...], "cta": "Go Pro" },
  { "id": 3, "name": "Enterprise", "price": "Custom", "features": [...], "cta": "Contact Sales" }
]
```

### `POST /api/contact`
Accepts a contact form submission.

**Request body:**
```json
{ "name": "Jane Doe", "email": "jane@example.com", "message": "Hello!" }
```

**Response:**
```json
{ "success": true, "message": "Thank you for reaching out! We will get back to you shortly." }
```

## Project Structure

```
.
├── src/
│   ├── server.js     # Express API server
│   ├── index.html    # Landing page (served at /)
│   └── styles.css    # Dark theme styles
├── docs/
│   └── build-summary.md
├── package.json
└── README.md
```
