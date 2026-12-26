// Polaroid memory gallery filtering + accessible lightbox (keyboard + touch swipe)
export function initGallery() {
  const filters = Array.from(document.querySelectorAll("[data-gallery-filter]"));
  const cards = Array.from(document.querySelectorAll("[data-gallery-item]"));
  const lightbox = document.querySelector("[data-lightbox]");
  const stage = document.querySelector("[data-lb-stage]");
  const titleEl = document.querySelector("[data-lb-title]");
  const dateEl = document.querySelector("[data-lb-date]");
  const captionEl = document.querySelector("[data-lb-caption]");
  const counterEl = document.querySelector("[data-lb-counter]");
  const closeBtn = document.querySelector("[data-lb-close]");
  const prevBtn = document.querySelector("[data-lb-prev]");
  const nextBtn = document.querySelector("[data-lb-next]");

  if (!cards.length || !lightbox) return;

  let activeCards = [...cards];
  let currentIdx = 0;
  let lastTrigger = null;

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.galleryFilter;
      filters.forEach((f) => {
        const active = f === btn;
        f.classList.toggle("is-active", active);
        f.setAttribute("aria-selected", String(active));
      });
      activeCards = [];
      cards.forEach((card) => {
        const match = cat === "All" || card.dataset.category === cat;
        card.hidden = !match;
        if (match) activeCards.push(card);
      });
    });
  });

  function renderSlide() {
    const card = activeCards[currentIdx];
    if (!card) return;
    if (titleEl) titleEl.textContent = card.dataset.title || "";
    if (dateEl) dateEl.textContent = `${card.dataset.date || ""} · ${card.dataset.category || ""}`;
    if (captionEl) captionEl.textContent = card.dataset.caption || "";
    if (counterEl) counterEl.textContent = `${currentIdx + 1} / ${activeCards.length}`;

    if (stage) {
      stage.innerHTML = "";
      if (card.dataset.image) {
        const img = document.createElement("img");
        img.src = card.dataset.image;
        img.alt = card.dataset.title || "Memory photo";
        stage.appendChild(img);
      } else {
        const box = document.createElement("div");
        box.className = `polaroid-photo-wrap tone-${card.dataset.tone || "burgundy"}`;
        box.style.width = "100%";
        box.style.minHeight = "18rem";
        box.innerHTML =
          '<span class="placeholder-label">Placeholder Memory Frame</span>' +
          `<span class="placeholder-sub">${card.dataset.title || "Add your real photograph in content/config.json"}</span>`;
        stage.appendChild(box);
      }
    }
  }

  function openLightbox(card) {
    lastTrigger = card;
    currentIdx = Math.max(0, activeCards.indexOf(card));
    renderSlide();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("scroll-locked");
    closeBtn?.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("scroll-locked");
    if (lastTrigger instanceof HTMLElement) lastTrigger.focus();
  }

  function step(delta) {
    if (!activeCards.length) return;
    currentIdx = (currentIdx + delta + activeCards.length) % activeCards.length;
    renderSlide();
  }

  cards.forEach((c) => c.addEventListener("click", () => openLightbox(c)));
  closeBtn?.addEventListener("click", closeLightbox);
  prevBtn?.addEventListener("click", () => step(-1));
  nextBtn?.addEventListener("click", () => step(1));

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  // Touch swipe support
  let touchX = 0;
  stage?.addEventListener("touchstart", (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
  stage?.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
  }, { passive: true });
}
