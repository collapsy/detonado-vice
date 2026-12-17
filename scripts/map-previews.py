"""Rebuild overview WebPs from the unmodified map bases (requires Pillow)."""
from pathlib import Path

from PIL import Image

ASSETS = Path(__file__).resolve().parents[1] / "assets"

for original in sorted(ASSETS.glob("*-map.webp")):
    with Image.open(original) as full:
        width = min(1440, full.width)
        height = round(full.height * width / full.width)
        full.resize((width, height), Image.Resampling.LANCZOS).save(
            original.with_name(original.stem + "-preview.webp"),
            "WEBP", quality=76, method=6,
        )
