// Lobby screen: the lost property box, filled from items.js for the current night.
(function () {
  "use strict";

  var G = window.GAME, T = G.T;
  var list = document.getElementById("box-list");

  document.getElementById("lobby-bg").alt = T.lobbyAlt;
  var nightEl = document.getElementById("lobby-night");
  function renderNight() { nightEl.textContent = G.fill(T.nightLabel, { n: G.night }); }
  renderNight();

  function render() {
    list.innerHTML = "";
    // delivered items have left the box; an item kept for nobody stays in it
    var items = G.itemsForNight(G.night).filter(function (it) { return !G.state.delivered[it.id]; });
    if (!items.length) {
      var empty = document.createElement("li");
      empty.className = "box-hint";
      empty.textContent = T.boxEmpty;
      list.appendChild(empty);
      return;
    }
    items.forEach(function (item) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "box-item";
      b.dataset.id = item.id;
      b.dataset.read = G.state.read[item.id] ? "1" : "0";
      b.dataset.hand = G.state.carrying === item.id ? "1" : "0";
      var locked = G.isLocked(item);
      if (locked) {
        // the last item waits until everything else is done
        b.disabled = true;
        b.classList.add("is-locked");
        b.setAttribute("aria-label", G.fill(T.itemLockedAria, { item: item.name }));
      }

      var img = document.createElement("img");
      img.src = item.image;
      img.alt = "";
      img.loading = "lazy";
      var meta = document.createElement("span");
      meta.className = "meta";
      var name = document.createElement("span");
      name.className = "name";
      name.textContent = item.name;
      var state = document.createElement("span");
      state.className = "state";
      state.textContent = locked ? T.itemLocked :
        G.state.kept[item.id] ? T.itemKept :
        G.state.carrying === item.id ? T.itemInHand :
        (G.state.read[item.id] ? T.itemRead : T.itemUnread);
      meta.appendChild(name);
      meta.appendChild(state);
      b.appendChild(img);
      b.appendChild(meta);

      b.addEventListener("click", function () { G.emit("inspect", item); });
      li.appendChild(b);
      list.appendChild(li);
    });
  }

  ["item-read", "carry", "delivered", "kept", "night-reset"].forEach(function (e) { G.on(e, render); });
  G.on("night-start", function () { renderNight(); render(); });
  render();
})();
