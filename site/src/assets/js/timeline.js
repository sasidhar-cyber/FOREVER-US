// Scroll-linked timeline progress line + Chapter 07 rain-to-sunshine atmosphere
export function initTimeline() {
  const wrap = document.querySelector("[data-timeline]");
  const bar = document.querySelector("[data-timeline-progress]");

  function updateProgress() {
    if (!wrap || !bar) return;
    const rect = wrap.getBoundingClientRect();
    const viewMid = window.innerHeight * 0.62;
    const pct = Math.min(100, Math.max(0, ((viewMid - rect.top) / rect.height) * 100));
    bar.style.height = `${pct.toFixed(1)}%`;
  }

  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });

  // Chapter 07: Rain canvas transitioning into warm sunshine
  const weatherCard = document.querySelector("[data-weather-card]");
  const weatherBtn = document.querySelector("[data-weather-toggle]");
  const weatherLabel = document.querySelector("[data-weather-label]");
  const rainCanvas = document.querySelector("[data-rain-canvas]");
  if (!weatherCard || !rainCanvas) return;

  const ctx = rainCanvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, drops = [], rafId = null, sunlit = false, visible = false;

  function setWeather(isSun) {
    sunlit = isSun;
    weatherCard.classList.toggle("is-sunlit", isSun);
    weatherBtn?.setAttribute("aria-pressed", String(isSun));
    if (weatherLabel) {
      weatherLabel.textContent = isSun ? "Replay the rain" : "Let the rain turn to sunshine";
    }
  }

  weatherBtn?.addEventListener("click", () => setWeather(!sunlit));

  function resize() {
    const rect = weatherCard.getBoundingClientRect();
    w = Math.max(1, Math.floor(rect.width));
    h = Math.max(1, Math.floor(rect.height));
    rainCanvas.width = w;
    rainCanvas.height = h;
    drops = Array.from({ length: 42 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      l: 12 + Math.random() * 14,
      v: 4 + Math.random() * 3.5,
      a: 0.14 + Math.random() * 0.22,
    }));
  }

  function drawRain() {
    if (!visible || document.hidden || sunlit) { rafId = null; return; }
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    for (const d of drops) {
      ctx.strokeStyle = `rgba(176, 198, 226, ${d.a.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 2.5, d.y + d.l);
      ctx.stroke();
      d.y += d.v;
      d.x -= 0.7;
      if (d.y > h + 20) {
        d.y = -20;
        d.x = Math.random() * (w + 40);
      }
    }
    rafId = requestAnimationFrame(drawRain);
  }

  if ("IntersectionObserver" in window) {
    let autoRevealed = false;
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) {
        resize();
        if (!reduced && !sunlit && !rafId) rafId = requestAnimationFrame(drawRain);
        if (!autoRevealed) {
          autoRevealed = true;
          window.setTimeout(() => setWeather(true), 2400);
        }
      }
    }, { threshold: 0.3 });
    io.observe(weatherCard);
  }

  window.addEventListener("resize", resize, { passive: true });
}
