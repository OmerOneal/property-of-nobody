// Developer shortcuts, not part of the game. Without them the game is unchanged.
//
// index.html?night=2 starts on that night. Earlier nights count as finished: their items
// delivered to their owners, their slips read, and every door statement of those nights
// (with its evidence, and the evidence of their slips) written in the casebook.
// Strikes and the total of wrong deliveries start at 0.
//
// index.html?ending=truth|wrong|silence also finishes Night 3 the same way and opens the
// ledger at once, with a name and three cards already chosen for that ending (silence: none;
// press Close the ledger). &mistakes=N sets the total of wrong deliveries, to see the other
// closing paragraphs (from ENDINGS.SILENCE_AT on, the ledger stays shut).
(function () {
  "use strict";

  var q = window.location.search;
  var m = /[?&]night=(\d+)/.exec(q);
  var end = /[?&]ending=(truth|wrong|silence)\b/.exec(q);
  if (!m && !end) return;

  var G = window.GAME, S = G.state;
  var last = Math.max.apply(null, window.ITEMS.map(function (it) { return it.night; }));
  var n = end ? last : Math.min(parseInt(m[1], 10), last);
  if (!(n > 1)) return;

  // one night as if it was played through: the slips (read, with their evidence), the
  // deliveries, then every statement of that night, flat by flat
  function finish(k) {
    G.itemsForNight(k).forEach(function (it) {
      S.read[it.id] = true;
      G.emit("item-read", it); // a slip's evidence goes to the casebook
      if (typeof it.owner === "number") S.delivered[it.id] = it.owner;
      else if (it.keep) S.kept[it.id] = true;
    });
    Object.keys(window.DIALOGUES).forEach(function (flat) {
      (window.DIALOGUES[flat].statements || []).forEach(function (st) {
        if (st.night === k) G.hear(Number(flat), st);
      });
    });
  }

  for (var k = 1; k < n; k++) finish(k);

  G.startNight(n); // moves those deliveries to the record, empties strikes and the hand
  S.mistakes = 0;
  if (!end) {
    if (window.console) console.info("[dev] started on Night " + n + " (?night=" + m[1] + ")");
    return;
  }

  // ?ending: Night 3 is played through too, and the lantern is lit
  finish(n);
  var mm = /[?&]mistakes=(\d+)/.exec(q);
  if (mm) S.mistakes = parseInt(mm[1], 10);

  var E = window.ENDINGS;
  var have = S.evidence.map(function (e) { return e.key; });
  var proof = E.PROOF.filter(function (key) { return have.indexOf(key) >= 0; }).slice(0, 3);
  var weak = have.filter(function (key, i) { return have.indexOf(key) === i; }).slice(0, 3);
  var preset = { truth: ["caretaker", proof], wrong: ["cemil", weak], silence: [null, []] }[end[1]];

  // after the page has shown the lobby (the last script of index.html)
  function light() {
    G.emit("lantern-lit", G.itemsForNight(n).filter(function (it) { return it.last; })[0]);
    G.presetAccusation(preset[0], preset[1]);
    if (window.console) console.info("[dev] ledger open for '" + end[1] + "' (mistakes " + S.mistakes + ")");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", light);
  else setTimeout(light, 0);
})();
