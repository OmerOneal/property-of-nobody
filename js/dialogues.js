// Door conversations. All text is English.
// Tenants never say "you" to the caretaker before Night 3; they use "Caretaker" as a title.
// ask: "item" | "neighbours" | "flat7" | "reward" (reward opens after a correct delivery).
// voice: optional inner-voice line (DUTY, DREAD, TALLY, HOUSE).
// evidence: bell | noleave | key | clock | lantern | ledger.
// contradicts: id of another statement this one conflicts with.

window.DIALOGUE_UI = {
  ask: {
    item: "Ask about the item",
    neighbours: "Ask about the neighbours",
    flat7: "Ask about Flat 7"
  },
  deliver: "Hand it over",
  leave: "Leave the door",
  voices: {
    DUTY: "DUTY",
    DREAD: "DREAD",
    TALLY: "TALLY",
    HOUSE: "HOUSE"
  }
};

window.DIALOGUES = {
  // ---------- Flat 1: Mrs. Hatice (red), repeats the last word ----------
  1: {
    name: "Mrs. Hatice",
    portrait: "resimler/web/portre-hatice.jpg",
    greeting: "Good evening, Caretaker. It is very late for calling. Calling.",
    refuse: "That is not mine, Caretaker. Not mine. Kindly stop knocking. Knocking.",
    accept: "My umbrella! Mended, I see. Mended. He did lovely work. Work.",
    statements: [
      {
        id: "h1_item", ask: "item", night: 1,
        text: "I gave it to Mr. Feyyaz to mend. The rib. He mends everything. Everything.",
        voice: { who: "TALLY", text: "One rib. One winter. One man who is no longer here to ask." }
      },
      {
        id: "h1_neigh", ask: "neighbours", night: 1,
        text: "The young one on the first floor writes everything down. Down. The couple beside her quarrel. Quarrel. And Mr. Cemil sleeps by day, and not at night. Night.",
        voice: { who: "DUTY", text: "Rule 2: residents are not to be gossiped about. Note it anyway." }
      },
      {
        id: "h1_flat7", ask: "flat7", night: 1,
        text: "Mr. Feyyaz moved away. So we were told. Told. I did not see a van, Caretaker. Not one. Nor a box. Box.",
        evidence: "noleave",
        voice: { who: "DREAD", text: "Do not ask who told them." }
      },
      {
        id: "h1_gift", ask: "reward", night: 1,
        text: "The Caretaker has always been kind. The night the lights failed, I opened my door. Door. The lobby lamp was out, and the lodge door was shut. Shut. I thought, the Caretaker will see to it. See to it.",
        voice: { who: "HOUSE", text: "the lodge door. the lodge door. the lodge door." }
      }
    ]
  },

  // ---------- Flat 2: Mr. Cemil (blue), answers with questions ----------
  2: {
    name: "Mr. Cemil",
    portrait: "resimler/web/portre-cemil.jpg",
    greeting: "Who's knocking at this hour? Doesn't the Caretaker know I leave at ten?",
    refuse: "Is that mine? Does it look like mine to anyone?",
    accept: "My keys? Where were they hiding? Does it matter?",
    statements: [
      {
        id: "c1_item", ask: "item", night: 1,
        text: "That ring? Who else leaves keys with a tinkerer? Wasn't it only a spare I wanted? Why else?",
        voice: { who: "TALLY", text: "Five keys on his ring. Six on yours. You counted once. You stopped." }
      },
      {
        id: "c1_neigh", ask: "neighbours", night: 1,
        text: "The old lady downstairs? Doesn't she repeat everything she says? And the student, doesn't she count everything? Who sleeps in this building anyway?",
        voice: { who: "DUTY", text: "Rule 5: a tenant who does not sleep is a tenant who is awake. Remember that." }
      },
      {
        id: "c1_flat7", ask: "flat7", night: 1,
        text: "Feyyaz? Left, didn't he? And who saw him go? Wasn't it the Caretaker who said so?",
        evidence: "noleave",
        voice: { who: "DREAD", text: "Say it. Say you said it. No. Don't." }
      },
      {
        id: "c1_gift", ask: "reward", night: 1,
        text: "The cellar door. Locked, wasn't it? Since that winter? Who locks a cellar? Who holds the key?",
        evidence: "key",
        voice: { who: "HOUSE", text: "the key is warm. the key has always been warm." }
      }
    ]
  },

  // ---------- Flat 3: Nermin (yellow), whispers and counts ----------
  3: {
    name: "Nermin",
    portrait: "resimler/web/portre-nermin.jpg",
    greeting: "shh... it's late. forty-one stairs from the lobby to my door. i counted. who is it?",
    refuse: "not mine... mine has a torn page. page eleven. not this.",
    accept: "my book! the spine... he rebound it. many thanks, caretaker. many thanks.",
    statements: [
      {
        id: "n1_item", ask: "item", night: 1,
        text: "i lent it to mr. feyyaz to rebind. twelve days it took. he said thirteen. i wrote it down.",
        voice: { who: "TALLY", text: "Twelve. She is right. She is always right." }
      },
      {
        id: "n1_neigh", ask: "neighbours", night: 1,
        text: "mrs. hatice: eleven coughs a night. the couple: two doors slam, then three. mr. cemil leaves at ten, back at six. i don't count the old man. he's too loud.",
        voice: { who: "DUTY", text: "Rule 9: a witness who counts is a witness who can be believed." }
      },
      {
        id: "n1_flat7", ask: "flat7", night: 1,
        text: "mr. feyyaz... he was in seven. the back one. i counted his steps every morning. they stopped. i don't remember which day. it's in my notebook... not this page.",
        voice: { who: "DREAD", text: "Which page, Nermin. Which page." }
      },
      {
        id: "n1_gift", ask: "reward", night: 1,
        text: "i wrote it down. the night the lights failed. the bell rang from ten past ten until the morning. i counted the rings... then i stopped counting. i'm sorry.",
        evidence: "bell",
        voice: { who: "DUTY", text: "Rule 6: the bell is answered. Always." }
      }
    ]
  },

  // ---------- Flat 4: the Demirs (green), two voices, contradicting ----------
  4: {
    name: "The Demirs",
    portrait: "resimler/web/portre-demir.jpg",
    greeting: "KADIR: Who is it? AYSEL: It's the Caretaker, Kadir, who else rings at this hour? KADIR: I didn't ask you.",
    refuse: "KADIR: Not ours. AYSEL: Not ours, but it would have been nice. KADIR: Aysel.",
    accept: "AYSEL: Our lid! KADIR: Our lid, finally. AYSEL: Four months. KADIR: Six.",
    statements: [
      {
        id: "d1_item", ask: "item", night: 1,
        text: "AYSEL: It's the pot lid, he fixed the handle. KADIR: I fixed the handle. AYSEL: You broke it, Feyyaz fixed it.",
        voice: { who: "TALLY", text: "Two customers, one lid, one signature. Both are lying about the price." }
      },
      {
        id: "d1_neigh", ask: "neighbours", night: 1,
        text: "KADIR: The old woman downstairs hears everything. AYSEL: She hears nothing, it's the student who hears everything. KADIR: Neither of them sleeps.",
        voice: { who: "DUTY", text: "Rule 12: noise complaints are filed in writing. Nobody has written." }
      },
      {
        id: "d1_flat7", ask: "flat7", night: 1,
        text: "KADIR: He left in autumn. Quietly. AYSEL: Why do you always say quietly? KADIR: Because he left quietly.",
        voice: { who: "DREAD", text: "Autumn. Remember that it was autumn." }
      },
      {
        id: "d1_gift", ask: "reward", night: 1,
        text: "AYSEL: It was winter. The night it went dark. KADIR: Aysel. AYSEL: We took his radio, Caretaker. Borrowed. The door of seven stood open that morning. KADIR: Until the lock went on. AYSEL: Kadir!",
        contradicts: "d1_flat7",
        voice: { who: "HOUSE", text: "the lock went on. the lock went on." }
      }
    ]
  },

  // ---------- Flat 5: Mrs. Perihan (purple) and Elif ----------
  5: {
    name: "Mrs. Perihan",
    portrait: "resimler/web/portre-perihan.jpg",
    greeting: "PERIHAN: Yes? ELIF: Grandma, it's the Caretaker! PERIHAN: Elif. Back inside.",
    refuse: "PERIHAN: No. ELIF: Is it the bunny? PERIHAN: No.",
    accept: "PERIHAN: Much obliged, Caretaker. ELIF: Bunny! PERIHAN: Elif!",
    statements: []
  },

  // ---------- Flat 6: Mr. Sabri (orange), almost deaf ----------
  6: {
    name: "Mr. Sabri",
    portrait: "resimler/web/portre-sabri.jpg",
    greeting: "WHAT? WHO'S THERE? SPEAK UP, CARETAKER! I HAVE EARS, THEY JUST DON'T WORK!",
    refuse: "NOT MINE! I'D KNOW IT! I KNOW EVERYTHING I OWN!",
    accept: "THAT'S MINE! ABOUT TIME! I'LL TELL THE WHOLE HOUSE!",
    statements: []
  }
};

