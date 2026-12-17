// Accusation screen and the endings. Every word and the outcome rules come from endings.js
// (window.ENDINGS); this file only builds the screens and plays the lines.
//
// Lighting the lantern ("lantern-lit") opens the ledger: one suspect, exactly three evidence
// cards from the casebook. Too many wrong deliveries (ENDINGS.SILENCE_AT) and the ledger
// stays shut. Each ending types its lines over its images; "Begin again" starts Night 1 fresh.
(function () {
  "use strict";

  var G = window.GAME, T = G.T, S = G.state;
  var E = window.ENDINGS, A = E.accusation;
  var NEED = 3;

  // ---------- the accusation screen ----------
  var suspectsEl = document.getElementById("accuse-suspects");
  var proofsEl = document.getElementById("accuse-proofs");
  var needEl = document.getElementById("accuse-need");
  var goBtn = document.getElementById("accuse-go");
  var closeBtn = document.getElementById("accuse-close");

  document.getElementById("accuse-title").textContent = A.title;
  document.getElementById("accuse-intro").textContent = A.intro;
  document.getElementById("accuse-suspects-label").textContent = A.suspectsLabel;
  document.getElementById("accuse-proofs-label").textContent = A.proofLabel;
  goBtn.textContent = A.accuse;
  closeBtn.textContent = A.closeLedger;

  // a card: a real radio or checkbox (keyboard and screen readers), drawn as a card
  function card(type, name, value, title, sub) {
    var label = document.createElement("label");
    label.className = "acc-card";
    var input = document.createElement("input");
    input.type = type;
    input.name = name;
    input.value = value;
    input.className = "acc-input";
    var face = document.createElement("span");
    face.className = "acc-face";
    var t = document.createElement("span");
    t.className = "acc-name";
    t.textContent = title;
    face.appendChild(t);
    if (sub) {
      var s = document.createElement("span");
      s.className = "acc-sub";
      s.textContent = sub;
      face.appendChild(s);
    }
    label.appendChild(input);
    label.appendChild(face);
    input.addEventListener("change", update);
    return label;
  }

  A.suspects.forEach(function (s) {
    suspectsEl.appendChild(card("radio", "suspect", s.id, s.label,
      s.flat ? G.fill(T.accuseFlat, { n: s.flat }) : ""));
  });

  // a screen that is still fading in cannot take focus yet
  function focusSoon(el) {
    if (!el) return;
    if (G.animate()) setTimeout(function () { el.focus({ preventScroll: true }); }, 500);
    else el.focus({ preventScroll: true });
  }

  function suspectById(id) { return A.suspects.filter(function (s) { return s.id === id; })[0] || null; }

  // the evidence in the casebook: one card per key, with where it came from
  function evidenceCards() {
    var keys = [], by = {};
    (S.evidence || []).forEach(function (e) {
      var source = e.kind === "slip" ?
        G.fill(T.cbFromSlip, { item: G.itemById(e.item).name }) :
        G.fill(T.cbFrom, { name: S.heard[e.id].name, n: S.heard[e.id].flat });
      if (!by[e.key]) { by[e.key] = []; keys.push(e.key); }
      if (by[e.key].indexOf(source) < 0) by[e.key].push(source);
    });
    return keys.map(function (k) { return { key: k, title: (T.evidence && T.evidence[k]) || k, sub: by[k].join(" / ") }; });
  }

  function renderProofs() {
    proofsEl.innerHTML = "";
    var cards = evidenceCards();
    if (!cards.length) {
      var p = document.createElement("p");
      p.className = "accuse-empty";
      p.textContent = T.accuseNoEvidence;
      proofsEl.appendChild(p);
    }
    cards.forEach(function (c) { proofsEl.appendChild(card("checkbox", "proof", c.key, c.title, c.sub)); });
  }

  function chosen() {
    var s = suspectsEl.querySelector("input:checked");
    var proofs = Array.prototype.map.call(proofsEl.querySelectorAll("input:checked"), function (i) { return i.value; });
    return { suspect: s ? s.value : null, proofs: proofs };
  }

  // three cards chosen: the others rest; Accuse waits for one name and three cards
  function update() {
    var c = chosen();
    var full = c.proofs.length >= NEED;
    proofsEl.querySelectorAll("input").forEach(function (i) {
      i.disabled = full && !i.checked;
      i.parentNode.classList.toggle("is-off", i.disabled);
    });
    var count = G.fill(T.accuseCount, { n: c.proofs.length });
    needEl.textContent = full ? count : A.needThree + " " + count;
    goBtn.disabled = !(c.suspect && c.proofs.length === NEED);
  }

  function openAccusation() {
    if (S.mistakes >= E.SILENCE_AT) { play("silence", { forced: true }); return; }
    suspectsEl.querySelectorAll("input").forEach(function (i) { i.checked = false; });
    renderProofs();
    update();
    G.show("accuse");
    focusSoon(suspectsEl.querySelector("input"));
  }
  G.on("lantern-lit", openAccusation);

  goBtn.addEventListener("click", function () {
    var c = chosen();
    if (!c.suspect || c.proofs.length !== NEED) return;
    var proved = c.proofs.every(function (k) { return E.PROOF.indexOf(k) >= 0; });
    if (c.suspect === "caretaker" && proved) play("truth");
    else play("wrong", { suspect: suspectById(c.suspect) });
  });
  closeBtn.addEventListener("click", function () { play("silence", { forced: false }); });

  // ---------- the endings ----------
  var bg = document.getElementById("ending-bg");
  var panel = document.getElementById("ending-panel");
  var linesEl = document.getElementById("ending-lines");
  var titleEl = document.getElementById("ending-title");
  var nextBtn = document.getElementById("ending-next");
  var hintEl = document.getElementById("ending-hint");
  var run = 0;        // each ending played gets its own number; older timers stop
  var typing = null;  // { finish } while lines are being typed
  var onNext = null;

  // the closing paragraph, by the total of wrong deliveries
  function byMistakes(list) {
    return list.filter(function (b) { return S.mistakes <= b.upTo; })[0] || list[list.length - 1];
  }

  // the scenes of an ending: an image and the lines typed over it
  function scenes(kind, opt) {
    var e = E[kind];
    function plain(lines) { return lines.map(function (t) { return { text: t, cls: "" }; }); }
    if (kind === "truth") {
      return e.panels.concat([e.finale]).map(function (p) { return { image: p.image, lines: plain(p.lines) }; });
    }
    if (kind === "wrong") {
      var s = opt.suspect;
      var lines = s.id === "caretaker" ? e.weakProof : (s.flat ? e.tenant : e.building);
      return [{ image: e.image, lines: plain(lines.map(function (l) { return G.fill(l, { name: s.label, flat: s.flat }); })) }];
    }
    var first = opt.forced ? [{ text: e.forced, cls: "is-forced" }] : [];
    return [{ image: e.image, lines: first.concat(plain(e.lines)) }];
  }

  function drift() {
    if (G.animate()) gsap.fromTo(bg, { scale: 1.06 }, { scale: 1, duration: 14, ease: "sine.out" });
  }
  // the old image darkens away and the next one surfaces; a quick Continue never mixes them
  var wantSrc = "";
  function setImage(src, first) {
    wantSrc = src;
    if (!G.animate()) { bg.src = src; return; }
    gsap.killTweensOf(bg);
    if (first) { bg.src = src; gsap.set(bg, { opacity: 1 }); drift(); return; }
    gsap.to(bg, {
      opacity: 0, duration: 0.9, ease: "sine.in",
      onComplete: function () {
        bg.src = wantSrc;
        gsap.to(bg, { opacity: 1, duration: 1.6, ease: "sine.out" });
        drift();
      }
    });
  }

  // types the lines one after another; a click or Space shows the rest at once
  function typeAll(entries, my, done) {
    var k = 0, skip = !G.animate(), timer = null, el = null, cur = null;
    hintEl.textContent = skip ? "" : T.endingSkip;
    linesEl.setAttribute("aria-busy", "true");
    function next() {
      if (my !== run) return;
      if (k >= entries.length) {
        typing = null;
        hintEl.textContent = "";
        linesEl.setAttribute("aria-busy", "false");
        done();
        return;
      }
      cur = entries[k++];
      el = document.createElement("p");
      el.className = "ending-line" + (cur.cls ? " " + cur.cls : "");
      linesEl.appendChild(el);
      if (skip) { el.textContent = cur.text; next(); return; }
      var i = 0;
      (function tick() {
        if (my !== run) return;
        i += 1;
        el.textContent = cur.text.slice(0, i);
        if (i >= cur.text.length) { timer = setTimeout(next, 700); return; }
        timer = setTimeout(tick, 32);
      })();
    }
    typing = {
      finish: function () {
        if (skip) return;
        skip = true;
        clearTimeout(timer);
        if (el && cur) el.textContent = cur.text;
        next();
      }
    };
    next();
  }

  function play(kind, opt) {
    opt = opt || {};
    var e = E[kind], list = scenes(kind, opt), my = ++run;
    G.emit("ending-start", kind); // for sound.js; changes nothing here
    document.body.classList.add("is-ending");
    titleEl.textContent = "";
    linesEl.innerHTML = "";
    nextBtn.hidden = true;
    G.show("ending");

    (function scene(i) {
      if (my !== run) return;
      var sc = list[i], last = i === list.length - 1;
      linesEl.innerHTML = "";
      nextBtn.hidden = true;
      setImage(sc.image, i === 0);
      var entries = sc.lines.slice();
      if (last) entries.push({ text: byMistakes(e.byMistakes).text, cls: "is-coda" });
      typeAll(entries, my, function () {
        if (last) {
          titleEl.textContent = e.title;
          if (G.animate()) gsap.fromTo(titleEl, { opacity: 0 }, { opacity: 1, duration: 2, ease: "sine.out" });
          nextBtn.textContent = e.again;
          onNext = again;
        } else {
          nextBtn.textContent = T.endingNext;
          onNext = function () { scene(i + 1); };
        }
        nextBtn.hidden = false;
        focusSoon(nextBtn);
        panel.scrollTop = panel.scrollHeight;
      });
    })(0);
  }

  // Begin again: everything is forgotten and Night 1 opens in the lobby
  function again() {
    run++;
    typing = null;
    onNext = null;
    document.body.classList.remove("is-ending");
    G.restart();
    G.show("lobby");
    focusSoon(document.querySelector("#box-list .box-item"));
  }

  nextBtn.addEventListener("click", function () { if (onNext) onNext(); });
  document.getElementById("screen-ending").addEventListener("click", function (e) {
    if (typing && e.target !== nextBtn) typing.finish();
  });
  document.addEventListener("keydown", function (e) {
    if (G.current !== "ending" || !typing) return;
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); typing.finish(); }
  });

  // developer shortcut (dev.js): choose a name and cards on the open ledger
  G.presetAccusation = function (suspectId, keys) {
    if (G.current !== "accuse") return;
    suspectsEl.querySelectorAll("input").forEach(function (i) { i.checked = i.value === suspectId; });
    proofsEl.querySelectorAll("input").forEach(function (i) { i.checked = (keys || []).indexOf(i.value) >= 0; });
    update();
    focusSoon(goBtn.disabled ? closeBtn : goBtn);
  };
})();
