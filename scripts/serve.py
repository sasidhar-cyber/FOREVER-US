#!/usr/bin/env python3
"""Multi-page local-only server for 49 & 50 — MANA KATHA.

Features:
- Strictly bound to 127.0.0.1
- Clean URL routing for all 10 routes (direct load & browser refresh safe!)
- Serves read-only media-optimized/ at /media/ (never exposes private/ or originals/)
- Optional REAL server-side password protection protecting BOTH pages AND /media/*:
  Set MANA_KATHA_PASSWORD_HASH="scrypt:<salt_hex>:<hash_hex>" and
  MANA_KATHA_SECRET="<random-secret>" in env before starting.
  Generate a hash with: python3 scripts/serve.py --hash-password
"""

from __future__ import annotations

import argparse
import getpass
import hashlib
import hmac
import mimetypes
import os
import secrets
import time
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = (ROOT / "dist").resolve()
MEDIA_DIR = (ROOT / "media-optimized").resolve()

mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("image/avif", ".avif")
mimetypes.add_type("video/mp4", ".mp4")
mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("application/javascript", ".js")

PW_HASH = os.environ.get("MANA_KATHA_PASSWORD_HASH", "").strip()
SESSION_SECRET = os.environ.get("MANA_KATHA_SECRET", secrets.token_hex(32)).encode("utf-8")
SESSION_COOKIE = "mk_session"
SESSION_TTL = 60 * 60 * 12


def verify_password(plain: str, encoded: str) -> bool:
    try:
        algo, salt_hex, expected_hex = encoded.split(":", 2)
        if algo != "scrypt":
            return False
        derived = hashlib.scrypt(plain.encode("utf-8"), salt=bytes.fromhex(salt_hex), n=16384, r=8, p=1)
        return hmac.compare_digest(derived.hex(), expected_hex)
    except Exception:
        return False


