# 49 & 50 — Mana Katha ❤️

A private, blue-and-pink romantic surprise website for Samyuktha (Roll No. 49) and C Sasidhar (Roll No. 50). The experience is built as **eight main full-screen chapters**:

**HOME → YOU → ME → OUR STORY → MEMORIES → VIDEOS → LETTER → FOREVER**

Mamandur is a dedicated full-screen memory reveal opened from the Memories chapter; it is not a ninth main chapter.

## Run locally

From the project root:

```bash
python3 scripts/build.py
python3 scripts/serve.py --port 8000
```

Open **http://127.0.0.1:8000/**.

Do not use `python3 -m http.server` as the main launch command. The builder renders the actual website from `site/src/templates/unified.html`; the local server handles the clean chapter routes and private media paths.

## Personal details already configured

- First message: **November 27, 2025** (shown separately as the start of the acquaintance).
- Love journey counter: **February 1, 2026 at 00:00:00 IST**.
- Birthday and first outing together: **April 15**.
- Roll-number line: **49 was her number. 50 was mine. Together, we became one beautiful story.**

## Edit the story

Edit `content/mana-katha-config.json` for the names, dates, chapter copy, memories, letter, promises, and optional music settings. Run the build command again after edits.

## Photos and videos — important

Personal photos and videos are deliberately excluded from GitHub by `.gitignore`. The repository currently contains the website code and story configuration, **not the private media files**. The local build reads the private media manifest and optimized media from the local project folders. Keep the originals untouched and do not make the repository public with personal media accidentally included.

Expected local private paths:
- `content/sam-manifest.json` (ignored)
- `media-optimized/` (ignored; optimized images/videos)
- `private/` (ignored)

If the media folders are missing on a new machine, the website will show empty media states until the real files and manifest are restored. No photos or videos are fabricated.

## Privacy

The local server binds to `127.0.0.1` only. It adds noindex/noarchive headers and can optionally protect all pages and media with server-side password authentication.

Generate a password hash:

```bash
python3 scripts/serve.py --hash-password
```

Then start with the printed hash:

```bash
MANA_KATHA_PASSWORD_HASH='scrypt:...' python3 scripts/serve.py --port 8000
```

## Audit

```bash
python3 scripts/audit.py
```


## Shin-chan narrator and full-screen media controls

- A 3D Shin-chan model is embedded from Sketchfab (Naashit Ahmad, CC BY); attribution is shown beside the narrator.
- The narrator types chapter-specific Tenglish lines, reacts with playful/soft character-stage animations, and has optional browser speech via the **Voice On** control.
- Photo/video scenes use a full-viewport stage with `object-fit: contain`, preserving each original portrait or landscape ratio without cropping.
- On laptop, click the left half of the screen for the previous item and the right half for the next. Arrow keys also work. Video controls and the narrator panel are excluded from click navigation.
- On touch screens, swipe left/right to change items.
