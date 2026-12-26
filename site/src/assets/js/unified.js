// ==========================================================================
// 49 & 50 — MANA KATHA · Eight Main Chapters + Mamandur Memory Reveal
// History API routing · Dreamy transitions · Cameos · 5 Hidden Secrets
// TRUE ORIGINAL ORIENTATION preserved for every photo & every video!
// ==========================================================================
import { initMusicPlayer } from "./music-player.js";
import { playSparkle, playHeartbeat, playEnvelope, playCelebration } from "./sound-fx.js";

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const CHAPTERS = [
  { id: "home", path: "/", label: "HOME" },
  { id: "you", path: "/you", label: "YOU" },
  { id: "me", path: "/me", label: "ME" },
  { id: "our-story", path: "/our-story", label: "OUR STORY" },
  { id: "memories", path: "/memories", label: "MEMORIES" },
  { id: "videos", path: "/videos", label: "VIDEOS" },
  { id: "letter", path: "/letter", label: "LETTER" },
  { id: "forever", path: "/forever", label: "FOREVER" },
];
const allReels = [];
const foundSecrets = new Set();
let currentChapter = "home";
let toastTimer = null;

function pauseAllVideos(except = null) {
  document.querySelectorAll("video").forEach((v) => {
    if (v !== except && !v.paused) {
      try { v.pause(); } catch {}
    }
  });
}

function showSecretToast(msg) {
  const t = document.querySelector("[data-secret-toast]");
  if (!t || !msg) return;
  t.textContent = msg;
  t.classList.add("is-show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => t.classList.remove("is-show"), 3600);
}

function spawnHeartBurst(x, y, count = 7) {
  const layer = document.querySelector("[data-burst-layer]");
  if (!layer || REDUCED) return;
  const glyphs = ["\u2764", "\u2665", "\u2727"];
  const colors = ["#ff6ca8", "#75beff", "#b58cff", "#ff9bc5"];
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.className = "burst-heart"; s.textContent = glyphs[i % glyphs.length];
    s.style.left = `${x}px`; s.style.top = `${y}px`; s.style.color = colors[i % colors.length];
    const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const d = 38 + Math.random() * 48;
    s.style.setProperty("--dx", `${Math.cos(ang) * d}px`);
    s.style.setProperty("--dy", `${Math.sin(ang) * d - 22}px`);
    layer.appendChild(s);
    window.setTimeout(() => s.remove(), 1000);
  }
}

// 1. Loader, Cursor Glow, Hidden Secrets & Cameos
function initLoader() {
  const loader = document.querySelector("[data-loader]");
  if (!loader) return;
  const done = () => loader.classList.add("is-done");
  if (document.readyState === "complete") window.setTimeout(done, REDUCED ? 50 : 340);
  else {
    window.addEventListener("load", () => window.setTimeout(done, REDUCED ? 50 : 340), { once: true });
    window.setTimeout(done, 1500);
  }
}

function initEffectsAndSecrets() {
  const glow = document.querySelector("[data-cursor-glow]");
  if (glow && !REDUCED && !window.matchMedia("(hover: none)").matches) {
    window.addEventListener("pointermove", (e) => {
      glow.style.left = `${e.clientX}px`; glow.style.top = `${e.clientY}px`; glow.style.opacity = "1";
    }, { passive: true });
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("input, button, a, video, .media-frame")) return;
    spawnHeartBurst(e.clientX, e.clientY, 6);
  });

  const badge = document.querySelector("[data-secret-badge]");
  document.querySelectorAll("[data-secret-id]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.dataset.secretId;
      foundSecrets.add(id);
      btn.classList.add("is-found");
      if (badge) { badge.hidden = false; badge.textContent = `Secrets: ${foundSecrets.size} / 5 \u2764`; }
      const r = btn.getBoundingClientRect();
      spawnHeartBurst(r.left + r.width / 2, r.top + r.height / 2, 10);
      showSecretToast(btn.dataset.secretMsg || "Secret discovered!");
      playSparkle();
    });
  });

  document.querySelectorAll("[data-cameo-btn]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const r = btn.getBoundingClientRect();
      spawnHeartBurst(r.left + r.width / 2, r.top + r.height / 2, 8);
      showSecretToast(btn.dataset.cameoBtn);
      playSparkle();
    });
  });
}