// =====================================================================
// Night 2 statements. Added to the flats above; the game picks by `night`.
// Flats 1, 4, 5, 6 have an item tonight (all four asks). Flats 2 and 3 have no item:
// they only answer "neighbours" and "flat7".
// New evidence: bell (Demirs, Elif), noleave (Sabri), lantern (Cemil).
// Contradictions: s2_gift vs h1_flat7, h2_gift vs c2_flat7.
// =====================================================================
(function () {
  "use strict";
  var more = {
    // ----- Flat 1: Mrs. Hatice, repeats the last word -----
    1: [
      {
        id: "h2_item", ask: "item", night: 2,
        text: "My scarf. Scarf. Mr. Feyyaz darned it by hand. Hand. He said the moths had good taste. Taste.",
        voice: { who: "TALLY", text: "Four items last night. Four tonight. Eight jobs. One mender." }
      },
      {
        id: "h2_neigh", ask: "neighbours", night: 2,
        text: "The child upstairs sits up late. Late. Her grandmother lets her. Lets her. And Mr. Sabri shouts at the radiator. Radiator.",
        voice: { who: "DUTY", text: "Rule 14: the radiator is not to be shouted at." }
      },
      {
        id: "h2_flat7", ask: "flat7", night: 2,
        text: "There was a mat outside seven. Seven. Now there is none. None. Who takes a mat from a man who has moved away? Away?",
        voice: { who: "DREAD", text: "Do not look at the floor outside seven. There is no mat." }
      },
      {
        id: "h2_gift", ask: "reward", night: 2,
        text: "Much obliged, Caretaker. Caretaker. If anyone asks, the Caretaker was asleep. Asleep. That is what we agreed. Agreed.",
        contradicts: "c2_flat7",
        voice: { who: "HOUSE", text: "agreed. agreed. agreed." }
      }
    ],

    // ----- Flat 2: Mr. Cemil, questions only (no item tonight) -----
    2: [
      {
        id: "c2_neigh", ask: "neighbours", night: 2,
        text: "The Demirs? Aren't they packing? And the purple girl, doesn't she sit by the bell every evening? Who sits by a bell, if not someone waiting?",
        voice: { who: "TALLY", text: "Eleven minutes at the bell. Ten past ten, a long time ago." }
      },
      {
        id: "c2_flat7", ask: "flat7", night: 2,
        text: "Feyyaz? Wasn't the lobby dark that night? Wasn't the lantern standing on the floor, unlit? Wasn't the Caretaker awake, right beside it? Isn't that what I saw, coming home?",
        evidence: "lantern",
        voice: { who: "DREAD", text: "Awake. Beside it. Do not." }
      }
    ],

    // ----- Flat 3: Nermin, whispers and counts (no item tonight) -----
    3: [
      {
        id: "n2_neigh", ask: "neighbours", night: 2,
        text: "mr. sabri: sixty-one shouts a night. the demirs: two suitcases, one more than yesterday. the purple girl: eleven minutes at the bell, every evening. i don't know why she counts it too.",
        voice: { who: "DUTY", text: "Rule 11: a counted bell is an answered bell. Rule 11 is wrong." }
      },
      {
        id: "n2_flat7", ask: "flat7", night: 2,
        text: "mr. feyyaz's steps to the lobby: forty. the last morning there were forty-one. one more than usual. i wrote it on page eleven. page eleven is gone.",
        voice: { who: "DREAD", text: "Torn pages. Whose habit is that." }
      }
    ],

    // ----- Flat 4: the Demirs, two voices, contradicting -----
    4: [
      {
        id: "d2_item", ask: "item", night: 2,
        text: "AYSEL: A music box. Four notes. KADIR: Three. AYSEL: Four, then it stops. KADIR: It stops because it is broken. AYSEL: It stops because it is finished.",
        voice: { who: "DREAD", text: "Do not wind it." }
      },
      {
        id: "d2_neigh", ask: "neighbours", night: 2,
        text: "KADIR: The purple flat sends the girl down to the lobby after dark. AYSEL: To look at the bell. KADIR: To play. AYSEL: To look.",
        voice: { who: "DUTY", text: "Rule 8: children are not permitted in the lobby after dark. Rule 8 has never been enforced." }
      },
      {
        id: "d2_flat7", ask: "flat7", night: 2,
        text: "KADIR: We are leaving, Caretaker. AYSEL: Visiting my sister. KADIR: Leaving. AYSEL: Visiting. Nobody asked where Feyyaz went. KADIR: Everybody asked. AYSEL: Nobody asked twice.",
        voice: { who: "TALLY", text: "Two suitcases behind the door. Visiting needs one." }
      },
      {
        id: "d2_gift", ask: "reward", night: 2,
        text: "AYSEL: We heard the bell. KADIR: Aysel. AYSEL: We heard it, Kadir. We turned the radio up. KADIR: His radio. AYSEL: His radio.",
        evidence: "bell",
        voice: { who: "HOUSE", text: "the radio played all night. the bell played over it." }
      }
    ],

    // ----- Flat 5: Mrs. Perihan and Elif -----
    5: [
      {
        id: "p2_item", ask: "item", night: 2,
        text: "PERIHAN: The rabbit. ELIF: His name is Mr. Pockets. PERIHAN: Elif. ELIF: Mr. Feyyaz sewed his ear and gave him a button. PERIHAN: Elif.",
        voice: { who: "TALLY", text: "One button for one ear. Mr. Feyyaz always gave back more than he took." }
      },
      {
        id: "p2_neigh", ask: "neighbours", night: 2,
        text: "PERIHAN: Quiet people. ELIF: The old man shouts. PERIHAN: Quiet people. ELIF: And the girl downstairs counts our footsteps through the ceiling. PERIHAN: Elif!",
        voice: { who: "DUTY", text: "Rule 7: a quiet building is a well-run building. Rule 7 is a comfort." }
      },
      {
        id: "p2_flat7", ask: "flat7", night: 2,
        text: "PERIHAN: He moved. ELIF: He didn't move, his window was on all night. The back one. I saw it from the stairs. PERIHAN: Elif. ELIF: Somebody waved.",
        voice: { who: "DREAD", text: "Someone waved. Do not wave back." }
      },
      {
        id: "p2_gift", ask: "reward", night: 2,
        text: "PERIHAN: Much obliged. ELIF: The bell rang the whole night, Caretaker! I counted on my fingers until I ran out of fingers. PERIHAN: Elif. ELIF: Grandma said stay in bed, so I counted from bed.",
        evidence: "bell",
        voice: { who: "TALLY", text: "Ten fingers. Ten past ten. She is a very good counter." }
      }
    ],

    // ----- Flat 6: Mr. Sabri, shouts, almost deaf -----
    6: [
      {
        id: "s2_item", ask: "item", night: 2,
        text: "GLASSES CASE! I CAN'T HEAR A THING BUT I SEE EVERYTHING! THE HINGE WAS BROKEN! HE FIXED IT WITH A MATCHSTICK!",
        voice: { who: "TALLY", text: "One matchstick. One hinge. Nothing about the price." }
      },
      {
        id: "s2_neigh", ask: "neighbours", night: 2,
        text: "THE COUPLE BELOW SHOUT! I HEAR THEM THROUGH THE FLOOR! THEY'RE PACKING! THE WOMAN WITH THE GIRL, SHE'S QUIET! TOO QUIET! QUIET PEOPLE HEAR EVERYTHING!",
        voice: { who: "DUTY", text: "Rule 10: tenants who pack must notify the Caretaker. Nobody has notified the Caretaker." }
      },
      {
        id: "s2_flat7", ask: "flat7", night: 2,
        text: "FEYYAZ? MOVED! THAT'S WHAT I WAS TOLD! WHO TOLD ME? THE CARETAKER TOLD ME! DID ANYONE SEE HIM GO? NO! WHO CHECKS A CARETAKER?",
        evidence: "noleave",
        voice: { who: "DREAD", text: "Nobody checks the Caretaker. That is the arrangement." }
      },
      {
        id: "s2_gift", ask: "reward", night: 2,
        text: "THAT'S MINE! ABOUT TIME! I DIDN'T HEAR A BELL, THE FLOOR SHOOK! ALL NIGHT! IN THE MORNING THE CARETAKER CARRIED A ROLLED-UP RUG DOWN THE CELLAR STAIRS! OR A MAT! I COULDN'T TELL! I SAID NOTHING! NOBODY ASKED!",
        contradicts: "h1_flat7",
        voice: { who: "HOUSE", text: "the mat. the mat. the mat is in the cellar." }
      }
    ]
  };

  Object.keys(more).forEach(function (flat) {
    var d = window.DIALOGUES[flat];
    d.statements = (d.statements || []).concat(more[flat]);
  });
})();

