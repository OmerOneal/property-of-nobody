// All visible text in the game lives here.
window.TEXTS = {
  pageTitle: "Property of Nobody",
  brand: "Property of Nobody",

  // top bar
  navLobby: "Lobby",
  navBuilding: "Facade",
  navCasebook: "Casebook",

  // building
  buildingName: "Zeytin Apartments",
  nightLabel: "Night {n}",
  timeLabel: "Time of night",
  timeHint: "Slide to pass the hours",
  timeStart: "18:00",
  timeMid: "00:00",
  timeEnd: "06:00",
  flatLabel: "Flat {n}",
  windowLit: "light on",
  windowDark: "dark",
  facadeAlt: "The facade of Zeytin Apartments",

  // lobby
  lobbyTitle: "The Lobby",
  lobbyAlt: "The lobby of Zeytin Apartments at night",
  boxTitle: "Lost property box",
  boxHint: "Nobody saw who left these here. Choose one to inspect.",
  boxEmpty: "The box is empty.",
  itemUnread: "Slip unread",
  itemRead: "Slip read",
  itemKept: "Kept in the box",
  itemLocked: "Not yet",
  itemLockedAria: "{item}. Not yet.",
  keptNotice: "The {item} stays in the box.",

  // inspection
  inspectHintPointer: "Move the glass over the repair slip.",
  inspectHintTouch: "Touch and drag the glass over the repair slip.",
  inspectHintKeys: "Arrow keys move the glass.",
  inspectBack: "Put it back in the box",
  inspectStageLabel: "{item}. Move the magnifying glass to read the slip.",

  inspectTake: "Take it to the building",
  inspectKeep: "Keep it in the box",
  inspectLight: "Light the lantern",

  // carrying and delivering
  inHand: "In hand: {item}. Find its window.",
  handsEmpty: "Nothing in hand.",
  itemInHand: "In hand",
  deliverOk: "Flat {n} takes the {item} without a word. The door closes.",
  deliverWrong: "Nobody at Flat {n} claims the {item}.",
  nightReset: "Three wrong doors. The building has seen enough. The night starts again.",
  watchLabel: "The building is watching",
  watchAria: "The building is watching: {n} of {max} wrong deliveries",

  // the door
  doorFlat: "Flat {n}",
  doorNobody: "Nobody answers.",
  doorHint: "Choose with a click, or press its number.",
  doorSkip: "Click, or press Space, to hear the rest at once.",
  doorPortraitAlt: "{name}, through the gap of a chained door",
  doorClosedAlt: "A closed door",
  doorEmptyAlt: "An empty flat. A bulb hangs from the ceiling, and nobody is home.",

  // night summary
  summaryTitle: "Morning",
  summaryNight: "Night {n} is over.",
  summaryDelivered: "Items delivered: {n} of {total}",
  summaryMistakes: "Wrong deliveries: {n}",
  summaryContinue: "Continue",
  summaryNotReady: "Night {n} is not ready yet.",
  // a line on the morning screen when tenants move out at the end of that night
  summaryDepartures: {
    2: "The Demirs and Mr. Sabri have left Zeytin Apartments."
  },
  summaryAlt: "Zeytin Apartments at dawn, seen from the side",

  // accusation and endings (their story text is in endings.js)
  accuseFlat: "Flat {n}",
  accuseCount: "{n} of 3 chosen",
  accuseNoEvidence: "The casebook holds no evidence.",
  endingNext: "Continue",
  endingSkip: "Click, or press Space, to read the rest at once.",

  // title screen
  titleName: "Property of Nobody",
  titleTagline: "A night caretaker's ledger.",
  titleBegin: "Begin",
  titleSkip: "Skip the prologue",

  // sound
  soundButton: "Sound",
  soundTitleOff: "Sound: off",
  soundTitleOn: "Sound: on",

  // scenes (their story text is in scene-data.js)
  sceneNext: "Continue",
  sceneSkip: "Click, or press Space, to read the rest at once.",

  // casebook
  casebookTitle: "Casebook",
  casebookClose: "Close",
  cbCurtains: "Curtains",
  cbLights: "Lights seen",
  cbItems: "Items",
  cbStatements: "Statements",
  cbEvidence: "Evidence",
  cbEmpty: "Nothing noted yet.",
  cbCurtainLine: "Flat {n}: {color} curtains",
  cbDelivered: "Delivered to Flat {n}",
  cbInHand: "In hand",
  cbKept: "Kept in the box",
  cbFromSlip: "Repair slip: {item}",
  cbContradictions: "Contradictions",
  cbContradictionTag: "Contradiction",
  cbFrom: "{name}, Flat {n}",
  evidence: {
    bell: "The bell that rang all night",
    noleave: "Nobody saw Mr. Feyyaz leave",
    key: "The cellar key",
    clock: "The stopped clock",
    lantern: "The lantern",
    ledger: "The ledger"
  }
};
