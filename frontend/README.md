# FraudSense AI Frontend

React + Vite dashboard for FraudSense AI.

## Run Locally

```bash
npm install
npm run dev
```

The app expects the backend at `http://localhost:8000`. Override it with:

```bash
VITE_API_BASE_URL=http://localhost:8000
```

## Scripts

- `npm run dev` - start Vite.
- `npm run build` - create a production build.
- `npm run lint` - run ESLint.
- `npm run preview` - preview the production build.

## Key Areas

- `src/pages/Scanner.jsx` - single scan, batch scan, report export, assistant panel.
- `src/pages/Analytics.jsx` - live/local scan analytics.
- `src/pages/Education.jsx` - scam examples and awareness quiz.
- `src/services/fraudSenseApi.js` - API client, normalization, local history.
- `src/services/reportExport.js` - HTML report generation.
