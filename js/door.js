// Door screen: talking to a tenant through the gap of a chained door.
// Greeting first, then numbered choices: three questions (item, neighbours, Flat 7),
// "Hand it over" when something is in hand, and "Leave the door". Answers are typed out,
// inner voices follow in their own colour. Handing over calls GAME.deliver(itemId, flat).
(function () {
  "use strict";

  var G = window.GAME, T = G.T, S = G.state;
  var UI = window.DIALOGUE_UI;

  var frame = document.getElementById("door-frame");
  var portrait = document.getElementById("door-portrait");
  var nameEl = document.getElementById("door-name");
  var flatEl = document.getElementById("door-flat");
  var logEl = document.getElementById("door-log");
  var optionsEl = document.getElementById("door-options");
  var hintEl = document.getElementById("door-hint");
  var screen = document.getElementById("screen-door");

  var flat = null, tenant = null, handed = false, result = null, active = false, closedSent = false;
  var typing = null; // { finish: fn } while a line is being typed
  var session = 0;   // each opened door is a new session; stale queues stop

  // ---------- writing lines ----------
  function scrollDown() { logEl.scrollTop = logEl.scrollHeight; }

  function line(cls, text) {
    var p = document.createElement("p");
    p.className = "door-line " + cls;
    if (text != null) p.textContent = text;
    logEl.appendChild(p);
    scrollDown();
    return p;
  }

  // types text into el; skippable; calls done once
  function type(el, text, done) {
    if (!G.animate()) { el.textContent = text; scrollDown(); done(); return; }
    var i = 0, finished = false, timer;
    function finish() {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      typing = null;
      el.textContent = text;
      scrollDown();
      done();
    }
    typing = { finish: finish };
    timer = setInterval(function () {
      i += 2;
      el.textContent = text.slice(0, i);
      if (i % 40 === 0) scrollDown();
      if (i >= text.length) finish();
    }, 28);
  }

  // plays a list of entries one after another, then calls done
  function say(entries, done) {
    optionsEl.innerHTML = "";
    hintEl.textContent = G.animate() ? T.doorSkip : "";
    var k = 0, my = session;
    (function next() {
      if (!active || my !== session) return;
      if (k >= entries.length) { done(); return; }
      var e = entries[k++];
      if (e.kind === "voice") {
        var p = line("door-voice voice-" + e.who);
        var who = document.createElement("span");
        who.className = "voice-name";
        who.textContent = (UI.voices && UI.voices[e.who]) || e.who;
        var tx = document.createElement("span");
        tx.className = "voice-text";
        tx.textContent = e.text;
        p.appendChild(who);
        p.appendChild(tx);
        scrollDown();
        if (G.animate()) gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: 1.1, ease: "sine.out", onComplete: next });
        else next();
      } else {
        type(line(e.kind === "system" ? "is-system" : "is-tenant"), e.text, next);
      }
    })();
  }

  // ---------- choices ----------
  function choices() {
    var list = [];
    if (tenant && !handed) {
      ["item", "neighbours", "flat7"].forEach(function (ask) {
        var st = G.statementFor(flat, ask);
        if (st && !S.heard[st.id]) list.push({ label: UI.ask[ask], act: function () { askAbout(st, UI.ask[ask]); } });
      });
      if (S.carrying && !S.delivered[S.carrying]) list.push({ label: UI.deliver, act: handOver });
    }
    list.push({ label: UI.leave, act: leave });
    return list;
  }

  var current = [];
  function renderOptions() {
    if (!active) return;
    current = choices();
    optionsEl.innerHTML = "";
    current.forEach(function (c, i) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "door-option";
      var num = document.createElement("span");
      num.className = "door-num";
      num.textContent = (i + 1) + ".";
      b.appendChild(num);
      b.appendChild(document.createTextNode(" " + c.label));
      b.addEventListener("click", function () { pick(i); });
      li.appendChild(b);
      optionsEl.appendChild(li);
    });
    hintEl.textContent = T.doorHint;
    var first = optionsEl.querySelector("button");
    if (first) first.focus({ preventScroll: true });
  }

  function pick(i) {
    var c = current[i];
    if (!c || typing) return;
    current = [];
    c.act();
  }

  function echo(label) { line("is-choice", "— " + label); }

  function askAbout(st, label) {
    echo(label);
    G.hear(flat, st);
    var entries = [{ kind: "tenant", text: st.text }];
    if (st.voice) entries.push({ kind: "voice", who: st.voice.who, text: st.voice.text });
    say(entries, renderOptions);
  }

  function handOver() {
    var itemId = S.carrying;
    echo(UI.deliver);
    handed = true;
    result = G.deliver(itemId, flat);
    var entries;
    if (result.ok) {
      var reward = G.statementFor(flat, "reward");
      var rules = window.NIGHT_RULES && window.NIGHT_RULES[G.night];
      // on some nights the reward itself is the thank-you (see NIGHT_RULES in flats.js)
      var thanks = reward && rules && rules.thanksInReward;
      entries = thanks ? [] : [{ kind: "tenant", text: tenant.accept }];
      // a thank-you reward is said again after a restarted night; it is written down once
      if (reward && (G.hear(flat, reward) || thanks)) {
        entries.push({ kind: "tenant", text: reward.text });
        if (reward.voice) entries.push({ kind: "voice", who: reward.voice.who, text: reward.voice.text });
      }
    } else {
      entries = [{ kind: "tenant", text: tenant.refuse }];
      if (result.reset) entries.push({ kind: "system", text: T.nightReset });
      // the chain rattles
      if (G.animate()) gsap.fromTo(frame, { x: 0 }, { x: 7, duration: 0.05, repeat: 7, yoyo: true, ease: "none", clearProps: "x" });
    }
    say(entries, renderOptions);
  }

  function leave() {
    var r = result, item = r && r.item;
    if (r && r.ok && r.complete) { sendClosed(); return; }
    if (r && r.reset) { G.show("lobby"); G.notice("lobby", T.nightReset, 6000); return; }
    G.show("building");
    if (r && r.ok) G.notice("building", G.fill(T.deliverOk, { n: flat, item: item.name.toLowerCase() }));
    else if (r && item) G.notice("building", G.fill(T.deliverWrong, { n: flat, item: item.name.toLowerCase() }));
  }

  function sendClosed() {
    if (closedSent) return;
    closedSent = true;
    G.emit("door-closed", result);
  }

  // ---------- opening a door ----------
  function open(flatId) {
    session++;
    if (typing) typing.finish();
    flat = flatId;
    tenant = G.tenantAt(flatId);
    handed = false; result = null; closedSent = false; active = true;
    logEl.innerHTML = "";
    optionsEl.innerHTML = "";

    var f = G.flatById(flatId);
    var data = f && f.nights[G.night];
    var colour = data ? window.CURTAIN_COLORS[data.curtain].hex : "#8d93a0";
    screen.style.setProperty("--tenant-base", colour);
    flatEl.textContent = G.fill(T.doorFlat, { n: flatId });

    if (tenant) {
      frame.classList.remove("is-closed");
      portrait.src = tenant.portrait;
      portrait.alt = G.fill(T.doorPortraitAlt, { name: tenant.name });
      portrait.style.objectPosition = (f && f.faceX != null ? f.faceX : 50) + "% 50%";
      nameEl.textContent = tenant.name;
    } else if (G.hasLeft(flatId) && window.EMPTY_FLAT) {
      // the tenants moved out: the door gives onto an empty room, and nobody answers
      frame.classList.remove("is-closed");
      portrait.src = window.EMPTY_FLAT.image;
      portrait.alt = T.doorEmptyAlt;
      portrait.style.objectPosition = window.EMPTY_FLAT.faceX + "% 50%";
      nameEl.textContent = "";
    } else {
      frame.classList.add("is-closed");
      portrait.removeAttribute("src");
      portrait.alt = T.doorClosedAlt;
      nameEl.textContent = "";
    }

    G.show("door");
    if (G.animate()) {
      // the door opens a crack, as far as the chain allows
      gsap.fromTo(frame, { clipPath: "inset(0% 48% 0% 48%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, delay: 0.5, ease: "power2.inOut", clearProps: "clipPath" });
    }

    var first = tenant ? [{ kind: "tenant", text: tenant.greeting }] : [{ kind: "system", text: T.doorNobody }];
    setTimeout(function () { say(first, renderOptions); }, G.animate() ? 900 : 0);
  }

  G.on("door-open", open);

  // leaving the door by any route
  G.on("show", function (name) {
    if (name === "door" || !active) return;
    active = false;
    if (typing) typing.finish();
    if (result && result.ok && result.complete) sendClosed();
  });

  // ---------- keyboard ----------
  logEl.addEventListener("click", function () { if (typing) typing.finish(); });
  document.addEventListener("keydown", function (e) {
    if (G.current !== "door" || document.getElementById("casebook").classList.contains("is-open")) return;
    if (typing && (e.key === " " || e.key === "Enter")) { e.preventDefault(); typing.finish(); return; }
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= current.length) { e.preventDefault(); pick(n - 1); }
  });
})();
