// 49 & 50 — MANA KATHA | Multi-Page Cinematic Interactive Engine
import { initSkyParticles } from "./sky-particles.js";
import { initStarryNight } from "./starry-night.js";
import { initGallery } from "./gallery.js";
import { initMusicPlayer } from "./music-player.js";
import { initCinemaViewers } from "./cinema-viewer.js";
import { initMovieScenes } from "./movie-scene.js";
import { playSparkle, playShutter, playHeartbeat, playEnvelope, playCelebration, toggleEngineHum } from "./sound-fx.js";

document.documentElement.classList.add("js-ready");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Cinematic page transitions on internal route links
document.querySelectorAll("a[data-transition-link]").forEach((link) => {
  link.addEventListener("click", (e) => {
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (reduced) return;
    e.preventDefault();
    document.body.classList.add("is-navigating");
    window.setTimeout(() => { window.location.href = href; }, 260);
  });
});

// Handle browser back/forward cache so veil is never stuck
window.addEventListener("pageshow", () => {
  document.body.classList.remove("is-navigating");
});

// 2. Desktop cursor ambient light follower
const glow = document.querySelector("[data-cursor-glow]");
if (glow && !reduced && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  window.addEventListener("pointermove", (e) => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  }, { passive: true });
}

// 3. Mobile navigation drawer
const menuToggle = document.querySelector("[data-menu-toggle]");
const drawer = document.querySelector("[data-drawer]");
const drawerClose = document.querySelector("[data-drawer-close]");
let lastFocus = null;
function setDrawer(open) {
  if (!drawer) return;
  if (open) {
    lastFocus = document.activeElement;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    menuToggle?.setAttribute("aria-expanded", "true");
    document.body.classList.add("scroll-locked");
    drawerClose?.focus();
  } else {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    menuToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("scroll-locked");
    if (lastFocus instanceof HTMLElement) lastFocus.focus();
  }
}
menuToggle?.addEventListener("click", () => setDrawer(true));
drawerClose?.addEventListener("click", () => setDrawer(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && drawer?.classList.contains("is-open")) setDrawer(false);
});

// 4. Scroll-triggered reveals
const reveals = document.querySelectorAll("[data-reveal]");
if (reduced || !("IntersectionObserver" in window)) {
  reveals.forEach((n) => n.classList.add("is-visible"));
} else {
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  reveals.forEach((n) => io.observe(n));
}

// 5. Starfields (Welcome & 49-50)
initSkyParticles(document.querySelector('[data-sky="welcome"]'), { hearts: true });
initSkyParticles(document.querySelector('[data-sky="roll"]'), { hearts: false });
initStarryNight();

// 6. Floating heart burst reaction on click (Welcome, 49-50, Future)
document.querySelectorAll("[data-heart-burst]").forEach((el) => {
  el.addEventListener("click", () => {
    playHeartbeat();
    if (reduced) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    for (let i = 0; i < 10; i++) {
      const span = document.createElement("span");
      span.className = "burst-heart";
      span.textContent = i % 2 === 0 ? "♥" : "✦";
      span.style.left = `${cx}px`;
      span.style.top = `${cy}px`;
      span.style.color = i % 2 === 0 ? "#f5cbd6" : "#f3e6d3";
      const angle = (Math.PI * 2 * i) / 10;
      const dist = 55 + Math.random() * 65;
      span.style.setProperty("--bx", `${Math.cos(angle) * dist}px`);
      span.style.setProperty("--by", `${Math.sin(angle) * dist - 30}px`);
      document.body.appendChild(span);
      window.setTimeout(() => span.remove(), 1250);
    }
  });
});

// 7. Page 02: Beginning chat reveal sequence
const chatDemo = document.querySelector("[data-chat-demo]");
if (chatDemo) {
  const s1 = chatDemo.querySelector('[data-chat-step="1"]');
  const typing = chatDemo.querySelector("[data-chat-typing]");
  const s2 = chatDemo.querySelector('[data-chat-step="2"]');
  const s3 = chatDemo.querySelector('[data-chat-step="3"]');
  if (reduced) {
    [s1, s2, s3].forEach((b) => b?.classList.add("is-shown"));
    if (typing) typing.style.display = "none";
  } else {
    window.setTimeout(() => s1?.classList.add("is-shown"), 450);
    window.setTimeout(() => {
      if (typing) typing.style.display = "none";
      s2?.classList.add("is-shown");
    }, 1650);
    window.setTimeout(() => s3?.classList.add("is-shown"), 2600);
  }
}

