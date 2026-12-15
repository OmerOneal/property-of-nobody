// Accusation screen and the three endings. All text is English.
// The game logic (js/accusation.js) reads this data; no story text lives in the logic.
//
// Evidence keys: bell, noleave, key, clock, lantern, ledger.
// PROOF = evidence that points at the Caretaker himself. bell and clock only prove that the
// night happened; they are plausible but wrong cards for an accusation of the Caretaker.
//
// Outcome rules (see accuse() in the logic):
//   truth   : suspect "caretaker" AND all three chosen cards are in PROOF
//   wrong   : any other accusation (a tenant, the building, or the caretaker with weak proof)
//   silence : no accusation (the player closes the ledger) OR total mistakes >= SILENCE_AT

window.ENDINGS = {
  SILENCE_AT: 9,

  accusation: {
    title: "The Ledger Is Open",
    intro: "Name one. Then lay down three proofs.",
    suspectsLabel: "Who is to blame for that night?",
    proofLabel: "Choose three proofs from the casebook.",
    needThree: "Three proofs are needed.",
    accuse: "Accuse",
    closeLedger: "Close the ledger",
    suspects: [
      { id: "hatice",    flat: 1, label: "Mrs. Hatice" },
      { id: "cemil",     flat: 2, label: "Mr. Cemil" },
      { id: "nermin",    flat: 3, label: "Nermin" },
      { id: "demir",     flat: 4, label: "The Demirs" },
      { id: "perihan",   flat: 5, label: "Mrs. Perihan" },
      { id: "sabri",     flat: 6, label: "Mr. Sabri" },
      { id: "caretaker", flat: null, label: "The Caretaker" },
      { id: "building",  flat: null, label: "The building" }
    ]
  },

  // Evidence card titles are in the casebook; this is only the accusation's own grouping.
  PROOF: ["key", "lantern", "ledger", "noleave"],

  // ---------------- truth: The Night Shift Ends ----------------
  truth: {
    title: "The Night Shift Ends",
    // replay panels (step 7 adds video and sound; step 6 shows them as text on the image)
    panels: [
      {
        image: "resimler/web/final-zil.jpg",
        lines: [
          "Three winters ago the lights failed. At ten past ten the bell began.",
          "A man named Feyyaz rang it until morning.",
          "The Caretaker heard every ring. He stayed behind a closed door, beside a lantern he did not light."
        ]
      },
      {
        image: "resimler/web/final-bodrum.jpg",
        lines: [
          "In the morning he locked seven. He locked the cellar. He tore one page from the ledger.",
          "He told everyone that Mr. Feyyaz had moved away. Then he forgot. Or the building let him.",
          "Tonight the cellar door stands open. Warm light climbs the stairs. The lantern is lit."
        ]
      }
    ],
    finale: {
      image: "resimler/web/sabah.jpg",
      lines: [
        "The windows go out, one by one.",
        "Morning comes. Nobody answers the bell, because nobody is ringing it.",
        "The night shift is over."
      ]
    },
    // last paragraph, by total wrong deliveries over the three nights
    byMistakes: [
      { upTo: 0, text: "Every lost thing found its door. The building has nothing left to return." },
      { upTo: 3, text: "A few doors were knocked in vain. The building forgave them, as it forgave the rest." },
      { upTo: 99, text: "Many doors were knocked in vain. The building watched every one, and still let the Caretaker through." }
    ],
    again: "Begin again"
  },

  // ---------------- wrong: Another Night ----------------
  wrong: {
    title: "Another Night",
    image: "resimler/web/saat.jpg",
    // {name} = suspect label, {flat} = flat number
    tenant: [
      "The ledger strikes out {name}. By morning Flat {flat} is an empty room, and nobody remembers who lived there.",
      "The lobby is dark. The bell rings. It is ten past ten.",
      "It is Night 1."
    ],
    building: [
      "The building has no name to strike out. The walls remember, and say nothing.",
      "The lobby is dark. The bell rings. It is ten past ten.",
      "It is Night 1."
    ],
    weakProof: [
      "The Caretaker is named, but the proof is thin. The cellar stays locked.",
      "The lobby is dark. The bell rings. It is ten past ten.",
      "It is Night 1."
    ],
    byMistakes: [
      { upTo: 0, text: "Not one door was knocked in vain. It made no difference." },
      { upTo: 3, text: "A few doors were knocked in vain. They will be knocked again." },
      { upTo: 99, text: "Many doors were knocked in vain. The building has begun to count them." }
    ],
    again: "Begin again"
  },

  // ---------------- silence: Property of Nobody ----------------
  silence: {
    title: "Property of Nobody",
    image: "resimler/web/lobi.jpg",
    lines: [
      "No name is written. The ledger closes.",
      "The box is shut. One frame remains in it, behind its broken glass.",
      "By morning the lobby is full again."
    ],
    forced: "The building will not let the ledger open.",
    byMistakes: [
      { upTo: 3, text: "Nobody was blamed. Nobody was forgiven." },
      { upTo: 99, text: "So many doors were knocked in vain that the building stopped answering." }
    ],
    again: "Begin again"
  }
};
