import asyncio
import base64
from io import BytesIO
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageDraw, UnidentifiedImageError

load_dotenv()

CARICATURE_PROMPT = (
    "Convert this portrait into a humorous hand-drawn caricature with exaggerated "
    "facial features, bold black ink outlines, minimal clean shading, on a pure white "
    "paper background. No borders, no text."
)

ASSETS_DIR = Path(__file__).resolve().parent / "assets"
SAMPLE_IMAGE_PATH = ASSETS_DIR / "sample.png"

app = FastAPI(title="Caricature Photo Booth API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _is_mock_mode() -> bool:
    return os.getenv("MOCK_MODE", "true").strip().lower() in ("true", "1", "yes")


def _encode_png_data_url(image: Image.Image) -> str:
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    encoded = base64.b64encode(buffer.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}"


def _generate_mock_caricature() -> Image.Image:
    """Create a clean 1024x1024 black-and-white hand-drawn ink caricature placeholder."""
    size = 1024
    img = Image.new("RGB", (size, size), (255, 255, 255))
    draw = ImageDraw.Draw(img)
    ink = (18, 18, 18)

    # Shoulders & collar
    draw.arc([240, 760, 784, 1140], start=180, end=360, fill=ink, width=14)
    draw.line([(400, 790), (470, 885), (512, 845), (554, 885), (624, 790)], fill=ink, width=10)
    # Bow tie
    draw.polygon([(512, 855), (430, 818), (430, 892)], outline=ink, width=9)
    draw.polygon([(512, 855), (594, 818), (594, 892)], outline=ink, width=9)
    draw.ellipse([494, 837, 530, 873], fill=(255, 255, 255), outline=ink, width=8)

    # Neck
    draw.line([(455, 705), (448, 800)], fill=ink, width=11)
    draw.line([(569, 705), (576, 800)], fill=ink, width=11)

    # Exaggerated big ears
    draw.arc([168, 395, 290, 560], start=80, end=285, fill=ink, width=12)
    draw.arc([198, 435, 260, 520], start=105, end=260, fill=ink, width=7)
    draw.arc([734, 395, 856, 560], start=255, end=100, fill=ink, width=12)
    draw.arc([764, 435, 826, 520], start=280, end=75, fill=ink, width=7)

    # Exaggerated pear/bulbous caricature head outline
    draw.arc([252, 165, 772, 620], start=165, end=15, fill=ink, width=15)
    draw.arc([226, 390, 798, 760], start=345, end=195, fill=ink, width=15)
    # Cheek contours connecting upper and lower arcs
    draw.line([(256, 405), (235, 515)], fill=ink, width=15)
    draw.line([(768, 405), (789, 515)], fill=ink, width=15)

    # Expressive curly hair tuft
    draw.arc([290, 85, 455, 240], start=150, end=340, fill=ink, width=12)
    draw.arc([390, 55, 625, 220], start=175, end=360, fill=ink, width=14)
    draw.arc([540, 85, 725, 245], start=200, end=25, fill=ink, width=12)
    draw.arc([435, 115, 565, 195], start=190, end=350, fill=ink, width=8)

    # High arched eyebrows
    draw.arc([305, 265, 465, 345], start=195, end=345, fill=ink, width=13)
    draw.arc([555, 250, 725, 340], start=195, end=350, fill=ink, width=13)

    # Oversized round glasses + wide goofy eyes
    draw.ellipse([292, 325, 472, 505], outline=ink, width=12)
    draw.ellipse([552, 325, 732, 505], outline=ink, width=12)
    draw.arc([470, 390, 554, 445], start=190, end=350, fill=ink, width=10)
    draw.line([(245, 395), (294, 405)], fill=ink, width=10)
    draw.line([(730, 405), (779, 395)], fill=ink, width=10)

    # Pupils with catchlights
    draw.ellipse([360, 392, 412, 444], fill=ink)
    draw.ellipse([372, 402, 390, 420], fill=(255, 255, 255))
    draw.ellipse([612, 392, 664, 444], fill=ink)
    draw.ellipse([624, 402, 642, 420], fill=(255, 255, 255))

    # Exaggerated bulbous nose
    draw.arc([458, 435, 566, 565], start=330, end=210, fill=ink, width=12)
    draw.arc([450, 505, 495, 545], start=90, end=260, fill=ink, width=8)
    draw.arc([529, 505, 574, 545], start=280, end=90, fill=ink, width=8)

    # Big toothy grin
    draw.arc([332, 535, 692, 690], start=10, end=170, fill=ink, width=13)
    draw.arc([350, 565, 674, 620], start=10, end=170, fill=ink, width=8)
    # Smile creases
    draw.arc([305, 555, 355, 615], start=110, end=250, fill=ink, width=8)
    draw.arc([669, 555, 719, 615], start=290, end=70, fill=ink, width=8)
    # Tooth dividers
    for tx in (430, 484, 540, 594):
        draw.line([(tx, 608), (tx, 650)], fill=ink, width=6)

    # Minimal clean ink cross-hatch shading under chin and cheekbone
    for i in range(6):
        x0 = 420 + i * 28
        draw.line([(x0, 725), (x0 + 18, 755)], fill=ink, width=5)
    for i in range(4):
        y0 = 560 + i * 22
        draw.line([(260, y0), (292, y0 + 12)], fill=ink, width=5)
        draw.line([(764, y0), (732, y0 + 12)], fill=ink, width=5)

    return img


def _generate_with_gemini(source_image: Image.Image) -> Image.Image:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY is not configured in backend/.env while MOCK_MODE=false.",
        )

    from google import genai
    from google.genai import types

    model_name = os.getenv("GEMINI_IMAGE_MODEL", "gemini-3.1-flash-lite-image").strip()
    if not model_name:
        model_name = "gemini-3.1-flash-lite-image"

    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model=model_name,
        contents=[source_image, CARICATURE_PROMPT],
        config=types.GenerateContentConfig(
            response_modalities=["IMAGE"],
        ),
    )

    candidates = getattr(response, "candidates", None) or []
    for candidate in candidates:
        content = getattr(candidate, "content", None)
        parts = getattr(content, "parts", None) or []
        for part in parts:
            inline_data = getattr(part, "inline_data", None)
            if inline_data and getattr(inline_data, "data", None):
                raw_bytes = inline_data.data
                if isinstance(raw_bytes, str):
                    raw_bytes = base64.b64decode(raw_bytes)
                return Image.open(BytesIO(raw_bytes)).convert("RGB")

    raise HTTPException(
        status_code=502,
        detail="Gemini API did not return an image part.",
    )


@app.get("/health")
async def health() -> dict[str, object]:
    return {"status": "ok", "mock_mode": _is_mock_mode()}


@app.post("/api/generate")
async def generate_caricature(image: UploadFile = File(...)) -> dict[str, object]:
    raw_bytes = await image.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image is empty.")

    try:
        source_image = Image.open(BytesIO(raw_bytes)).convert("RGB")
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(status_code=400, detail="Invalid image file.") from exc

    mock_mode = _is_mock_mode()
    if mock_mode:
        await asyncio.sleep(2)
        if SAMPLE_IMAGE_PATH.is_file():
            with Image.open(SAMPLE_IMAGE_PATH) as sample:
                output_image = sample.convert("RGB")
        else:
            output_image = _generate_mock_caricature()
        return {
            "image_base64": _encode_png_data_url(output_image),
            "mock": True,
        }

    try:
        output_image = await asyncio.to_thread(_generate_with_gemini, source_image)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Gemini generation failed: {exc}") from exc

    return {
        "image_base64": _encode_png_data_url(output_image),
        "mock": False,
    }
