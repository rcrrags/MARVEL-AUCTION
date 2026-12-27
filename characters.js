/* Central character database. To change a portrait, replace the file named in `image`. */
window.MarvelData = (() => {
  "use strict";

  const FALLBACK_IMAGE = "images/fallback.svg";

  /* =====================================================================
     ADD YOUR CHARACTERS HERE - one line each, inside the [ ] list.

       { name: "NAME", power: 80, universe: "TEAM OR WORLD", img: "file.jpg" },

     img can be:
       "file.jpg"               a file you put in images/characters/
       "https://.../photo.jpg"  a web link to the picture
     Each name must be different. Save, then refresh the game.
     ===================================================================== */

  const LIST = [
    // ===== ORIGINAL AVENGERS =====
    {
      name: "HULK",
      power: 78,
      universe: "AVENGERS · EARTH-616",
      img: "hulk.jpg",
    },
    { name: "THOR", power: 96, universe: "ASGARD · AVENGERS", img: "thor.jpg" },
    {
      name: "IRON MAN",
      power: 82,
      universe: "AVENGERS · EARTH-616",
      img: "iron-man.jpg",
    },
    {
      name: "BLACK PANTHER",
      power: 65,
      universe: "WAKANDA · AVENGERS",
      img: "black-panther.jpg",
    },
    {
      name: "SPIDER-MAN",
      power: 72,
      universe: "NEW YORK · EARTH-616",
      img: "spider-man.jpg",
    },
    {
      name: "CAPTAIN AMERICA",
      power: 48,
      universe: "AVENGERS · EARTH-616",
      img: "captain-america.jpg",
    },
    {
      name: "DOCTOR STRANGE",
      power: 94,
      universe: "MYSTIC ARTS",
      img: "doctor-strange.jpg",
    },
    {
      name: "SCARLET WITCH",
      power: 99,
      universe: "AVENGERS · MYSTIC",
      img: "scarlet-witch.jpg",
    },
    {
      name: "BLACK WIDOW",
      power: 28,
      universe: "AVENGERS · EARTH-616",
      img: "black-widow.jpg",
    },
    {
      name: "HAWKEYE",
      power: 30,
      universe: "AVENGERS · EARTH-616",
      img: "hawkeye.jpg",
    },
    {
      name: "ANT-MAN",
      power: 68,
      universe: "AVENGERS · EARTH-616",
      img: "ant-man.jpg",
    },
    {
      name: "VISION",
      power: 88,
      universe: "AVENGERS · SYNTHETIC",
      img: "vision.jpg",
    },

    // ===== AVENGERS & MCU HEROES =====
    {
      name: "WAR MACHINE",
      power: 70,
      universe: "AVENGERS · MCU",
      img: "war-machine.jpg",
    },
    {
      name: "WINTER SOLDIER",
      power: 52,
      universe: "AVENGERS · MCU",
      img: "winter-soldier.jpg",
    },
    {
      name: "FALCON",
      power: 43,
      universe: "AVENGERS · MCU",
      img: "falcon.jpg",
    },
    { name: "SHURI", power: 58, universe: "WAKANDA · MCU", img: "shuri.jpg" },
    { name: "SENTRY", power: 98, universe: "MARVEL · MCU", img: "sentry.jpg" },

    // ===== GUARDIANS OF THE GALAXY =====
    {
      name: "STAR-LORD",
      power: 45,
      universe: "GUARDIANS OF THE GALAXY",
      img: "star-lord.jpg",
    },
    {
      name: "GAMORA",
      power: 62,
      universe: "GUARDIANS OF THE GALAXY",
      img: "gamora.jpg",
    },
    {
      name: "DRAX",
      power: 59,
      universe: "GUARDIANS OF THE GALAXY",
      img: "drax.jpg",
    },
    {
      name: "ROCKET RACCOON",
      power: 64,
      universe: "GUARDIANS OF THE GALAXY",
      img: "rocket-raccoon.jpg",
    },
    {
      name: "GROOT",
      power: 74,
      universe: "GUARDIANS OF THE GALAXY",
      img: "groot.jpg",
    },
    {
      name: "NEBULA",
      power: 57,
      universe: "GUARDIANS OF THE GALAXY",
      img: "nebula.jpg",
    },

    // ===== COSMIC & MULTIVERSE HEROES =====
    {
      name: "CAPTAIN MARVEL",
      power: 95,
      universe: "COSMIC · MCU",
      img: "captain-marvel.jpg",
    },
    {
      name: "SHANG-CHI",
      power: 73,
      universe: "COSMIC · MCU",
      img: "shang-chi.jpg",
    },
    {
      name: "MOON KNIGHT",
      power: 53,
      universe: "COSMIC · MCU",
      img: "moon-knight.jpg",
    },
    {
      name: "LOKI",
      power: 92,
      universe: "ASGARD · MULTIVERSE",
      img: "loki.jpg",
    },
    {
      name: "VALKYRIE",
      power: 67,
      universe: "ASGARD · MCU",
      img: "valkyrie.jpg",
    },
    { name: "NAMOR", power: 91, universe: "ATLANTIS · MCU", img: "namor.jpg" },

    // ===== FANTASTIC FOUR & X-MEN =====
    {
      name: "MISTER FANTASTIC",
      power: 48,
      universe: "FANTASTIC FOUR",
      img: "mister-fantastic.jpg",
    },
    {
      name: "INVISIBLE WOMAN",
      power: 72,
      universe: "FANTASTIC FOUR",
      img: "invisible-woman.jpg",
    },
    {
      name: "HUMAN TORCH",
      power: 68,
      universe: "FANTASTIC FOUR",
      img: "human-torch.jpg",
    },
    {
      name: "Ben Grimm",
      power: 65,
      universe: "FANTASTIC FOUR",
      img: "ben-grimm.jpg",
    },
    {
      name: "WOLVERINE",
      power: 76,
      universe: "X-MEN · MUTANTS",
      img: "wolverine.jpg",
    },
    {
      name: "DEADPOOL",
      power: 63,
      universe: "X-MEN · MUTANTS",
      img: "deadpool.jpg",
    },
    {
      name: "MAGNETO",
      power: 97,
      universe: "X-MEN · MUTANTS",
      img: "magneto.jpg",
    },
    {
      name: "PROFESSOR X",
      power: 89,
      universe: "X-MEN · MUTANTS",
      img: "professor-x.jpg",
    },

    // ===== STREET-LEVEL & SUPERNATURAL HEROES =====
    {
      name: "DAREDEVIL",
      power: 38,
      universe: "MARVEL · STREET LEVEL",
      img: "daredevil.jpg",
    },
    {
      name: "PUNISHER",
      power: 35,
      universe: "MARVEL · STREET LEVEL",
      img: "punisher.jpg",
    },
    {
      name: "GHOST RIDER",
      power: 93,
      universe: "MARVEL · SUPERNATURAL",
      img: "ghost-rider.jpg",
    },

    // ===== COSMIC & WORLD-ENDING VILLAINS =====
    {
      name: "THANOS",
      power: 97,
      universe: "MARVEL · COSMIC VILLAIN",
      img: "thanos.jpg",
    },
    {
      name: "KANG THE CONQUEROR",
      power: 96,
      universe: "MARVEL · MULTIVERSE VILLAIN",
      img: "kang.jpg",
    },
    { name: "HELA", power: 88, universe: "ASGARD · VILLAIN", img: "hela.jpg" },

    // ===== EARTH & TECHNOLOGY VILLAINS =====
    {
      name: "ULTRON",
      power: 85,
      universe: "AVENGERS · TECHNOLOGY VILLAIN",
      img: "ultron.jpg",
    },
    {
      name: "MYSTERIO",
      power: 42,
      universe: "SPIDER-MAN · VILLAIN",
      img: "mysterio.jpg",
    },
    {
      name: "DOCTOR DOOM",
      power: 100,
      universe: "LATVERIA · VILLAIN",
      img: "doctor-doom.jpg",
    },
  ];

  /* ----- No need to edit below this line ----- */
  const toId = (name) =>
    name
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "");

  const toImage = (img) => {
    if (!img) return FALLBACK_IMAGE;
    return /^(https?:|data:|images\/)/i.test(img)
      ? img
      : `images/characters/${img}`;
  };

  const characters = [];
  LIST.forEach((entry, index) => {
    const name = String(entry.name || "").trim();
    const power = Number(entry.power);
    const id = toId(name);
    if (!id || !Number.isFinite(power) || characters.some((c) => c.id === id)) {
      console.warn(
        `Character #${index + 1} left out: check its name (no repeats) and power.`,
        entry,
      );
      return;
    }
    characters.push({
      id,
      name,
      power,
      universe: entry.universe || "MARVEL",
      tint: characters.length % 2 ? "gold" : "red",
      image: toImage(entry.img),
    });
  });

  /* Point an <img> at a character, falling back to the silhouette if the file fails. */
  function setPortrait(img, entry) {
    img.alt = entry.name;
    img.onerror = () => {
      img.onerror = null;
      img.src = FALLBACK_IMAGE;
    };
    img.src = entry.image;
  }

  function portrait(entry, className) {
    const img = document.createElement("img");
    img.className = className;
    img.decoding = "async";
    setPortrait(img, entry);
    return img;
  }

  return { characters, portrait, setPortrait };
})();
