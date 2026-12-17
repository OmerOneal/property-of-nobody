// Sound: every sound is made here with the Web Audio API (no files, no library).
// Sound starts OFF on every visit. The AudioContext is made only when the player presses a
// Sound button (title screen or top bar); the last choice is kept in localStorage, but it
// never turns sound on by itself. Sounds only listen to game events and clicks: a failing
// sound is swallowed, so the game, its timers and its controls never notice.
//
// Chain: every voice -> compressor (limiter) -> master gain (0.25) -> speakers.
// The room: a pulsing, slightly torn sub hum, a dissonant cluster drifting under it, and now
// and then (every 8-25 s) something else in the building: a metal scrape, a rumble, a whine,
// a stutter. Those visits stop whenever the sound is off or the tab is hidden.
(function () {
  "use strict";

  var G = window.GAME, T = G.T;
  var KEY = "property-of-nobody.sound";
  var MASTER = 0.25;     // the whole mix stays low
  var AMBIENT = 0.3;     // the room, inside the mix (kept under the limiter, so it does not pump)

  var topBtn = document.getElementById("sound-toggle");
  var titleBtn = document.getElementById("title-sound");

  var ctx = null, master = null, input = null, noiseBuf = null;
  var amb = null;        // { gain, tone }: the room's level and its darkening filter
  var crush = [];        // stepped curves for the bit-crushed clicks
  var on = false;
  var visitTimer = null; // the next visit of the building

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  // a sound that fails is silence, never an error in the game
  function safe(fn) {
    return function () {
      try { if (on && ctx && ctx.state === "running") fn.apply(null, arguments); } catch (e) { /* stay quiet */ }
    };
  }

  function remember(v) { try { window.localStorage.setItem(KEY, v ? "on" : "off"); } catch (e) { /* private mode */ } }

  // ---------- the buttons ----------
  function render() {
    [topBtn, titleBtn].forEach(function (b) { if (b) b.setAttribute("aria-pressed", on ? "true" : "false"); });
    if (titleBtn) titleBtn.textContent = on ? T.soundTitleOn : T.soundTitleOff;
  }

  function toggle() {
    try {
      if (on) turnOff(); else turnOn();
    } catch (e) {
      on = false;
      stopVisits();
    }
    remember(on);
    render();
  }
  [topBtn, titleBtn].forEach(function (b) { if (b) b.addEventListener("click", toggle); });

  function turnOn() {
    if (!ctx) build();
    if (!ctx) return;
    on = true;
    if (ctx.state === "suspended") ctx.resume();
    if (!document.hidden) { fadeMaster(MASTER, 0.8); startVisits(); }
  }

  function turnOff() {
    on = false;
    stopVisits();
    if (!ctx) return;
    fadeMaster(0, 0.4);
    setTimeout(function () { try { if (!on && ctx.state === "running") ctx.suspend(); } catch (e) { /* ignore */ } }, 500);
  }

  function fadeMaster(v, sec) {
    var t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(v, t + sec);
  }

  // a hidden tab goes quiet, and comes back where it was
  document.addEventListener("visibilitychange", function () {
    try {
      if (!ctx || !on) return;
      if (document.hidden) {
        stopVisits();
        fadeMaster(0, 0.3);
        setTimeout(function () { try { if (document.hidden && ctx.state === "running") ctx.suspend(); } catch (e) { /* ignore */ } }, 350);
      } else {
        ctx.resume();
        fadeMaster(MASTER, 0.8);
        startVisits();
      }
    } catch (e) { /* ignore */ }
  });

  // ---------- the instrument ----------
  function build() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();

    // compressor first, as a limiter: nothing reaches the speakers too hot
    input = ctx.createDynamicsCompressor();
    input.threshold.value = -14;
    input.knee.value = 10;
    input.ratio.value = 12;
    input.attack.value = 0.004;
    input.release.value = 0.3;
    master = ctx.createGain();
    master.gain.value = 0;
    input.connect(master);
    master.connect(ctx.destination);

    // two seconds of white noise, reused by the room, the visits and the clicks
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // stepped curves: 4, 6 and 9 levels of a crushed signal
    crush = [4, 6, 9].map(function (steps) {
      var c = new Float32Array(1024);
      for (var k = 0; k < c.length; k++) {
        var x = k / (c.length - 1) * 2 - 1;
        c[k] = Math.round(x * steps) / steps;
      }
      return c;
    });

    buildRoom();
  }

  // a soft saturation curve: adds upper harmonics so a low hum is heard on small speakers
  function saturation(drive) {
    var c = new Float32Array(1024);
    for (var k = 0; k < c.length; k++) {
      var x = k / (c.length - 1) * 2 - 1;
      c[k] = Math.tanh(x * drive) / Math.tanh(drive);
    }
    return c;
  }

  // a slow wobble on a parameter: base +- depth, rate in Hz
  function wobble(param, rate, depth) {
    var l = ctx.createOscillator();
    l.frequency.value = rate;
    var g = ctx.createGain();
    g.gain.value = depth;
    l.connect(g); g.connect(param);
    l.start();
  }

  function buildRoom() {
    var bus = ctx.createGain();       // the whole room (the endings move this)
    bus.gain.value = AMBIENT;
    bus.connect(input);
    var tone = ctx.createBiquadFilter(); // the room's colour (the wrong ending darkens it)
    tone.type = "lowpass";
    tone.frequency.value = 1400;
    tone.Q.value = 0.5;
    tone.connect(bus);

    // 1. the sub hum: 35-50 Hz, its pitch sliding a little, its level pulsing like a slow heart
    var sub = ctx.createGain();
    sub.gain.value = 0.55;
    wobble(sub.gain, 0.17, 0.3);                  // the pulse
    var a = ctx.createOscillator(); a.type = "sine"; a.frequency.value = 41;
    var b = ctx.createOscillator(); b.type = "triangle"; b.frequency.value = 37.5;
    wobble(a.frequency, 0.031, 3.5);              // the slow slide (37.5-44.5 Hz)
    wobble(b.frequency, 0.023, 2.5);
    var ga = ctx.createGain(); ga.gain.value = 0.6;
    var gb = ctx.createGain(); gb.gain.value = 0.35;
    var shaper = ctx.createWaveShaper();          // torn a little: harmonics for small speakers
    shaper.curve = saturation(3);
    shaper.oversample = "2x";
    var subTop = ctx.createBiquadFilter(); subTop.type = "lowpass"; subTop.frequency.value = 520;
    a.connect(ga); b.connect(gb); ga.connect(shaper); gb.connect(shaper);
    shaper.connect(subTop); subTop.connect(sub); sub.connect(tone);

    // 2. the cluster: low-middle tones a minor second and a tritone apart, barely there, drifting
    var cluster = ctx.createGain();
    cluster.gain.value = 0.05;
    wobble(cluster.gain, 0.011, 0.025);           // it surfaces and sinks over a minute and a half
    var cf = ctx.createBiquadFilter(); cf.type = "lowpass"; cf.frequency.value = 900;
    cf.connect(cluster); cluster.connect(tone);
    [[146.8, "sawtooth", 0.019], [155.6, "triangle", 0.027], [207.7, "sawtooth", 0.013], [220.9, "triangle", 0.017]]
      .forEach(function (v) {
        var o = ctx.createOscillator(); o.type = v[1]; o.frequency.value = v[0];
        wobble(o.frequency, v[2], v[0] * 0.012);  // each drifts on its own, out of step
        var g = ctx.createGain(); g.gain.value = 0.25;
        o.connect(g); g.connect(cf);
        o.start();
      });

    // 3. dark air: low noise, breathing
    var n = ctx.createBufferSource(); n.buffer = noiseBuf; n.loop = true;
    var nf = ctx.createBiquadFilter(); nf.type = "lowpass"; nf.frequency.value = 300;
    var ng = ctx.createGain(); ng.gain.value = 0.05;
    wobble(ng.gain, 0.05, 0.03);
    n.connect(nf); nf.connect(ng); ng.connect(tone);

    [a, b, n].forEach(function (s) { s.start(); });
    amb = { gain: bus, tone: tone };
  }

  function ramp(param, v, sec) {
    var t = ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value, t);
    param.linearRampToValueAtTime(v, t + sec);
  }

  // an envelope on a new gain: up in `rise` seconds, hold, down in `fall`; returns the gain
  function envelope(level, at, rise, hold, fall, dest) {
    var t = ctx.currentTime + at;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level, t + rise);
    g.gain.setValueAtTime(level, t + rise + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + rise + hold + fall);
    g.connect(dest || input);
    return g;
  }

  function noise(at, len, offset) {
    var s = ctx.createBufferSource(); s.buffer = noiseBuf;
    var t = ctx.currentTime + at;
    s.start(t, offset != null ? offset : Math.random() * 1.5);
    s.stop(t + len);
    return s;
  }

  function osc(type, freq, at, len) {
    var o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
    var t = ctx.currentTime + at;
    o.start(t); o.stop(t + len);
    return o;
  }

  // a struck metal: partials (ratio, level) ringing down from one hit
  function bell(freq, partials, decay, level, at, lowpass) {
    var t = ctx.currentTime + (at || 0);
    var out = ctx.createGain();
    out.gain.value = level;
    var dest = input;
    if (lowpass) {
      var f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lowpass;
      f.connect(input); dest = f;
    }
    out.connect(dest);
    partials.forEach(function (p) {
      var o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = freq * p[0];
      var g = ctx.createGain();
      var len = decay * (p[2] || 1);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(p[1], t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + len + 0.05);
    });
  }

  // a short burst of filtered noise (a knock)
  function knock(at, freq, level) {
    var t = ctx.currentTime + at;
    var s = ctx.createBufferSource(); s.buffer = noiseBuf;
    var f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 3;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    s.connect(f); f.connect(g); g.connect(input);
    s.start(t, Math.random() * 1.5); s.stop(t + 0.1);
  }

  function tone(type, freq, len, level, at) {
    var t = ctx.currentTime + (at || 0);
    var o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(input);
    o.start(t); o.stop(t + len + 0.05);
    return o;
  }

  // ---------- visits: something else in the building, now and then ----------
  // They play into the room's bus, so they darken and fall silent with it.
  var visits = [
    // a metal scrape, far away: narrow noise sliding down, with a sour ring
    function scrape() {
      var len = rand(2.2, 3.4), from = rand(1500, 2300);
      var env = envelope(0.16, 0, 0.9, len - 1.9, 1.0, amb.gain);
      var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 18;
      var t = ctx.currentTime;
      bp.frequency.setValueAtTime(from, t);
      bp.frequency.exponentialRampToValueAtTime(from * rand(0.55, 0.75), t + len);
      noise(0, len).connect(bp); bp.connect(env);
      var r1 = osc("sine", from * 0.5, 0, len), r2 = osc("sine", from * 0.5 * 1.06, 0, len);
      var rg = ctx.createGain(); rg.gain.value = 0.08;
      r1.connect(rg); r2.connect(rg); rg.connect(env);
    },
    // a low rumble that swells and goes
    function rumble() {
      var env = envelope(0.5, 0, rand(2.5, 3.5), 0.6, rand(2, 3), amb.gain);
      var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 110;
      noise(0, 7).connect(lp); lp.connect(env);
      var o = osc("sine", rand(28, 34), 0, 7);
      var og = ctx.createGain(); og.gain.value = 0.6;
      o.connect(og); og.connect(env);
    },
    // a thin, torn whine that leans in and fades out
    function whine() {
      var len = rand(3.8, 5);
      var env = envelope(0.035, 0, 1.6, len - 3.5, 1.8, amb.gain);
      var o = osc("sawtooth", rand(2100, 3200), 0, len);
      wobbleOnce(o.frequency, rand(4, 6.5), rand(8, 18), len);
      var sh = ctx.createWaveShaper(); sh.curve = saturation(6);
      var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2600; bp.Q.value = 2;
      o.connect(sh); sh.connect(bp); bp.connect(env);
    },
    // a short stutter: a few chopped, crushed bursts
    function stutter() {
      var n = 6 + Math.floor(Math.random() * 7), at = 0;
      var f = rand(300, 900);
      for (var i = 0; i < n; i++) {
        var len = rand(0.025, 0.06);
        var g = envelope(rand(0.05, 0.1), at, 0.003, len * 0.5, len * 0.5, amb.gain);
        var sh = ctx.createWaveShaper(); sh.curve = pick(crush);
        var o = osc("square", f * pick([1, 1, 1.5, 0.75, 2.02]), at, len + 0.02);
        o.connect(sh);
        if (Math.random() < 0.5) {
          var nb = ctx.createBiquadFilter(); nb.type = "bandpass"; nb.frequency.value = rand(800, 3000);
          noise(at, len + 0.02).connect(nb); nb.connect(sh);
        }
        sh.connect(g);
        at += len + rand(0.01, 0.07);
      }
    }
  ];

  // a vibrato that ends with its sound
  function wobbleOnce(param, rate, depth, len) {
    var l = osc("sine", rate, 0, len);
    var g = ctx.createGain(); g.gain.value = depth;
    l.connect(g); g.connect(param);
  }

  function startVisits() {
    if (visitTimer || !on || document.hidden) return;
    visitTimer = setTimeout(function () {
      visitTimer = null;
      if (!on || document.hidden) return;
      try { if (ctx && ctx.state === "running") pick(visits)(); } catch (e) { /* stay quiet */ }
      startVisits();
    }, rand(8000, 25000));
  }
  function stopVisits() {
    if (visitTimer) clearTimeout(visitTimer);
    visitTimer = null;
  }

  // ---------- clicks: a short, crushed, metallic tick, never the same twice ----------
  var click = safe(function () {
    var len = rand(0.06, 0.12);
    var out = envelope(rand(0.07, 0.11), 0, 0.002, 0.004, len, input);
    var sh = ctx.createWaveShaper(); sh.curve = pick(crush);
    var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = rand(1500, 5000); bp.Q.value = rand(1, 4);
    noise(0, 0.03).connect(bp); bp.connect(sh);
    var base = rand(600, 1500);
    [1, 2.41, 3.73].forEach(function (r, i) {
      var o = osc(i ? "sine" : "square", base * r * rand(0.98, 1.02), 0, len + 0.01);
      var g = ctx.createGain(); g.gain.value = 0.3 / (i + 1);
      o.connect(g); g.connect(sh);
    });
    sh.connect(out);
  });
  // one listener for every button on the page (windows and box items included)
  document.addEventListener("click", function (e) {
    if (!on) return;
    var el = e.target && e.target.closest && e.target.closest("button, .btn, [role='button']");
    if (!el || el.disabled || el.getAttribute("aria-disabled") === "true") return;
    click();
  });

  // ---------- the sounds of the game ----------
  // right door: a small, soft chime with a few out-of-tune overtones
  var chime = safe(function () {
    bell(880, [[1, 0.22], [2.76, 0.09, 0.6], [5.4, 0.05, 0.35], [8.93, 0.025, 0.2]], 1.3, 0.5);
  });

  // wrong door: a low, dull thud and a slightly sour pair of tones
  var thud = safe(function () {
    var t = ctx.currentTime;
    var o = tone("sine", 95, 0.28, 0.6);
    o.frequency.setValueAtTime(95, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.2);
    tone("triangle", 233, 0.45, 0.06, 0.03);
    tone("triangle", 247, 0.45, 0.06, 0.03);
  });

  // a door opens: three soft knocks
  var knocks = safe(function () {
    knock(0, 320, 0.5);
    knock(0.2, 300, 0.45);
    knock(0.4, 340, 0.4);
  });

  // a night begins: one deep bell, far away
  var toll = safe(function () {
    bell(98, [[0.5, 0.18, 1.2], [1, 0.3], [1.19, 0.12, 0.8], [1.56, 0.1, 0.7], [2, 0.08, 0.6], [2.66, 0.04, 0.4]], 5, 0.55, 0.15, 900);
  });

  // a night that starts again: the same bell, lower and muffled
  var lowToll = safe(function () {
    bell(73, [[0.5, 0.2, 1.2], [1, 0.25], [1.19, 0.1, 0.7], [2, 0.05, 0.5]], 3.5, 0.5, 0.1, 500);
  });

  // the endings
  var ending = safe(function (kind) {
    if (kind === "truth") {
      // a warm bell that rings on, and the room as it was
      ramp(amb.gain.gain, AMBIENT, 2);
      ramp(amb.tone.frequency, 1400, 2);
      bell(262, [[1, 0.22], [2, 0.1, 0.9], [3, 0.06, 0.7], [4.2, 0.03, 0.5], [0.5, 0.1, 1.3]], 9, 0.55, 0.4);
    } else if (kind === "wrong") {
      // the room sinks and darkens
      ramp(amb.tone.frequency, 180, 6);
      ramp(amb.gain.gain, AMBIENT * 0.6, 6);
    } else if (kind === "silence") {
      // the room slowly stops
      ramp(amb.gain.gain, 0.0001, 9);
    }
  });

  // Night 1 again: the room comes back
  var restore = safe(function () {
    ramp(amb.gain.gain, AMBIENT, 3);
    ramp(amb.tone.frequency, 1400, 3);
  });

  G.on("delivered", chime);
  G.on("mistake", thud);
  G.on("door-open", knocks);
  G.on("night-start", toll);
  G.on("night-reset", lowToll);
  G.on("ending-start", ending);
  G.on("game-restart", restore);

  render();
})();
