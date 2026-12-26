#!/usr/bin/env python3
"""Generate assets/CV-preview.png from page 1 of assets/CV.pdf.

The SHA-256 of the source PDF is stored in the PNG metadata, so the script
can skip regeneration when the preview is already up to date.
"""

from __future__ import annotations

import argparse
import hashlib
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

try:
    from PIL import Image, PngImagePlugin
except ImportError:
    sys.exit("Pillow is required: python3 -m pip install pillow")

ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = ROOT / "assets" / "CV.pdf"
PREVIEW_PATH = ROOT / "assets" / "CV-preview.png"
SHA_KEY = "Source-PDF-SHA256"
PAGE_KEY = "Source-PDF-Page"
PREVIEW_WIDTH = 600


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()

    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)

    return digest.hexdigest()


def read_embedded_sha(path: Path) -> str | None:
    if not path.exists():
        return None

    try:
        with Image.open(path) as image:
            return image.info.get(SHA_KEY)
    except OSError:
        return None


def render_preview(pdf_sha: str) -> None:
    if shutil.which("pdftoppm") is None:
        sys.exit("pdftoppm is required (install poppler-utils).")

    with tempfile.TemporaryDirectory() as temp_dir:
        output_prefix = Path(temp_dir) / "cv-page"
        subprocess.run(
            [
                "pdftoppm",
                "-png",
                "-f",
                "1",
                "-l",
                "1",
                "-singlefile",
                "-scale-to-x",
                str(PREVIEW_WIDTH),
                "-scale-to-y",
                "-1",
                str(PDF_PATH),
                str(output_prefix),
            ],
            check=True,
        )

        rendered_path = output_prefix.with_suffix(".png")

        with Image.open(rendered_path) as image:
            image.load()
            png_info = PngImagePlugin.PngInfo()
            png_info.add_text(SHA_KEY, pdf_sha)
            png_info.add_text(PAGE_KEY, "1")
            PREVIEW_PATH.parent.mkdir(parents=True, exist_ok=True)
            image.save(
                PREVIEW_PATH,
                format="PNG",
                pnginfo=png_info,
                optimize=True,
            )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Update the CV first-page preview when CV.pdf changes."
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Regenerate the preview even if the embedded SHA matches.",
    )
    args = parser.parse_args()

    if not PDF_PATH.exists():
        sys.exit(f"PDF not found: {PDF_PATH}")

    pdf_sha = sha256_file(PDF_PATH)

    if (
        not args.force
        and PREVIEW_PATH.exists()
        and read_embedded_sha(PREVIEW_PATH) == pdf_sha
    ):
        print(f"CV preview already up to date ({pdf_sha[:12]}...).")
        return

    render_preview(pdf_sha)
    print(f"Updated {PREVIEW_PATH.relative_to(ROOT)} ({pdf_sha[:12]}...).")


if __name__ == "__main__":
    main()