def make_token() -> str:
    exp = str(int(time.time()) + SESSION_TTL)
    sig = hmac.new(SESSION_SECRET, exp.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{exp}.{sig}"


def valid_token(token: str | None) -> bool:
    if not token or "." not in token:
        return False
    exp, sig = token.split(".", 1)
    if not exp.isdigit() or int(exp) < int(time.time()):
        return False
    expected = hmac.new(SESSION_SECRET, exp.encode("utf-8"), hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, expected)


LOGIN_HTML = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>49 &amp; 50 — Private Entry</title>
<style>
body{margin:0;min-height:100svh;display:grid;place-items:center;background:radial-gradient(circle at 50% 30%,#340b18,#08050b 70%);color:#faf3ea;font-family:system-ui,sans-serif;padding:1.25rem}
form{width:min(100%,24rem);padding:2rem;border-radius:1.2rem;border:1px solid rgba(217,164,147,.35);background:rgba(20,10,18,.86);display:flex;flex-direction:column;gap:1rem;text-align:center}
h1{font-family:Georgia,serif;font-weight:400;margin:0;color:#f5cbd6}
input{padding:.85rem 1rem;border-radius:999px;border:1px solid rgba(217,164,147,.4);background:#0c070e;color:#faf3ea;font-size:1rem;text-align:center}
button{padding:.85rem;border-radius:999px;border:1px solid rgba(245,203,214,.5);background:linear-gradient(135deg,#5a162b,#b87b6d);color:#faf3ea;letter-spacing:.14em;text-transform:uppercase;cursor:pointer}
.err{color:#f29aa9;font-size:.85rem}
</style></head><body>
<form method="POST" action="/__login">
<h1>49 &amp; 50</h1>
<p style="margin:0;color:#d6c6b8;font-size:.92rem">Private Keepsake — password enter cheyyandi.</p>
{ERR}
<input type="password" name="password" placeholder="Password" required autofocus>
<button type="submit">Enter Mana Katha</button>
</form></body></html>"""


class ManaKathaHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST_DIR), **kwargs)

    def _is_authed(self) -> bool:
        if not PW_HASH:
            return True
        raw = self.headers.get("Cookie", "")
        cookie = SimpleCookie()
        cookie.load(raw)
        morsel = cookie.get(SESSION_COOKIE)
        return valid_token(morsel.value if morsel else None)

    def _serve_login(self, error: str = "") -> None:
        html = LOGIN_HTML.replace("{ERR}", f'<p class="err">{error}</p>' if error else "").encode("utf-8")
        self.send_response(401 if error else 200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(html)))
        self.end_headers()
        self.wfile.write(html)

    def do_POST(self) -> None:
        if urlsplit(self.path).path != "/__login" or not PW_HASH:
            self.send_error(404)
            return
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(min(length, 4096)).decode("utf-8")
        pw = parse_qs(body).get("password", [""])[0]
        if verify_password(pw, PW_HASH):
            self.send_response(302)
            self.send_header("Set-Cookie", f"{SESSION_COOKIE}={make_token()}; HttpOnly; SameSite=Strict; Path=/; Max-Age={SESSION_TTL}")
            self.send_header("Location", "/")
            self.end_headers()
        else:
            self._serve_login("Password sariga ledu. Malli try cheyyi.")

    def do_GET(self) -> None:
        clean = unquote(urlsplit(self.path).path)
        if clean == "/__logout":
            self.send_response(302)
            self.send_header("Set-Cookie", f"{SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0")
            self.send_header("Location", "/")
            self.end_headers()
            return
        if not self._is_authed() and clean != "/robots.txt":
            self._serve_login()
            return
        super().do_GET()

    def translate_path(self, path: str) -> str:
        clean_path = unquote(urlsplit(path).path)
        if clean_path.startswith("/media/"):
            rel = clean_path.removeprefix("/media/").lstrip("/")
            candidate = (MEDIA_DIR / rel).resolve()
            try:
                candidate.relative_to(MEDIA_DIR)
                return str(candidate)
            except ValueError:
                return str(DIST_DIR / "__forbidden__")

        rel = clean_path.strip("/")
        if not rel:
            return str(DIST_DIR / "index.html")
        candidate = (DIST_DIR / rel).resolve()
        try:
            candidate.relative_to(DIST_DIR)
        except ValueError:
            return str(DIST_DIR / "__forbidden__")
        if candidate.is_dir() and (candidate / "index.html").is_file():
            return str(candidate / "index.html")
        if candidate.is_file():
            return str(candidate)
        # Clean SPA/section fallback for unified single-website routes
        known_sections = {
            "home", "you", "me", "our-story", "memories", "mamandur",
            "videos", "special-moments", "letter", "forever",
            "beginning", "49-50", "friendship", "love-story",
            "april-15", "beautiful-days", "malli-happy-days", "future",
        }
        if rel.lower() in known_sections:
            return str(DIST_DIR / "index.html")
        return str(DIST_DIR / "__forbidden__")

    def end_headers(self) -> None:
        self.send_header("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; img-src 'self' data: https://media.sketchfab.com https://www.clipartmax.com; media-src 'self'; "
            "style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; "
            "connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
        )
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format: str, *args) -> None:
        pass


def main() -> int:
    parser = argparse.ArgumentParser(description="Serve 49 & 50 — MANA KATHA locally on 127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--hash-password", action="store_true", help="Generate a secure scrypt password hash")
    args = parser.parse_args()

    if args.hash_password:
        pw = getpass.getpass("Enter password to hash: ")
        salt = os.urandom(16)
        digest = hashlib.scrypt(pw.encode("utf-8"), salt=salt, n=16384, r=8, p=1)
        print(f"scrypt:{salt.hex()}:{digest.hex()}")
        return 0

    if not DIST_DIR.exists():
        print("dist/ not found. Run `python3 scripts/build.py` first.")
        return 1

    mode = "password-protected" if PW_HASH else "open local preview"
    server = ThreadingHTTPServer(("127.0.0.1", args.port), ManaKathaHandler)
    print(f"49 & 50 — MANA KATHA running at http://127.0.0.1:{args.port}/ ({mode})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped local server.")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
