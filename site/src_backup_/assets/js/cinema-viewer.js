// Full-Screen Movie-Style One-At-A-Time Cinema Viewer
// 8 distinct reveal FX, enlarged blurred backdrop, bespoke video play orb, swipe & keyboard nav.
import { playShutter, playSparkle } from "./sound-fx.js";

const fxLabels = {
  zoom: "Cinematic Zoom",
  blur: "Blur to Focus",
  flash: "Camera Flash",
  film: "Film Strip",
  polaroid: "3D Polaroid",
  tilt3d: "3D Perspective",
  "light-trail": "Light Trail",
  "fade-dark": "Fade Through Dark",
};

export function initCinemaViewers() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("[data-cinema-stage]").forEach((stage) => {
    const dataEl = stage.querySelector("[data-cinema-items]");
    if (!dataEl) return;
    let items = [];
    try { items = JSON.parse(dataEl.textContent || "[]"); } catch { return; }
    if (!items.length) return;

    const ambient = stage.querySelector("[data-cinema-ambient]");
    const flash = stage.querySelector("[data-cinema-flash]");
    const viewport = stage.querySelector("[data-cinema-viewport]");
    const counter = stage.querySelector("[data-cinema-counter]");
    const fxBadge = stage.querySelector("[data-cinema-fx]");
    const caption = stage.querySelector("[data-cinema-caption]");
    const fill = stage.querySelector("[data-cinema-fill]");
    const prevBtns = stage.querySelectorAll("[data-cinema-prev]");
    const nextBtns = stage.querySelectorAll("[data-cinema-next]");
    const kindBadge = stage.querySelector("[data-cinema-kind]");

    let idx = 0;

    function pauseActiveVideo() {
      viewport?.querySelectorAll("video").forEach((v) => { try { v.pause(); } catch {} });
    }

    function render(nextIndex, playFx = true) {
      pauseActiveVideo();
      idx = (nextIndex + items.length) % items.length;
      const item = items[idx];
      const fx = item.reveal || "zoom";

      if (ambient) {
        const bgUrl = item.type === "video" ? item.poster : item.src;
        ambient.style.backgroundImage = bgUrl ? `url("${bgUrl}")` : "none";
      }
      if (counter) counter.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
      if (fxBadge) fxBadge.textContent = fxLabels[fx] || fx;
      if (kindBadge) kindBadge.textContent = item.type === "video" ? "Movie Scene · Video" : "Photo Scene";
      if (caption) caption.textContent = item.caption || "";
      if (fill) fill.style.width = `${(((idx + 1) / items.length) * 100).toFixed(1)}%`;

      if (playFx && !reduced) {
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
      frame.className = "cinema-media-frame";
      frame.setAttribute("data-fx", reduced ? "none" : fx);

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
        overlay.setAttribute("aria-label", "Play video memory");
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
        img.alt = item.alt || "Memory photograph";
        img.decoding = "async";
        frame.appendChild(img);
      }
      viewport.appendChild(frame);
    }

    prevBtns.forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); render(idx - 1); }));
    nextBtns.forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); render(idx + 1); }));

    viewport?.addEventListener("click", (e) => {
      if (e.target.closest("video") || e.target.closest(".video-poster-play")) return;
      render(idx + 1);
    });

    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") render(idx + 1);
      else if (e.key === "ArrowLeft") render(idx - 1);
    });

    let sx = 0;
    viewport?.addEventListener("touchstart", (e) => { sx = e.changedTouches[0].clientX; }, { passive: true });
    viewport?.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 46) render(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });

    render(0, false);
  });
}
