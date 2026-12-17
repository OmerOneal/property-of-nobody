// Scene engine: the prologue and the night intro cards (text and images from scene-data.js).
// A scene is an image with lines typed under it and one button. Scenes sit between screens:
// when the game asks GAME.show for the lobby or the facade and a scene is due, the scene
// screen opens first and its last button carries on to that screen. The "show" event and
// the rest of the game are unchanged.
//
// Due scenes: the prologue once, when the page first opens; a night's card whenever that
// night begins (Night 1 at the start and after Begin again, Nights 2 and 3, and a night that
// starts again after three wrong doors). ?night= and ?ending= (dev.js) skip every scene.
(function () {
  "use strict";

  var G = window.GAME, T = G.T, SC = window.SCENES;
  var dev = /[?&](night|ending)=/.test(window.location.search);

  var screenEl = document.getElementById("screen-scene");
  var bgs = [document.getElementById("scene-bg-a"), document.getElementById("scene-bg-b")];
  var video = document.getElementById("scene-video");
  var panel = document.getElementById("scene-panel");
  var titleEl = document.getElementById("scene-title");
  var linesEl = document.getElementById("scene-lines");
  var nextBtn = document.getElementById("scene-next");
  var hintEl = document.getElementById("scene-hint");

  var prologDue = !dev && !!(SC && SC.prolog);
  var introDue = dev ? 0 : 1;   // the night whose card waits
  var playing = false;
  var target = "lobby";         // the screen the game asked for
  var run = 0, typing = null, onNext = null, front = 0;

  // ---------- when a scene is due ----------
  G.on("night-start", function (n) { if (!dev) introDue = n; });
  G.on("night-reset", function () { if (!dev) introDue = G.night; });

  function intro(n) {
    var c = SC && SC.nightIntro && SC.nightIntro[n];
    return c ? { image: c.image, title: c.title, lines: c.lines, button: SC.nightIntro.button } : null;
  }

  // the list of scenes due now, or an empty list
  function due() {
    var list = [];
    if (prologDue) {
      prologDue = false;
      SC.prolog.panels.forEach(function (p, i, all) {
        list.push({ image: p.image, lines: p.lines,
          video: i === 0 ? SC.prolog.video : null,
          button: i === all.length - 1 ? SC.prolog.button : T.sceneNext });
      });
    }
    if (introDue) {
      var card = intro(introDue);
      introDue = 0;
      if (card) list.push(card);
    }
    return list;
  }

  // the title screen's "Skip the prologue" (title.js): only the night card stays due
  G.skipPrologue = function () { prologDue = false; };

  // the engine sits in front of GAME.show: the lobby or the facade waits behind a due scene
  var show = G.show;
  G.show = function (name, instant) {
    var room = name === "lobby" || name === "building";
    // a scene on screen stays there; its button will open the room asked for last
    if (playing && room) { target = name; return; }
    if (room) {
      var list = due();
      if (list.length) {
        target = name;
        show.call(G, "scene", instant);
        play(list);
        return;
      }
    }
    return show.call(G, name, instant);
  };

  // ---------- playing ----------
  function play(list) {
    var my = ++run;
    playing = true;
    document.body.classList.add("is-scene");
    (function scene(i) {
      if (my !== run) return;
      var sc = list[i], last = i === list.length - 1;
      enter(sc, i === 0, function () {
        typeAll(sc.lines, my, function () {
          nextBtn.textContent = sc.button || T.sceneNext;
          onNext = last ? finish : function () { scene(i + 1); };
          nextBtn.hidden = false;
          focusSoon(nextBtn);
        });
      });
    })(0);
  }

  function finish() {
    run++;
    playing = false;
    typing = null;
    onNext = null;
    nextBtn.hidden = true;
    stopVideo();
    document.body.classList.remove("is-scene");
    G.show(target);
  }

  // a new image (cross-fading over the last one) and an empty text panel
  function enter(sc, first, done) {
    titleEl.textContent = sc.title || "";
    linesEl.innerHTML = "";
    nextBtn.hidden = true;
    var src = "resimler/web/" + sc.image + ".jpg";
    if (!G.animate() || first) {
      front = 0;
      bgs[0].src = src;
      if (G.animate()) { gsap.killTweensOf(bgs); gsap.set(bgs[0], { opacity: 1 }); gsap.set(bgs[1], { opacity: 0 }); drift(bgs[0]); }
      else { bgs[0].style.opacity = 1; bgs[1].style.opacity = 0; }
      setVideo(sc.video);
      done();
      return;
    }
    // slow cross-fade: the next image surfaces over the old one, the text panel with it
    var back = bgs[front], next = bgs[1 - front];
    front = 1 - front;
    next.src = src;
    // the prologue film fades away with the old image
    if (video.getAttribute("src")) {
      video.onplaying = video.onerror = null;
      gsap.killTweensOf(video);
      gsap.to(video, { opacity: 0, duration: 1.6, ease: "sine.inOut", onComplete: stopVideo });
    }
    gsap.killTweensOf(bgs);
    gsap.set(next, { opacity: 0, zIndex: 1 });
    gsap.set(back, { zIndex: 0 });
    drift(next);
    gsap.to(next, { opacity: 1, duration: 1.6, ease: "sine.inOut" });
    gsap.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 1.2, delay: 0.5, ease: "sine.out" });
    setTimeout(done, 700);
  }

  function drift(img) {
    if (G.animate()) gsap.fromTo(img, { scale: 1.06 }, { scale: 1, duration: 14, ease: "sine.out" });
  }

  // the prologue video plays once, muted, behind its panel; without it the image stays
  function setVideo(name) {
    stopVideo();
    if (!name || !G.animate()) return;
    video.onplaying = function () { gsap.to(video, { opacity: 1, duration: 1.2, ease: "sine.out" }); };
    video.onerror = stopVideo;
    video.src = "videolar/" + name + ".mp4";
    video.muted = true;
    video.loop = false;
    var p = video.play();
    if (p && p.catch) p.catch(stopVideo);
  }
  function stopVideo() {
    video.onplaying = video.onerror = null;
    if (G.animate()) gsap.killTweensOf(video);
    video.style.opacity = 0;
    if (video.getAttribute("src")) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
  }

  // types the lines one after another; a click, Space or Enter shows the rest at once
  function typeAll(lines, my, done) {
    var k = 0, skip = !G.animate(), timer = null, el = null, cur = "";
    hintEl.textContent = skip ? "" : T.sceneSkip;
    linesEl.setAttribute("aria-busy", "true");
    function next() {
      if (my !== run) return;
      if (k >= lines.length) {
        typing = null;
        hintEl.textContent = "";
        linesEl.setAttribute("aria-busy", "false");
        done();
        return;
      }
      cur = lines[k++];
      el = document.createElement("p");
      el.className = "scene-line";
      linesEl.appendChild(el);
      if (skip) { el.textContent = cur; next(); return; }
      var i = 0;
      (function tick() {
        if (my !== run) return;
        i += 1;
        el.textContent = cur.slice(0, i);
        if (i >= cur.length) { timer = setTimeout(next, 600); return; }
        timer = setTimeout(tick, 32);
      })();
    }
    typing = {
      finish: function () {
        if (skip) return;
        skip = true;
        clearTimeout(timer);
        if (el) el.textContent = cur;
        next();
      }
    };
    next();
  }

  // a screen that is still fading in cannot take focus yet
  function focusSoon(el) {
    if (G.animate()) setTimeout(function () { if (!el.hidden) el.focus({ preventScroll: true }); }, 500);
    else el.focus({ preventScroll: true });
  }

  // ---------- input ----------
  nextBtn.addEventListener("click", function () { if (onNext) onNext(); });
  screenEl.addEventListener("click", function (e) {
    if (typing && e.target !== nextBtn) typing.finish();
  });
  document.addEventListener("keydown", function (e) {
    if (G.current !== "scene" || (e.key !== " " && e.key !== "Enter")) return;
    if (typing) { e.preventDefault(); typing.finish(); return; }
    // a focused button answers Space and Enter by itself
    if (!nextBtn.hidden && document.activeElement !== nextBtn) { e.preventDefault(); nextBtn.click(); }
  });
})();
