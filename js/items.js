// Lost items. Adding an item means adding an entry here; no game code changes.
//
// id        file-friendly key (also the key in clues.js)
// name      display name
// image     path of the inspection image (16:9)
// night     night it appears in the box (1-3)
// owner     flat number it belongs to; null = belongs to no flat (see keep)
// keep      true = the right move is to keep it in the box ("Keep it in the box"; it is never carried)
// last      true = the night's last item: locked in the box until the others are done
// color     colour clue on the item (nights 1-2), a key of CURTAIN_COLORS; null on night 3
// clueTime  hour the slip points to ("HH:MM"); null if not written yet
// label     paper tag on the image: x, y = centre of the tag (% of image width / height);
//           w = length of the tag along its slant, h = its thickness (both % of image width);
//           rot = slant in degrees; hole = which end of the tag the string hole is at
//           ("left", "right", "top"; seen with the tag turned by rot; "left" if not given).
//           w and h are measured on the tag before it is turned (both % of image width).
//           The box is the paper itself (drawn inside its edges), so the slip text that is
//           fitted into it never leaves the tag. Without h the tag is taken as 0.62 w thick.
//           The magnifier zooms each item so the tag's longer side fills about 80% of the glass.
// Texts: the slip lines (revealed under the magnifier) and the inner voice come from
// window.CLUES[id].slip and window.CLUES[id].note ({ who, text }) in clues.js.
// clue      placeholder slip lines, only for items that clues.js does not cover yet
// note      placeholder inner voice, same rule
// evidence  optional evidence key (bell, noleave, key, clock, lantern, ledger)
//
// All label positions were measured on the images.

window.ITEMS = [
  // ---------- Night 1: colour ----------
  {
    id: "semsiye", name: "Umbrella", image: "resimler/web/semsiye.jpg",
    night: 1, owner: 1, keep: false, color: "red", clueTime: "19:30",
    label: { x: 43, y: 82.3, w: 17.4, h: 5.4, rot: 17, hole: "left" } // checked
  },
  {
    id: "anahtarlik", name: "Key ring", image: "resimler/web/anahtarlik.jpg",
    night: 1, owner: 2, keep: false, color: "blue", clueTime: "23:00",
    label: { x: 28.1, y: 39.3, w: 19.4, h: 8, rot: -25, hole: "right" } // checked
  },
  {
    id: "kitap", name: "Book", image: "resimler/web/kitap.jpg",
    night: 1, owner: 3, keep: false, color: "yellow", clueTime: "21:00",
    label: { x: 24.1, y: 73.2, w: 9, h: 12, rot: 16, hole: "top" } // checked
  },
  {
    id: "tencere-kapagi", name: "Pot lid", image: "resimler/web/tencere-kapagi.jpg",
    night: 1, owner: 4, keep: false, color: "green", clueTime: "01:00",
    label: { x: 72.7, y: 74.1, w: 17.6, h: 7.2, rot: 53, hole: "left" } // checked
  },

  // ---------- Night 2: colour + hour ----------
  {
    id: "atki", name: "Scarf", image: "resimler/web/atki.jpg",
    night: 2, owner: 1, keep: false, color: "purple", clueTime: "20:30",
    label: { x: 65.6, y: 56.7, w: 12.5, h: 8, rot: 32, hole: "left" } // checked
  },
  {
    id: "tavsan", name: "Toy rabbit", image: "resimler/web/tavsan.jpg",
    night: 2, owner: 5, keep: false, color: "purple", clueTime: "02:00",
    label: { x: 56.3, y: 83.3, w: 14, h: 9, rot: 21, hole: "left" } // checked
  },
  {
    id: "gozluk-kutusu", name: "Glasses case", image: "resimler/web/gozluk-kutusu.jpg",
    night: 2, owner: 6, keep: false, color: "orange", clueTime: "03:00",
    label: { x: 70, y: 75, w: 21, h: 12.5, rot: 20, hole: "left" } // checked
  },
  {
    id: "muzik-kutusu", name: "Music box", image: "resimler/web/muzik-kutusu.jpg",
    night: 2, owner: 4, keep: false, color: "green", clueTime: "00:30",
    label: { x: 72.5, y: 79, w: 17, h: 10.5, rot: 23, hole: "left" } // checked
  },

  // ---------- Night 3: floor + hour (all curtains the same colour) ----------
  {
    id: "saat", name: "Alarm clock", image: "resimler/web/saat.jpg",
    night: 3, owner: 2, keep: false, color: null, clueTime: "22:10",
    label: { x: 59, y: 56.7, w: 9, h: 14, rot: -12, hole: "top" } // checked
  },
  {
    id: "eldiven", name: "Glove", image: "resimler/web/eldiven.jpg",
    night: 3, owner: 3, keep: false, color: null, clueTime: "21:30",
    label: { x: 76, y: 74.7, w: 15, h: 9.5, rot: 38, hole: "left" } // checked
  },
  {
    id: "cerceve", name: "Picture frame", image: "resimler/web/cerceve.jpg",
    night: 3, owner: null, keep: true, color: null, clueTime: null,
    label: { x: 72.8, y: 66.7, w: 9, h: 14, rot: -31, hole: "top" } // checked
  },
  {
    id: "fener", name: "Lantern", image: "resimler/web/fener.jpg",
    night: 3, owner: "caretaker", keep: false, last: true, color: null, clueTime: null,
    label: { x: 68.4, y: 54.9, w: 9, h: 14, rot: -30, hole: "top" } // checked
  }
];
