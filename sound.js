/* Short effects generated with the Web Audio API, so no audio files are needed. */
window.GameSound = (() => {
  "use strict";

  const KEY = "marvelAuctionMuted";
  // Each note is [frequency in Hz, start in seconds, length in seconds].
  const effects = {
    start: {
      type: "sawtooth",
      notes: [
        [196, 0, 0.12],
        [294, 0.1, 0.12],
        [392, 0.2, 0.3],
      ],
    },
    reveal: {
      type: "triangle",
      notes: [
        [330, 0, 0.1],
        [494, 0.08, 0.1],
        [659, 0.16, 0.25],
      ],
    },
    turn: { type: "sine", notes: [[520, 0, 0.09]] },
    bid: {
      type: "square",
      notes: [
        [660, 0, 0.06],
        [880, 0.06, 0.09],
      ],
    },
    pass: {
      type: "sine",
      notes: [
        [300, 0, 0.1],
        [200, 0.09, 0.15],
      ],
    },
    win: {
      type: "triangle",
      notes: [
        [523, 0, 0.12],
        [659, 0.11, 0.12],
        [784, 0.22, 0.35],
      ],
    },
    complete: {
      type: "triangle",
      notes: [
        [392, 0, 0.15],
        [523, 0.15, 0.15],
        [659, 0.3, 0.15],
        [1047, 0.45, 0.6],
      ],
    },
  };

  let context = null;
  let muted = false;
  try {
    muted = localStorage.getItem(KEY) === "true";
  } catch (error) {
    console.warn("Sound preference could not be read:", error);
  }

  // ===== BACKGROUND MUSIC =====
  // Put your file at this path (or change the path to match your file).
  const MUSIC_FILE = "music/background.mp3";
  const TIME_KEY = "marvelAuctionMusicTime";
  const music = new Audio(MUSIC_FILE);
  music.loop = true; // repeat forever
  music.volume = 0.35; // 0 = silent, 1 = full

  // Continue from the same spot when moving between the lobby and the auction.
  music.addEventListener(
    "loadedmetadata",
    () => {
      try {
        const saved = Number(sessionStorage.getItem(TIME_KEY));
        if (saved > 0 && saved < music.duration) music.currentTime = saved;
      } catch (error) {
        console.warn("Music position could not be read:", error);
      }
    },
    { once: true },
  );
  window.addEventListener("pagehide", () => {
    try {
      sessionStorage.setItem(TIME_KEY, String(music.currentTime));
    } catch (error) {
      console.warn("Music position could not be saved:", error);
    }
  });

  function startMusic() {
    if (muted || !music.paused) return;
    // Browsers may block this until the first click or key press.
    music.play().catch(() => {});
  }

  function getContext() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    if (!context) context = new Context();
    if (context.state === "suspended") context.resume().catch(() => {});
    return context;
  }

  function play(name, delay = 0) {
    if (muted || !effects[name]) return;
    const audio = getContext();
    if (!audio) return;
    const { type, notes } = effects[name];
    notes.forEach(([frequency, start, length]) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const from = audio.currentTime + delay + start;
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, from);
      gain.gain.exponentialRampToValueAtTime(0.09, from + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, from + length);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(from);
      oscillator.stop(from + length + 0.02);
    });
  }

  function bindToggle(button, notify) {
    if (!button) return;
    const paint = () => {
      button.classList.toggle("is-muted", muted);
      button.setAttribute("aria-pressed", String(muted));
      button.title = muted ? "Sound off" : "Sound on";
      button.textContent = muted ? "🔇" : "♫";
    };
    button.addEventListener("click", () => {
      // If the browser blocked autoplay, the first press starts the music.
      if (!muted && music.paused && !music.error) {
        startMusic();
        return;
      }
      muted = !muted;
      try {
        localStorage.setItem(KEY, String(muted));
      } catch (error) {
        console.warn("Sound preference could not be saved:", error);
      }
      paint();
      if (muted) music.pause();
      else startMusic();
      play("turn");
      if (notify)
        notify(muted ? "Music and sound muted." : "Music and sound on.");
    });
    paint();
  }

  // Browsers only allow audio after the player has interacted with the page.
  ["pointerdown", "keydown"].forEach((type) =>
    window.addEventListener(type, () => !muted && getContext(), { once: true }),
  );

  // Try right away, and again on the first interaction if the browser blocked it.
  startMusic();
  ["click", "keydown"].forEach((type) =>
    window.addEventListener(type, (event) => {
      if (event.target.closest?.("#soundToggle")) return;
      startMusic();
    }),
  );

  return { play, bindToggle };
})();
