// Flats of Zeytin Apartments.
// rect: window position on the facade images, in % of the image (left, top, width, height).
// nights[n].curtain: curtain colour key; nights[n].lights: hours the light is on ("HH:MM" - "HH:MM", may pass midnight);
//   an empty lights list keeps the flat dark all night.
// faceX: horizontal centre of the face in the door portrait (% of the image width).
// leftAfter: the tenants move out at the end of this night; from the next night nobody answers.

window.CURTAIN_COLORS = {
  red:    { name: "red",    hex: "#7A1C24" },
  blue:   { name: "blue",   hex: "#2A4A66" },
  yellow: { name: "yellow", hex: "#C99A1E" },
  green:  { name: "green",  hex: "#2C5240" },
  purple: { name: "purple", hex: "#552A5E" },
  orange: { name: "orange", hex: "#C0561A" },
  ash:    { name: "ash",    hex: "#B9B6AC" }
};

// What a door shows when its tenants have moved out: the empty room.
window.EMPTY_FLAT = { image: "resimler/web/bos-daire.jpg", faceX: 58 };

// How each night behaves.
// clue: what picks the right window at the slip's hour. "colour": among the flats with the
//   item's curtain colour only the owner is lit; "floor": of the two windows on the slip's
//   floor only the owner is lit (all curtains look the same).
// outages: lit windows now and then cut out for a moment and come back; outageGap: the wait
//   between two outages, in ms (from, to).
// thanksInReward: the tenant's reward statement of that night speaks for them, so their
//   general "accept" line (dialogues.js) is not said before it.
window.NIGHT_RULES = {
  1: { clue: "colour", outages: false, thanksInReward: false },
  2: { clue: "colour", outages: true, outageGap: [2500, 7000], thanksInReward: true },
  3: { clue: "floor", outages: true, outageGap: [1500, 4500], thanksInReward: true }
};

window.FLATS = [
  {
    id: 1, floor: 0, column: "left", faceX: 53,
    rect: { x: 34.4, y: 65.4, w: 8.8, h: 11.3 },
    nights: {
      1: { curtain: "red", lights: [["18:30", "22:00"], ["03:00", "05:00"]] },
      2: { curtain: "purple", lights: [["19:00", "23:30"]] },
      3: { curtain: "ash", lights: [["23:00", "05:00"]] }
    }
  },
  {
    id: 2, floor: 0, column: "right", faceX: 54,
    rect: { x: 56.9, y: 65.4, w: 8.7, h: 11.3 },
    nights: {
      1: { curtain: "blue", lights: [["19:00", "00:30"]] },
      2: { curtain: "green", lights: [["18:30", "22:30"]] },
      3: { curtain: "ash", lights: [["19:00", "00:30"]] }
    }
  },
  {
    id: 3, floor: 1, column: "left", faceX: 46,
    rect: { x: 34.4, y: 41.4, w: 8.8, h: 11.2 },
    nights: {
      1: { curtain: "yellow", lights: [["20:00", "23:00"], ["01:30", "04:00"]] },
      2: { curtain: "orange", lights: [["19:30", "00:30"], ["04:00", "05:30"]] },
      3: { curtain: "ash", lights: [["20:30", "23:30"]] }
    }
  },
  {
    id: 4, floor: 1, column: "right", faceX: 54, leftAfter: 2,
    rect: { x: 56.9, y: 41.4, w: 8.7, h: 11.2 },
    nights: {
      1: { curtain: "green", lights: [["21:00", "02:00"]] },
      2: { curtain: "green", lights: [["21:00", "03:00"]] },
      3: { curtain: "ash", lights: [["22:30", "04:00"]] } // empty since Night 2, lit all the same
    }
  },
  {
    id: 5, floor: 2, column: "left", faceX: 54,
    rect: { x: 34.4, y: 17.6, w: 8.8, h: 11.4 },
    nights: {
      1: { curtain: "purple", lights: [] },
      2: { curtain: "purple", lights: [["22:30", "04:30"]] },
      3: { curtain: "ash", lights: [["21:00", "02:00"]] }
    }
  },
  {
    id: 6, floor: 2, column: "right", faceX: 48, leftAfter: 2,
    rect: { x: 56.9, y: 17.6, w: 8.7, h: 11.4 },
    nights: {
      1: { curtain: "orange", lights: [] },
      2: { curtain: "orange", lights: [["23:00", "05:00"]] },
      3: { curtain: "ash", lights: [["00:00", "05:00"]] } // empty since Night 2, lit all the same
    }
  }
];
