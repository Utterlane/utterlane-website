"""Compose the Utterlane Open Graph card from the approved brand artwork.

The site reuses the wordmark and icon exports that ship in ``public/brand``
rather than redrawing the logo. This script only arranges those files and sets
product-level copy, so the card can be regenerated when the platform status
changes.

Usage: python tools/social-preview.py
Requires Pillow (``python -m pip install pillow``).
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
BRAND = ROOT / "public" / "brand"
TARGET = BRAND / "social-preview.png"

WIDTH, HEIGHT = 1280, 640
BACKGROUND_TOP = (255, 255, 255)
BACKGROUND_BOTTOM = (234, 241, 255)
INK = (21, 38, 63)
MUTED = (97, 112, 136)


def find_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    """Use a common system font; the card never ships a webfont."""
    names = (
        ("C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/segoeui.ttf")
        if bold
        else ("C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf")
    )
    candidates = [
        *names,
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/Library/Fonts/Arial Bold.ttf" if bold else "/Library/Fonts/Arial.ttf",
    ]
    for candidate in candidates:
        if candidate and Path(candidate).is_file():
            return ImageFont.truetype(candidate, size)
    raise SystemExit("No usable TrueType font found; install DejaVu Sans or Arial")


def gradient(width: int, height: int) -> Image.Image:
    """Paint the light Blue harmony canvas used across the site."""
    canvas = Image.new("RGB", (width, height))
    draw = ImageDraw.Draw(canvas)
    for y in range(height):
        ratio = y / (height - 1)
        draw.line(
            ((0, y), (width, y)),
            fill=tuple(
                round(top + (bottom - top) * ratio)
                for top, bottom in zip(BACKGROUND_TOP, BACKGROUND_BOTTOM)
            ),
        )
    return canvas


def main() -> None:
    canvas = gradient(WIDTH, HEIGHT)
    draw = ImageDraw.Draw(canvas)

    wordmark = Image.open(BRAND / "wordmark.png").convert("RGBA")
    wordmark.thumbnail((600, 400), Image.Resampling.LANCZOS)
    canvas.paste(wordmark, (96, 92), wordmark)

    icon = Image.open(BRAND / "icon.png").convert("RGBA")
    icon = icon.resize((280, 280), Image.Resampling.LANCZOS)
    canvas.paste(icon, (896, 176), icon)

    draw.text((100, 330), "Near real-time transcription.", font=find_font(40, True), fill=INK)
    draw.text((100, 388), "On Android and desktop.", font=find_font(40, True), fill=INK)
    draw.text(
        (100, 454),
        "Windows preview · macOS and Linux experimental",
        font=find_font(22),
        fill=MUTED,
    )
    draw.text((100, 552), "utterlane.app", font=find_font(20), fill=MUTED)

    canvas.save(TARGET, optimize=True)
    print(f"{TARGET.relative_to(ROOT)}: {canvas.width} x {canvas.height}, {TARGET.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
