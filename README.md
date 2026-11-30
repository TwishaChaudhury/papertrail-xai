# PaperTrail XAI

An interactive visual workbench for exploring **SHAP** and **LIME** feature attributions alongside real-time **counterfactual ("what-if") perturbations**, saving annotated snapshots to SQLite, and exporting reports in Markdown, CSV, or JSON.

## Key Features
- **Counterfactual "What-If" Sandbox:** Adjust input features with live sliders and reset back to baseline instance values at any time.
- **Attribution Inspector:** Compare baseline vs. perturbed model predictions, toggle between `BOTH`, `SHAP`, and `LIME` views, and inspect per-feature perturbation shifts.
- **Experiment Snapshots & Export:** Persist runs and edge-case notes in SQLite and export snapshots as Markdown (`.md`), CSV (`.csv`), or JSON (`.json`).
- **Out-of-the-Box Demo Mode:** Ships with a seeded SQLite database so you can run the workbench immediately without external model weights.

## Tech Stack
- **Frontend:** React, Vite
- **Backend:** Node.js, Express, CORS, dotenv
- **Database:** SQLite (`better-sqlite3`)

## Project Structure
```text
papertrail-xai/
├── client/
│   └── src/
│       ├── api/client.js
│       ├── components/
│       │   ├── AttributionInspector.jsx
│       │   ├── CounterfactualSandbox.jsx
│       │   ├── ExportModal.jsx
│       │   └── SnapshotDrawer.jsx
│       ├── hooks/usePerturbation.js
│       ├── pages/WorkbenchPage.jsx
│       └── App.jsx
├── server/
│   └── src/
│       ├── controllers/
│       ├── db/
│       ├── routes/
│       ├── services/
│       └── app.js
├── .gitignore
└── README.md