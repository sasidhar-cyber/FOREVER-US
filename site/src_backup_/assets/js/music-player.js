// Persistent Floating Music Player — Play/Pause, Volume, Mute, Progress/Seek
// Remembers preferences via sessionStorage across routes. STRICTLY NO AUTOPLAY.
export function initMusicPlayer() {
  const player = document.querySelector("[data-music-player]");
  const toggleBtn = document.querySelector("[data-music-toggle]");
  const expandBtn = document.querySelector("[data-music-expand]");
  const muteBtn = document.querySelector("[data-music-mute]");
  const drawer = document.querySelector("[data-music-drawer]");
  const statusEl = document.querySelector("[data-music-status]");
  const playIcon = document.querySelector("[data-icon-play]");
  const pauseIcon = document.querySelector("[data-icon-pause]");
  const progress = document.querySelector("[data-music-progress]");
  const curEl = document.querySelector("[data-music-current]");
  const durEl = document.querySelector("[data-music-duration]");
  const volume = document.querySelector("[data-music-volume]");
  const volLabel = document.querySelector("[data-music-vol-label]");
  const audioEl = document.querySelector("[data-music-audio]");
  if (!player || !toggleBtn) return;

  const customSrc = (player.dataset.musicSrc || "").trim();
  const defaultStatus = statusEl?.textContent || "Ambient Nocturne";
  const ambientDuration = 180;

  // Restore saved volume/mute/time (never autoplays audio on fresh load!)
  const savedVol = sessionStorage.getItem("mk_vol");
  const savedMuted = sessionStorage.getItem("mk_muted") === "true";
  const savedTime = Number(sessionStorage.getItem("mk_time") || "0");
  if (volume && savedVol !== null) volume.value = savedVol;

  let playing = false;
  let muted = savedMuted;
  let audioCtx = null, masterGain = null, chordTimer = null, progTimer = null;
  let chordIdx = 0, simSec = savedTime % ambientDuration;

  const chords = [
    [174.61, 220.0, 261.63, 329.63],
    [146.83, 220.0, 261.63, 349.23],
    [116.54, 174.61, 220.0, 293.66],
    [130.81, 196.0, 261.63, 293.66],
  ];
  const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

  function applyVolume() {
    const raw = Number(volume?.value ?? 55);
    const val = muted ? 0 : raw / 100;
    sessionStorage.setItem("mk_vol", String(raw));
    sessionStorage.setItem("mk_muted", String(muted));
    if (volLabel) volLabel.textContent = muted ? "Muted" : `${raw}%`;
    if (audioEl) { audioEl.volume = val; audioEl.muted = muted; }
    if (masterGain && audioCtx && playing) {
      masterGain.gain.setTargetAtTime(Math.max(0.0001, val * 0.35), audioCtx.currentTime, 0.08);
    }
  }

  function setUI(state, msg) {
    playing = state;
    player.classList.toggle("is-playing", state);
    toggleBtn.setAttribute("aria-pressed", String(state));
    toggleBtn.setAttribute("aria-label", state ? "Pause music" : "Play music");
    if (playIcon) playIcon.style.display = state ? "none" : "block";
    if (pauseIcon) pauseIcon.style.display = state ? "block" : "none";
    if (statusEl) statusEl.textContent = msg || defaultStatus;
  }

  function scheduleChord() {
    if (!audioCtx || !masterGain || !playing) return;
    const now = audioCtx.currentTime;
    const freqs = chords[chordIdx++ % chords.length];
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.setValueAtTime(580, now);
    filter.connect(masterGain);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.2, now + 2.0);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 7.6);
    g.connect(filter);
    freqs.forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(f, now);
      osc.connect(g); osc.start(now); osc.stop(now + 7.8);
    });
    chordTimer = window.setTimeout(scheduleChord, 6400);
  }

  function startAmbient() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      if (!audioCtx) {
        audioCtx = new AC();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      applyVolume();
    }
    setUI(true, "Playing · Ambient Nocturne");
    scheduleChord();
    if (durEl) durEl.textContent = fmt(ambientDuration);
    clearInterval(progTimer);
    progTimer = window.setInterval(() => {
      if (!playing) return;
      simSec = (simSec + 1) % ambientDuration;
      sessionStorage.setItem("mk_time", String(simSec));
      if (curEl) curEl.textContent = fmt(simSec);
      if (progress) progress.value = String((simSec / ambientDuration) * 100);
    }, 1000);
  }

  function stopAmbient() {
    window.clearTimeout(chordTimer);
    clearInterval(progTimer);
    if (masterGain && audioCtx) masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.12);
    setUI(false, defaultStatus);
  }

  toggleBtn.addEventListener("click", async () => {
    if (customSrc && audioEl) {
      if (playing) { audioEl.pause(); setUI(false, defaultStatus); }
      else {
        try {
          if (!audioEl.getAttribute("src")) audioEl.setAttribute("src", customSrc);
          applyVolume();
          await audioEl.play();
          setUI(true, "Playing · Local Audio");
        } catch { startAmbient(); }
      }
      return;
    }
    if (playing) stopAmbient(); else startAmbient();
  });

  expandBtn?.addEventListener("click", () => {
    const expanded = player.classList.toggle("is-expanded");
    expandBtn.setAttribute("aria-expanded", String(expanded));
    drawer?.setAttribute("aria-hidden", String(!expanded));
  });

  muteBtn?.addEventListener("click", () => { muted = !muted; applyVolume(); });
  volume?.addEventListener("input", () => { muted = false; applyVolume(); });
  progress?.addEventListener("input", () => {
    const pct = Number(progress.value) / 100;
    if (customSrc && audioEl && audioEl.duration) audioEl.currentTime = pct * audioEl.duration;
    else { simSec = Math.floor(pct * ambientDuration); if (curEl) curEl.textContent = fmt(simSec); }
  });

  applyVolume();
}
