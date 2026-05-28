# FraudSense AI 🛡️

Welcome to **FraudSense AI**! 👋

FraudSense AI is an open-source, full-stack phishing detection and scam awareness platform. Our mission is to help users identify malicious links, understand cybersecurity threats, and protect themselves against online scams. It combines a robust FastAPI analysis engine with an intuitive React dashboard for URL scanning, batch review, analytics, education, and exportable reports.

Whether you're a developer looking to contribute, a security enthusiast, or simply someone looking for a safer browsing experience, you'll find this project easy to set up and explore.

## What Is New

- Live frontend-to-backend scanning instead of a static demo result.
- Batch URL scanning for up to 25 URLs per request.
- In-memory backend scan history with analytics endpoints.
- Local browser scan history so the dashboard still has context after refreshes.
- Dynamic risk explanations, recommendations, technical details, and HTML report export.
- Interactive security awareness quiz in the education area.
- Safer content fetching with private/local address skipping and response size limits.
- Heuristic ML fallback when `backend/model.pkl` has not been trained yet.

## Tech Stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, Vite, Framer Motion, Recharts, Lucide React |
| Backend | FastAPI, Pydantic, scikit-learn, pandas, BeautifulSoup |
| Detection | URL feature extraction, rule engine, ML classifier/fallback, threat-intel heuristics, page content analysis |

## Quick Start

### 1. Backend API

```bash
python -m pip install -r backend\requirements.txt
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

The API runs at `http://localhost:8000`. You can view the interactive API documentation at `http://localhost:8000/docs`.

### 2. Frontend App

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite app runs at `http://localhost:5173` and talks to the backend at `http://localhost:8000` by default.

To point the frontend at a different API host, create `frontend/.env`:

```bash
VITE_API_BASE_URL=http://localhost:8000
```

## Main Features

- **URL Scanner**: Analyze a single URL with risk score, phishing probability, trust score, indicators, categories, timeline, and recommendations.
- **Batch Scanner**: Submit newline- or comma-separated URLs and compare verdicts.
- **Report Export**: Download an HTML scan report with evidence, explanation, recommendation, and timeline.
- **AI Assistant Panel**: Ask follow-up questions about the current scan result.
- **Threat Analytics**: View live scan totals, threat rate, risk distribution, top indicators, category breakdowns, and recent scan intelligence.
- **Scam Education**: Explore phishing examples with highlighted red flags and take an interactive awareness quiz.
- **Theme + History**: Dark/light mode and recent scans persist in local browser storage.

## API Endpoints

### `GET /api/health`

Returns service status and whether the trained model was loaded.

### `POST /api/scan`

```json
{ "url": "https://example.com" }
```

Returns a full `ScanResponse` including:

- `risk_score`, `risk_level`, `phishing_probability`, `trust_score`
- `indicators`, `categories`, `component_scores`
- `timeline`, `technical_details`
- `ai_explanation`, `recommendation`

### `POST /api/batch-scan`

```json
{ "urls": ["https://example.com", "paypal-login.xyz"] }
```

Returns an array of scan responses. The request accepts 1 to 25 URLs.

### `GET /api/history?limit=20`

Returns recent scans from the current backend process.

### `GET /api/analytics`

Returns aggregate scan counts, risk distribution, category breakdown, top indicators, and recent scans.

## Project Structure

```text
frontend/
  src/
    components/          Dashboard layout and sidebar
    pages/               Landing, Scanner, Analytics, Education
    services/            API client, local history, report export
    index.css            App styling and responsive rules
backend/
  main.py                FastAPI routes and scan orchestration
  models/schemas.py      Pydantic request/response models
  services/              Feature extraction, rules, ML, content analysis, history
  scripts/train_model.py Synthetic model training helper
```

## Optional: Train The ML Model

The app works without a trained model by using a heuristic fallback. To generate `backend/model.pkl`:

```bash
python -m pip install -r backend\requirements.txt
python backend\scripts\train_model.py
```

## Development Checks

```bash
cd frontend
npm run lint
npm run build
```

```bash
python -m compileall backend
```

## Notes

- Backend scan history is intentionally in-memory; restarting the API clears it.
- The frontend keeps recent scans in `localStorage` for user convenience.
- Content analysis avoids private/local hosts and limits downloaded HTML to reduce scanning risk.
- Threat intelligence is simulated with deterministic heuristics; wire real providers such as Google Safe Browsing or VirusTotal before production use.

## Contributing 🤝

We welcome contributions from new developers! To get started:
1. Fork the repository.
2. Create a new branch for your feature or bugfix (`git checkout -b feature/amazing-feature`).
3. Make your changes and test them locally.
4. Commit your changes (`git commit -m 'Add amazing feature'`).
5. Push to the branch (`git push origin feature/amazing-feature`).
6. Open a Pull Request.

If you find any issues or have feature requests, feel free to open an issue!
