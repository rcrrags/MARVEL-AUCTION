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
    {
      name: "HULK",
      power: 96,
      universe: "AVENGERS · EARTH-616",
      img: "hulk.jpg",
    },
    { name: "THOR", power: 95, universe: "ASGARD · AVENGERS", img: "thor.jpg" },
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
