// End of night: the morning screen with the night's tally.
(function () {
  "use strict";

  var G = window.GAME, T = G.T, S = G.state;

  var bg = document.getElementById("summary-bg");
  var night = document.getElementById("summary-night");
  var delivered = document.getElementById("summary-delivered");
  var mistakes = document.getElementById("summary-mistakes");
  var cont = document.getElementById("summary-continue");
  var note = document.getElementById("summary-note");
  var leave = document.getElementById("summary-leave");
  var ended = 0; // the night this morning follows

  bg.alt = T.summaryAlt;

  function fillIn(n) {
    var items = G.itemsForNight(n);
    var done = items.filter(function (it) { return S.delivered[it.id]; }).length;
    night.textContent = G.fill(T.summaryNight, { n: n });
    delivered.textContent = G.fill(T.summaryDelivered, { n: done, total: items.length });
    mistakes.textContent = G.fill(T.summaryMistakes, { n: S.mistakes });
    leave.textContent = (T.summaryDepartures && T.summaryDepartures[n]) || "";
    ended = n;
    note.textContent = "";
    cont.disabled = false;
  }

  // morning waits until the last door is left (the tenant may still be talking)
  var pending = false;
  G.on("night-complete", function (n) {
    fillIn(n);
    pending = true;
    if (G.current !== "door") G.emit("door-closed");
  });

  G.on("door-closed", function () {
    if (!pending) return;
    pending = false;
    setTimeout(function () {
      G.show("summary");
      if (G.animate()) {
        // dawn: the light slowly settles on the building
        gsap.fromTo(bg, { scale: 1.08, filter: "brightness(0.55)" },
          { scale: 1, filter: "brightness(1)", duration: 9, ease: "sine.out" });
      }
    }, 600);
  });

  cont.addEventListener("click", function () {
    var next = ended + 1;
    if (next <= G.READY_NIGHTS) {
      // the next night begins in the lobby, with a new box of things nobody brought
      G.startNight(next);
      G.show("lobby");
      return;
    }
    // that night is not built yet
    note.textContent = G.fill(T.summaryNotReady, { n: next });
    if (G.animate()) gsap.fromTo(note, { opacity: 0 }, { opacity: 1, duration: 1 });
  });
})();
