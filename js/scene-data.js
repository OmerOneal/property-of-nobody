/* Scene texts for the prologue and night intros.
   Written by hand. The scene engine reads this file and must not change the wording.
   image = file name in resimler/web without the .jpg extension.
   video = optional file name in videolar without the .mp4 extension (muted, with the image as a still fallback). */
window.SCENES = {
  prolog: {
    video: "prolog",
    panels: [
      {
        image: "prolog-cephe",
        lines: [
          "Zeytin Apartments has six flats and one caretaker.",
          "The caretaker keeps a ledger. The ledger keeps the building."
        ]
      },
      {
        image: "prolog-lobi",
        lines: [
          "Every night, things are left in the lobby.",
          "Nobody saw who left them."
        ]
      },
      {
        image: "prolog-arka",
        lines: [
          "Return each thing to its door before morning.",
          "The building is listening."
        ]
      }
    ],
    button: "Start the shift"
  },

  nightIntro: {
    1: {
      image: "lobi",
      title: "Night 1",
      lines: [
        "Four things wait in the box.",
        "Read each slip. Find the lit window."
      ]
    },
    2: {
      image: "cephe-gece",
      title: "Night 2",
      lines: [
        "The windows flicker tonight.",
        "Some lights go out before you can read them. Mind the hour."
      ]
    },
    3: {
      image: "bos-daire",
      title: "Night 3",
      lines: [
        "The curtains have turned to ash. Colours will not help you.",
        "Count the floors instead. Some windows burn above empty rooms."
      ]
    },
    button: "Begin the night"
  }
};
