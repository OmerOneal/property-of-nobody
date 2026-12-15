// Night rules: carrying an item, delivering it, wrong deliveries and the end of the night.
// All delivery decisions go through GAME.deliver(itemId, flat); screens only call it
// and react to the events it sends.
//
// Events: carry (itemId|null), delivered (item, flat), mistake (item, flat, strikes),
//         night-reset (), night-complete (night), night-start (night), statement-heard (record),
//         kept (item), evidence-added (record), game-restart ()
(function () {
  "use strict";

  var G = window.GAME;
  var S = G.state;

  // S.kept: items that belong to nobody and were kept in the box (itemId -> true)
  S.kept = {};

  // an item is done when it was delivered, or kept in the box
  G.isDone = function (it) { return !!(S.delivered[it.id] || S.kept[it.id]); };

  // items of tonight that are not done yet
  G.remaining = function () {
    return G.itemsForNight(G.night).filter(function (it) { return !G.isDone(it); });
  };

  // the night's last item stays locked in the box until every other item is done
  G.isLocked = function (it) {
    if (!it.last) return false;
    return G.itemsForNight(it.night).some(function (o) { return o !== it && !G.isDone(o); });
  };

  // an item for no flat: the right move is to keep it in the box (it counts as done)
  G.keep = function (itemId) {
    var item = G.itemById(itemId);
    if (!item || !item.keep || item.night !== G.night) return false;
    S.kept[item.id] = true;
    if (S.carrying === item.id) S.carrying = null;
    G.emit("kept", item);
    G.emit("carry", S.carrying);
    return true;
  };

  // take an item from the box (or put it back with null)
  G.carry = function (itemId) {
    // taking a kept item out of the box undoes keeping it (carrying it to a door is wrong)
    if (itemId && S.kept && S.kept[itemId]) delete S.kept[itemId];
    S.carrying = itemId || null;
    G.emit("carry", S.carrying);
  };

  // The one place where a delivery is judged.
  // Returns { ok, reason, item, flat, strikes, reset, complete }.
  G.deliver = function (itemId, flat) {
    var item = G.itemById(itemId);
    if (!item || item.night !== G.night) return { ok: false, reason: "unknown" };
    if (G.isDone(item)) return { ok: false, reason: "already", item: item };

    if (item.owner === flat) {
      S.delivered[item.id] = flat;
      if (S.carrying === item.id) S.carrying = null;
      var complete = G.remaining().length === 0;
      G.emit("delivered", item, flat);
      G.emit("carry", S.carrying);
      if (complete) G.emit("night-complete", G.night);
      return { ok: true, item: item, flat: flat, strikes: S.strikes, complete: complete };
    }

    S.strikes += 1;
    S.mistakes += 1;
    var reset = S.strikes >= G.MAX_STRIKES;
    G.emit("mistake", item, flat, S.strikes);
    if (reset) G.resetNight();
    return { ok: false, reason: "wrong", item: item, flat: flat, strikes: S.strikes, reset: reset };
  };

  // Too many wrong doors: tonight's deliveries are undone. Slips already read stay read,
  // and the count of all wrong deliveries (S.mistakes) is kept for the summary and endings.
  G.resetNight = function () {
    G.itemsForNight(G.night).forEach(function (it) { delete S.delivered[it.id]; delete S.kept[it.id]; });
    S.carrying = null;
    S.strikes = 0;
    G.emit("night-reset");
    G.emit("carry", null);
  };

  // ---------- the next night ----------
  // Tonight's deliveries and strikes start from nothing. Slips read, statements heard and the
  // count of all wrong deliveries (S.mistakes) are kept. Earlier deliveries are kept in
  // S.past (itemId -> flat) for the casebook.
  S.past = {};
  G.startNight = function (n) {
    Object.keys(S.delivered).forEach(function (id) { S.past[id] = S.delivered[id]; });
    G.night = n;
    S.delivered = {};
    S.strikes = 0;
    S.carrying = null;
    G.emit("night-start", n);
    G.emit("carry", null);
  };

  // ---------- begin again ----------
  // Everything the caretaker knew is forgotten: slips, deliveries, kept items, statements,
  // evidence and the count of wrong deliveries. Night 1 starts, without a page reload.
  G.restart = function () {
    function empty(o) { Object.keys(o).forEach(function (k) { delete o[k]; }); }
    [S.read, S.delivered, S.kept, S.past, S.heard].forEach(empty);
    S.heardOrder.length = 0;
    S.evidence.length = 0;
    S.carrying = null;
    S.strikes = 0;
    S.mistakes = 0;
    G.emit("game-restart");
    G.startNight(1);
  };

  // tenants who moved out at the end of an earlier night
  G.hasLeft = function (flat) {
    var f = G.flatById(flat);
    return !!(f && f.leftAfter && G.night > f.leftAfter);
  };

  // ---------- statements heard at the doors ----------
  // S.heard: statement id -> { id, flat, name, text, evidence, contradicts }, S.heardOrder keeps the order.
  // Statements stay known when a night restarts, like slips that were read.
  S.heard = {};
  S.heardOrder = [];

  // the tenant behind a door; null when nobody answers (no entry, or nothing to say tonight)
  G.tenantAt = function (flat) {
    var d = window.DIALOGUES && window.DIALOGUES[flat];
    if (!d || G.hasLeft(flat)) return null;
    var tonight = (d.statements || []).filter(function (s) { return s.night === G.night; });
    return tonight.length ? d : null;
  };
  G.statementFor = function (flat, ask) {
    var d = window.DIALOGUES && window.DIALOGUES[flat];
    if (!d) return null;
    return (d.statements || []).filter(function (s) { return s.night === G.night && s.ask === ask; })[0] || null;
  };

  G.hear = function (flat, st) {
    if (!st || S.heard[st.id]) return false;
    var d = window.DIALOGUES[flat];
    S.heard[st.id] = { id: st.id, flat: flat, name: d.name, text: st.text,
      evidence: st.evidence || null, contradicts: st.contradicts || null };
    S.heardOrder.push(st.id);
    G.emit("statement-heard", S.heard[st.id]);
    if (st.evidence) addEvidence({ key: st.evidence, kind: "statement", id: st.id });
    return true;
  };

  // ---------- evidence ----------
  // S.evidence: everything that pointed somewhere, in the order it was found. From a
  // statement: { key, kind: "statement", id }; from a repair slip (clues.js evidence):
  // { key, kind: "slip", item }.
  S.evidence = [];
  function addEvidence(rec) {
    S.evidence.push(rec);
    G.emit("evidence-added", rec);
  }
  // reading a slip that carries evidence puts it in the casebook, once
  G.on("item-read", function (item) {
    var c = window.CLUES && window.CLUES[item.id];
    if (!c || !c.evidence) return;
    var known = S.evidence.some(function (e) { return e.kind === "slip" && e.item === item.id; });
    if (!known) addEvidence({ key: c.evidence, kind: "slip", item: item.id });
  });

  // pairs of heard statements that contradict each other
  G.contradictions = function () {
    return S.heardOrder.map(function (id) { return S.heard[id]; })
      .filter(function (h) { return h.contradicts && S.heard[h.contradicts]; })
      .map(function (h) { return [S.heard[h.contradicts], h]; });
  };

  // ---------- developer check (console only) ----------
  // Nights 1-2: an item's colour must match its owner's curtain on its night. A mismatch is reported and
  // fixed for this session (the item takes its owner's curtain colour); items.js should be
  // corrected by hand. Also reports which flats are lit at each item's clueTime and, among
  // the flats with the same curtain colour, whether only the owner is lit.
  G.devCheck = function () {
    var problems = 0;
    var rows = [];
    window.ITEMS.forEach(function (it) {
      if (typeof it.owner !== "number") return;
      var owner = G.flatById(it.owner);
      var data = owner && owner.nights[it.night];
      if (!data) return;

      if (it.color && it.color !== data.curtain) {
        problems++;
        console.warn("[check] " + it.id + ": colour '" + it.color + "' does not match Flat " +
          it.owner + "'s curtain '" + data.curtain + "'. Using '" + data.curtain + "' for now; fix items.js.");
        it.color = data.curtain;
      }

      var lit = "-", pairOk = "-";
      if (it.clueTime) {
        var t = G.toNightMinutes(it.clueTime);
        var litFlats = window.FLATS.filter(function (f) { return G.isLit(f, it.night, t); })
          .map(function (f) { return f.id; });
        lit = litFlats.join(", ") || "none";
        // the flats the slip leaves open: same curtain colour, or same floor (NIGHT_RULES)
        var rules = (window.NIGHT_RULES && window.NIGHT_RULES[it.night]) || {};
        var byFloor = rules.clue === "floor";
        var sameColour = window.FLATS.filter(function (f) {
          var d = f.nights[it.night];
          var match = byFloor ? f.floor === owner.floor : d && d.curtain === data.curtain;
          return match && G.isLit(f, it.night, t);
        }).map(function (f) { return f.id; });
        pairOk = sameColour.length === 1 && sameColour[0] === it.owner;
        if (!pairOk) {
          problems++;
          console.warn("[check] " + it.id + " at " + it.clueTime + ": lit flats " +
            (byFloor ? "on floor " + owner.floor : "with curtain '" + data.curtain + "'") +
            " are [" + sameColour.join(", ") + "], expected only Flat " + it.owner + ".");
        }
      }
      rows.push({ item: it.id, night: it.night, colour: it.color, owner: it.owner,
        ownerCurtain: data.curtain, clueTime: it.clueTime || "-", litAtClueTime: lit, onlyOwnerOfPair: pairOk });
    });
    console.groupCollapsed("[check] items vs flats: " + (problems ? problems + " problem(s)" : "all good"));
    if (console.table) console.table(rows); else console.log(rows);
    console.groupEnd();
    return problems;
  };

  G.devCheck();
})();
