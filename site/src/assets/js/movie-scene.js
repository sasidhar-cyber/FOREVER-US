// True 100svh Full-Viewport Movie Scene Engine
// Opening Title Slate -> light bloom -> 10 rotating reveal FX -> Ken Burns -> swipe/keys/tap.
import { playShutter, playSparkle } from "./sound-fx.js";

const FX_LABELS = {
  darkness: "Darkness Reveal",
  lens: "Lens Focus",
  zoom: "Slow Zoom",
  blur: "Blur to Focus",
  flash: "Camera Flash",
  tilt3d: "3D Depth",
  film: "Film Strip",
  "light-leak-fx": "Light Leak",
  polaroid: "3D Polaroid",
  crossfade: "Crossfade",
};

const PARTICLE_COLORS = {
  mamandur: ["186, 232, 196", "247, 224, 152"],
  bike: ["255, 214, 134", "224, 92, 112"],
  you: ["255, 214, 226", "247, 228, 196"],
  special: ["245, 160, 178", "243, 200, 148"],
  studio: ["243, 222, 184", "245, 198, 212"],
};

function initAtmosphereCanvas(canvas, theme) {
  if (!canvas) return () => {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const palette = PARTICLE_COLORS[theme] || PARTICLE_COLORS.studio;
  let w = 0, h = 0, pts = [], rafId = null, alive = true;

  function resize() {
    w = canvas.width = Math.max(1, canvas.parentElement?.clientWidth || window.innerWidth);
    h = canvas.height = Math.max(1, canvas.parentElement?.clientHeight || window.innerHeight);
    pts = Array.from({ length: Math.min(36, Math.floor((w * h) / 28000)) }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.1 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -0.14 - Math.random() * 0.24,
      a: 0.14 + Math.random() * 0.34,
      c: palette[Math.floor(Math.random() * palette.length)],
      p: Math.random() * Math.PI * 2,
    }));
  }

  function frame(now) {
    if (!alive || document.hidden) { rafId = null; return; }
    ctx.clearRect(0, 0, w, h);
    for (const pt of pts) {
      if (!reduced) {
        pt.x += pt.vx; pt.y += pt.vy;
        if (pt.y < -12) { pt.y = h + 12; pt.x = Math.random() * w; }
        if (pt.x < -12) pt.x = w + 12;
        if (pt.x > w + 12) pt.x = -12;
      }
      const alpha = pt.a * (reduced ? 0.8 : 0.65 + 0.35 * Math.sin(now * 0.0012 + pt.p));
      const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, pt.r * 4.5);
      g.addColorStop(0, `rgba(${pt.c},${Math.min(0.8, alpha * 2).toFixed(3)})`);
      g.addColorStop(1, `rgba(${pt.c},0)`);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * 4.5, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    }
    if (!reduced) rafId = requestAnimationFrame(frame);
  }

  resize();
  frame(performance.now());
  window.addEventListener("resize", resize, { passive: true });
  return () => { alive = false; if (rafId) cancelAnimationFrame(rafId); window.removeEventListener("resize", resize); };
}

