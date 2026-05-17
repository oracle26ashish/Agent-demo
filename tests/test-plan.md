# NeuralFlow QA Test Plan

**Project:** NeuralFlow AI Startup Landing Page + Backend API  
**QA Engineer:** QA Agent  
**Date:** 2026-05-17  

---

## 1. Frontend Checks (`src/index.html`, `src/styles.css`)

### 1.1 HTML Structure
- [ ] **HTML-01** — `src/index.html` file exists
- [ ] **HTML-02** — Valid HTML5 doctype and `<html>`, `<head>`, `<body>` tags present
- [ ] **HTML-03** — `<title>` tag present with meaningful content
- [ ] **HTML-04** — `src/styles.css` linked from HTML

### 1.2 Hero Section
- [ ] **HERO-01** — Hero section element present (e.g., `<section>` or `<div>` with hero class/id)
- [ ] **HERO-02** — Headline (`<h1>`) present in hero section
- [ ] **HERO-03** — Subheadline/tagline present (e.g., `<p>` or `<h2>`)
- [ ] **HERO-04** — Call-to-action (CTA) button present

### 1.3 Features Grid
- [ ] **FEAT-01** — Features section present
- [ ] **FEAT-02** — Three feature items present: Neural Processing, Real-time Analytics, Auto-scaling
- [ ] **FEAT-03** — Features displayed in a grid layout (CSS grid or flexbox)

### 1.4 Pricing Table
- [ ] **PRICE-01** — Pricing section present
- [ ] **PRICE-02** — Three pricing tiers present: Starter ($29/mo), Pro ($99/mo), Enterprise (custom)
- [ ] **PRICE-03** — Each tier shows price and feature list

### 1.5 Contact Form
- [ ] **FORM-01** — Contact form section present
- [ ] **FORM-02** — Name input field present
- [ ] **FORM-03** — Email input field present
- [ ] **FORM-04** — Message textarea present
- [ ] **FORM-05** — Form action/submit points to `/api/contact`
- [ ] **FORM-06** — Form method is POST

### 1.6 CSS / Styling
- [ ] **CSS-01** — `src/styles.css` file exists
- [ ] **CSS-02** — Dark theme implemented (dark background colors)
- [ ] **CSS-03** — Purple/blue accent colors used
- [ ] **CSS-04** — Responsive design indicators (media queries or viewport meta tag)
- [ ] **CSS-05** — Glassmorphism card styles or modern card effects present
- [ ] **CSS-06** — Hover effects defined

---

## 2. Backend Checks (`src/server.js`, `README.md`)

### 2.1 File Existence
- [ ] **BE-01** — `src/server.js` file exists
- [ ] **BE-02** — `README.md` file exists
- [ ] **BE-03** — `package.json` exists (npm initialized)

### 2.2 API Endpoints
- [ ] **API-01** — `GET /api/features` route defined in server.js
- [ ] **API-02** — `GET /api/pricing` route defined in server.js
- [ ] **API-03** — `POST /api/contact` route defined in server.js

### 2.3 Static File Serving
- [ ] **STATIC-01** — Express static middleware configured to serve from `src/` directory
- [ ] **STATIC-02** — `index.html` served at root `/`

### 2.4 Server Configuration
- [ ] **PORT-01** — Server listens on port 3000
- [ ] **PORT-02** — Port number is hardcoded or configurable via environment variable

### 2.5 README
- [ ] **README-01** — README describes what the project is
- [ ] **README-02** — README includes install instructions (`npm install`)
- [ ] **README-03** — README includes run instructions (`node src/server.js`)
- [ ] **README-04** — README documents the API endpoints

---

## 3. Integration Checks

### 3.1 HTML ↔ Backend Endpoint References
- [ ] **INT-01** — HTML/JS references `/api/features` endpoint
- [ ] **INT-02** — HTML/JS references `/api/pricing` endpoint
- [ ] **INT-03** — Contact form action or JS fetch targets `/api/contact`

### 3.2 JSON Response Shapes
- [ ] **JSON-01** — `GET /api/features` returns array; each item has `id`, `name`, `description`, `icon` fields
- [ ] **JSON-02** — `GET /api/pricing` returns array; each item has `id`, `name`, `price`, `features` (array), `cta` fields
- [ ] **JSON-03** — `POST /api/contact` accepts `name`, `email`, `message` fields and returns a success JSON response

### 3.3 Form / Route Alignment
- [ ] **ALIGN-01** — Form method in HTML matches route definition in server.js (both POST)
- [ ] **ALIGN-02** — No mismatched route paths between HTML references and server.js definitions

---

## 4. General / Cross-Cutting
- [ ] **GEN-01** — No obvious JavaScript syntax errors visible in source
- [ ] **GEN-02** — No broken relative paths in HTML (CSS link, script tags)
- [ ] **GEN-03** — Express body parser or equivalent middleware configured for POST body parsing in `POST /api/contact`

---

## Pass/Fail Criteria

- **PASS**: The check item is satisfied by code inspection.
- **FAIL**: The check item is not met; notes will describe the specific gap.
- **N/A**: Check not applicable given implementation choices.

Results will be recorded in `tests/report.md`.
