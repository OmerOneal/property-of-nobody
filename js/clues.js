// Repair-slip clues and inner-voice notes for each lost item.
// `slip` is the text revealed under the magnifier (one string per line).
// `note` is the caretaker's inner voice when the item is first inspected.
// Nights 1, 2 and 3 are complete.
// Night 2 slips give the colour AND the hour: two flats share each colour, and at the
// hour on the slip only the owner's window is lit (see NIGHT2_LIGHTS in the plan).
window.CLUES = {
  semsiye: {
    slip: [
      "REPAIR SLIP",
      "Umbrella, black. One rib bent. Mended.",
      "Customer: the red curtains.",
      "Collect when convenient."
    ],
    note: { who: "DUTY", text: "Lost property is logged within one night. Log it." }
  },
  anahtarlik: {
    slip: [
      "REPAIR SLIP",
      "Key ring, five keys. One spare cut: CELLAR.",
      "The original stays with the Caretaker.",
      "Customer: the blue curtains."
    ],
    evidence: "key",
    note: { who: "DREAD", text: "Do not read the word CELLAR twice." }
  },
  kitap: {
    slip: [
      "REPAIR SLIP",
      "Book, spine rebound. Twelve days.",
      "Customer writes in the margins. The yellow curtains.",
      "Pick up after dark."
    ],
    note: { who: "TALLY", text: "Twelve days. Not thirteen. Somebody was counting." }
  },
  "tencere-kapagi": {
    slip: [
      "REPAIR SLIP",
      "Pot lid, handle fixed. Twice.",
      "Two customers, one lid. The green curtains.",
      "They will argue about the price."
    ],
    note: { who: "HOUSE", text: "it wants to go home." }
  }
};

// ---------- Night 2: colour + hour ----------
window.CLUES.atki = {
  slip: [
    "REPAIR SLIP",
    "Scarf, wool. Holes darned.",
    "Customer: the purple curtains.",
    "Collect at half past eight."
  ],
  note: { who: "DUTY", text: "Two flats, one colour. Rule 3: when in doubt, check the hour." }
};
window.CLUES.tavsan = {
  slip: [
    "REPAIR SLIP",
    "Toy rabbit. Ear restitched.",
    "Customer: the purple curtains.",
    "Two in the morning."
  ],
  note: { who: "DREAD", text: "Someone small is still awake for this." }
};
window.CLUES["gozluk-kutusu"] = {
  slip: [
    "REPAIR SLIP",
    "Spectacle case. Hinge mended.",
    "Customer: the orange curtains.",
    "Nearly deaf. Three in the morning."
  ],
  note: { who: "TALLY", text: "Two orange windows. One lit at three. Count them again." }
};
window.CLUES["muzik-kutusu"] = {
  slip: [
    "REPAIR SLIP",
    "Music box. Plays four notes.",
    "Customer: the green curtains.",
    "Half past midnight."
  ],
  note: { who: "HOUSE", text: "four notes. then the stop. the stop is the song." }
};

// ---------- Night 3: floor + hour (all curtains the same colour) ----------
// evidence: set when reading the slip adds a clue to the casebook.
window.CLUES.saat = {
  slip: [
    "REPAIR SLIP",
    "Alarm clock, mainspring mended.",
    "Ground floor. Ten past ten.",
    "Stopped. Never wound again."
  ],
  evidence: "clock",
  note: { who: "TALLY", text: "Ten past ten. Twelve hours of bell. Seven hundred and twenty minutes." }
};
window.CLUES.eldiven = {
  slip: [
    "REPAIR SLIP",
    "Left glove, lining mended.",
    "First floor. Half past nine.",
    "The right one never came."
  ],
  note: { who: "HOUSE", text: "a glove keeps the shape of the hand." }
};
window.CLUES.cerceve = {
  slip: [
    "REPAIR SLIP",
    "Picture frame. Customer: none.",
    "Behind the backing: a ledger page.",
    "The hand is the Caretaker's."
  ],
  evidence: "ledger",
  note: { who: "DUTY", text: "Rule 1: nothing is torn from the ledger. Rule 1." }
};
window.CLUES.fener = {
  slip: [
    "REPAIR SLIP",
    "Lantern, wick replaced.",
    "Customer: the Caretaker.",
    "Never lit. Collect when ready."
  ],
  evidence: "lantern",
  note: { who: "DREAD", text: "It is yours. It was always yours. Light it." }
};
