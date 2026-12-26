#!/usr/bin/env python3
"""Comprehensive QA, Roman Telugu, privacy, caption, and timeline audit for unified 49 & 50."""

from __future__ import annotations

import json
import os
import re
import stat
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
MEDIA = ROOT / "media-optimized"

issues: list[str] = []


def check(cond: bool, label: str, detail: str = "") -> None:
    print(f"[{'PASS' if cond else 'FAIL'}] {label}" + (f" — {detail}" if detail else ""))
    if not cond:
        issues.append(label)


def main() -> int:
    index_path = DIST / "index.html"
    check(index_path.exists(), "Unified dist/index.html built")
    if not index_path.exists():
        return 1

    html = index_path.read_text(encoding="utf-8")

    # 1. All 9 separate chapters present (standalone mamandur + separate screens!)
    for sec in ("home", "you", "me", "our-story", "memories", "mamandur", "videos", "letter", "forever"):
        check(f'data-chapter="{sec}"' in html, f"Chapter {sec} present")

    # 2. Love counter MUST start from February 1, 2026 IST (+05:30) and NOT Nov 27
    check('data-start-iso="2026-02-01T00:00:00+05:30"' in html, "Live counter starts at 2026-02-01T00:00:00+05:30 (IST)")
    check("Mana Love Journey Ki" in html, "Counter labeled 'Mana Love Journey Ki'")
    check("Mana First Message — 27 November 2025" in html, "First message date shown separately")

    # 3. Verify all captions are globally unique (zero duplicates!)
    sam = json.loads((ROOT / "content/sam-manifest.json").read_text(encoding="utf-8"))
    caps = [it["caption"].strip() for arr in sam.values() for it in arr]
    dups = len(caps) - len(set(caps))
    check(dups == 0, "All photo/video captions globally unique", f"{len(caps)} total, {dups} duplicates")

    # 4. Scan dist HTML/CSS/JS for forbidden patterns
    telugu_script = []
    external_urls = []
    autoplay_hits = []
    past_hits = []
    missing_media = []
    forbidden_pats = [
        r"\bex-boyfriend\b", r"\bex-girlfriend\b", r"\bformer\s+partner\b",
        r"\bpast\s+relationship", r"\bprevious\s+relationship",
    ]
    for f in DIST.rglob("*"):
        if not f.is_file() or f.suffix not in {".html", ".css", ".js"}:
            continue
        text = f.read_text(encoding="utf-8")
        if re.search(r"[\u0C00-\u0C7F]", text):
            telugu_script.append(str(f.relative_to(DIST)))
        for m in re.finditer(r"https?://[^\s\"')>]+", text):
            if "www.w3.org/2000/svg" not in m.group(0):
                external_urls.append(f"{f.name}: {m.group(0)}")
        if f.suffix == ".html":
            if re.search(r"<(audio|video)[^>]*\bautoplay\b", text, re.I):
                autoplay_hits.append(str(f.relative_to(DIST)))
            for pat in forbidden_pats:
                if re.search(pat, text.lower()):
                    past_hits.append(f"{f.name}: {pat}")
            for m in re.finditer(r'(/media/[^"\'\\<>\s]+)', text):
                rel = m.group(1).removeprefix("/media/")
                if not (MEDIA / rel).exists():
                    missing_media.append(f"{f.name}: {m.group(1)}")

    check(not telugu_script, "Zero Telugu script chars (Roman Telugu only)", str(telugu_script) if telugu_script else "clean")
    check(not external_urls, "Zero external URLs / CDNs", str(external_urls) if external_urls else "0")
    check(not autoplay_hits, "No static HTML audio/video autoplay attribute", str(autoplay_hits) if autoplay_hits else "clean")
    check(not past_hits, "No past-relationship references", str(past_hits) if past_hits else "clean")
    check(not missing_media, "All referenced /media/* files exist", str(missing_media) if missing_media else "all found")

    # 5. Memory isolation checks inside unified panels
    mem_split = html.split('data-mem-panel="')
    dec10_leaks = []
    special_leaks = []
    for chunk in mem_split[1:]:
        key = chunk.split('"', 1)[0]
        panel_body = chunk.split('</script>', 1)[0]
        if key != "dec10" and "/media/sam/dec10/" in panel_body:
            dec10_leaks.append(key)
        if key != "special" and "/media/sam/special/" in panel_body:
            special_leaks.append(key)
    check(not dec10_leaks, "Dec 10 / bike photos strictly isolated to Dec 10 panel", str(dec10_leaks) if dec10_leaks else "clean")
    check(not special_leaks, "Special/kiss photos strictly isolated to Special Moments panel", str(special_leaks) if special_leaks else "clean")

    # 6. Check ME section honestly reflects no Sasidhar solo photos (no fake photos)
    check("Nenu separate ga solo photos teesukoledhu" in html, "ME section honestly uses personal text tribute (no fake photos)")
    check("data-cameo-btn" in html and "data-secret-id" in html, "Playful cameos & hidden secrets present")

    # 7. Private permissions & gitignore
    for rel in ("private", "private/originals", "media-optimized"):
        mode = stat.S_IMODE(os.stat(ROOT / rel).st_mode)
        check(mode & 0o077 == 0, f"{rel}/ mode private", oct(mode))
    for sample in ("private/originals/photos/a.jpg", "media-optimized/images/a.webp", "content/sam-manifest.json", "content/full-media-inventory.json", "dist/index.html"):
        rc = subprocess.run(["git", "-C", str(ROOT), "check-ignore", "-q", sample]).returncode
        check(rc == 0, f".gitignore protects {sample}")

    print(f"\nQA Audit complete: {len(issues)} issue(s).")
    return 1 if issues else 0


if __name__ == "__main__":
    raise SystemExit(main())
