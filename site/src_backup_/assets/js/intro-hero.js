import { initSkyParticles } from "./sky-particles.js";

export function initIntroAndShell() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const curtain = document.querySelector("[data-intro-curtain]");
  const enterBtn = document.querySelector("[data-enter-world]");
  const replayBtns = document.querySelectorAll("[data-replay-intro]");
  const header = document.querySelector("[data-header]");
  const mainEl = document.querySelector("main");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const drawer = document.querySelector("[data-drawer]");
  const drawerClose = document.querySelector("[data-drawer-close]");
  const drawerLinks = document.querySelectorAll("[data-drawer-link]");
  const navLinks = document.querySelectorAll("[data-nav-link]");
  const revealNodes = document.querySelectorAll("[data-reveal]");

  let stopIntroSky = null;
  let entered = false;

  // Hero sky runs gently behind hero stage
  initSkyParticles(document.querySelector('[data-sky="hero"]'), { hearts: true });

  function setInert(val) {
    if (header) header.inert = val;
    if (mainEl) mainEl.inert = val;
  }

  function openCurtain() {
    if (!curtain) return;
    entered = false;
    window.scrollTo({ top: 0, behavior: "auto" });
    curtain.classList.remove("is-leaving");
    curtain.classList.add("is-active");
    curtain.setAttribute("aria-hidden", "false");
    document.body.classList.add("scroll-locked");
    setInert(true);
    if (!stopIntroSky) {
      stopIntroSky = initSkyParticles(document.querySelector('[data-sky="intro"]'), { hearts: true });
    }
    enterBtn?.focus({ preventScroll: true });
  }

  function enterWorld() {
    if (!curtain || entered) return;
    entered = true;
    curtain.classList.add("is-leaving");
    curtain.classList.remove("is-active");
    curtain.setAttribute("aria-hidden", "true");
    document.body.classList.remove("scroll-locked");
    setInert(false);

    window.setTimeout(() => {
      document.getElementById("hero-title")?.setAttribute("tabindex", "-1");
      document.getElementById("hero-title")?.focus({ preventScroll: true });
    }, reduced ? 40 : 420);

    window.setTimeout(() => {
      stopIntroSky?.();
      stopIntroSky = null;
    }, reduced ? 200 : 1200);
  }

  enterBtn?.addEventListener("click", enterWorld);
  replayBtns.forEach((b) => b.addEventListener("click", openCurtain));

  if (curtain && !(window.location.hash && window.location.hash.length > 1)) {
    openCurtain();
  }

  // Mobile nav drawer
  let lastFocus = null;
  function openDrawer() {
    lastFocus = document.activeElement;
    drawer?.classList.add("is-open");
    drawer?.setAttribute("aria-hidden", "false");
    menuToggle?.setAttribute("aria-expanded", "true");
    document.body.classList.add("scroll-locked");
    drawerClose?.focus();
  }
  function closeDrawer() {
    drawer?.classList.remove("is-open");
    drawer?.setAttribute("aria-hidden", "true");
    menuToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("scroll-locked");
    if (lastFocus instanceof HTMLElement) lastFocus.focus();
  }
  menuToggle?.addEventListener("click", openDrawer);
  drawerClose?.addEventListener("click", closeDrawer);
  drawerLinks.forEach((l) => l.addEventListener("click", closeDrawer));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer?.classList.contains("is-open")) closeDrawer();
  });

  // Header scroll state
  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 28);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Scroll reveal observer
  if (reduced || !("IntersectionObserver" in window)) {
    revealNodes.forEach((n) => n.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    revealNodes.forEach((n) => io.observe(n));
  }

  // Active nav highlight
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        [...navLinks, ...drawerLinks].forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
        });
      });
    }, { rootMargin: "-38% 0px -52% 0px", threshold: 0 });
    document.querySelectorAll("main section[id]").forEach((s) => sectionObserver.observe(s));
  }
}
