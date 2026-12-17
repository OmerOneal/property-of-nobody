// Title screen: shown once, when the page first opens, before the prologue (scenes.js).
// It sits in front of GAME.show like the scene engine: the first time the game asks for
// the lobby or the facade, the title screen opens instead. "Begin" carries on to that room,
// so the prologue and the Night 1 card play first; "Skip the prologue" leaves only the card.
// ?night= and ?ending= (dev.js) skip it. Its words are in texts.js (data-text).
(function () {
  "use strict";

  var G = window.GAME;
  var dev = /[?&](night|ending)=/.test(window.location.search);
  var screenEl = document.getElementById("screen-title");
  var bg = document.getElementById("title-bg");
  var panel = document.getElementById("title-panel");
  var beginBtn = document.getElementById("title-begin");
  var skipBtn = document.getElementById("title-skip");

  var due = !dev && !!screenEl;
  var open = false;
  var target = "lobby";

  var show = G.show;
  G.show = function (name, instant) {
    var room = name === "lobby" || name === "building";
    if (open && room) { target = name; return; }
    if (due && room) {
      due = false;
      open = true;
      target = name;
      document.body.classList.add("is-title");
      show.call(G, "title", instant);
      enter();
      return;
    }
    return show.call(G, name, instant);
  };

  function enter() {
    if (G.animate()) {
      // the night facade comes slowly closer; the name surfaces out of the dark
      gsap.fromTo(bg, { scale: 1.08 }, { scale: 1, duration: 20, ease: "sine.out" });
      gsap.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 2.2, delay: 0.4, ease: "sine.out" });
      setTimeout(function () { if (open) beginBtn.focus({ preventScroll: true }); }, 500);
    } else {
      beginBtn.focus({ preventScroll: true });
    }
  }

  function leave(skip) {
    if (!open) return;
    open = false;
    if (skip && G.skipPrologue) G.skipPrologue();
    document.body.classList.remove("is-title");
    G.show(target);
  }

  beginBtn.addEventListener("click", function () { leave(false); });
  skipBtn.addEventListener("click", function () { leave(true); });

  // Enter or Space anywhere on the title screen begins; a focused button answers by itself
  document.addEventListener("keydown", function (e) {
    if (!open || G.current !== "title" || (e.key !== " " && e.key !== "Enter")) return;
    if (document.activeElement === beginBtn || document.activeElement === skipBtn) return;
    e.preventDefault();
    leave(false);
  });
})();
