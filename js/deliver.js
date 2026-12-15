// Shared delivery interface: the "in hand" line on the building screen, the
// "building is watching" meter, and short notices. Notices are written into a slot that
// each screen keeps free for them (above the time bar, inside the lobby panel), so they
// never cover other text. Choosing a window opens the door screen (door.js).
(function () {
  "use strict";

  var G = window.GAME, T = G.T, S = G.state;

  var inHand = document.getElementById("in-hand");
  var watch = document.getElementById("watch");
  var boxes = watch.querySelectorAll(".watch-box");

  document.getElementById("watch-label").textContent = T.watchLabel;

  // ---------- in hand ----------
  function renderHand() {
    var item = S.carrying && G.itemById(S.carrying);
    inHand.textContent = item ? G.fill(T.inHand, { item: item.name }) : T.handsEmpty;
    inHand.classList.toggle("is-empty", !item);
  }
  G.on("carry", renderHand);

  // ---------- the watching meter ----------
  function renderWatch(n) {
    boxes.forEach(function (b, i) { b.classList.toggle("is-on", i < n); });
    watch.setAttribute("aria-label", G.fill(T.watchAria, { n: n, max: G.MAX_STRIKES }));
  }
  G.on("mistake", function (item, flat, strikes) {
    renderWatch(strikes);
    // the bell rattles
    if (G.animate()) gsap.fromTo(watch, { x: 0 }, { x: 4, duration: 0.05, repeat: 7, yoyo: true, ease: "none", clearProps: "x" });
  });
  // after a restart the marks stay until the door is left
  G.on("show", function () { renderWatch(S.strikes); });

  // ---------- notices ----------
  var timers = {};
  G.notice = function (screen, text, ms) {
    var slot = document.getElementById(screen + "-notice");
    if (!slot) return;
    clearTimeout(timers[screen]);
    if (G.animate()) gsap.killTweensOf(slot);
    slot.textContent = text;
    if (G.animate()) gsap.fromTo(slot, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "sine.out" });
    else slot.style.opacity = 1;
    timers[screen] = setTimeout(function () {
      if (G.animate()) gsap.to(slot, { opacity: 0, duration: 1, onComplete: function () { slot.textContent = ""; } });
      else { slot.style.opacity = 0; slot.textContent = ""; }
    }, ms || 4500);
  };

  // ---------- choosing a window ----------
  G.on("window-select", function (flat) {
    if (G.current !== "building") return;
    G.emit("door-open", flat);
  });

  renderHand();
  renderWatch(S.strikes);
})();
