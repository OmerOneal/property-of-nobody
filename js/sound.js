// Sound: every sound is made here with the Web Audio API (no files, no library).
// Sound starts OFF on every visit. The AudioContext is made only when the player presses a
// Sound button (title screen or top bar); the last choice is kept in localStorage, but it
// never turns sound on by itself. Sounds only listen to game events and clicks: a failing
// sound is swallowed, so the game, its timers and its controls never notice.
//
// Chain: every voice -> compressor (limiter) -> master gain -> speakers.
// The room: a pulsing, torn sub hum and a dissonant cluster, coloured by a slow "tension"
// (0..1 over a 60-90 s cycle): as it rises the room opens, distorts, a heartbeat comes
// closer and the building's visits (pipes, steps, whispers, a radio...) come more often.
// The screen sets the mood (the door muffles, inspection trembles, the facade opens) and the
// night sets the weather (Night 2 crackles and flickers, Night 3 is darker, sparser, lower).
// One control loop runs all of it, and it stops whenever the sound is off or the tab hidden.
(function () {
  "use strict";

  var G = window.GAME, T = G.T;
  var KEY = "property-of-nobody.sound";
  var MASTER = 0.5;      // the whole mix
  var AMBIENT = 0.45;    // the room, inside the mix
  var LOUD = 1.6;        // clicks, bells, knocks and thuds, against the old levels
  var TICK = 250;        // ms between two looks at the room

  var topBtn = document.getElementById("sound-toggle");
  var titleBtn = document.getElementById("title-sound");

  var ctx = null, master = null, input = null, noiseBuf = null;
  var room = null;       // the room's nodes (built once)
  var crush = [];        // stepped curves for crushed sounds
  var on = false;
  var loopTimer = null;  // the one control loop

  // what the room listens to (kept even while the sound is off)
  var mood = "lobby";    // the screen on show
  var endState = null;   // "truth" | "wrong" | "silence" while an ending plays

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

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
      stopLoop();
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
    if (!document.hidden) { fadeMaster(MASTER, 0.8); startLoop(); }
  }

  function turnOff() {
    on = false;
    stopLoop();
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
        stopLoop();
        fadeMaster(0, 0.3);
        setTimeout(function () { try { if (document.hidden && ctx.state === "running") ctx.suspend(); } catch (e) { /* ignore */ } }, 350);
      } else {
        ctx.resume();
        fadeMaster(MASTER, 0.8);
        startLoop();
      }
    } catch (e) { /* ignore */ }
  });

  // ---------- the instrument ----------
  function build() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    mood = G.current || mood;

    // compressor first, as a limiter: nothing reaches the speakers too hot
    input = ctx.createDynamicsCompressor();
    input.threshold.value = -10;
    input.knee.value = 10;
    input.ratio.value = 12;
    input.attack.value = 0.004;
    input.release.value = 0.3;
    master = ctx.createGain();
    master.gain.value = 0;
    input.connect(master);
    master.connect(ctx.destination);

    // two seconds of white noise, reused everywhere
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

  // a saturation curve: adds upper harmonics so a low hum is heard on small speakers
  function saturation(drive) {
    var c = new Float32Array(1024);
    for (var k = 0; k < c.length; k++) {
      var x = k / (c.length - 1) * 2 - 1;
      c[k] = Math.tanh(x * drive) / Math.tanh(drive);
    }
    return c;
  }

  // a slow wobble on a parameter: base +- depth; returns the LFO so its rate can move
  function wobble(param, rate, depth) {
    var l = ctx.createOscillator();
    l.frequency.value = rate;
    var g = ctx.createGain();
    g.gain.value = depth;
    l.connect(g); g.connect(param);
    l.start();
    return l;
  }

  function buildRoom() {
    // the chain: sources -> colour (tension, night, endings) -> screen filter -> tremble
    //            -> flicker (Night 2) -> room level -> limiter
    var bus = ctx.createGain();
    bus.gain.value = AMBIENT;
    bus.connect(input);
    var flick = ctx.createGain();
    flick.connect(bus);
    var trem = ctx.createGain();
    trem.connect(flick);
    var tremDepth = ctx.createGain();
    tremDepth.gain.value = 0;                     // the inspection screen raises it
    wobbleInto(tremDepth, trem.gain, 6.3);
    var screenLp = ctx.createBiquadFilter();      // the door closes it
    screenLp.type = "lowpass";
    screenLp.frequency.value = 6000;
    screenLp.Q.value = 0.6;
    screenLp.connect(trem);
    var tone = ctx.createBiquadFilter();          // tension opens it, Night 3 and endings darken it
    tone.type = "lowpass";
    tone.frequency.value = 900;
    tone.Q.value = 0.5;
    tone.connect(screenLp);

    // 1. the sub hum: 35-50 Hz, sliding a little, pulsing like a slow heart; torn by tension
    var sub = ctx.createGain();
    sub.gain.value = 0.55;
    var pulse = wobble(sub.gain, 0.12, 0.3);      // its rate follows tension
    var a = ctx.createOscillator(); a.type = "sine"; a.frequency.value = 41;
    var b = ctx.createOscillator(); b.type = "triangle"; b.frequency.value = 37.5;
    wobble(a.frequency, 0.031, 3.5);
    wobble(b.frequency, 0.023, 2.5);
    var mix = ctx.createGain(); mix.gain.value = 1;
    var ga = ctx.createGain(); ga.gain.value = 0.6;
    var gb = ctx.createGain(); gb.gain.value = 0.35;
    a.connect(ga); b.connect(gb); ga.connect(mix); gb.connect(mix);
    var soft = ctx.createWaveShaper(); soft.curve = saturation(2); soft.oversample = "2x";
    var hard = ctx.createWaveShaper(); hard.curve = saturation(9); hard.oversample = "2x";
    var clean = ctx.createGain(); clean.gain.value = 1;
    var dirty = ctx.createGain(); dirty.gain.value = 0.1;     // tension turns this up
    var softLp = ctx.createBiquadFilter(); softLp.type = "lowpass"; softLp.frequency.value = 520;
    var hardLp = ctx.createBiquadFilter(); hardLp.type = "lowpass"; hardLp.frequency.value = 1100;
    mix.connect(soft); soft.connect(softLp); softLp.connect(clean); clean.connect(sub);
    mix.connect(hard); hard.connect(hardLp); hardLp.connect(dirty); dirty.connect(sub);
    sub.connect(tone);

    // 2. the cluster: low-middle tones a minor second and a tritone apart, barely there, drifting
    var cluster = ctx.createGain();
    cluster.gain.value = 0.05;
    wobble(cluster.gain, 0.011, 0.025);
    var cf = ctx.createBiquadFilter(); cf.type = "lowpass"; cf.frequency.value = 900;
    cf.connect(cluster); cluster.connect(tone);
    var voices = [a, b];
    [[146.8, "sawtooth", 0.019], [155.6, "triangle", 0.027], [207.7, "sawtooth", 0.013], [220.9, "triangle", 0.017]]
      .forEach(function (v) {
        var o = ctx.createOscillator(); o.type = v[1]; o.frequency.value = v[0];
        wobble(o.frequency, v[2], v[0] * 0.012);
        var g = ctx.createGain(); g.gain.value = 0.25;
        o.connect(g); g.connect(cf);
        o.start();
        voices.push(o);
      });

    // 3. dark air: low noise, breathing
    var n = ctx.createBufferSource(); n.buffer = noiseBuf; n.loop = true;
    var nf = ctx.createBiquadFilter(); nf.type = "lowpass"; nf.frequency.value = 300;
    var ng = ctx.createGain(); ng.gain.value = 0.05;
    wobble(ng.gain, 0.05, 0.03);
    n.connect(nf); nf.connect(ng); ng.connect(tone);

    [a, b, n].forEach(function (s) { s.start(); });

    var now = ctx.currentTime;
    room = {
      bus: bus, flick: flick, tremDepth: tremDepth, screenLp: screenLp, tone: tone,
      pulse: pulse, clean: clean, dirty: dirty, voices: voices,
      // visits, heartbeat and crackle play here: muffled by the door, silenced with the room
      input: screenLp,
      // the tension cycle, timed on the audio clock (it waits while the sound is off)
      cycleStart: now, period: rand(60, 90), tension: 0,
      nextBeat: now + 3, nextVisit: now + rand(4, 8), nextCrackle: now + 2, lastVisit: -1
    };
  }

  // a fast wobble whose depth is a separate gain (so a screen can raise or lower it)
  function wobbleInto(depthGain, param, rate) {
    var l = ctx.createOscillator();
    l.frequency.value = rate;
    l.connect(depthGain); depthGain.connect(param);
    l.start();
  }

  // glide a parameter to a value; tc = time constant in seconds (~3 tc to settle)
  function glide(param, v, tc) {
    var t = ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setTargetAtTime(v, t, tc);
  }

  // ---------- the control loop ----------
  function startLoop() {
    if (loopTimer || !on || document.hidden) return;
    loopTimer = setTimeout(function step() {
      loopTimer = null;
      if (!on || document.hidden) return;
      try { if (ctx && ctx.state === "running" && room) look(); } catch (e) { /* stay quiet */ }
      loopTimer = setTimeout(step, TICK);
    }, TICK);
  }
  function stopLoop() {
    if (loopTimer) clearTimeout(loopTimer);
    loopTimer = null;
  }

  // the screen's own pull on the tension, and its filter and tremble
  var SCREENS = {
    lobby:    { bias: 0,    lp: 6000, trem: 0 },
    building: { bias: 0.2,  lp: 9000, trem: 0 },
    door:     { bias: -0.1, lp: 420,  trem: 0 },
    inspect:  { bias: 0.05, lp: 5000, trem: 0.28 }
  };
  function screenMood() { return SCREENS[mood] || SCREENS.lobby; }

  function look() {
    var now = ctx.currentTime, r = room, night = G.night;
    var sm = screenMood();

    // tension: 0 -> 1 -> 0 over 60-90 s, then a new cycle of a new length
    var phase = (now - r.cycleStart) / r.period;
    if (phase >= 1) { r.cycleStart = now; r.period = rand(60, 90); phase = 0; }
    r.tension = clamp(0.5 - 0.5 * Math.cos(phase * Math.PI * 2) + sm.bias);
    var t = r.tension;

    // the room follows: colour opens, the hum tears, its pulse quickens
    var base = night >= 3 ? 520 : 900;
    var colour = endState === "wrong" ? 160 : base * lerp(0.7, 2.6, t);
    glide(r.tone.frequency, colour, endState === "wrong" ? 2 : 1.2);
    glide(r.dirty.gain, lerp(0.08, 0.55, t), 1.2);
    glide(r.clean.gain, lerp(1, 0.7, t), 1.2);
    glide(r.pulse.frequency, lerp(0.1, 0.3, t), 2);
    // Night 3 sits lower
    r.voices.forEach(function (o) { glide(o.detune, night >= 3 ? -260 : 0, 3); });

    // the screen: filter and tremble, over a second or two
    glide(r.screenLp.frequency, sm.lp, 0.5);
    glide(r.tremDepth.gain, sm.trem, 0.5);

    // the endings own the room's level
    var level = endState === "silence" ? 0.0001 : endState === "wrong" ? AMBIENT * 0.6 : AMBIENT;
    glide(r.bus.gain, level, endState === "silence" ? 3 : 1);
    if (endState === "silence") return;

    // heartbeat: comes closer and faster as tension rises, withdraws as it falls
    if (r.nextBeat < now + TICK / 1000 + 0.05) {
      var lvl = 0.6 * clamp((t - 0.2) / 0.8);
      if (lvl > 0.03) heartbeat(Math.max(0, r.nextBeat - now), lvl);
      r.nextBeat = Math.max(r.nextBeat, now) + lerp(2.4, 0.85, t) * rand(0.85, 1.2);
    }

    // visits: every 4-14 s, more often with tension; sparser on Night 3
    if (r.nextVisit <= now) {
      var k;
      do { k = Math.floor(Math.random() * VISITS.length); } while (k === r.lastVisit && VISITS.length > 1);
      r.lastVisit = k;
      VISITS[k]();
      r.nextVisit = now + lerp(14, 4, t) * rand(0.8, 1.2) * (night >= 3 ? 1.6 : 1);
    }

    // Night 2: the wiring crackles and the room flickers with the lights
    if (night === 2 && r.nextCrackle <= now) {
      crackle(rand(0.2, 0.6), 0.6);
      flicker();
      r.nextCrackle = now + rand(2.5, 7);
    }
  }

  // ---------- building blocks ----------
  // an envelope on a new gain: up in `rise` s, hold, down in `fall`; connected to dest
  function envelope(level, at, rise, hold, fall, dest) {
    var t = ctx.currentTime + at;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level, t + rise);
    g.gain.setValueAtTime(level, t + rise + Math.max(0, hold));
    g.gain.exponentialRampToValueAtTime(0.0001, t + rise + Math.max(0, hold) + fall);
    g.connect(dest || input);
    return g;
  }

  function noise(at, len) {
    var s = ctx.createBufferSource(); s.buffer = noiseBuf;
    var t = ctx.currentTime + at;
    s.start(t, Math.random() * 1.5);
    s.stop(t + len);
    return s;
  }

  function osc(type, freq, at, len) {
    var o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
    var t = ctx.currentTime + at;
    o.start(t); o.stop(t + len);
    return o;
  }

  function filter(type, freq, q) {
    var f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    if (q != null) f.Q.value = q;
    return f;
  }

  // a vibrato that ends with its sound
  function wobbleOnce(param, rate, depth, at, len) {
    var l = osc("sine", rate, at, len);
    var g = ctx.createGain(); g.gain.value = depth;
    l.connect(g); g.connect(param);
  }

  // a struck metal: partials [ratio, level, decay share] ringing down from one hit
  function bell(freq, partials, decay, level, at, lowpass, dest) {
    var t = ctx.currentTime + (at || 0);
    var out = ctx.createGain();
    out.gain.value = level;
    var to = dest || input;
    if (lowpass) { var f = filter("lowpass", lowpass); f.connect(to); to = f; }
    out.connect(to);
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
  function knock(at, freq, level, dest) {
    var g = envelope(level, at, 0.004, 0, 0.066, dest || input);
    var f = filter("bandpass", freq, 3);
    noise(at, 0.1).connect(f); f.connect(g);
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

  // a dull sub thump with a falling pitch (heartbeat, footsteps)
  function thump(at, from, to, len, level, dest) {
    var t = ctx.currentTime + at;
    var o = osc("sine", from, at, len + 0.05);
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    o.connect(envelope(level, at, 0.008, 0, len, dest));
  }

  // ---------- the room's own sounds ----------
  function heartbeat(at, level) {
    var to = room.input;
    thump(at, 58, 34, 0.16, level, to);                       // lub
    thump(at + rand(0.26, 0.32), 52, 32, 0.14, level * 0.7, to); // dub
  }

  // tiny electric clicks over a mains buzz
  function crackle(len, level) {
    var to = room.input;
    var count = Math.floor(len * rand(14, 26));
    var hp = filter("highpass", 2500);
    hp.connect(to);
    for (var i = 0; i < count; i++) {
      var at = Math.random() * len, l = rand(0.003, 0.01);
      noise(at, l + 0.01).connect(envelope(rand(0.05, 0.12) * level, at, 0.001, 0, l, hp));
    }
    var buzz = osc("sawtooth", 50, 0, len + 0.3);
    var bl = filter("lowpass", 380);
    buzz.connect(bl); bl.connect(envelope(0.04 * level, 0, 0.05, len - 0.1, 0.2, to));
  }

  // the room dips for a moment, like a failing bulb
  function flicker() {
    var g = room.flick.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(1, t);
    g.linearRampToValueAtTime(rand(0.35, 0.6), t + 0.03);
    g.linearRampToValueAtTime(1, t + rand(0.12, 0.25));
  }

  // ---------- visits: something else in the building ----------
  var VISITS = [
    // a metal scrape, far away
    function scrape() {
      var len = rand(2.2, 3.4), from = rand(1500, 2300), to = room.input;
      var env = envelope(0.16, 0, 0.9, len - 1.9, 1.0, to);
      var bp = filter("bandpass", from, 18);
      var t = ctx.currentTime;
      bp.frequency.setValueAtTime(from, t);
      bp.frequency.exponentialRampToValueAtTime(from * rand(0.55, 0.75), t + len);
      noise(0, len).connect(bp); bp.connect(env);
      var rg = ctx.createGain(); rg.gain.value = 0.08;
      osc("sine", from * 0.5, 0, len).connect(rg);
      osc("sine", from * 0.53, 0, len).connect(rg);
      rg.connect(env);
    },
    // a low rumble that swells and goes
    function rumble() {
      var env = envelope(0.5, 0, rand(2.5, 3.5), 0.6, rand(2, 3), room.input);
      var lp = filter("lowpass", 110);
      noise(0, 7).connect(lp); lp.connect(env);
      var og = ctx.createGain(); og.gain.value = 0.6;
      osc("sine", rand(28, 34), 0, 7).connect(og); og.connect(env);
    },
    // a thin, torn whine that leans in and fades out
    function whine() {
      var len = rand(3.8, 5);
      var env = envelope(0.035, 0, 1.6, len - 3.5, 1.8, room.input);
      var o = osc("sawtooth", rand(2100, 3200), 0, len);
      wobbleOnce(o.frequency, rand(4, 6.5), rand(8, 18), 0, len);
      var sh = ctx.createWaveShaper(); sh.curve = saturation(6);
      var bp = filter("bandpass", 2600, 2);
      o.connect(sh); sh.connect(bp); bp.connect(env);
    },
    // a short stutter: a few chopped, crushed bursts
    function stutter() {
      var n = 6 + Math.floor(Math.random() * 7), at = 0, f = rand(300, 900);
      for (var i = 0; i < n; i++) {
        var len = rand(0.025, 0.06);
        var g = envelope(rand(0.05, 0.1), at, 0.003, len * 0.5, len * 0.5, room.input);
        var sh = ctx.createWaveShaper(); sh.curve = pick(crush);
        osc("square", f * pick([1, 1, 1.5, 0.75, 2.02]), at, len + 0.02).connect(sh);
        if (Math.random() < 0.5) {
          var nb = filter("bandpass", rand(800, 3000));
          noise(at, len + 0.02).connect(nb); nb.connect(sh);
        }
        sh.connect(g);
        at += len + rand(0.01, 0.07);
      }
    },
    // a pipe struck somewhere in the walls: a few metallic hits, far and dull
    function pipe() {
      var hits = 2 + Math.floor(Math.random() * 3), at = 0, f = rand(280, 560);
      for (var i = 0; i < hits; i++) {
        bell(f * rand(0.97, 1.03), [[1, 0.2], [2.31, 0.1, 0.7], [3.9, 0.05, 0.5], [5.6, 0.03, 0.35]],
          rand(0.5, 0.9), 0.5, at, 1600, room.input);
        knock(at, 1400, 0.04, room.input);
        at += rand(0.18, 0.7);
      }
    },
    // heavy steps on the floor above: low, muffled, uneven
    function steps() {
      var n = 3 + Math.floor(Math.random() * 4), at = 0;
      var lp = filter("lowpass", 220); lp.connect(room.input);
      for (var i = 0; i < n; i++) {
        var lvl = 0.42 * (i === 0 || i === n - 1 ? 0.75 : 1);
        thump(at, 72, 38, 0.13, lvl, lp);
        var nl = filter("lowpass", 160);
        noise(at, 0.1).connect(nl); nl.connect(envelope(lvl * 0.7, at, 0.005, 0, 0.08, lp));
        at += rand(0.55, 0.85);
      }
    },
    // a whisper with no words: two moving bands of breath, chopped into syllables
    function whisper() {
      var len = rand(2.5, 4), to = room.input;
      var env = envelope(0.07, 0, 1.0, len - 2.2, 1.2, to);
      var syll = ctx.createGain(); syll.gain.value = 0.5;
      wobbleOnce(syll.gain, rand(3.5, 7), 0.5, 0, len);
      var hp = filter("highpass", 500);
      syll.connect(hp); hp.connect(env);
      [[rand(700, 1200), 8], [rand(1800, 2800), 10]].forEach(function (b) {
        var bp = filter("bandpass", b[0], b[1]);
        wobbleOnce(bp.frequency, rand(0.5, 2), rand(200, 400), 0, len);
        noise(0, len).connect(bp); bp.connect(syll);
      });
    },
    // a broken radio: crackle, and a tone searching across the dial
    function radio() {
      var len = rand(2.5, 3.5), t = ctx.currentTime, to = room.input;
      var env = envelope(0.06, 0, 0.5, len - 1.3, 0.8, to);
      var sh = ctx.createWaveShaper(); sh.curve = pick(crush);
      var bp = filter("bandpass", 1800, 1);
      sh.connect(bp); bp.connect(env);
      var c = osc("sine", 400, 0, len);
      c.frequency.setValueAtTime(rand(300, 600), t);
      c.frequency.exponentialRampToValueAtTime(rand(1800, 2800), t + len);
      var cg = ctx.createGain(); cg.gain.value = 0.5;
      c.connect(cg); cg.connect(sh);
      var nb = filter("bandpass", 900, 3);
      nb.frequency.setValueAtTime(600, t);
      nb.frequency.exponentialRampToValueAtTime(3200, t + len);
      noise(0, len).connect(nb); nb.connect(sh);
      crackle(len * 0.6, 0.5);
    },
    // a swell that rises like a sound played backwards, then lets go
    function swell() {
      var len = rand(2.4, 3.2), t = ctx.currentTime;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + len);
      g.gain.linearRampToValueAtTime(0.0001, t + len + 0.35);
      g.connect(room.input);
      var lp = filter("lowpass", 300);
      lp.frequency.setValueAtTime(300, t);
      lp.frequency.exponentialRampToValueAtTime(3000, t + len);
      lp.connect(g);
      noise(0, len + 0.4).connect(lp);
      var o = osc("sawtooth", rand(90, 140), 0, len + 0.4);
      var og = ctx.createGain(); og.gain.value = 0.3;
      o.connect(og); og.connect(lp);
    },
    // a bell far off, through walls
    function farBell() {
      bell(rand(150, 210), [[0.5, 0.15, 1.2], [1, 0.3], [1.19, 0.12, 0.8], [2, 0.06, 0.6], [2.66, 0.03, 0.4]],
        rand(3.5, 5), 0.3, 0, 520, room.input);
    },
    // the wiring: a dry electric crackle
    function wiring() { crackle(rand(1.2, 2.5), 1); }
  ];

  // ---------- clicks: a short, crushed, metallic tick, never the same twice ----------
  var click = safe(function () {
    var len = rand(0.06, 0.12);
    var out = envelope(rand(0.07, 0.11) * LOUD, 0, 0.002, 0.004, len, input);
    var sh = ctx.createWaveShaper(); sh.curve = pick(crush);
    var bp = filter("bandpass", rand(1500, 5000), rand(1, 4));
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
    bell(880, [[1, 0.22], [2.76, 0.09, 0.6], [5.4, 0.05, 0.35], [8.93, 0.025, 0.2]], 1.3, 0.5 * LOUD);
  });

  // wrong door: a low, dull thud and a slightly sour pair of tones
  var thud = safe(function () {
    var t = ctx.currentTime;
    var o = tone("sine", 95, 0.28, 0.6 * LOUD);
    o.frequency.setValueAtTime(95, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.2);
    tone("triangle", 233, 0.45, 0.06 * LOUD, 0.03);
    tone("triangle", 247, 0.45, 0.06 * LOUD, 0.03);
  });

  // a door opens: three soft knocks
  var knocks = safe(function () {
    knock(0, 320, 0.5 * LOUD);
    knock(0.2, 300, 0.45 * LOUD);
    knock(0.4, 340, 0.4 * LOUD);
  });

  // a night begins: one deep bell, far away
  var toll = safe(function () {
    bell(98, [[0.5, 0.18, 1.2], [1, 0.3], [1.19, 0.12, 0.8], [1.56, 0.1, 0.7], [2, 0.08, 0.6], [2.66, 0.04, 0.4]], 5, 0.55 * LOUD, 0.15, 900);
  });

  // a night that starts again: the same bell, lower and muffled
  var lowToll = safe(function () {
    bell(73, [[0.5, 0.2, 1.2], [1, 0.25], [1.19, 0.1, 0.7], [2, 0.05, 0.5]], 3.5, 0.5 * LOUD, 0.1, 500);
  });

  // the endings: the loop moves the room (darker for wrong, silent for silence);
  // truth rings a warm bell over the room as it was
  var truthBell = safe(function () {
    bell(262, [[1, 0.22], [2, 0.1, 0.9], [3, 0.06, 0.7], [4.2, 0.03, 0.5], [0.5, 0.1, 1.3]], 9, 0.55 * LOUD, 0.4);
  });
  function ending(kind) {
    endState = kind;
    if (kind === "truth") truthBell();
  }
  // Night 1 again: the room comes back
  function restart() { endState = null; }

  // a screen sets the room's mood (the loop glides to it)
  function screen(name) { mood = name; }

  G.on("delivered", chime);
  G.on("mistake", thud);
  G.on("door-open", knocks);
  G.on("night-start", toll);
  G.on("night-reset", lowToll);
  G.on("ending-start", ending);
  G.on("game-restart", restart);
  G.on("show", screen);

  render();
})();
