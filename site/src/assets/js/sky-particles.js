// Twinkling starfield + subtle rose-gold/pink glowing particles & floating hearts.
export function initSkyParticles(canvas, { hearts = true } = {}) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0, height = 0, dpr = 1;
  let stars = [], orbs = [], heartMotes = [];
  let rafId = null, running = true, visible = true;

  function drawHeartPath(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x, y, x - s, y, x - s, y + s * 0.55);
    ctx.bezierCurveTo(x - s, y + s * 1.15, x, y + s * 1.55, x, y + s * 1.85);
    ctx.bezierCurveTo(x, y + s * 1.55, x + s, y + s * 1.15, x + s, y + s * 0.55);
    ctx.bezierCurveTo(x + s, y, x, y, x, y + s * 0.35);
    ctx.closePath();
  }

  function seed() {
    const area = width * height;
    const starCount = Math.min(130, Math.max(45, Math.floor(area / 12000)));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.45 + Math.random() * 1.15,
      a: 0.25 + Math.random() * 0.58,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0006 + Math.random() * 0.0012,
      tint: Math.random() < 0.28 ? "245,203,214" : Math.random() < 0.5 ? "243,230,211" : "255,248,242",
    }));

    const orbCount = Math.min(20, Math.max(8, Math.floor(area / 70000)));
    orbs = Array.from({ length: orbCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 2.5,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -0.08 - Math.random() * 0.14,
      a: 0.1 + Math.random() * 0.2,
      color: Math.random() < 0.5 ? "245,203,214" : "217,164,147",
    }));

    heartMotes = hearts
      ? Array.from({ length: 9 }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          s: 3.4 + Math.random() * 3.8,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -0.14 - Math.random() * 0.2,
          a: 0.09 + Math.random() * 0.14,
          phase: Math.random() * Math.PI * 2,
        }))
      : [];
  }

  function resize() {
    const rect = canvas.parentElement?.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect?.width || window.innerWidth));
    height = Math.max(1, Math.floor(rect?.height || window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
    frame(performance.now(), true);
  }

  function frame(now, isStatic = false) {
    ctx.clearRect(0, 0, width, height);

    for (const s of stars) {
      const tw = isStatic ? 0.85 : 0.6 + 0.4 * Math.sin(now * s.speed + s.phase);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.tint},${(s.a * tw).toFixed(3)})`;
      ctx.fill();
    }

    for (const o of orbs) {
      if (!isStatic) {
        o.x += o.vx; o.y += o.vy;
        if (o.y < -14) { o.y = height + 14; o.x = Math.random() * width; }
        if (o.x < -14) o.x = width + 14;
        if (o.x > width + 14) o.x = -14;
      }
      const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r * 5);
      g.addColorStop(0, `rgba(${o.color},${(o.a * 1.9).toFixed(3)})`);
      g.addColorStop(0.4, `rgba(${o.color},${o.a.toFixed(3)})`);
      g.addColorStop(1, `rgba(${o.color},0)`);
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r * 5, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    }

    for (const h of heartMotes) {
      if (!isStatic) {
        h.y += h.vy;
        h.x += h.vx + Math.sin(now * 0.0007 + h.phase) * 0.14;
        if (h.y < -18) { h.y = height + 18; h.x = Math.random() * width; }
      }
      drawHeartPath(h.x, h.y, h.s);
      ctx.fillStyle = `rgba(245, 180, 198, ${h.a.toFixed(3)})`;
      ctx.fill();
    }
  }

  function loop(now) {
    if (!running || !visible || document.hidden) { rafId = null; return; }
    frame(now, false);
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (!reduced && !rafId && running && visible && !document.hidden) rafId = requestAnimationFrame(loop);
  }

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) start();
      }, { threshold: 0.01 })
    : null;
  if (io && canvas.parentElement) io.observe(canvas.parentElement);

  const onVis = () => (document.hidden ? (rafId && (cancelAnimationFrame(rafId), rafId = null)) : start());
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", onVis);

  resize();
  start();

  return () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    io?.disconnect();
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVis);
  };
}