// =====================================================================
// Night 3 statements. From tonight the tenants say "you" to the Caretaker.
// Flats 2 (clock) and 3 (glove) have items: all four asks. Flats 1 and 5 only answer
// "neighbours" and "flat7". Flats 4 and 6 are empty (Nobody answers).
// Evidence tonight comes from the slips: clock (saat), ledger (cerceve), lantern (fener).
// Contradiction: n3_neigh vs h3_flat7 (Hatice says she never opened her door; she did).
// =====================================================================
(function () {
  "use strict";
  var more = {
    // ----- Flat 1: Mrs. Hatice -----
    1: [
      {
        id: "h3_neigh", ask: "neighbours", night: 3,
        text: "The Demirs left in the night. Night. Mr. Sabri too. Too. You must hear how quiet it is, Caretaker. Quiet.",
        voice: { who: "TALLY", text: "Seven flats. Two empty by the people. One empty by the key." }
      },
      {
        id: "h3_flat7", ask: "flat7", night: 3,
        text: "I never opened my door, Caretaker. Door. I only heard. Heard. And in the morning I saw you lock seven. Seven. Twice. Why twice? Twice?",
        contradicts: "h1_gift",
        voice: { who: "HOUSE", text: "twice. once for the door. once for you." }
      }
    ],

    // ----- Flat 2: Mr. Cemil (clock), questions only -----
    2: [
      {
        id: "c3_item", ask: "item", night: 3,
        text: "The clock? Didn't it stop at ten past ten? Isn't that when the bell began? Did you never wind it?",
        voice: { who: "TALLY", text: "Seven hundred and twenty minutes. Nermin would have counted every one." }
      },
      {
        id: "c3_neigh", ask: "neighbours", night: 3,
        text: "Who is left, besides us? The old lady, the student, the child and her grandmother? And you? Why do you stay, when everyone else wants to leave?",
        voice: { who: "DUTY", text: "Rule 15: the Caretaker is the last to leave. Is that a rule, or a sentence?" }
      },
      {
        id: "c3_flat7", ask: "flat7", night: 3,
        text: "Did you not hear it ring? Weren't you standing right there? Didn't you hold the key, afterwards? Isn't that why it is still warm?",
        voice: { who: "DREAD", text: "Yes. Yes. Yes. Do not answer him." }
      },
      {
        id: "c3_gift", ask: "reward", night: 3,
        text: "Do you know why I leave at ten? Because I could not bear the bell. Did I ever come down and answer it? Did I ever? Isn't that the same as you?",
        voice: { who: "HOUSE", text: "everyone heard. everyone left it. the bell was patient." }
      }
    ],

    // ----- Flat 3: Nermin (glove) -----
    3: [
      {
        id: "n3_item", ask: "item", night: 3,
        text: "it's mine. mr. feyyaz re-lined it. his own hands were cold in winter, but he mended gloves for free. nine pairs, i counted. mine is the tenth.",
        voice: { who: "TALLY", text: "Ten pairs. Eleven, counting the one that never came back." }
      },
      {
        id: "n3_neigh", ask: "neighbours", night: 3,
        text: "mrs. hatice says she never opened her door. she did. click, creak, click. three sounds, every time. even that night. i wrote it down. i wrote everything down.",
        voice: { who: "DUTY", text: "Rule 6: the bell is answered. Who was Rule 6 written for?" }
      },
      {
        id: "n3_flat7", ask: "flat7", night: 3,
        text: "you locked it. ten past six, in the morning. i counted the turns of the key. two. then you went down. then you came up. not the same way you went.",
        voice: { who: "DREAD", text: "Stop. She is counting again." }
      },
      {
        id: "n3_gift", ask: "reward", night: 3,
        text: "page eleven. i wrote: the bell rang until morning. then i wrote: i did nothing. then i tore it out. i'm sorry. i'm sorry. i'm sorry.",
        evidence: "bell",
        voice: { who: "HOUSE", text: "everyone tore a page. the building kept the pages." }
      }
    ],

    // ----- Flat 5: Mrs. Perihan and Elif -----
    5: [
      {
        id: "p3_neigh", ask: "neighbours", night: 3,
        text: "PERIHAN: We are staying. ELIF: Grandma says leaving is for the guilty. PERIHAN: Elif! ELIF: The old man shouts less now. He's gone.",
        voice: { who: "DUTY", text: "Rule 13: guilt is not a reason to stay. It is a reason to answer." }
      },
      {
        id: "p3_flat7", ask: "flat7", night: 3,
        text: "PERIHAN: Enough. ELIF: Grandma. PERIHAN: He was a kind man. ELIF: You waved back, Caretaker. I saw you from the stairs. You waved back at his window. PERIHAN: Elif.",
        voice: { who: "DREAD", text: "You waved back. You waved back." }
      }
    ]
  };

  Object.keys(more).forEach(function (flat) {
    var d = window.DIALOGUES[flat];
    d.statements = (d.statements || []).concat(more[flat]);
  });
})();
