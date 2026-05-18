# FraudSense AI — Enterprise Cybersecurity Platform

AI-powered phishing detection and threat analysis platform with real-time URL scanning, ML-based classification, and interactive security education.

## Tech Stack

**Frontend:** React 19, Vite 8, Framer Motion, Recharts, Lucide React
**Backend:** FastAPI, scikit-learn, BeautifulSoup
**ML:** RandomForest classifier (99.2% accuracy)

## Quick Start

### Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

### Backend (port 8000)

Open a **separate terminal** from the project root:

```bash
# Install dependencies (first time only)
python -m pip install -r backend\requirements.txt

# Start the API server
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

The frontend connects to the backend at `http://localhost:8000`.

## Features

- **AI URL Scanner** — Real-time phishing detection with animated scan sequence, threat meter, and risk indicators
- **Threat Analytics** — Dashboard with charts for threat trends, categories, geographic distribution, and daily activity
- **Scam Education** — Interactive scam examples with highlighted red flags and manipulation tactics
- **Dark/Light Theme** — Premium animated theme switcher with persistent preferences
- **Export Reports** — Downloadable PDF security reports (button ready)

## Project Structure

```
├── frontend/          # React SPA
│   ├── src/
│   │   ├── pages/     # Landing, Scanner, Analytics, Education
│   │   ├── components/ # Sidebar, DashboardLayout
│   │   ├── App.jsx    # Routes
│   │   └── index.css  # Design system (dark/light, glassmorphism)
│   └── package.json
├── backend/           # FastAPI + ML
│   ├── main.py        # API entry
│   ├── services/      # Feature extraction, ML, threat intel
│   ├── models/        # Pydantic schemas
│   └── model.pkl      # Trained classifier
└── README.md
```

## API

`POST /api/scan` — Submit a URL for analysis
```json
{ "url": "https://example.com" }
```
Returns risk score, phishing probability, indicators, explanation.
