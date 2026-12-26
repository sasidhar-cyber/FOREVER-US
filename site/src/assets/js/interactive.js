// Secret Love Letter envelope, Reasons flip cards & Special Surprise modal
export function initInteractiveSections() {
  // 8. Secret Love Letter Envelope
  const scene = document.querySelector("[data-envelope-scene]");
  const envToggle = document.querySelector("[data-envelope-toggle]");
  const envSheet = document.querySelector("[data-letter-sheet]");
  const envHint = document.querySelector("[data-envelope-hint]");

  envToggle?.addEventListener("click", () => {
    const open = scene?.classList.toggle("is-open");
    envToggle.setAttribute("aria-expanded", String(open));
    envSheet?.setAttribute("aria-hidden", String(!open));
    if (envHint) envHint.textContent = open ? "Tap to fold letter back" : "Tap the wax seal to open";
  });

  // 9. Reasons Why I Love You Flip Cards
  const reasonCards = Array.from(document.querySelectorAll("[data-reason-card]"));
  const countEl = document.querySelector("[data-reasons-count]");
  const revealAllBtn = document.querySelector("[data-reasons-reveal-all]");

  function updateReasonCount() {
    const opened = reasonCards.filter((c) => c.classList.contains("is-flipped")).length;
    if (countEl) countEl.textContent = `${opened} of ${reasonCards.length} opened`;
    if (revealAllBtn) {
      revealAllBtn.textContent = opened === reasonCards.length ? "Close All" : "Reveal All";
    }
  }

  reasonCards.forEach((card) => {
    card.addEventListener("click", () => {
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
      updateReasonCount();
    });
  });

  revealAllBtn?.addEventListener("click", () => {
    const shouldOpen = reasonCards.some((c) => !c.classList.contains("is-flipped"));
    reasonCards.forEach((card) => {
      card.classList.toggle("is-flipped", shouldOpen);
      card.setAttribute("aria-pressed", String(shouldOpen));
    });
    updateReasonCount();
  });

  // 10. Special Surprise Modal
  const openSurprise = document.querySelector("[data-open-surprise]");
  const closeSurprise = document.querySelector("[data-close-surprise]");
  const modal = document.querySelector("[data-surprise-modal]");

  function closeModal() {
    modal?.classList.remove("is-open");
    modal?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("scroll-locked");
    openSurprise?.focus();
  }

  openSurprise?.addEventListener("click", () => {
    modal?.classList.add("is-open");
    modal?.setAttribute("aria-hidden", "false");
    document.body.classList.add("scroll-locked");
    closeSurprise?.focus();
  });
  closeSurprise?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("is-open")) closeModal();
  });
}
