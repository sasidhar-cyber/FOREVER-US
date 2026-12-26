// 49 & 50 converging heart animation + real-time relationship counter (from Nov 27, 2025)
export function initIdentityAndCounter() {
  const theatre = document.querySelector("[data-pair-theatre]");
  const replayBtn = document.querySelector("[data-replay-pair]");

  function unite() {
    theatre?.classList.add("is-united");
  }

  if (theatre) {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries, obs) => {
        if (entries.some((e) => e.isIntersecting)) {
          unite();
          obs.disconnect();
        }
      }, { threshold: 0.35 });
      io.observe(theatre);
    } else {
      unite();
    }

    replayBtn?.addEventListener("click", () => {
      theatre.classList.remove("is-united");
      void theatre.offsetWidth;
      window.setTimeout(unite, 120);
    });
  }

  // Live Counter: total Days, Hours, Minutes, Seconds since November 27, 2025
  const counterEl = document.querySelector("[data-live-counter]");
  if (!counterEl) return;

  const start = new Date(counterEl.dataset.liveCounter);
  const daysEl = counterEl.querySelector('[data-c="days"]');
  const hoursEl = counterEl.querySelector('[data-c="hours"]');
  const minsEl = counterEl.querySelector('[data-c="minutes"]');
  const secsEl = counterEl.querySelector('[data-c="seconds"]');
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  function tick() {
    if (Number.isNaN(start.getTime())) return;
    const diffSec = Math.max(0, Math.floor((Date.now() - start.getTime()) / 1000));
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;

    if (daysEl) daysEl.textContent = days.toLocaleString();
    if (hoursEl) hoursEl.textContent = pad(hours);
    if (minsEl) minsEl.textContent = pad(mins);
    if (secsEl) secsEl.textContent = pad(secs);
  }

  tick();
  window.setInterval(tick, 1000);
}
