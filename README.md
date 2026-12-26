# 49 & 50 — MANA KATHA ❤️ (C Sasidhar & Samyuktha)

A private, multi-page cinematic romantic website written in **natural Roman Telugu** (Telugu in English letters), built exclusively for **Samyuktha (Roll No. 49)** and **C Sasidhar (Roll No. 50)**.

## Run Locally (Strictly `127.0.0.1`)

```bash
python3 scripts/build.py
python3 scripts/serve.py --port 8000
```
Open `http://127.0.0.1:8000/`. Every route loads independently and survives browser refresh:
- `/` — Welcome (3D glass heart & cinematic opening)
- `/beginning` — First Message (`November 27, 2025`)
- `/49-50` — Signature 3D Roll Numbers (`49` & `50`)
- `/friendship` — Friendship
- `/love-story` — Our Love Story (`February` — no invented exact date)
- `/april-15` — April 15 Birthday (interactive candles, surprise modal & portraits)
- `/memories` — Our Memories (real EXIF-stripped photos, film-strip & lightbox)
- `/beautiful-days` — Special Outings, Park Day & optimized highlight videos
- `/letter` — Secret Love Letter (3D wax-sealed envelope)
- `/future` — Our Future (`Mana Parichayam Ki` counter, starry night & promises)

## Edit Everything From One File

Edit **[content/mana-katha-config.json](content/mana-katha-config.json)** to customize names, roll numbers, dates, chapter copy, love letter, promises, and music settings. Run `python3 scripts/build.py` to rebuild.

## Real Media Organization & Privacy

- **Originals preserved untouched** at `~/Pictures/me and my everything/` (never modified, moved, or committed).
- **Web-optimized derivatives (EXIF/GPS stripped)** live inside `media-optimized/` (`chmod 700`, gitignored, served read-only at `/media/`):
  - `media-optimized/images/` — 23 curated WebP photos
  - `media-optimized/videos/` — 3 optimized H.264 MP4 highlight clips
  - `media-optimized/posters/` — WebP poster frames
  - `media-optimized/audio/` — drop an optional authorized MP3/M4A track here and set `music.src` in `content/mana-katha-config.json`
- **Mapping manifest:** `content/media-manifest.json` (gitignored for privacy)

## Optional Real Server-Side Password Protection

No password is ever hardcoded in frontend JavaScript. To lock **both all 10 routes and all `/media/*` assets** behind real `scrypt` + HMAC-signed `HttpOnly; SameSite=Strict` session auth:

```bash
python3 scripts/serve.py --hash-password
# Export the printed hash and start:
MANA_KATHA_PASSWORD_HASH="scrypt:..." python3 scripts/serve.py --port 8000
```

## Run Full Privacy & QA Audit

```bash
python3 scripts/audit.py
```
