# Caricature Photo Booth (Local PC Demo)

## Project Overview
A local web app that starts with an animated screensaver, captures a portrait (via PC webcam or file upload), converts it into a hand-drawn ink caricature, and reveals it using a two-phase hand-drawing animation on a textured paper canvas.

## Tech Stack
- **Frontend (`/frontend`):** Vite + React + TypeScript + Tailwind CSS.
- **Backend (`/backend`):** Python 3.10+, FastAPI, Uvicorn, Pillow, `python-dotenv`, `google-genai`.

## API Contract
- **Endpoint:** `POST /api/generate`
- **Request:** `multipart/form-data` with field `image` (JPEG/PNG).
- **Response (`200 OK`):** JSON object `{ "image_base64": "data:image/png;base64,...", "mock": true }`
- **CORS:** Allow `http://localhost:5173`.

## Mock Mode Requirement
- Controlled by `MOCK_MODE=true` in `/backend/.env`.
- When `true`, `POST /api/generate` waits 2 seconds and returns `/backend/assets/sample.png` (if missing, programmatically generate a clean black-and-white line-art face placeholder with Pillow so the app runs out of the box).
- When `false`, call the Gemini Image API using `GEMINI_API_KEY` from `/backend/.env` with the prompt:
  *"Convert this portrait into a humorous hand-drawn caricature with exaggerated facial features, bold black ink outlines, minimal clean shading, on a pure white paper background. No borders, no text."*

## Frontend State Machine
0. `IDLE` (Screensaver / Attract Screen): Full-screen animated welcome view on textured paper with live self-drawing SVG doodles/strokes in the background, a subtle floating caricature preview card, and a pulsing hand-drawn **"Start Booth"** button (clicking anywhere or pressing Space transitions smoothly into `CAPTURE`).
1. `CAPTURE`: Live webcam preview (with face-framing guide + 3-2-1 countdown + flash), an "Upload Photo" button, and a subtle "Back to Home" button to return to `IDLE`.
2. `GENERATING`: Plays a looping animation of a hand sketching faint pencil guidelines on warm paper while waiting for `/api/generate`.
3. `REVEALING`: Progressive 3-second reveal of the caricature on an HTML5 `<canvas>` using diagonal brush/marker mask strokes, with a pen-hand graphic anchored to the active `(x, y)` stroke coordinate.
4. `RESULT`: Displays the final caricature on paper with **Replay Drawing**, **Download PNG**, and **Take Another** buttons.

## Implementation Guardrails
- **Screensaver Animation (`IDLE`):** Use CSS keyframes + animated SVG `stroke-dashoffset` line art (e.g., looping sketch doodles, stars, and camera/pencil outlines) over the warm paper-grain background so it runs at 60fps with zero heavy video files. Include a smooth fade/scale transition into `CAPTURE`.
- **Image Normalization:** Before sending to `/api/generate`, center-crop and resize the captured/uploaded image on the frontend to a `1024x1024` JPEG so webcam and uploaded photos have identical aspect ratios.
- **Canvas Reveal Technique:** Use a two-layer HTML5 `<canvas>` approach (or an offscreen mask canvas with `globalCompositeOperation = 'source-in'`). Pre-generate a continuous zigzag/diagonal path covering the canvas, animate the stroke along that path over 3 seconds using `requestAnimationFrame`, and pass the exact current `(x, y)` coordinate to position the pen-hand SVG.
- **Pen-Tip Anchor:** Design the inline hand-with-marker SVG so the exact tip of the marker sits at `(0, 0)` of the SVG `viewBox` (or explicitly offset it via CSS `transform: translate(...)`) so the nib tracks the active stroke pixel-accurately.
- **Gemini SDK:** Use the official `google-genai` Python package (`from google import genai`), NOT `google-generativeai`. Use `gemini-3.1-flash-lite-image` (or read `GEMINI_IMAGE_MODEL` from `.env` with that as the default).
- **Styling:** Use Tailwind CSS v4 (`@tailwindcss/vite`) or standard v3 consistently—do not mix config styles.

## Verification Rules
- After modifying `/frontend`, always run `npm run build` to verify TypeScript and Vite compilation.
- After modifying `/backend`, always verify imports with `python -c "import main"` inside `/backend`.
- Keep dependencies minimal and document exact run commands in `README.md`.