export function initMovieScenes() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.querySelectorAll("[data-movie-root]").forEach((root) => {
    const itemsEl = root.querySelector("[data-movie-items]");
    if (!itemsEl) return;
    let items = [];
    try { items = JSON.parse(itemsEl.textContent || "[]"); } catch { return; }
    if (!items.length) return;

    const theme = root.dataset.movieTheme || "studio";
    const backdrop = root.querySelector("[data-movie-backdrop]");
    const bloom = root.querySelector("[data-movie-bloom]");
    const flash = root.querySelector("[data-movie-flash]");
    const slate = root.querySelector("[data-movie-slate]");
    const startBtn = root.querySelector("[data-movie-start]");
    const replayTitleBtn = root.querySelector("[data-movie-replay-title]");
    const viewport = root.querySelector("[data-movie-viewport]");
    const counter = root.querySelector("[data-movie-counter]");
    const fxBadge = root.querySelector("[data-movie-fx]");
    const kindBadge = root.querySelector("[data-movie-kind]");
    const caption = root.querySelector("[data-movie-caption]");
    const bar = root.querySelector("[data-movie-bar]");
    const prevBtns = root.querySelectorAll("[data-movie-prev]");
    const nextBtns = root.querySelectorAll("[data-movie-next]");

    initAtmosphereCanvas(root.querySelector("[data-movie-particles]"), theme);

    let idx = 0;
    let started = false;
    let activeFrame = null;

    function setBg(url) {
      if (backdrop && url) backdrop.style.backgroundImage = `url("${url}")`;
    }

    // Seed slate backdrop immediately with first photo/poster
    const firstBg = items[0].type === "video" ? items[0].poster : items[0].src;
    setBg(firstBg);

    function pauseAllVideos() {
      viewport?.querySelectorAll("video").forEach((v) => { try { v.pause(); } catch {} });
    }

    function showScene(nextIdx, fxSound = true) {
      pauseAllVideos();
      idx = (nextIdx + items.length) % items.length;
      const item = items[idx];
      const fx = item.reveal || "zoom";
      const bgUrl = item.type === "video" ? item.poster : item.src;
      setBg(bgUrl);

      if (counter) counter.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
      if (fxBadge) fxBadge.textContent = FX_LABELS[fx] || fx;
      if (kindBadge) kindBadge.textContent = item.type === "video" ? "Movie Scene · Video" : "Movie Scene · Photo";
      if (caption) caption.textContent = item.caption || "";
      if (bar) bar.style.width = `${(((idx + 1) / items.length) * 100).toFixed(1)}%`;

      if (fxSound && !reduced) {
        if (bloom) {
          bloom.classList.add("is-glow");
          window.setTimeout(() => bloom.classList.remove("is-glow"), 550);
        }
        if (fx === "flash" && flash) {
          playShutter();
          flash.classList.add("is-on");
          window.setTimeout(() => flash.classList.remove("is-on"), 90);
        } else {
          playSparkle();
        }
      }

      if (!viewport) return;
      viewport.innerHTML = "";
      const frame = document.createElement("div");
      frame.className = "movie-frame";
      frame.setAttribute("data-fx", reduced ? "none" : fx);
      activeFrame = frame;

      if (item.type === "video") {
        const vid = document.createElement("video");
        vid.controls = true;
        vid.playsInline = true;
        vid.preload = "metadata";
        if (item.poster) vid.poster = item.poster;
        const src = document.createElement("source");
        src.src = item.src;
        src.type = "video/mp4";
        vid.appendChild(src);
        vid.addEventListener("click", (e) => e.stopPropagation());

        const overlay = document.createElement("button");
        overlay.type = "button";
        overlay.className = "video-poster-play";
        overlay.setAttribute("aria-label", "Play video scene");
        overlay.innerHTML = '<span class="play-orb"><svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>';
        overlay.addEventListener("click", (e) => {
          e.stopPropagation();
          overlay.classList.add("is-hidden");
          vid.play().catch(() => {});
        });
        vid.addEventListener("play", () => overlay.classList.add("is-hidden"));
        vid.addEventListener("ended", () => overlay.classList.remove("is-hidden"));
        frame.append(vid, overlay);
      } else {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.alt || "Memory scene";
        img.decoding = "async";
        if (!reduced) img.classList.add("ken-burns");
        frame.appendChild(img);
      }
      viewport.appendChild(frame);
    }

    function startChapter() {
      started = true;
      slate?.classList.add("is-dismissed");
      root.classList.add("is-playing-scenes");
      showScene(0, true);
    }

    startBtn?.addEventListener("click", startChapter);
    replayTitleBtn?.addEventListener("click", () => {
      pauseAllVideos();
      started = false;
      slate?.classList.remove("is-dismissed");
      root.classList.remove("is-playing-scenes");
    });

    prevBtns.forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); showScene(idx - 1); }));
    nextBtns.forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); showScene(idx + 1); }));

    viewport?.addEventListener("click", (e) => {
      if (e.target.closest("video") || e.target.closest(".video-poster-play")) return;
      showScene(idx + 1);
    });

    // Subtle 3D depth parallax on desktop
    if (finePointer && !reduced) {
      root.addEventListener("pointermove", (e) => {
        if (!started || !activeFrame) return;
        const r = root.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        activeFrame.style.transform = `rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 5).toFixed(2)}deg)`;
      }, { passive: true });
    }

    // Keyboard navigation
    document.addEventListener("keydown", (e) => {
      if (!started) return;
      const modal = root.closest(".movie-modal-overlay");
      if (modal && !modal.classList.contains("is-open")) return;
      if (e.key === "ArrowRight") showScene(idx + 1);
      else if (e.key === "ArrowLeft") showScene(idx - 1);
      else if (e.key === "Escape" && modal) {
        pauseAllVideos();
        modal.classList.remove("is-open");
      }
    });

    // Mobile swipe navigation
    let sx = 0;
    viewport?.addEventListener("touchstart", (e) => { sx = e.changedTouches[0].clientX; }, { passive: true });
    viewport?.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 46) showScene(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });

    // Expose opener for /memories chapter hub cards
    root._openChapter = () => {
      started = false;
      slate?.classList.remove("is-dismissed");
      root.classList.remove("is-playing-scenes");
      setBg(firstBg);
    };
  });

  // Hub modal launchers on /memories
  document.querySelectorAll("[data-open-chapter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modal = document.getElementById(btn.dataset.openChapter);
      if (!modal) return;
      modal.classList.add("is-open");
      modal.querySelector("[data-movie-root]")?._openChapter?.();
    });
  });
  document.querySelectorAll("[data-close-chapter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modal = btn.closest(".movie-modal-overlay");
      modal?.querySelectorAll("video").forEach((v) => { try { v.pause(); } catch {} });
      modal?.classList.remove("is-open");
    });
  });
}
