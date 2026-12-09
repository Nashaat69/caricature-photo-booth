# Caricature Photo Booth

A local full-stack photo booth web app that starts with an animated sketchbook screensaver, captures a portrait via webcam or file upload, converts it into a hand-drawn ink caricature, and reveals the artwork stroke-by-stroke with an animated pen-hand on warm textured paper.

> **Demo Mode:** Runs with `MOCK_MODE=true` by default using a pre-generated sample caricature so you can test the full booth flow and hand-drawing animation immediately without an API key. To enable live AI generation, set `MOCK_MODE=false` and add your `GEMINI_API_KEY` in `/backend/.env`.

## Project Structure

- `/backend` — Python FastAPI server (`POST /api/generate`) with Pillow mock line-art fallback and `google-genai` integration.
- `/frontend` — Vite + React + TypeScript + Tailwind CSS v4 single-page app.

---

## Prerequisites

- **Python 3.10+**
- **Node.js 18+** and **npm**

---

## 1. Backend Setup (`/backend`)

**Windows (PowerShell):**
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

> **Windows tips:**
> - If `py` is not recognized, use `python -m venv .venv` instead.
> - If PowerShell blocks `Activate.ps1` with an execution policy error, run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` once, then activate again.

**macOS / Linux:**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

By default, `.env.example` sets `MOCK_MODE=true`. In mock mode, `POST /api/generate` waits 2 seconds and returns `backend/assets/sample.png` (or an auto-generated black-and-white Pillow caricature placeholder if `sample.png` is missing).

To use real AI caricature generation with Gemini:
1. Open `backend/.env`.
2. Set `MOCK_MODE=false`.
3. Add your API key to `GEMINI_API_KEY=...`.
4. (Optional) Override `GEMINI_IMAGE_MODEL` (defaults to `gemini-3.1-flash-lite-image`).

### Run the Backend Server

**Windows (PowerShell):**
```powershell
cd backend
.\.venv\Scripts\uvicorn main:app --reload --port 8000
```

**macOS / Linux:**
```bash
cd backend
./.venv/bin/uvicorn main:app --reload --port 8000
```

---

## 2. Frontend Setup (`/frontend`)

```powershell
cd frontend
npm install
```

### Run the Frontend Dev Server

```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Verification Commands

- **Backend import check** (inside `/backend` with `.venv` active):
  ```powershell
  python -c "import main"
  ```
- **Frontend production build** (inside `/frontend`):
  ```powershell
  npm run build
  ```