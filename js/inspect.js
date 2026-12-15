// Inspection screen: the item full size, and a magnifying glass that follows the
// pointer or finger. The slip text is drawn only inside the glass and surfaces
// when the glass rests over the paper tag.
(function () {
  "use strict";

  var G = window.GAME, T = G.T;
  var FILL = 0.8;     // the tag fills this much of the glass
  var MIN_PX = 11;    // the glass grows (within limits) until the slip reads at least this size
  var LH = 1.22;      // slip line height
  var MAX_LINES = 5;  // the writing never starts bigger than five lines in the box

  var stage = document.getElementById("inspect-stage");
  var wrap = document.getElementById("inspect-wrap");
  var img = document.getElementById("inspect-img");
  var lens = document.getElementById("lens");
  var inner = document.getElementById("lens-inner");
  var lensImg = document.getElementById("lens-img");
  var slip = document.getElementById("slip");
  var nameEl = document.getElementById("inspect-name");
  var hintEl = document.getElementById("inspect-hint");
  var voiceEl = document.getElementById("voice-line");
  var actionBtn = document.getElementById("inspect-take");
  var noticeEl = document.getElementById("inspect-notice");

  var coarse = window.matchMedia("(pointer: coarse)");
  var item = null;
  var W = 0, H = 0, R = 0, B = 0;     // stage size, lens radius, lens border
  var zoom = 2;                        // per item: set from the size of its tag
  var pos = { fx: 0.5, fy: 0.5 };      // lens centre as a fraction of the stage
  var revealed = false, revealTween = null, shown = false;

  function hint() {
    hintEl.textContent = (coarse.matches ? T.inspectHintTouch : T.inspectHintPointer) +
      (coarse.matches ? "" : " " + T.inspectHintKeys);
  }

  function layout() {
    // offset sizes ignore the scale of a running screen transition
    if (!stage.offsetWidth) return;
    W = stage.offsetWidth; H = stage.offsetHeight;
    frame();
    var room = Math.min(wrap.clientWidth, W);
    var r = clamp(80, Math.min(room * 0.4, H * 0.36), 190);
    setLens(r);
    if (item && slipBody) {
      // a slip with a lot of writing on a small tag gets a bigger glass
      var px = fitSlip() * W * zoom / 100;
      if (px > 0 && px < MIN_PX) {
        var rMax = Math.max(r, Math.min(room * 0.46, H * 0.48, 260));
        setLens(Math.min(rMax, r * MIN_PX / px));
        fitSlip();
      }
    }
    place();
  }

  function clamp(a, v, b) { return Math.max(a, Math.min(b, v)); }

  // the glass radius, and the zoom that makes the tag fill FILL of it
  function setLens(r) {
    R = Math.round(r);
    lens.style.setProperty("--r", R + "px");
    B = parseFloat(getComputedStyle(lens).borderLeftWidth) || 0;
    zoom = 2;
    if (item) {
      var lab = item.label, h = lab.h || lab.w * 0.62;
      var tag = Math.max(lab.w, h) / 100 * W; // the longer side of the tag
      zoom = clamp(1, FILL * 2 * (R - B) / tag, 4);
    }
    inner.style.width = W * zoom + "px";
    inner.style.height = H * zoom + "px";
    inner.style.fontSize = (W * zoom / 100) + "px"; // 1em = 1% of the magnified image
  }

  // --- the slip: a text box laid on the paper tag, clear of the string hole ---
  // margins as a share of the tag: the hole end keeps a wide one, the rest a narrow one
  var EDGE = 0.06, HOLE = 0.22;
  function slipBox(label) {
    var w = label.w, h = label.h || w * 0.62, hole = label.hole || "left";
    var l = EDGE * w, r = EDGE * w, t = EDGE * h, b = EDGE * h;
    if (hole === "left") l = HOLE * w;
    else if (hole === "right") r = HOLE * w;
    else if (hole === "top") t = HOLE * h;
    // size, and the offset of its centre from the tag centre (along the tag)
    return { w: w - l - r, h: h - t - b, ox: (l - r) / 2, oy: (t - b) / 2 };
  }

  // the largest writing that fits the box, sized from the box itself (1em = 1% of the
  // image width); long lines break onto the next, and words are never cut
  var slipBody = null;
  function fitSlip() {
    if (!item || !slipBody || !slip.clientHeight) return 0;
    var box = slipBox(item.label);
    var lo = box.w * 0.01, hi = Math.min(box.w * 0.09, box.h / (MAX_LINES * LH));
    for (var i = 0; i < 14; i++) {
      var mid = (lo + hi) / 2;
      slipBody.style.fontSize = mid + "em";
      // words are never cut: a word wider than the box also means smaller writing
      if (slipBody.scrollHeight <= slip.clientHeight && slipBody.scrollWidth <= slipBody.clientWidth) lo = mid;
      else hi = mid;
    }
    slipBody.style.fontSize = lo + "em";
    return lo;
  }
  // the typewriter face may arrive after the first fit
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener("loadingdone", function () { if (G.current === "inspect") layout(); });
  }

  // on narrow screens the image is wider than the screen: slide it so the tag sits in view
  function frame() {
    var wrapW = wrap.clientWidth;
    if (!item || W <= wrapW) { stage.style.marginLeft = ""; return; }
    var off = wrapW / 2 - item.label.x / 100 * W;
    stage.style.marginLeft = Math.min(0, Math.max(wrapW - W, off)) + "px";
  }

  // put the lens centre at pos, and slide the magnified copy under it
  function place() {
    var cx = pos.fx * W, cy = pos.fy * H;
    lens.style.transform = "translate(" + (cx - R) + "px," + (cy - R) + "px)";
    var c = R - B; // centre inside the border
    inner.style.transform = "translate(" + (c - cx * zoom) + "px," + (c - cy * zoom) + "px)";
    checkSlip(cx, cy);
  }

  function showLens(v) {
    if (shown === v) return;
    shown = v;
    if (G.animate()) gsap.to(lens, { opacity: v ? 1 : 0, duration: 0.35, overwrite: true });
    else lens.style.opacity = v ? 1 : 0;
  }

  // is the glass over the tag?
  function checkSlip(cx, cy) {
    if (!item) return;
    var lx = item.label.x / 100 * W, ly = item.label.y / 100 * H;
    var reach = Math.max(R * 0.55, item.label.w / 100 * W * 0.45);
    var over = Math.hypot(cx - lx, cy - ly) < reach && shown;
    if (over === revealed) return;
    revealed = over;
    if (revealTween) revealTween.kill();
    if (G.animate()) {
      // ink rising out of the paper, slowly; it sinks back faster
      revealTween = gsap.to(slip, {
        opacity: over ? 1 : 0, duration: over ? 1.2 : 0.5, ease: over ? "sine.inOut" : "sine.in",
        onComplete: over ? markRead : null
      });
    } else {
      slip.style.opacity = over ? 1 : 0;
      if (over) markRead();
    }
  }

  function markRead() {
    if (!item || G.state.read[item.id]) return;
    G.state.read[item.id] = true;
    showVoice(true);
    G.emit("item-read", item);
  }

  function showVoice(fade) {
    var note = G.noteOf(item);
    voiceEl.innerHTML = "";
    // the whole line speaks in its voice colour
    voiceEl.className = "voice-line" + (note ? " voice-" + note.who : "");
    if (!note) { voiceEl.style.opacity = 0; return; }
    var who = document.createElement("span");
    who.className = "voice-name";
    who.textContent = note.who;
    var text = document.createElement("span");
    text.className = "voice-text";
    text.textContent = note.text;
    voiceEl.appendChild(who);
    voiceEl.appendChild(text);
    if (fade && G.animate()) gsap.fromTo(voiceEl, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 1.4, ease: "sine.out" });
    else voiceEl.style.opacity = 1;
  }

  function open(it) {
    item = it;
    img.src = lensImg.src = it.image;
    img.alt = "";
    nameEl.textContent = it.name;
    stage.setAttribute("aria-label", G.fill(T.inspectStageLabel, { item: it.name }));
    hint();

    // slip text, laid on the tag of the magnified copy
    slip.innerHTML = "";
    slipBody = document.createElement("div");
    slipBody.className = "slip-body";
    G.slipOf(it).forEach(function (line, i) {
      var p = document.createElement("p");
      if (i === 0) p.className = "slip-head";
      p.textContent = line;
      slipBody.appendChild(p);
    });
    slip.appendChild(slipBody);
    // the box sits on the tag (1em = 1% of the image width), turned with it
    var box = slipBox(it.label);
    slip.style.left = it.label.x + "%";
    slip.style.top = it.label.y + "%";
    slip.style.width = box.w + "em";
    slip.style.height = box.h + "em";
    slip.style.setProperty("--rot", it.label.rot + "deg");
    slip.style.setProperty("--ox", box.ox + "em");
    slip.style.setProperty("--oy", box.oy + "em");
    if (document.fonts && document.fonts.load) {
      document.fonts.load("1em 'Special Elite'").then(function () { if (item === it && G.current === "inspect") layout(); }, function () {});
    }
    slip.style.opacity = 0;
    revealed = false;

    // the main action depends on the item: take it to a window, keep it, or light it
    actionBtn.textContent = it.keep ? T.inspectKeep : (it.last ? T.inspectLight : T.inspectTake);
    noticeEl.textContent = "";

    if (G.state.read[it.id]) showVoice(false);
    else { voiceEl.innerHTML = ""; voiceEl.style.opacity = 0; }

    // the glass starts on the tag, showing the slip; it stays wherever it was last moved
    pos = { fx: it.label.x / 100, fy: it.label.y / 100 };
    shown = false;
    G.show("inspect");
    layout();
    showLens(true);
    place();
  }

  // --- pointer and touch ---
  function toFraction(e, lift) {
    var r = stage.getBoundingClientRect();
    pos.fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    pos.fy = Math.min(1, Math.max(0, (e.clientY - r.top - lift) / r.height));
  }
  var dragging = false;
  stage.addEventListener("pointerdown", function (e) {
    dragging = true;
    stage.setPointerCapture(e.pointerId);
    showLens(true);
    // on a touch screen the glass floats above the finger, so the finger does not hide it
    toFraction(e, e.pointerType === "touch" ? R * 1.15 : 0);
    place();
  });
  stage.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch" && !dragging) return;
    // a pointer resting where the screen opened (no real movement) does not pull the glass off the tag
    if (e.pointerType === "mouse" && !e.movementX && !e.movementY) return;
    showLens(true);
    toFraction(e, e.pointerType === "touch" ? R * 1.15 : 0);
    place();
  });
  function endDrag() { dragging = false; }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  // leaving the image, or the window losing focus, leaves the glass where it is

  // --- keyboard ---
  stage.addEventListener("focus", function () { showLens(true); place(); });
  stage.addEventListener("keydown", function (e) {
    var step = 0.02, dx = 0, dy = 0;
    if (e.key === "ArrowLeft") dx = -step;
    else if (e.key === "ArrowRight") dx = step;
    else if (e.key === "ArrowUp") dy = -step * 16 / 9;
    else if (e.key === "ArrowDown") dy = step * 16 / 9;
    else return;
    e.preventDefault();
    pos.fx = Math.min(1, Math.max(0, pos.fx + dx));
    pos.fy = Math.min(1, Math.max(0, pos.fy + dy));
    place();
  });

  window.addEventListener("resize", function () { if (G.current === "inspect") layout(); });
  coarse.addEventListener && coarse.addEventListener("change", hint);

  actionBtn.addEventListener("click", function () {
    if (item.keep) {
      // it belongs to nobody: it stays in the box
      G.keep(item.id);
      G.show("lobby");
      G.notice("lobby", G.fill(T.keptNotice, { item: item.name.toLowerCase() }));
      return;
    }
    if (item.last) {
      // the ledger opens (accusation.js)
      G.emit("lantern-lit", item);
      return;
    }
    G.carry(item.id);
    G.show("building");
  });
  document.getElementById("inspect-back").addEventListener("click", function () {
    if (G.state.carrying === item.id) G.carry(null);
    G.show("lobby");
  });
  G.on("inspect", open);
})();