// 2. Sparkling Blue-Pink Canvas (Stars, Floating Hearts & Shooting Stars)
function initDreamCanvas(canvas, opts = {}) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext("2d");
  const host = canvas.parentElement || document.body;
  let w = 1, h = 1, particles = [], meteors = [], raf = null, running = true;

  function resize() {
    const r = host.getBoundingClientRect();
    w = Math.max(1, Math.floor(r.width || window.innerWidth));
    h = Math.max(1, Math.floor(r.height || window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(opts.count || 70, Math.floor((w * h) / 14500));
    particles = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 1.4 + Math.random() * 2.5,
      vy: -(0.14 + Math.random() * 0.28), vx: (Math.random() - 0.5) * 0.16,
      phase: Math.random() * Math.PI * 2, kind: Math.random() < 0.28 ? "heart" : "star",
      color: Math.random() < 0.5 ? "rgba(255,112,172," : (Math.random() < 0.5 ? "rgba(255,255,255," : "rgba(110,185,255,"),
    }));
    draw(performance.now());
  }
  function spawnMeteor(x, y) {
    meteors.push({ x: x ?? w * (0.1 + Math.random() * 0.55), y: y ?? h * (0.08 + Math.random() * 0.35), vx: 5 + Math.random() * 2, vy: 1.8 + Math.random(), len: 80 + Math.random() * 45, life: 0, max: 44 });
  }
  if (opts.interactive) {
    host.addEventListener("click", (e) => { if (!e.target.closest("button, a")) { const r = host.getBoundingClientRect(); spawnMeteor(e.clientX - r.left, e.clientY - r.top); } });
  }
  function drawHeart(x, y, s, fill) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath();
    ctx.moveTo(0, 0.3); ctx.bezierCurveTo(0, -0.35, -0.9, -0.35, -0.9, 0.3);
    ctx.bezierCurveTo(-0.9, 0.9, 0, 1.35, 0, 1.65); ctx.bezierCurveTo(0, 1.35, 0.9, 0.9, 0.9, 0.3);
    ctx.bezierCurveTo(0.9, -0.35, 0, -0.35, 0, 0.3); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  }
  function draw(now) {
    ctx.clearRect(0, 0, w, h);
    if (opts.heartOutline && w > 560) {
      const pulse = REDUCED ? 0.35 : 0.25 + 0.14 * Math.sin(now * 0.002);
      ctx.save(); ctx.translate(w * 0.14, h * 0.32); ctx.scale(34, 34); ctx.beginPath();
      ctx.moveTo(0, 0.3); ctx.bezierCurveTo(0, -0.5, -1, -0.5, -1, 0.25);
      ctx.bezierCurveTo(-1, 1.0, 0, 1.45, 0, 1.75); ctx.bezierCurveTo(0, 1.45, 1, 1.0, 1, 0.25);
      ctx.bezierCurveTo(1, -0.5, 0, -0.5, 0, 0.3); ctx.strokeStyle = `rgba(255,255,255,${(pulse + 0.25).toFixed(3)})`;
      ctx.lineWidth = 0.05; ctx.stroke(); ctx.restore();
    }
    for (const p of particles) {
      if (!REDUCED) {
        p.y += p.vy; p.x += p.vx;
        if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
        if (p.x < -12) p.x = w + 12; if (p.x > w + 12) p.x = -12;
      }
      const a = 0.38 + 0.45 * Math.sin(now * 0.0018 + p.phase);
      if (p.kind === "heart") drawHeart(p.x, p.y, p.r * 2.1, `${p.color}${(a * 0.72).toFixed(3)})`);
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = `${p.color}${a.toFixed(3)})`; ctx.fill(); }
    }
    if (!REDUCED && opts.meteors && Math.random() < 0.005 && meteors.length < 2) spawnMeteor();
    meteors = meteors.filter((m) => m.life < m.max);
    for (const m of meteors) {
      const a = Math.sin((m.life / m.max) * Math.PI) * 0.9;
      const g = ctx.createLinearGradient(m.x, m.y, m.x - m.len * 0.85, m.y - m.len * 0.35);
      g.addColorStop(0, `rgba(255,255,255,${a.toFixed(3)})`); g.addColorStop(0.5, `rgba(255,155,205,${(a * 0.6).toFixed(3)})`); g.addColorStop(1, "rgba(130,200,255,0)");
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.len * 0.85, m.y - m.len * 0.35); ctx.strokeStyle = g; ctx.lineWidth = 2.2; ctx.stroke();
      m.x += m.vx; m.y += m.vy; m.life += 1;
    }
  }
  function loop(now) { if (!running || document.hidden) { raf = null; return; } draw(now); raf = requestAnimationFrame(loop); }
  window.addEventListener("resize", resize, { passive: true });
  resize();
  if (!REDUCED) raf = requestAnimationFrame(loop);
  return () => { running = false; if (raf) cancelAnimationFrame(raf); };
}

// 3. LIVE LOVE COUNTER — February 1, 2026 00:00:00 IST
function initLoveCounter() {
  const el = document.querySelector("[data-love-counter]"); if (!el) return;
  const startMs = Date.parse(el.dataset.startIso || "2026-02-01T00:00:00+05:30");
  const dEl = el.querySelector("[data-c-days]"), hEl = el.querySelector("[data-c-hours]"), mEl = el.querySelector("[data-c-mins]"), sEl = el.querySelector("[data-c-secs]");
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    const t = Math.floor(Math.max(0, Date.now() - startMs) / 1000);
    if (dEl) dEl.textContent = String(Math.floor(t / 86400));
    if (hEl) hEl.textContent = pad(Math.floor((t % 86400) / 3600));
    if (mEl) mEl.textContent = pad(Math.floor((t % 3600) / 60));
    if (sEl) sEl.textContent = pad(t % 60);
  };
  tick(); window.setInterval(tick, 1000);
}

