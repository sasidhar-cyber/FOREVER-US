#!/usr/bin/env python3
"""Unified continuous cinema static site builder for 49 & 50 — MANA KATHA.

Builds ONE cohesive continuous website (dist/index.html) featuring:
  HOME -> YOU -> ME -> OUR STORY -> MEMORIES -> VIDEOS -> LETTER -> FOREVER
with vertical 9:16 photo/video reels, Feb 1, 2026 IST live love counter,
and privacy-safe /media/* serving (zero raw media copied into dist/).
"""

from __future__ import annotations

import json
import shutil
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "content" / "mana-katha-config.json"
SAM_MANIFEST_PATH = ROOT / "content" / "sam-manifest.json"
SITE_SRC = ROOT / "site" / "src"
TEMPLATES_DIR = SITE_SRC / "templates"
ASSETS_DIR = SITE_SRC / "assets"
DIST_DIR = ROOT / "dist"


def load_json(path: Path, default: dict | None = None) -> dict:
    if not path.exists():
        return default or {}
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def build() -> None:
    cfg = load_json(CONFIG_PATH)
    sam = load_json(
        SAM_MANIFEST_PATH,
        {"first": [], "oct15": [], "oct26": [], "nov6": [], "dec10": [], "solo": [], "special": []},
    )

    if DIST_DIR.exists():
        shutil.rmtree(DIST_DIR)
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copytree(ASSETS_DIR, DIST_DIR / "assets", dirs_exist_ok=True)

    # Assemble curated video reels list with category labels (all real videos, zero duplicates)
    group_labels = {
        "oct26": "Mamandur",
        "dec10": "Dec 10",
        "nov6": "Nov 6",
        "first": "First",
        "oct15": "Oct 15",
        "solo": "Solo",
        "special": "Special",
    }
    video_order = ["oct26", "dec10", "nov6", "first", "oct15", "solo", "special"]
    all_videos = []
    for key in video_order:
        for item in sam.get(key, []):
            if item.get("type") == "video":
                all_videos.append({**item, "category": key, "category_label": group_labels[key]})

    # Final surprise vertical 9:16 real photo sequence (curated non-duplicate highlights)
    surprise_photos = []
    picks = [
        ("first", 0),
        ("oct26", 2),
        ("oct26", 6),
        ("nov6", 0),
        ("dec10", 0),
        ("dec10", 4),
        ("dec10", 11),
        ("solo", 2),
    ]
    for grp, idx in picks:
        arr = sam.get(grp, [])
        if idx < len(arr) and arr[idx].get("type") == "photo":
            surprise_photos.append({
                "src": arr[idx]["src"],
                "caption": arr[idx]["caption"],
                "alt": arr[idx].get("alt", "Memory"),
                "width": arr[idx].get("width"),
                "height": arr[idx].get("height"),
                "orientation": arr[idx].get("orientation", "portrait"),
                "aspect": arr[idx].get("aspect", "auto"),
            })

    # Separate chapter collections (Mamandur is its OWN standalone chapter!)
    memory_counts = {k: len(v) for k, v in sam.items()}
    memory_groups = {
        k: sam.get(k, []) for k in ("first", "oct15", "nov6", "dec10", "special")
    }
    memory_hub_chapters = [ch for ch in cfg["memories"]["chapters"] if ch["key"] != "oct26"]
    mamandur_items = sam.get("oct26", [])

    env = Environment(
        loader=FileSystemLoader(str(TEMPLATES_DIR)),
        autoescape=select_autoescape(["html", "xml"]),
        trim_blocks=True,
        lstrip_blocks=True,
    )

    html = env.get_template("unified.html").render(
        cfg=cfg,
        sam=sam,
        memory_groups=memory_groups,
        memory_hub_chapters=memory_hub_chapters,
        mamandur_items=mamandur_items,
        memory_counts=memory_counts,
        all_videos=all_videos,
        surprise_photos=surprise_photos,
        total_photos=sum(1 for arr in sam.values() for i in arr if i.get("type") == "photo"),
        total_videos=sum(1 for arr in sam.values() for i in arr if i.get("type") == "video"),
    )
    (DIST_DIR / "index.html").write_text(html, encoding="utf-8")
    (DIST_DIR / "robots.txt").write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")

    # Privacy check: never leak raw media into dist/
    media_exts = {".jpg", ".jpeg", ".png", ".webp", ".avif", ".heic", ".mp4", ".mov", ".m4v", ".webm", ".mp3", ".m4a", ".wav"}
    leaked = [p for p in DIST_DIR.rglob("*") if p.is_file() and p.suffix.lower() in media_exts]
    if leaked:
        raise RuntimeError(f"Privacy guard triggered — unexpected media in dist/: {leaked}")

    print(
        f"Built unified 49 & 50 — MANA KATHA into {DIST_DIR} "
        f"({sum(1 for arr in sam.values() for i in arr if i.get('type') == 'photo')} photos, "
        f"{len(all_videos)} videos)"
    )


if __name__ == "__main__":
    build()