// 8. Page 03: 3D Roll Numbers 49 & 50 convergence + mouse tilt
const rollScene = document.querySelector("[data-roll-scene]");
const rollTilt = document.querySelector("[data-roll-tilt]");
if (rollScene) {
  const unite = () => rollScene.classList.add("is-united");
  window.setTimeout(unite, 180);
  document.querySelector("[data-roll-replay]")?.addEventListener("click", () => {
    rollScene.classList.remove("is-united");
    void rollScene.offsetWidth;
    window.setTimeout(unite, 100);
  });
  if (rollTilt && !reduced && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    rollScene.addEventListener("pointermove", (e) => {
      const r = rollScene.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      rollTilt.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`;
    });
    rollScene.addEventListener("pointerleave", () => {
      rollTilt.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }
}

// 9. Rose petals generator (Love Story, Birthday, Letter)
document.querySelectorAll("[data-petals]").forEach((layer) => {
  if (reduced) return;
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    p.style.left = `${Math.random() * 100}%`;
    p.style.animationDuration = `${9 + Math.random() * 9}s`;
    p.style.animationDelay = `${-Math.random() * 12}s`;
    p.style.opacity = String(0.25 + Math.random() * 0.4);
    layer.appendChild(p);
  }
});

// 10. Page 06: Birthday cake blow candles + surprise modal
const cake = document.querySelector("[data-cake-widget]");
const blowBtn = document.querySelector("[data-blow-candles]");
const candleMsg = document.querySelector("[data-candle-msg]");
blowBtn?.addEventListener("click", () => {
  const blown = cake?.classList.toggle("is-blown");
  if (blown) playCelebration();
  blowBtn.textContent = blown ? "Candles Malli Veliginchu" : "Candles Blow Cheyyi";
  if (candleMsg) candleMsg.textContent = blown ? "Wish make chesava? Nee prathi wish nijam avvali ❤️" : "";
});

const openSurp = document.querySelector("[data-open-surprise]");
const closeSurp = document.querySelector("[data-close-surprise]");
const surpModal = document.querySelector("[data-surprise-modal]");
openSurp?.addEventListener("click", () => {
  surpModal?.classList.add("is-open");
  surpModal?.setAttribute("aria-hidden", "false");
  document.body.classList.add("scroll-locked");
  closeSurp?.focus();
});
closeSurp?.addEventListener("click", () => {
  surpModal?.classList.remove("is-open");
  surpModal?.setAttribute("aria-hidden", "true");
  document.body.classList.remove("scroll-locked");
});
surpModal?.addEventListener("click", (e) => {
  if (e.target === surpModal) closeSurp?.click();
});

// 11. Page 07: Memories gallery, lightbox, camera flash & draggable filmstrip
initGallery();
const flash = document.querySelector("[data-camera-flash]");
document.querySelectorAll("[data-gallery-item]").forEach((card) => {
  card.addEventListener("click", () => {
    if (!flash || reduced) return;
    playShutter();
    flash.classList.add("is-flashing");
    window.setTimeout(() => flash.classList.remove("is-flashing"), 90);
  });
});

// 11b. Veiled Photo Surprise cards (iris, blur, flash — unveil before opening lightbox)
document.querySelectorAll("[data-surprise-photo]").forEach((card) => {
  card.addEventListener("click", (e) => {
    if (!card.classList.contains("is-unveiled")) {
      e.stopImmediatePropagation();
      card.classList.add("is-unveiled");
      playSparkle();
      if (card.dataset.revealStyle === "flash" && flash && !reduced) {
        playShutter();
        flash.classList.add("is-flashing");
        window.setTimeout(() => flash.classList.remove("is-flashing"), 100);
      }
    }
  }, true);
});

// 11c. Dedicated Bike Chapter (/malli-happy-days) — slow-motion photo reveals + engine hum
const bikeCards = Array.from(document.querySelectorAll("[data-bike-card]"));
const bikeBtn = document.querySelector("[data-bike-reveal-btn]");
function revealBikeCards() {
  bikeCards.forEach((c, i) => {
    window.setTimeout(() => c.classList.add("is-revealed"), reduced ? 0 : 280 + i * 520);
  });
}
if (bikeCards.length) revealBikeCards();
bikeBtn?.addEventListener("click", () => {
  bikeCards.forEach((c) => c.classList.remove("is-revealed"));
  void document.body.offsetWidth;
  revealBikeCards();
});
const engineBtn = document.querySelector("[data-engine-btn]");
engineBtn?.addEventListener("click", () => {
  const on = toggleEngineHum();
  engineBtn.setAttribute("aria-pressed", String(on));
  engineBtn.textContent = on ? "Engine Sound Off Cheyyi" : "Subtle Engine Sound On/Off";
});

// 11d. Secret Hidden Memory Unlock System (6 sparkles across routes)
const toast = document.querySelector("[data-secret-toast]");
const toastBadge = document.querySelector("[data-secret-badge]");
const toastMsg = document.querySelector("[data-secret-msg]");
const foundSet = new Set(JSON.parse(localStorage.getItem("mk_secrets") || "[]"));
let toastTimer = null;
document.querySelectorAll("[data-secret-spark]").forEach((btn) => {
  const id = btn.dataset.secretSpark;
  if (foundSet.has(id)) btn.classList.add("is-found");
  btn.addEventListener("click", () => {
    foundSet.add(id);
    localStorage.setItem("mk_secrets", JSON.stringify([...foundSet]));
    btn.classList.add("is-found");
    playSparkle();
    if (toastBadge) toastBadge.textContent = `Secret Memory ${foundSet.size} / 6 Unlocked`;
    if (toastMsg) toastMsg.textContent = btn.dataset.secretText || "";
    toast?.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast?.classList.remove("is-open"), 5200);
  });
});

// 11e. Final Big Surprise Choreography (/future)
const finalGate = document.querySelector("[data-final-gate]");
const finalCinema = document.querySelector("[data-final-cinema]");
const launchFinal = document.querySelector("[data-launch-final]");
const skipFinal = document.querySelector("[data-skip-final]");
const closeFinal = document.querySelector("[data-close-final]");
const replayFinal = document.querySelector("[data-replay-final]");

function runFinalSequence() {
  finalGate?.classList.add("is-hidden");
  finalCinema?.classList.add("is-playing");
  finalCinema?.setAttribute("aria-hidden", "false");
  playHeartbeat();
  const tiles = finalCinema?.querySelectorAll("[data-collage-tile]") || [];
  const lines = finalCinema?.querySelectorAll("[data-final-line]") || [];
  tiles.forEach((t, i) => {
    t.classList.remove("is-in");
    window.setTimeout(() => t.classList.add("is-in"), reduced ? 0 : 400 + i * 260);
  });
  lines.forEach((l, i) => {
    l.classList.remove("is-in");
    window.setTimeout(() => l.classList.add("is-in"), reduced ? 0 : 1800 + i * 420);
  });
}
launchFinal?.addEventListener("click", runFinalSequence);
skipFinal?.addEventListener("click", () => finalGate?.classList.add("is-hidden"));
closeFinal?.addEventListener("click", () => {
  finalCinema?.classList.remove("is-playing");
  finalCinema?.setAttribute("aria-hidden", "true");
});
replayFinal?.addEventListener("click", runFinalSequence);

const strip = document.querySelector("[data-filmstrip]");
if (strip) {
  let down = false, sx = 0, sl = 0;
  strip.addEventListener("pointerdown", (e) => {
    down = true; sx = e.pageX - strip.offsetLeft; sl = strip.scrollLeft;
    strip.classList.add("is-dragging");
  });
  window.addEventListener("pointerup", () => { down = false; strip.classList.remove("is-dragging"); });
  strip.addEventListener("pointermove", (e) => {
    if (!down) return;
    strip.scrollLeft = sl - (e.pageX - strip.offsetLeft - sx) * 1.3;
  });
}

// 12. Page 09: Secret Love Letter 3D envelope
const envScene = document.querySelector("[data-envelope-scene]");
const envBtn = document.querySelector("[data-envelope-toggle]");
const envSheet = document.querySelector("[data-letter-sheet]");
const envHint = document.querySelector("[data-envelope-hint]");
envBtn?.addEventListener("click", () => {
  const open = envScene?.classList.toggle("is-open");
  if (open) playEnvelope();
  envBtn.setAttribute("aria-expanded", String(open));
  envSheet?.setAttribute("aria-hidden", String(!open));
  if (envHint) envHint.textContent = open ? "Letter ni malli fold cheyyi" : "49 & 50 golden seal meedha click cheyyi";
});

// 13. Page 10: Live counter ("Mana Parichayam Ki") from Nov 27, 2025
const counterEl = document.querySelector("[data-live-counter]");
if (counterEl) {
  const start = new Date(counterEl.dataset.liveCounter);
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
  const update = () => {
    const sec = Math.max(0, Math.floor((Date.now() - start.getTime()) / 1000));
    counterEl.querySelector('[data-c="days"]').textContent = Math.floor(sec / 86400).toLocaleString();
    counterEl.querySelector('[data-c="hours"]').textContent = pad(Math.floor((sec % 86400) / 3600));
    counterEl.querySelector('[data-c="minutes"]').textContent = pad(Math.floor((sec % 3600) / 60));
    counterEl.querySelector('[data-c="seconds"]').textContent = pad(sec % 60);
  };
  update();
  window.setInterval(update, 1000);
}

// 14. One-at-a-time cinematic story viewers + persistent music player
initCinemaViewers();
initMovieScenes();
initMusicPlayer();
