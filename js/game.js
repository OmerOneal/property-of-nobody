// Shared game state, small event bus and screen switching.
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hasGsap = typeof window.gsap !== "undefined";

  var GAME = window.GAME = {
    night: 1,
    // read: slips read; delivered: itemId -> flat; carrying: itemId in hand;
    // strikes: wrong deliveries this attempt (3 = night restarts); mistakes: all wrong deliveries
    state: { read: {}, delivered: {}, carrying: null, strikes: 0, mistakes: 0 },
    MAX_STRIKES: 3,
    READY_NIGHTS: 3, // nights that can be played (Night 3 ends with the lantern, not a morning)
    T: window.TEXTS,
    animate: function () { return hasGsap && !reduceMotion.matches; },

    // --- time: minutes since 18:00 (0..720) ---
    toNightMinutes: function (hhmm) {
      var p = hhmm.split(":");
      var m = parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
      return (m - 18 * 60 + 1440) % 1440;
    },
    // is this flat's light on at night n, t minutes after 18:00?
    isLit: function (flat, n, t) {
      var data = flat.nights[n];
      if (!data) return false;
      return data.lights.some(function (r) {
        var a = GAME.toNightMinutes(r[0]);
        var b = r[1] === "06:00" ? 720 : GAME.toNightMinutes(r[1]);
        return t >= a && t < b;
      });
    },
    flatById: function (id) {
      return window.FLATS.filter(function (f) { return f.id === id; })[0] || null;
    },
    itemById: function (id) {
      return window.ITEMS.filter(function (it) { return it.id === id; })[0] || null;
    },

    // "Flat {n}" + {n: 3} -> "Flat 3"
    fill: function (str, vars) {
      return str.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    },

    itemsForNight: function (n) {
      return window.ITEMS.filter(function (it) { return it.night === n; });
    },
    // slip lines and inner voice come from window.CLUES[id].slip / .note (clues.js);
    // items.js clue / note are only placeholders for items clues.js does not cover yet
    slipOf: function (item) {
      var c = window.CLUES && window.CLUES[item.id];
      return (c && c.slip) || item.clue || [];
    },
    noteOf: function (item) {
      var c = window.CLUES && window.CLUES[item.id];
      return (c && c.note) || item.note || null;
    },

    // --- events ---
    _handlers: {},
    on: function (name, fn) { (this._handlers[name] = this._handlers[name] || []).push(fn); },
    emit: function (name) {
      var args = Array.prototype.slice.call(arguments, 1);
      (this._handlers[name] || []).forEach(function (fn) { fn.apply(null, args); });
    },

    // --- screens ---
    current: null,
    show: function (name, instant) {
      var next = document.getElementById("screen-" + name);
      if (!next || this.current === name) return;
      var prev = this.current ? document.getElementById("screen-" + this.current) : null;
      this.current = name;

      document.querySelectorAll("[data-screen]").forEach(function (b) {
        if (b.dataset.screen === name) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      });

      var screens = document.querySelectorAll(".screen");
      if (hasGsap) gsap.killTweensOf(screens);

      if (instant || !this.animate()) {
        screens.forEach(function (s) {
          s.classList.toggle("is-active", s === next);
          if (hasGsap) gsap.set(s, { clearProps: "opacity,visibility,transform" });
        });
        this.emit("show", name);
        return;
      }

      // slow, heavy cross-fade: the old room darkens, the new one surfaces
      screens.forEach(function (s) {
        if (s !== next && s !== prev) {
          s.classList.remove("is-active");
          gsap.set(s, { clearProps: "opacity,visibility,transform" });
        }
      });
      if (prev) {
        gsap.to(prev, {
          autoAlpha: 0, duration: 0.6, ease: "sine.in",
          onComplete: function () {
            prev.classList.remove("is-active");
            gsap.set(prev, { clearProps: "opacity,visibility,transform" });
          }
        });
      }
      next.classList.add("is-active");
      gsap.fromTo(next, { autoAlpha: 0, scale: 1.025 }, {
        autoAlpha: 1, scale: 1, duration: 1.1, delay: prev ? 0.35 : 0, ease: "sine.out",
        onComplete: function () { gsap.set(next, { clearProps: "opacity,visibility,transform" }); }
      });
      this.emit("show", name);
    }
  };

  // static texts in the shell
  document.title = GAME.T.pageTitle;
  document.querySelectorAll("[data-text]").forEach(function (el) {
    el.textContent = GAME.T[el.dataset.text];
  });

  document.querySelectorAll("[data-screen]").forEach(function (b) {
    b.addEventListener("click", function () { GAME.show(b.dataset.screen); });
  });
})();
