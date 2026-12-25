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
      power: 96,
      universe: "AVENGERS · EARTH-616",
      img: "hulk.jpg",
    },
    {
      name: "THOR",
      power: 95,
      universe: "ASGARD · AVENGERS",
      img: "thor.jpg",
    },
    {
      name: "IRON MAN",
      power: 88,
      universe: "AVENGERS · EARTH-616",
      img: "iron-man.jpg",
    },
    {
      name: "BLACK PANTHER",
      power: 86,
      universe: "WAKANDA · AVENGERS",
      img: "black-panther.jpg",
    },
    {
      name: "SPIDER-MAN",
      power: 85,
      universe: "NEW YORK · EARTH-616",
      img: "spider-man.jpg",
    },
    {
      name: "CAPTAIN AMERICA",
      power: 82,
      universe: "AVENGERS · EARTH-616",
      img: "captain-america.jpg",
    },
    {
      name: "DOCTOR STRANGE",
      power: 91,
      universe: "MYSTIC ARTS",
      img: "doctor-strange.jpg",
    },
    {
      name: "SCARLET WITCH",
      power: 93,
      universe: "AVENGERS · MYSTIC",
      img: "scarlet-witch.jpg",
    },
    {
      name: "BLACK WIDOW",
      power: 78,
      universe: "AVENGERS · EARTH-616",
      img: "black-widow.jpg",
    },
    {
      name: "HAWKEYE",
      power: 74,
      universe: "AVENGERS · EARTH-616",
      img: "hawkeye.jpg",
    },
    {
      name: "ANT-MAN",
      power: 72,
      universe: "AVENGERS · EARTH-616",
      img: "ant-man.jpg",
    },
    {
      name: "VISION",
      power: 89,
      universe: "AVENGERS · SYNTHETIC",
      img: "vision.jpg",
    },

    // ===== AVENGERS & MCU HEROES =====
    {
      name: "WAR MACHINE",
      power: 84,
      universe: "AVENGERS · MCU",
      img: "war-machine.jpg",
    },
    {
      name: "WINTER SOLDIER",
      power: 86,
      universe: "AVENGERS · MCU",
      img: "winter-soldier.jpg",
    },
    {
      name: "FALCON",
      power: 82,
      universe: "AVENGERS · MCU",
      img: "falcon.jpg",
    },
    {
      name: "QUICKSILVER",
      power: 85,
      universe: "AVENGERS · MCU",
      img: "quicksilver.jpg",
    },
    {
      name: "SHURI",
      power: 84,
      universe: "WAKANDA · MCU",
      img: "shuri.jpg",
    },
    {
      name: "WASP",
      power: 84,
      universe: "AVENGERS · MCU",
      img: "wasp.jpg",
    },
    {
      name: "CAPTAIN AMERICA (SAM WILSON)",
      power: 86,
      universe: "AVENGERS · MCU",
      img: "captain-america-sam.jpg",
    },
    {
      name: "SENTRY",
      power: 98,
      universe: "MARVEL · MCU",
      img: "sentry.jpg",
    },

    // ===== GUARDIANS OF THE GALAXY =====
    {
      name: "STAR-LORD",
      power: 82,
      universe: "GUARDIANS OF THE GALAXY",
      img: "star-lord.jpg",
    },
    {
      name: "GAMORA",
      power: 89,
      universe: "GUARDIANS OF THE GALAXY",
      img: "gamora.jpg",
    },
    {
      name: "DRAX",
      power: 80,
      universe: "GUARDIANS OF THE GALAXY",
      img: "drax.jpg",
    },
    {
      name: "ROCKET RACCOON",
      power: 91,
      universe: "GUARDIANS OF THE GALAXY",
      img: "rocket-raccoon.jpg",
    },
    {
      name: "GROOT",
      power: 88,
      universe: "GUARDIANS OF THE GALAXY",
      img: "groot.jpg",
    },
    {
      name: "NEBULA",
      power: 88,
      universe: "GUARDIANS OF THE GALAXY",
      img: "nebula.jpg",
    },
    {
      name: "MANTIS",
      power: 78,
      universe: "GUARDIANS OF THE GALAXY",
      img: "mantis.jpg",
    },
    {
      name: "YONDU",
      power: 85,
      universe: "GUARDIANS OF THE GALAXY",
      img: "yondu.jpg",
    },
    {
      name: "ADAM WARLOCK",
      power: 94,
      universe: "GUARDIANS OF THE GALAXY",
      img: "adam-warlock.jpg",
    },

    // ===== COSMIC & MULTIVERSE HEROES =====
    {
      name: "CAPTAIN MARVEL",
      power: 98,
      universe: "COSMIC · MCU",
      img: "captain-marvel.jpg",
    },
    {
      name: "MS. MARVEL",
      power: 83,
      universe: "COSMIC · MCU",
      img: "ms-marvel.jpg",
    },
    {
      name: "SHANG-CHI",
      power: 87,
      universe: "COSMIC · MCU",
      img: "shang-chi.jpg",
    },
    {
      name: "MOON KNIGHT",
      power: 84,
      universe: "COSMIC · MCU",
      img: "moon-knight.jpg",
    },
    {
      name: "LOKI",
      power: 93,
      universe: "ASGARD · MULTIVERSE",
      img: "loki.jpg",
    },
    {
      name: "VALKYRIE",
      power: 86,
      universe: "ASGARD · MCU",
      img: "valkyrie.jpg",
    },
    {
      name: "NAMOR",
      power: 89,
      universe: "ATLANTIS · MCU",
      img: "namor.jpg",
    },

    // ===== FANTASTIC FOUR & X-MEN =====
    {
      name: "MISTER FANTASTIC",
      power: 85,
      universe: "FANTASTIC FOUR",
      img: "mister-fantastic.jpg",
    },
    {
      name: "INVISIBLE WOMAN",
      power: 90,
      universe: "FANTASTIC FOUR",
      img: "invisible-woman.jpg",
    },
    {
      name: "HUMAN TORCH",
      power: 87,
      universe: "FANTASTIC FOUR",
      img: "human-torch.jpg",
    },
    {
      name: "WOLVERINE",
      power: 94,
      universe: "X-MEN · MUTANTS",
      img: "wolverine.jpg",
    },
    {
      name: "DEADPOOL",
      power: 89,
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
      power: 91,
      universe: "X-MEN · MUTANTS",
      img: "professor-x.jpg",
    },
    {
      name: "STORM",
      power: 93,
      universe: "X-MEN · MUTANTS",
      img: "storm.jpg",
    },
    {
      name: "MYSTIQUE",
      power: 85,
      universe: "X-MEN · MUTANTS",
      img: "mystique.jpg",
    },

    // ===== SPIDER-VERSE & STREET-LEVEL HEROES =====
    {
      name: "MILES MORALES",
      power: 88,
      universe: "SPIDER-VERSE",
      img: "miles-morales.jpg",
    },
    {
      name: "SPIDER-GWEN",
      power: 89,
      universe: "SPIDER-VERSE",
      img: "spider-gwen.jpg",
    },
    {
      name: "SPIDER-MAN 2099",
      power: 91,
      universe: "SPIDER-VERSE",
      img: "spider-man-2099.jpg",
    },
    {
      name: "DAREDEVIL",
      power: 83,
      universe: "MARVEL · STREET LEVEL",
      img: "daredevil.jpg",
    },
    {
      name: "PUNISHER",
      power: 80,
      universe: "MARVEL · STREET LEVEL",
      img: "punisher.jpg",
    },
    {
      name: "GHOST RIDER",
      power: 95,
      universe: "MARVEL · SUPERNATURAL",
      img: "ghost-rider.jpg",
    },
    {
      name: "BLADE",
      power: 88,
      universe: "MARVEL · SUPERNATURAL",
      img: "blade.jpg",
    },

    // ===== MARVEL MOVIE VILLAINS — COSMIC & WORLD-ENDING =====
    {
      name: "THANOS",
      power: 100,
      universe: "MARVEL · COSMIC VILLAIN",
      img: "thanos.jpg",
    },
    {
      name: "KANG THE CONQUEROR",
      power: 98,
      universe: "MARVEL · MULTIVERSE VILLAIN",
      img: "kang.jpg",
    },
    {
      name: "DORMAMMU",
      power: 100,
      universe: "DARK DIMENSION",
      img: "dormammu.jpg",
    },
    {
      name: "HELA",
      power: 96,
      universe: "ASGARD · VILLAIN",
      img: "hela.jpg",
    },
    {
      name: "EGO",
      power: 96,
      universe: "CELESTIAL · COSMIC VILLAIN",
      img: "ego.jpg",
    },
    {
      name: "RONAN THE ACCUSER",
      power: 90,
      universe: "KREE EMPIRE · VILLAIN",
      img: "ronan.jpg",
    },

    // ===== MARVEL MOVIE VILLAINS — EARTH & TECHNOLOGY =====
    {
      name: "ULTRON",
      power: 96,
      universe: "AVENGERS · TECHNOLOGY VILLAIN",
      img: "ultron.jpg",
    },
    {
      name: "GREEN GOBLIN",
      power: 90,
      universe: "SPIDER-MAN · VILLAIN",
      img: "green-goblin.jpg",
    },
    {
      name: "DOCTOR OCTOPUS",
      power: 87,
      universe: "SPIDER-MAN · VILLAIN",
      img: "doctor-octopus.jpg",
    },
    {
      name: "MYSTERIO",
      power: 85,
      universe: "SPIDER-MAN · VILLAIN",
      img: "mysterio.jpg",
    },
    {
      name: "VULTURE",
      power: 82,
      universe: "SPIDER-MAN · VILLAIN",
      img: "vulture.jpg",
    },
    {
      name: "ELECTRO",
      power: 88,
      universe: "SPIDER-MAN · VILLAIN",
      img: "electro.jpg",
    },
    {
      name: "SANDMAN",
      power: 86,
      universe: "SPIDER-MAN · VILLAIN",
      img: "sandman.jpg",
    },
    {
      name: "THE LIZARD",
      power: 84,
      universe: "SPIDER-MAN · VILLAIN",
      img: "the-lizard.jpg",
    },
    {
      name: "DOCTOR DOOM",
      power: 99,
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
