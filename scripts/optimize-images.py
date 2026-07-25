#!/usr/bin/env python3
"""
optimize-images.py — turn full-res originals into fast, web-ready images.

WHAT IT DOES
  For every photo in  assets/originals/  it writes, into  assets/img/ :
      <name>-1200.webp / <name>-1200.jpg   (long edge 1200px — phones)
      <name>-2000.webp / <name>-2000.jpg   (long edge 2000px — large screens / lightbox)
  ...and  assets/img/manifest.json  with each photo's real pixel size and a
  tiny blurred base64 placeholder (LQIP) used for the fade-in effect.

  WebP is ~30% smaller than JPEG; the .jpg files are the fallback for any
  browser that can't do WebP. Photos are auto-rotated (EXIF) and stripped of
  all metadata (location, camera, etc.) before publishing.

HOW TO USE (whenever Arianna sends new photos)
  1. Drop the full-size photos into   assets/originals/
     (lowercase, dash-separated names, e.g. "central-park-dawn.jpg")
  2. From the project root run:   bash scripts/optimize-images.sh
  3. Add a <figure> for each new photo in index.html (copy an existing one).

Requires Python 3 + Pillow (already installed on this Mac).
"""
import base64
import io
import json
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "assets" / "originals"
OUT_DIR = ROOT / "assets" / "img"

SIZES = [1200, 2000]     # long-edge widths to generate
JPEG_QUALITY = 82
WEBP_QUALITY = 80
LQIP_EDGE = 20           # long edge of the blurry placeholder
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".tif", ".tiff"}


def load(path: Path) -> Image.Image:
    img = Image.open(path)
    img = ImageOps.exif_transpose(img)   # honor camera rotation
    return img.convert("RGB")


def resized(img: Image.Image, edge: int) -> Image.Image:
    out = img.copy()
    out.thumbnail((edge, edge), Image.LANCZOS)   # preserves aspect ratio
    return out


def lqip_data_uri(img: Image.Image) -> str:
    tiny = resized(img, LQIP_EDGE)
    buf = io.BytesIO()
    tiny.save(buf, format="JPEG", quality=30, optimize=True)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/jpeg;base64,{b64}"


def human(nbytes: int) -> str:
    return f"{nbytes/1024:.0f}K" if nbytes < 1024 * 1024 else f"{nbytes/1048576:.1f}M"


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    files = sorted(p for p in SRC_DIR.iterdir() if p.suffix.lower() in EXTS)
    if not files:
        print(f"No source images found in {SRC_DIR}", file=sys.stderr)
        return 1

    print(f"Optimizing {len(files)} image(s) -> {OUT_DIR}")
    manifest = []
    total = 0

    for src in files:
        name = src.stem
        try:
            img = load(src)
        except Exception as exc:  # unreadable / unsupported (e.g. HEIC w/o plugin)
            print(f"  ! skipped {src.name}: {exc}", file=sys.stderr)
            continue

        biggest_w = biggest_h = 0
        for edge in SIZES:
            r = resized(img, edge)
            biggest_w, biggest_h = r.size
            jpg = OUT_DIR / f"{name}-{edge}.jpg"
            webp = OUT_DIR / f"{name}-{edge}.webp"
            r.save(jpg, format="JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)
            r.save(webp, format="WEBP", quality=WEBP_QUALITY, method=6)
            total += jpg.stat().st_size + webp.stat().st_size

        w, h = img.size  # true native dimensions -> aspect ratio for layout
        manifest.append({"name": name, "w": w, "h": h, "lqip": lqip_data_uri(img)})
        big = OUT_DIR / f"{name}-2000.webp"
        print(f"  {name:<34} {w}x{h}  webp {human(big.stat().st_size)}")

    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=0) + "\n")
    print(f"Done. Manifest -> {OUT_DIR/'manifest.json'}")
    print(f"Total optimized weight: {human(total)}")
    inline = sum(len(m["lqip"]) for m in manifest)
    print(f"Inline LQIP weight (all figures): ~{inline/1024:.0f}KB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
