// Interactive Starry Night canvas: glowing moon, heart constellation & shooting stars on tap/click
export function initStarryNight() {
  const section = document.querySelector("[data-starry-section]");
  const canvas = document.querySelector("[data-starry-canvas]");
  if (!section || !canvas) return;

  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, dpr = 1, stars = [], meteors = [], rafId = null, visible = false;

  // Romantic heart constellation positioned in open upper-left sky (balances moon on right)
  const heartPts = [
    [0.19, 0.30], [0.155, 0.22], [0.115, 0.235], [0.105, 0.32],
    [0.145, 0.41], [0.19, 0.49], [0.235, 0.41], [0.275, 0.32],
    [0.265, 0.235], [0.225, 0.22], [0.19, 0.30],
  ];

  function resize() {
    const rect = section.getBoundingClientRect();
    w = Math.max(1, Math.floor(rect.width));
    h = Math.max(1, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.min(180, Math.floor((w * h) / 4800)) }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.45 + Math.random() * 1.35,
      a: 0.25 + Math.random() * 0.65,
      p: Math.random() * Math.PI * 2,
      s: 0.0007 + Math.random() * 0.0014,
    }));
    draw(performance.now());
  }

  function spawnMeteor(x, y) {
    meteors.push({
      x: x ?? w * (0.1 + Math.random() * 0.6),
      y: y ?? h * (0.08 + Math.random() * 0.35),
      vx: 5.2 + Math.random() * 2.2,
      vy: 1.9 + Math.random() * 1.1,
      len: 90 + Math.random() * 45,
      life: 0,
      max: 46,
    });
  }

  section.addEventListener("click", (e) => {
    const rect = section.getBoundingClientRect();
    spawnMeteor(e.clientX - rect.left, e.clientY - rect.top);
  });

  function draw(now) {
    ctx.clearRect(0, 0, w, h);

    // Glowing moon (upper right)
    const mx = w * 0.82, my = h * 0.22, mr = Math.min(40, Math.max(24, w * 0.036));
    const halo = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.8);
    halo.addColorStop(0, "rgba(243,230,211,0.42)");
    halo.addColorStop(0.45, "rgba(245,203,214,0.12)");
    halo.addColorStop(1, "rgba(245,203,214,0)");
    ctx.beginPath();
    ctx.arc(mx, my, mr * 3.8, 0, Math.PI * 2);
    ctx.fillStyle = halo;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fillStyle = "#f7ecdb";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(mx + mr * 0.34, my - mr * 0.16, mr * 0.9, 0, Math.PI * 2);
    ctx.fillStyle = "#100816";
    ctx.fill();

    // Stars
    for (const s of stars) {
      const tw = reduced ? 0.8 : 0.55 + 0.45 * Math.sin(now * s.s + s.p);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(250,243,234,${(s.a * tw).toFixed(3)})`;
      ctx.fill();
    }

    // Animated heart constellation
    const pulse = reduced ? 0.48 : 0.38 + 0.18 * Math.sin(now * 0.0012);
    ctx.beginPath();
    heartPts.forEach(([px, py], i) => {
      const x = px * w, y = py * h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = `rgba(245,203,214,${pulse.toFixed(3)})`;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    heartPts.slice(0, -1).forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px * w, py * h, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245,203,214,0.85)";
      ctx.fill();
    });

    // Shooting stars
    if (!reduced && Math.random() < 0.0035 && meteors.length < 2) spawnMeteor();
    meteors = meteors.filter((m) => m.life < m.max);
    for (const m of meteors) {
      const a = Math.sin((m.life / m.max) * Math.PI) * 0.82;
      const g = ctx.createLinearGradient(m.x, m.y, m.x - m.len * 0.88, m.y - m.len * 0.34);
      g.addColorStop(0, `rgba(255,248,242,${a.toFixed(3)})`);
      g.addColorStop(0.5, `rgba(245,203,214,${(a * 0.4).toFixed(3)})`);
      g.addColorStop(1, "rgba(245,203,214,0)");
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.len * 0.88, m.y - m.len * 0.34);
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      m.x += m.vx; m.y += m.vy; m.life += 1;
    }
  }

  function loop(now) {
    if (!visible || document.hidden) { rafId = null; return; }
    draw(now);
    rafId = requestAnimationFrame(loop);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible && !reduced && !rafId) rafId = requestAnimationFrame(loop);
    }, { threshold: 0.05 }).observe(section);
  }

  window.addEventListener("resize", resize, { passive: true });
  resize();
}