// 4. Full-Screen Lightbox
const lightbox = (() => {
  const el = document.querySelector("[data-lightbox]");
  const bg = document.querySelector("[data-lb-bg]");
  const slot = document.querySelector("[data-lb-slot]");
  const cap = document.querySelector("[data-lb-caption]");
  const closeBtn = document.querySelector("[data-lb-close]");
  let list = [], idx = 0;

  function render() {
    const item = list[idx]; if (!item || !slot) return;
    pauseAllVideos(); slot.innerHTML = "";
    const url = item.type === "video" ? item.poster : item.src;
    if (bg && url) bg.style.backgroundImage = `url("${url}")`;
    if (item.type === "video") {
      const v = document.createElement("video"); v.src = item.src; v.poster = item.poster || "";
      v.controls = true; v.playsInline = true; v.muted = true; slot.appendChild(v); v.play().catch(() => {});
    } else {
      const img = document.createElement("img"); img.src = item.src; img.alt = item.alt || "Memory"; slot.appendChild(img);
    }
    if (cap) cap.textContent = item.caption || "";
  }
  function open(items, start) {
    if (!el || !items.length) return;
    list = items; idx = start; el.classList.add("is-open"); el.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open"); render(); closeBtn?.focus();
  }
  function close() {
    if (!el) return; pauseAllVideos(); if (slot) slot.innerHTML = "";
    el.classList.remove("is-open"); el.setAttribute("aria-hidden", "true"); document.body.classList.remove("modal-open");
  }
  closeBtn?.addEventListener("click", close);
  document.querySelector("[data-lb-prev]")?.addEventListener("click", () => { idx = (idx - 1 + list.length) % list.length; render(); });
  document.querySelector("[data-lb-next]")?.addEventListener("click", () => { idx = (idx + 1) % list.length; render(); });
  slot?.addEventListener("click", (e) => {
    if (e.target.closest("video, button, input")) return;
    const r = slot.getBoundingClientRect();
    idx = e.clientX < r.left + r.width / 2 ? (idx - 1 + list.length) % list.length : (idx + 1) % list.length;
    render();
  });
  el?.addEventListener("click", (e) => { if (e.target === el) close(); });
  document.addEventListener("keydown", (e) => {
    if (!el?.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") { idx = (idx - 1 + list.length) % list.length; render(); }
    if (e.key === "ArrowRight") { idx = (idx + 1) % list.length; render(); }
  });
  return { open };
})();

// 5. TRUE Original-Orientation Media Stage Player (Left Half = Prev, Right Half = Next)
function createStagePlayer(root) {
  const jsonEl = root.querySelector("[data-reel-items]");
  const allItems = jsonEl ? JSON.parse(jsonEl.textContent || "[]") : [];
  let items = [...allItems];
  let idx = 0, activeVideo = null, activeChapterVisible = false;

  const frame = root.querySelector("[data-reel-frame]");
  const bg = root.querySelector("[data-reel-bg]");
  const viewport = root.querySelector("[data-reel-viewport]");
  const counter = root.querySelector("[data-reel-counter]");
  const orientEl = root.querySelector("[data-reel-orient]");
  const catEl = root.querySelector("[data-reel-cat]");
  const bar = root.querySelector("[data-reel-bar]");
  const caption = root.querySelector("[data-reel-caption]");
  const vbar = root.querySelector("[data-reel-vbar]");
  const vPlay = root.querySelector("[data-v-play]");
  const vMute = root.querySelector("[data-v-mute]");
  const vState = root.querySelector("[data-v-state]");
  const vSeek = root.querySelector("[data-v-seek]");
  const bigPlay = root.querySelector("[data-v-bigplay]");
  const expandBtn = root.querySelector("[data-reel-expand]");
  const youPeek = document.querySelector("[data-you-peek]");
  let peekTimer = null;

  const pad2 = (n) => String(n).padStart(2, "0");
  function updateVideoUI(vid) {
    if (!vid) return;
    if (vPlay) vPlay.textContent = vid.paused ? "Play" : "Pause";
    if (vMute) vMute.textContent = vid.muted ? "Sound On" : "Mute";
    if (vState) vState.textContent = vid.paused ? "Paused" : (vid.muted ? "Muted" : "Sound On");
    if (bigPlay) bigPlay.hidden = !vid.paused;
  }
  function tryPlayMuted(vid) {
    if (!vid || !activeChapterVisible || root.closest("[hidden]")) { updateVideoUI(vid); return; }
    pauseAllVideos(vid); vid.muted = true;
    const p = vid.play();
    if (p && typeof p.then === "function") {
      p.then(() => updateVideoUI(vid)).catch(() => { updateVideoUI(vid); if (vState) vState.textContent = "Tap Play"; if (bigPlay) bigPlay.hidden = false; });
    } else updateVideoUI(vid);
  }
  function applyOriginalAspect(item) {
    if (!frame) return;
    const orient = item.orientation || (item.width && item.height ? (item.height > item.width ? "portrait" : (item.width > item.height ? "landscape" : "square")) : "portrait");
    frame.setAttribute("data-orient", orient);
    if (item.aspect) frame.style.aspectRatio = item.aspect;
    else if (item.width && item.height) frame.style.aspectRatio = `${item.width} / ${item.height}`;
    else frame.style.aspectRatio = "auto";
    if (orientEl) orientEl.textContent = orient.charAt(0).toUpperCase() + orient.slice(1);
  }
  function maybePeekCameo() {
    if (root.dataset.reel !== "you" || !youPeek) return;
    if (idx === 3 || idx === 11 || idx === 20) {
      youPeek.hidden = false;
      window.clearTimeout(peekTimer);
      peekTimer = window.setTimeout(() => { youPeek.hidden = true; }, 3200);
    } else {
      youPeek.hidden = true;
    }
  }
  function renderSlide() {
    if (!items.length || !viewport) return;
    idx = ((idx % items.length) + items.length) % items.length;
    const item = items[idx];
    pauseAllVideos(); activeVideo = null; viewport.innerHTML = "";
    applyOriginalAspect(item);
    const backdrop = item.type === "video" ? (item.poster || "") : item.src;
    if (bg && backdrop) bg.style.backgroundImage = `url("${backdrop}")`;
    if (counter) counter.textContent = `${pad2(idx + 1)} / ${pad2(items.length)}`;
    if (catEl) catEl.textContent = item.category_label || "Video";
    if (bar) bar.style.width = `${(((idx + 1) / items.length) * 100).toFixed(1)}%`;
    if (caption) caption.textContent = item.caption || "";
    maybePeekCameo();

    if (item.type === "video") {
      if (vbar) vbar.hidden = false; if (vSeek) vSeek.value = "0";
      const vid = document.createElement("video");
      vid.className = "stage-media fx-reveal"; vid.src = item.src; vid.poster = item.poster || "";
      vid.playsInline = true; vid.setAttribute("playsinline", ""); vid.muted = true; vid.preload = "metadata";
      vid.addEventListener("loadedmetadata", () => {
        if (vid.videoWidth && vid.videoHeight) {
          const orient = vid.videoHeight > vid.videoWidth ? "portrait" : (vid.videoWidth > vid.videoHeight ? "landscape" : "square");
          frame.setAttribute("data-orient", orient); frame.style.aspectRatio = `${vid.videoWidth} / ${vid.videoHeight}`;
          if (orientEl) orientEl.textContent = orient.charAt(0).toUpperCase() + orient.slice(1);
        }
      });
      vid.addEventListener("timeupdate", () => { if (vSeek && vid.duration) vSeek.value = String((vid.currentTime / vid.duration) * 100); });
      vid.addEventListener("play", () => updateVideoUI(vid));
      vid.addEventListener("pause", () => updateVideoUI(vid));
      vid.addEventListener("volumechange", () => updateVideoUI(vid));
      vid.addEventListener("ended", () => { if (activeChapterVisible && items.length > 1) window.setTimeout(() => go(1), 450); });
      viewport.appendChild(vid); activeVideo = vid; tryPlayMuted(vid);
    } else {
      if (vbar) vbar.hidden = true; if (bigPlay) bigPlay.hidden = true;
      const img = document.createElement("img");
      img.className = "stage-media fx-reveal"; img.src = item.src; img.alt = item.alt || "Memory"; img.decoding = "async";
      img.addEventListener("load", () => {
        if (img.naturalWidth && img.naturalHeight) {
          const orient = img.naturalHeight > img.naturalWidth ? "portrait" : (img.naturalWidth > img.naturalHeight ? "landscape" : "square");
          frame.setAttribute("data-orient", orient); frame.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`;
          if (orientEl) orientEl.textContent = orient.charAt(0).toUpperCase() + orient.slice(1);
        }
      });
      viewport.appendChild(img);
    }
  }
  function go(delta) { if (!items.length) return; idx = (idx + delta + items.length) % items.length; renderSlide(); }
  function setItems(next) { items = next.length ? next : [...allItems]; idx = 0; renderSlide(); }
  function setVisible(vis) {
    activeChapterVisible = vis;
    if (vis && !root.closest("[hidden]")) { if (activeVideo) tryPlayMuted(activeVideo); }
    else if (activeVideo && !activeVideo.paused) activeVideo.pause();
  }

  root.querySelectorAll("[data-reel-prev]").forEach((b) => b.addEventListener("click", () => go(-1)));
  root.querySelectorAll("[data-reel-next]").forEach((b) => b.addEventListener("click", () => go(1)));
  expandBtn?.addEventListener("click", () => lightbox.open(items, idx));
  vPlay?.addEventListener("click", () => { if (!activeVideo) return; if (activeVideo.paused) { pauseAllVideos(activeVideo); activeVideo.play().catch(() => {}); } else activeVideo.pause(); });
  bigPlay?.addEventListener("click", () => { if (activeVideo) { pauseAllVideos(activeVideo); activeVideo.play().catch(() => {}); } });
  vMute?.addEventListener("click", () => { if (!activeVideo) return; activeVideo.muted = !activeVideo.muted; if (!activeVideo.muted && activeVideo.paused) { pauseAllVideos(activeVideo); activeVideo.play().catch(() => {}); } updateVideoUI(activeVideo); });
  vSeek?.addEventListener("input", () => { if (activeVideo && activeVideo.duration) activeVideo.currentTime = (Number(vSeek.value) / 100) * activeVideo.duration; });

  // Whole-screen click and arrow navigation is installed once after all reels are created.
  let tx = 0;
  frame?.addEventListener("touchstart", (e) => { tx = e.changedTouches[0]?.clientX || 0; }, { passive: true });
  frame?.addEventListener("touchend", (e) => {
    if (e.target.closest(".media-video-bar, .media-top-hud, button, input")) return;
    const dx = (e.changedTouches[0]?.clientX || 0) - tx;
    if (Math.abs(dx) > 46) go(dx < 0 ? 1 : -1);
  }, { passive: true });

  renderSlide();
  const api = { root, allItems, setItems, setVisible, renderSlide, go };
  allReels.push(api);
  return api;
}

// 6. SEPARATE-CHAPTER ROUTER (History API + Transition Veil + Cameo Surprise!)
const veil = document.querySelector("[data-chapter-veil]");
const veilTitle = document.querySelector("[data-veil-title]");
const veilCameo = document.querySelector("[data-veil-cameo]");
const journeyBar = document.querySelector("[data-journey-bar]");
const dockLabel = document.querySelector("[data-dock-label]");
const dockPrev = document.querySelector("[data-chapter-prev]");
const dockNext = document.querySelector("[data-chapter-next]");

function showMemorySubPanel(key) {
  const hub = document.querySelector("[data-mem-hub]");
  const memSec = document.getElementById("memories");
  if (!hub || !memSec) return;
  if (!key) {
    hub.hidden = false;
    memSec.setAttribute("data-mem-theme", "hub");
    document.querySelectorAll("[data-mem-panel]").forEach((p) => { p.hidden = true; });
    pauseAllVideos();
    return;
  }
  const btn = document.querySelector(`[data-open-mem="${key}"]`);
  hub.hidden = true;
  memSec.setAttribute("data-mem-theme", btn?.dataset.memThemeVal || "mamandur");
  document.querySelectorAll("[data-mem-panel]").forEach((p) => { p.hidden = p.dataset.memPanel !== key; });
  pauseAllVideos();
  const r = allReels.find((x) => x.root.dataset.reel === `mem-${key}`);
  if (r) { r.setVisible(true); r.renderSlide(); }
}

const SHINCHAN_LINES = {
  "home": "Hiiii Samyyyy! Nenu Shinchan! Welcome to 49 and 50 special story. Nenu guide chestha, meeru popcorn ready cheskondi! Hehehe!",
  "you": "Ayyayyo Samyuktha! Ivi nee photos aa? Ee smile chusthe naaku kuda happy dance veyyalanipisthundhi. Sasidhar, camera ready ga pettuko!",
  "me": "Ippudu mana Sasidhar gurinchi. Solo photos levu ani em kaadhu… ee story lo athani care, feelings, memories anni unnayi. Hero ki oka big clap!",
  "our-story": "Story start ela ayyindho cheptha! November 27, 2025 roju Sasidhar first message chesadu. Friends ga maatladukuntu close ayyaru. February 1, 2026 roju tana feelings cheppadu. First message date veru, love journey start date veru. Dates mix cheyyakudadhu, okay naa!",
  "memories": "Ippudu memory time! Prathi memory open chesthe photo, video, caption anni full screen lo vasthayi. Laptop lo left side click chesthe venakki, right side click chesthe mundhuki. Easy peasy!",
  "mamandur": "Mamandur! Ee chapter lo aa roju real photos and videos unnayi. Okkoti chudu, navvuko, gurthu techuko. Nenu ikkade popcorn tho wait chestha!",
  "videos": "Lights, camera, action! Ivi mee real video memories. Sound kavali ante on cheyyandi, controls use cheyyandi. Nenu spoilers cheppanu… hehehe!",
  "letter": "Acha… ippudu konchem silent ga undham. Ee letter Sasidhar heart nunchi Samyuktha kosam. Funny Shinchan kuda ippudu soft aipoyadu. Slow ga chaduvu!",
  "forever": "Konni rojulu easy ga undavu, kani understanding tho malli happy memories create chesukovachu. April 15 birthday and first temple outing, park day lo navvulu, tarvatha happy bike days… anni mee story lo special pages. 49 was her number, 50 was his. Just one number apart, a lifetime closer. Love you both!"
};

const SHINCHAN_MOODS = {
  "home": "happy", "you": "blush", "me": "proud", "our-story": "story",
  "memories": "excited", "mamandur": "laugh", "videos": "excited",
  "letter": "soft", "forever": "emotional"
};
let shinchanVoiceOn = false;
let shinchanCurrentLine = SHINCHAN_LINES.home;
let shinchanTypingToken = 0;

// A real Telugu audio clip is used when a chapter clip has been added.
const SHINCHAN_AUDIO = {};
const SHINCHAN_SCENE_ENTRIES = {
  "home": "right", "you": "left", "me": "bottom", "our-story": "left",
  "memories": "right", "mamandur": "left", "videos": "top",
  "letter": "soft", "forever": "bottom"
};

function speakShinchanLine() {
  if (!shinchanVoiceOn) return;
  const audio = document.querySelector("[data-shinchan-audio]");
  const clip = SHINCHAN_AUDIO[currentChapter];
  if (audio && clip) {
    audio.pause();
    audio.src = clip;
    audio.currentTime = 0;
    audio.play().catch(() => {});
    return;
  }
  // Browser fallback is Telugu-only. Never silently substitute an English voice.
  if (!("speechSynthesis" in window)) return;
  const voices = window.speechSynthesis.getVoices();
  const teluguVoice = voices.find((v) => /^te(-|$)/i.test(v.lang));
  if (!teluguVoice) {
    const status = document.querySelector("[data-shinchan-voice-status]");
    if (status) status.textContent = "Telugu voice clip is being prepared";
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(shinchanCurrentLine);
  utterance.lang = "te-IN";
  utterance.voice = teluguVoice;
  utterance.rate = 1.04;
  utterance.pitch = 1.55;
  window.speechSynthesis.speak(utterance);
}

function updateShinchanNarrator(chapter) {
  const line = document.querySelector("[data-shinchan-line]");
  const avatar = document.querySelector("[data-shinchan-avatar]");
  const stage = document.querySelector("[data-shinchan-narrator]");
  if (!line) return;
  shinchanCurrentLine = SHINCHAN_LINES[chapter] || SHINCHAN_LINES.home;
  document.body.dataset.shinchanScene = chapter;
  line.textContent = "";
  line.classList.remove("is-speaking");
  const mood = SHINCHAN_MOODS[chapter] || "happy";
  const entry = SHINCHAN_SCENE_ENTRIES[chapter] || "right";
  if (stage) {
    stage.dataset.entry = entry;
    stage.classList.remove("is-entering");
    void stage.offsetWidth;
    stage.classList.add("is-entering");
  }
  if (avatar) {
    avatar.dataset.mood = mood;
    avatar.classList.remove("is-reacting");
    void avatar.offsetWidth;
    avatar.classList.add("is-reacting");
  }
  const token = ++shinchanTypingToken;
  let pos = 0;
  const type = () => {
    if (token !== shinchanTypingToken) return;
    if (pos < shinchanCurrentLine.length) {
      line.textContent += shinchanCurrentLine.charAt(pos++);
      window.setTimeout(type, 22);
    } else {
      line.classList.add("is-speaking");
      speakShinchanLine();
    }
  };
  type();
}

function initShinchanNarrator() {
  const repeat = document.querySelector("[data-shinchan-repeat]");
  const voice = document.querySelector("[data-shinchan-voice]");
  repeat?.addEventListener("click", () => {
    updateShinchanNarrator(currentChapter);
  });
  voice?.addEventListener("click", () => {
    shinchanVoiceOn = !shinchanVoiceOn;
    voice.textContent = shinchanVoiceOn ? "Voice On" : "Voice Off";
    voice.setAttribute("aria-pressed", String(shinchanVoiceOn));
    if (shinchanVoiceOn) speakShinchanLine();
    else {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      const audio = document.querySelector("[data-shinchan-audio]");
      if (audio) audio.pause();
    }
  });
}

function goToChapter(id, { push = true, animate = true, subMem = null } = {}) {
  const isMamandurMemory = id === "mamandur";
  const idx = Math.max(0, CHAPTERS.findIndex((c) => c.id === (isMamandurMemory ? "memories" : id)));
  const target = isMamandurMemory
    ? { id: "mamandur", path: "/mamandur", label: "MAMANDUR" }
    : CHAPTERS[idx];
  const apply = () => {
    currentChapter = target.id;
    updateShinchanNarrator(target.id);
    pauseAllVideos();
    document.querySelectorAll("[data-chapter]").forEach((sec) => {
      const on = sec.dataset.chapter === target.id;
      sec.hidden = !on;
      sec.classList.toggle("is-active-chapter", on);
      if (on) sec.scrollTop = 0;
    });
    document.querySelectorAll("[data-chapter-link]").forEach((a) => {
      a.classList.toggle("is-active", a.dataset.chapterLink === (isMamandurMemory ? "memories" : target.id));
    });
    if (journeyBar) journeyBar.style.width = `${(((idx + 1) / CHAPTERS.length) * 100).toFixed(1)}%`;
    if (dockLabel) dockLabel.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(CHAPTERS.length).padStart(2, "0")} \u00b7 ${target.label}`;
    if (dockPrev) dockPrev.disabled = idx === 0;
    if (dockNext) dockNext.disabled = idx === CHAPTERS.length - 1;
    if (target.id === "memories") showMemorySubPanel(subMem);
    if (isMamandurMemory) showMemorySubPanel(null);
    allReels.forEach((r) => r.setVisible(r.root.closest("[data-chapter]")?.dataset.chapter === target.id));
    if (push && window.location.pathname !== target.path) {
      try { window.history.pushState({ chapter: target.id }, "", target.path); } catch {}
    }
  };

  if (!animate || REDUCED || !veil) { apply(); return; }
  if (veilTitle) veilTitle.textContent = target.label;
  // Occasional cute cameo during rare chapter transitions (mamandur or forever!)
  if (veilCameo) veilCameo.hidden = !(target.id === "mamandur" || target.id === "forever");
  veil.classList.add("is-show");
  playSparkle();
  window.setTimeout(() => { apply(); }, 220);
  window.setTimeout(() => { veil.classList.remove("is-show"); }, 540);
}

function initRouter() {
  initShinchanNarrator();
  document.querySelectorAll("[data-chapter-link]").forEach((a) => {
    a.addEventListener("click", (e) => { e.preventDefault(); goToChapter(a.dataset.chapterLink); });
  });
  document.querySelectorAll("[data-go-chapter]").forEach((b) => {
    b.addEventListener("click", () => goToChapter(b.dataset.goChapter));
  });
  dockPrev?.addEventListener("click", () => {
    if (currentChapter === "mamandur") { goToChapter("memories"); return; }
    const idx = CHAPTERS.findIndex((c) => c.id === currentChapter);
    if (idx > 0) goToChapter(CHAPTERS[idx - 1].id);
  });
  dockNext?.addEventListener("click", () => {
    if (currentChapter === "mamandur") { goToChapter("videos"); return; }
    const idx = CHAPTERS.findIndex((c) => c.id === currentChapter);
    if (idx < CHAPTERS.length - 1) goToChapter(CHAPTERS[idx + 1].id);
  });
  document.querySelectorAll("[data-open-mem]").forEach((b) => {
    b.addEventListener("click", () => { showMemorySubPanel(b.dataset.openMem); playSparkle(); });
  });
  document.querySelectorAll("[data-mem-back]").forEach((b) => {
    b.addEventListener("click", () => showMemorySubPanel(null));
  });
  document.querySelectorAll("[data-jump-mem]").forEach((b) => {
    b.addEventListener("click", () => {
      const [, key] = (b.dataset.jumpMem || "").split(":");
      if (key === "oct26") goToChapter("mamandur");
      else goToChapter("memories", { subMem: key || null });
    });
  });
  const videoReel = allReels.find((x) => x.root.dataset.reel === "videos");
  document.querySelectorAll("[data-vfilter]").forEach((pill) => {
    pill.addEventListener("click", () => {
      const cat = pill.dataset.vfilter;
      document.querySelectorAll("[data-vfilter]").forEach((p) => p.classList.toggle("is-active", p === pill));
      videoReel?.setItems(cat === "all" ? videoReel.allItems : videoReel.allItems.filter((i) => i.category === cat));
    });
  });
  window.addEventListener("popstate", () => {
    const p = window.location.pathname.replace(/\/+$/, "") || "/";
    const match = p === "/mamandur" ? { id: "mamandur" } : CHAPTERS.find((c) => c.path === p) || CHAPTERS[0];
    goToChapter(match.id, { push: false, animate: false });
  });

  // Boot on URL path or /
  const initPath = window.location.pathname.replace(/\/+$/, "") || "/";
  const initMatch = initPath === "/mamandur" ? { id: "mamandur" } : CHAPTERS.find((c) => c.path === initPath) || CHAPTERS[0];
  goToChapter(initMatch.id, { push: false, animate: false });
}

// 7. Letter Envelope & Final Surprise
function initEnvelope() {
  const stage = document.querySelector("[data-envelope]");
  const seal = document.querySelector("[data-seal-btn]");
  const paper = document.getElementById("letter-content");
  const hint = document.querySelector("[data-env-hint]");
  const toggleBtn = document.querySelector("[data-letter-toggle]");
  if (!stage || !seal) return;
  const setOpen = (open) => {
    stage.classList.toggle("is-open", open); seal.setAttribute("aria-expanded", String(open));
    paper?.setAttribute("aria-hidden", String(!open));
    if (hint) hint.hidden = open; if (toggleBtn) toggleBtn.hidden = !open;
    if (open) playEnvelope();
  };
  seal.addEventListener("click", () => setOpen(true));
  toggleBtn?.addEventListener("click", () => setOpen(false));
}

function initFinalSurprise() {
  const overlay = document.querySelector("[data-surprise-overlay]");
  const openBtn = document.querySelector("[data-open-surprise]");
  const closeBtn = document.querySelector("[data-surprise-close]");
  const canvas = document.querySelector("[data-surprise-canvas]");
  const dataEl = document.querySelector("[data-surprise-photos]");
  const spFrame = document.querySelector("[data-sp-frame]");
  const spImg = document.querySelector("[data-sp-img]");
  const spCap = document.querySelector("[data-sp-cap]");
  const spDots = document.querySelector("[data-sp-dots]");
  if (!overlay || !openBtn) return;
  const photos = dataEl ? JSON.parse(dataEl.textContent || "[]") : [];
  let pIdx = 0, timer = null, stopCanvas = null;

  if (spDots && photos.length) spDots.innerHTML = photos.map((_, i) => `<span class="${i === 0 ? "is-on" : ""}"></span>`).join("");
  const showPhoto = (i) => {
    const p = photos[i]; if (!p || !spImg) return;
    if (spFrame) { spFrame.setAttribute("data-orient", p.orientation || "portrait"); if (p.aspect) spFrame.style.aspectRatio = p.aspect; }
    spImg.src = p.src; spImg.alt = p.alt || "Memory";
    if (spCap) spCap.textContent = p.caption || "";
    spDots?.querySelectorAll("span").forEach((d, di) => d.classList.toggle("is-on", di === i));
  };
  const open = () => {
    pauseAllVideos(); overlay.classList.add("is-open"); overlay.setAttribute("aria-hidden", "false");
    playHeartbeat(); playCelebration();
    stopCanvas = initDreamCanvas(canvas, { count: 95, meteors: true });
    if (photos.length) { pIdx = 0; showPhoto(0); clearInterval(timer); timer = window.setInterval(() => { pIdx = (pIdx + 1) % photos.length; showPhoto(pIdx); }, 3400); }
    closeBtn?.focus();
  };
  const close = () => {
    overlay.classList.remove("is-open"); overlay.setAttribute("aria-hidden", "true");
    clearInterval(timer); stopCanvas?.();
  };
  openBtn.addEventListener("click", open);
  closeBtn?.addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && overlay.classList.contains("is-open")) close(); });
}

// Navigation follows whichever reel is actually visible in the current chapter.
function initWholeScreenMediaNavigation() {
  const activeReel = () => allReels.find((item) => {
    const section = item.root.closest("[data-chapter]");
    return section?.dataset.chapter === currentChapter &&
      !item.root.closest("[hidden]") && item.allItems.length > 0;
  });
  const sync = () => {
    const hasReel = Boolean(activeReel());
    document.body.classList.toggle("has-active-media-reel", hasReel);
    document.querySelectorAll("button[data-edge-nav]").forEach((button) => {
      button.disabled = !hasReel;
      button.setAttribute("aria-hidden", String(!hasReel));
    });
  };
  const move = (direction) => {
    const reel = activeReel();
    if (reel) reel.go(direction);
    sync();
  };
  // Only the two media buttons; the chapter-dot nav also has data-edge-nav.
  document.querySelectorAll("button[data-edge-nav]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      move(Number(button.dataset.edgeNav) || 1);
    });
  });
  document.addEventListener("click", (e) => {
    const reel = activeReel();
    if (!reel) return;
    if (e.target.closest("button, a, input, audio, iframe, [data-shinchan-narrator], [data-edge-nav], .media-video-bar, .media-top-hud, .tap-play-overlay")) return;
    const onVideo = e.target.closest("video");
    if (onVideo) {
      const rect = onVideo.getBoundingClientRect();
      const x = e.clientX - rect.left;
      if (e.clientY > rect.bottom - 76 && x > rect.width * .18 && x < rect.width * .82) return;
    }
    move(e.clientX < window.innerWidth / 2 ? -1 : 1);
  }, true);
  document.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key) || e.target.closest("input, textarea, video, button, a, iframe")) return;
    const reel = activeReel();
    if (!reel) return;
    e.preventDefault();
    reel.go(e.key === "ArrowLeft" ? -1 : 1);
  });
  let touchStart = null;
  document.addEventListener("touchstart", (e) => {
    if (!activeReel() || e.target.closest("button, a, input, video, iframe, [data-shinchan-narrator], .media-video-bar")) return;
    const touch = e.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (!touchStart || !activeReel()) { touchStart = null; return; }
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.2) move(dx > 0 ? -1 : 1);
    touchStart = null;
  }, { passive: true });
  const stage = document.querySelector("#chapter-stage");
  if (stage && "MutationObserver" in window) {
    new MutationObserver(sync).observe(stage, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }
  sync();
}

// BOOT
initLoader();
initEffectsAndSecrets();
initDreamCanvas(document.querySelector("[data-home-canvas]"), { count: 80, meteors: true });
initDreamCanvas(document.querySelector("[data-starry-canvas]"), { count: 95, meteors: true, heartOutline: true, interactive: true });
initLoveCounter();
document.querySelectorAll("[data-reel]").forEach(createStagePlayer);
initWholeScreenMediaNavigation();
initRouter();
initEnvelope();
initFinalSurprise();
initMusicPlayer();
