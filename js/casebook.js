// Casebook: the caretaker's file. Curtains, items (read, in hand, delivered), statements heard
// at the doors, contradicting pairs side by side, and evidence. Lights are still empty.
(function () {
  "use strict";

  var G = window.GAME, T = G.T;
  var panel = document.getElementById("casebook");
  var backdrop = document.getElementById("casebook-backdrop");
  var openBtn = document.getElementById("open-casebook");
  var closeBtn = document.getElementById("close-casebook");
  var curtains = document.getElementById("cb-curtains");
  var items = document.getElementById("cb-items");
  var itemsEmpty = document.getElementById("cb-items-empty");
  var statements = document.getElementById("cb-statements");
  var statementsEmpty = document.getElementById("cb-statements-empty");
  var pairs = document.getElementById("cb-contradictions");
  var pairsEmpty = document.getElementById("cb-contradictions-empty");
  var evidence = document.getElementById("cb-evidence");
  var evidenceEmpty = document.getElementById("cb-evidence-empty");
  var isOpen = false, lastFocus = null;

  function renderCurtains() {
    curtains.innerHTML = "";
    window.FLATS.forEach(function (flat) {
      var data = flat.nights[G.night];
      if (!data) return;
      var color = window.CURTAIN_COLORS[data.curtain];
      var li = document.createElement("li");
      var sw = document.createElement("span");
      sw.className = "cb-swatch";
      sw.style.background = color.hex;
      li.appendChild(sw);
      li.appendChild(document.createTextNode(G.fill(T.cbCurtainLine, { n: flat.id, color: color.name })));
      curtains.appendChild(li);
    });
  }

  // items of this night and earlier ones that were read, are in hand or were delivered
  function renderItems() {
    var S = G.state;
    items.innerHTML = "";
    var shown = window.ITEMS.filter(function (it) {
      return it.night <= G.night && (S.read[it.id] || delivered(it) || S.kept[it.id] || S.carrying === it.id);
    });
    shown.forEach(function (item) {
      var li = document.createElement("li");
      var name = document.createElement("span");
      name.className = "cb-item-name";
      name.textContent = item.name;
      li.appendChild(name);
      var status = delivered(item) ? G.fill(T.cbDelivered, { n: delivered(item) }) :
        S.kept[item.id] ? T.cbKept :
        (S.carrying === item.id ? T.cbInHand : "");
      if (status) {
        var tag = document.createElement("span");
        tag.className = "cb-tag" + (delivered(item) || S.kept[item.id] ? " is-delivered" : "");
        tag.textContent = status;
        li.appendChild(tag);
      }
      if (S.read[item.id]) {
        var slip = document.createElement("span");
        slip.className = "cb-item-slip";
        slip.textContent = G.slipOf(item).slice(1).join(" ");
        li.appendChild(slip);
      }
      items.appendChild(li);
    });
    itemsEmpty.hidden = shown.length > 0;
  }

  // the flat an item went to, tonight or on an earlier night
  function delivered(item) { return G.state.delivered[item.id] || (G.state.past && G.state.past[item.id]) || 0; }

  function from(h) { return G.fill(T.cbFrom, { name: h.name, n: h.flat }); }

  function quote(h, el) {
    var who = document.createElement("span");
    who.className = "cb-from";
    who.textContent = from(h);
    var tx = document.createElement("span");
    tx.className = "cb-quote";
    tx.textContent = h.text;
    el.appendChild(who);
    el.appendChild(tx);
  }

  // statements in the order they were heard; contradicted ones are marked
  function renderStatements() {
    var S = G.state;
    var marked = {};
    G.contradictions().forEach(function (p) { marked[p[0].id] = marked[p[1].id] = true; });
    statements.innerHTML = "";
    S.heardOrder.forEach(function (id) {
      var h = S.heard[id];
      var li = document.createElement("li");
      quote(h, li);
      if (marked[id]) {
        li.classList.add("is-contradicted");
        var tag = document.createElement("span");
        tag.className = "cb-tag is-contradiction";
        tag.textContent = T.cbContradictionTag;
        li.appendChild(tag);
      }
      statements.appendChild(li);
    });
    statementsEmpty.hidden = S.heardOrder.length > 0;

    // the two statements that cannot both be true, side by side
    pairs.innerHTML = "";
    var list = G.contradictions();
    list.forEach(function (p) {
      var box = document.createElement("div");
      box.className = "cb-pair";
      p.forEach(function (h) {
        var q = document.createElement("blockquote");
        quote(h, q);
        box.appendChild(q);
      });
      pairs.appendChild(box);
    });
    pairsEmpty.hidden = list.length > 0;

    renderEvidence();
  }

  // evidence: one card per key, with every statement and repair slip that gave it
  function renderEvidence() {
    var S = G.state;
    evidence.innerHTML = "";
    var keys = [], by = {};
    (S.evidence || []).forEach(function (e) {
      var source = e.kind === "slip" ? G.fill(T.cbFromSlip, { item: G.itemById(e.item).name }) : from(S.heard[e.id]);
      if (!by[e.key]) { by[e.key] = []; keys.push(e.key); }
      if (by[e.key].indexOf(source) < 0) by[e.key].push(source);
    });
    keys.forEach(function (k) {
      var li = document.createElement("li");
      li.className = "cb-evidence";
      var name = document.createElement("span");
      name.className = "cb-item-name";
      name.textContent = (T.evidence && T.evidence[k]) || k;
      var src = document.createElement("span");
      src.className = "cb-item-slip";
      src.textContent = by[k].join(" / ");
      li.appendChild(name);
      li.appendChild(src);
      evidence.appendChild(li);
    });
    evidenceEmpty.hidden = keys.length > 0;
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    lastFocus = document.activeElement;
    panel.classList.add("is-open");
    backdrop.classList.add("is-open");
    openBtn.setAttribute("aria-expanded", "true");
    if (G.animate()) {
      gsap.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 0.7, ease: "power3.out", clearProps: "transform" });
      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.6, clearProps: "opacity" });
    }
    closeBtn.focus();
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    openBtn.setAttribute("aria-expanded", "false");
    function done() {
      panel.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      if (G.animate()) gsap.set([panel, backdrop], { clearProps: "transform,opacity" });
    }
    if (G.animate()) {
      gsap.to(panel, { xPercent: 100, duration: 0.5, ease: "power2.in", onComplete: done });
      gsap.to(backdrop, { opacity: 0, duration: 0.5 });
    } else done();
    if (lastFocus) lastFocus.focus();
  }

  openBtn.addEventListener("click", function () { isOpen ? close() : open(); });
  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  ["item-read", "carry", "delivered", "kept", "night-reset"].forEach(function (e) { G.on(e, renderItems); });
  G.on("evidence-added", renderEvidence);
  renderItems();
  G.on("night-start", function () { renderCurtains(); renderItems(); });
  G.on("statement-heard", renderStatements);
  G.on("game-restart", function () { close(); renderStatements(); });
  renderStatements();
  renderCurtains();
})();
