// Building screen: facade, time bar (18:00 - 06:00), window lights and curtains from flats.js.
(function () {
  "use strict";

  var T = window.TEXTS;
  var FLATS = window.FLATS;
  var COLORS = window.CURTAIN_COLORS;
  var G = window.GAME;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hasGsap = typeof window.gsap !== "undefined";
  function animate() { return hasGsap && !reduceMotion.matches; }

  // --- time helpers: minutes since 18:00 (0..720) ---
  var START = 18 * 60;
  function formatClock(t) {
    var m = (START + t) % 1440;
    var h = Math.floor(m / 60), mm = m % 60;
    return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm;
  }
  function fill(str, n) { return str.replace("{n}", n); }

  function isLit(flat, t) { return G.isLit(flat, G.night, t); }

  // Sky, with long soft overlaps: day -> dusk (18:00-20:30), dusk -> night (19:30-22:30),
  // night slowly thins back to dusk at dawn (03:30-06:00)
  function ramp(t, a, b) {
    var x = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return x * x * x * (x * (x * 6 - 15) + 10); // smootherstep
  }
  function skyAt(t) {
    var dusk = ramp(t, 0, 150);
    var nightAmt = ramp(t, 90, 270) * (1 - ramp(t, 570, 720));
    return { dusk: dusk, night: nightAmt };
  }

  // stable per-flat "randomness", so every window misbehaves in its own way
  function seeded(id, k) {
    var x = Math.sin(id * 91.7 + k * 13.3) * 43758.5453;
    return x - Math.floor(x);
  }

  // --- texts ---
  document.title = T.pageTitle;
  document.getElementById("building-name").textContent = T.buildingName;
  var nightLabel = document.getElementById("night-label");
  nightLabel.textContent = fill(T.nightLabel, G.night);
  document.getElementById("time-label").textContent = T.timeLabel;
  document.getElementById("tick-start").textContent = T.timeStart;
  document.getElementById("tick-mid").textContent = T.timeMid;
  document.getElementById("tick-end").textContent = T.timeEnd;
  document.getElementById("time-hint").textContent = T.timeHint;
  document.getElementById("facade-day").alt = T.facadeAlt;

  // --- windows from data ---
  var layer = document.getElementById("windows");
  var windows = FLATS.map(function (flat) {
    var el = document.createElement("div");
    el.className = "window";
    // windows are doors: click, tap, or focus and press Enter
    el.setAttribute("role", "button");
    el.tabIndex = 0;
    el.dataset.flat = flat.id;
    el.style.left = flat.rect.x + "%";
    el.style.top = flat.rect.y + "%";
    el.style.width = flat.rect.w + "%";
    el.style.height = flat.rect.h + "%";
    setCurtain(el, flat);
    // the lamp behind each curtain hangs somewhere different
    el.style.setProperty("--hx", (28 + seeded(flat.id, 1) * 44).toFixed(1) + "%");
    el.style.setProperty("--hy", (35 + seeded(flat.id, 2) * 30).toFixed(1) + "%");
    el.innerHTML = '<span class="halo"></span><span class="curtain"></span><span class="dim"></span>' +
      '<span class="glow"><span class="sway"></span></span>';
    function choose() { window.GAME.emit("window-select", flat.id, el); }
    el.addEventListener("click", choose);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(); }
    });
    layer.appendChild(el);
    return {
      flat: flat, el: el,
      light: [el.querySelector(".glow"), el.querySelector(".halo")],
      sway: el.querySelector(".sway"),
      curtain: el.querySelector(".curtain"),
      dim: el.querySelector(".dim"),
      full: 0.86 + seeded(flat.id, 3) * 0.14, // some rooms are a little dimmer than others
      lit: null
    };
  });

  // curtain colour of tonight
  function setCurtain(el, flat) {
    var data = flat.nights[G.night];
    if (data) el.style.setProperty("--curtain", COLORS[data.curtain].hex);
  }

  var dusk = document.getElementById("facade-dusk");
  var nightImg = document.getElementById("facade-night");
  var clock = document.getElementById("clock");
  var slider = document.getElementById("time");

  // The clock jumps straight to the slider; the sky and the windows follow a smoothed
  // time (view.t), so the building keeps changing while the thumb is still being dragged.
  var view = { t: parseInt(slider.value, 10) };

  function render(instant) {
    var t = view.t;
    var sky = skyAt(t);
    dusk.style.opacity = sky.dusk;
    nightImg.style.opacity = sky.night;

    // curtains read clearly by day and sink into the dark at night
    var curtainDark = 0.42 - 0.2 * sky.night;
    // dark windows fall further into shadow as the night deepens
    var shade = 0.15 + 0.6 * sky.night;

    windows.forEach(function (w) {
      var lit = isLit(w.flat, t);
      if (lit !== w.lit) {
        w.lit = lit;
        w.el.dataset.lit = lit ? "1" : "0";
        w.el.setAttribute("aria-label", fill(T.flatLabel, w.flat.id) + ", " + (lit ? T.windowLit : T.windowDark));
        switchLight(w, lit, instant || !animate());
      }
      if (!lit) w.curtain.style.opacity = curtainDark;
      w.dim.style.opacity = lit ? 0 : shade;
    });
  }

  function switchLight(w, on, instant) {
    if (hasGsap) gsap.killTweensOf(w.light);
    w.curtain.style.opacity = on ? 0.3 : 0.42;
    if (instant) {
      w.light.forEach(function (el) { el.style.opacity = on ? w.full : 0; });
      return;
    }
    var f = w.full;
    if (on) {
      // a reluctant, stuttering bulb
      gsap.timeline()
        .to(w.light, { opacity: f * 0.6, duration: 0.06 })
        .to(w.light, { opacity: 0.05, duration: 0.1 })
        .to(w.light, { opacity: f * 0.85, duration: 0.05, delay: 0.12 })
        .to(w.light, { opacity: f * 0.25, duration: 0.14 })
        .to(w.light, { opacity: f, duration: 1.1, ease: "sine.out" });
    } else {
      // dies out: a last surge, then darkness
      gsap.timeline()
        .to(w.light, { opacity: f * 0.4, duration: 0.08 })
        .to(w.light, { opacity: f * 0.9, duration: 0.06 })
        .to(w.light, { opacity: 0, duration: 1.2, ease: "power2.in" });
    }
  }

  function setClock(t) {
    var label = formatClock(t);
    clock.textContent = label;
    slider.setAttribute("aria-valuetext", label);
  }

  slider.addEventListener("input", function () {
    var target = parseInt(slider.value, 10);
    setClock(target);
    if (animate()) {
      // fast start, slow settle: follows a drag instead of restarting from zero each time
      gsap.to(view, {
        t: target, duration: 1.3, ease: "power3.out", overwrite: true,
        onUpdate: function () { render(false); }
      });
    } else {
      view.t = target;
      render(true);
    }
  });

  // curtains that sway slowly in lit rooms, as if something moves behind them
  function startSway(w) {
    gsap.set(w.sway, { xPercent: -60 + seeded(w.flat.id, 4) * 120 });
    (function drift() {
      if (!animate()) { gsap.delayedCall(4, drift); return; }
      gsap.to(w.sway, {
        xPercent: -90 + Math.random() * 180,
        opacity: 0.35 + Math.random() * 0.55,
        duration: 3 + Math.random() * 6,
        ease: "sine.inOut",
        onComplete: drift
      });
    })();
  }

  // occasional nervous flutter in lit windows
  var screenEl = document.getElementById("stage").closest(".screen");
  function onScreen() { return !screenEl || screenEl.classList.contains("is-active"); }

  function flutter() {
    if (animate() && onScreen()) {
      var lit = windows.filter(function (w) { return w.lit && !gsap.isTweening(w.light[0]); });
      if (lit.length) {
        var w = lit[Math.floor(Math.random() * lit.length)];
        var f = w.full;
        var tl = gsap.timeline();
        var n = 1 + Math.floor(Math.random() * 3);
        for (var i = 0; i < n; i++) {
          tl.to(w.light, { opacity: f * (0.35 + Math.random() * 0.4), duration: 0.04 + Math.random() * 0.06 })
            .to(w.light, { opacity: f, duration: 0.08 + Math.random() * 0.25 });
        }
      }
    }
    setTimeout(flutter, 1200 + Math.random() * 2800);
  }

  // Outages (nights whose rules ask for them, see NIGHT_RULES in flats.js): every few seconds
  // a lit window cuts out for a moment and comes back, stuttering. Not with reduced motion.
  function outage() {
    var rules = window.NIGHT_RULES && window.NIGHT_RULES[G.night];
    if (rules && rules.outages && animate() && onScreen()) {
      var lit = windows.filter(function (w) { return w.lit && !gsap.isTweening(w.light[0]); });
      if (lit.length) {
        var w = lit[Math.floor(Math.random() * lit.length)];
        var f = w.full;
        gsap.timeline()
          .to(w.light, { opacity: f * 0.3, duration: 0.05 })
          .to(w.light, { opacity: f * 0.8, duration: 0.05 })
          .to(w.light, { opacity: 0.02, duration: 0.08 })
          .to(w.light, { opacity: f * 0.5, duration: 0.05, delay: 0.3 + Math.random() * 0.9 })
          .to(w.light, { opacity: 0.05, duration: 0.07 })
          .to(w.light, { opacity: f, duration: 0.5, ease: "sine.out" });
      }
    }
    var gap = (rules && rules.outageGap) || [2500, 7000];
    setTimeout(outage, gap[0] + Math.random() * (gap[1] - gap[0]));
  }

  // a restarted night, and a new night, start again at 18:00
  function toDusk() {
    if (hasGsap) gsap.killTweensOf(view);
    slider.value = 0;
    view.t = 0;
    setClock(0);
    render(true);
  }
  G.on("night-reset", toDusk);
  G.on("night-start", function (n) {
    nightLabel.textContent = fill(T.nightLabel, n);
    windows.forEach(function (w) {
      setCurtain(w.el, w.flat);
      w.lit = null; // lights are worked out again for the new night
    });
    toDusk();
  });

  setClock(view.t);
  render(true);
  if (hasGsap) windows.forEach(startSway);
  setTimeout(flutter, 2500);
  setTimeout(outage, 4000);
})();
