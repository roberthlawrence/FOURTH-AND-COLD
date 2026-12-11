/* =========================================================
   4TH & COLD — promo video overlay for the squares board

   Opens a video on top of the board when the page is visited
   with ?play=<name>  (the link you put in an email), e.g.
     https://roberthlawrence.github.io/FOURTH-AND-COLD/?play=cfp

   The board keeps loading underneath. When the video ends, or
   the viewer taps "Claim your squares" / "Skip", the overlay
   goes away and they are standing on the board.

   Visitors who arrive WITHOUT ?play=... (QR codes, bookmarks)
   never see this and never download the video.

   Self-contained: no dependency on app.js or styles.css.
   To add another video later, upload the .mp4 + poster .jpg
   and add one more entry to VIDEOS below.
   ========================================================= */
(function () {
  "use strict";

  var VIDEOS = {
    cfp: {
      src: "cfp-video.mp4?v=1",
      poster: "cfp-poster.jpg?v=1",
      title: "CFP ROUND ONE",
      cta: "CLAIM YOUR SQUARES",
      // Phones refuse to start sound without a tap. true  = start playing silently
      // right away; the first tap ANYWHERE turns the sound on and restarts the video.
      // false = wait on a big play button, so the video only ever plays with sound.
      mutedAutoplay: true
    }
  };
  var PARAM = "play";

  /* ---- only run when the link asked for a video ---- */
  var key = null;
  try { key = new URLSearchParams(window.location.search).get(PARAM); } catch (_) { return; }
  var v = key && VIDEOS[String(key).toLowerCase()];
  if (!v) return;

  try { build(v); } catch (err) {
    // Never let a video problem get between a visitor and the board.
    try { var o = document.getElementById("fcVideo"); if (o) o.remove(); } catch (_) {}
    document.documentElement.style.overflow = "";
  }

  function build(v) {
    /* ---------- styles ---------- */
    var css = "" +
      "#fcVideo{position:fixed;top:0;left:0;right:0;bottom:0;height:100vh;height:100dvh;z-index:1000;" +
        "display:flex;flex-direction:column;color:#FAF6F0;" +
        "background:radial-gradient(120% 70% at 50% 0%,#4a2408 0%,#201A16 55%,#120e0c 100%);" +
        "font-family:var(--body,'Barlow','Segoe UI',sans-serif);" +
        "opacity:1;transition:opacity .35s ease;-webkit-tap-highlight-color:transparent}" +
      "#fcVideo.fcvOut{opacity:0;pointer-events:none}" +
      "#fcVideo *{box-sizing:border-box}" +
      "#fcVideo button{font:inherit;cursor:pointer;border:0;margin:0}" +
      ".fcvTop{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px 10px}" +
      ".fcvBrand{font-family:var(--disp,'Big Shoulders Display',Impact,sans-serif);font-weight:800;" +
        "font-size:22px;letter-spacing:.04em;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".fcvBrand b{color:#FFC53D;font-weight:800;margin-left:8px}" +
      "@media (max-width:520px){.fcvBrand b{display:block;margin:5px 0 0;font-size:16px;letter-spacing:.08em}}" +
      ".fcvSkip{flex:none;background:rgba(250,246,240,.12);color:#FAF6F0;border-radius:999px;" +
        "padding:9px 14px;font-weight:600;font-size:14px;line-height:1}" +
      ".fcvSkip:hover{background:rgba(250,246,240,.22)}" +
      ".fcvStage{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 0 4px}" +
      ".fcvFrame{position:relative;background:#000;box-shadow:0 12px 40px rgba(0,0,0,.55)}" +
      ".fcvFrame video{display:block;width:100%;height:100%;background:#000;object-fit:contain}" +
      ".fcvSound{position:absolute;top:0;left:0;width:100%;height:100%;z-index:2;background:transparent;padding:0}" +
      ".fcvSound span{position:absolute;top:10px;left:50%;transform:translateX(-50%);" +
        "background:#FFC53D;color:#201A16;border-radius:999px;padding:11px 18px;white-space:nowrap;" +
        "font-family:var(--disp,'Big Shoulders Display',Impact,sans-serif);font-weight:800;font-size:19px;" +
        "letter-spacing:.05em;line-height:1;box-shadow:0 4px 18px rgba(0,0,0,.5);" +
        "animation:fcvPulse 1.6s ease-in-out infinite}" +
      "@keyframes fcvPulse{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.06)}}" +
      ".fcvPlay{position:absolute;top:0;left:0;width:100%;height:100%;z-index:2;background:rgba(18,14,12,.35);" +
        "display:flex;align-items:center;justify-content:center}" +
      ".fcvPlay span{width:84px;height:84px;border-radius:50%;background:#BF5700;display:flex;" +
        "align-items:center;justify-content:center;box-shadow:0 6px 24px rgba(0,0,0,.55)}" +
      ".fcvPlay span:after{content:'';display:block;margin-left:7px;border-style:solid;" +
        "border-width:17px 0 17px 28px;border-color:transparent transparent transparent #fff}" +
      ".fcvBottom{padding:14px 16px 22px;text-align:center}" +
      ".fcvCta{display:block;width:100%;max-width:460px;margin:0 auto;background:#BF5700;color:#fff;" +
        "border-radius:8px;padding:16px 18px;" +
        "font-family:var(--disp,'Big Shoulders Display',Impact,sans-serif);font-weight:800;font-size:24px;" +
        "letter-spacing:.05em;line-height:1}" +
      ".fcvCta:hover{background:#8F4100}" +
      ".fcvCta:active{transform:scale(.98)}" +
      ".fcvHint{margin:10px 0 0;font-size:13px;color:#b9ada1;display:none}" +
      ".fcvTapNote{margin:12px 0 0;font-size:15px;font-weight:600;color:#FFC53D}" +
      "@media (orientation:portrait) and (max-width:700px){.fcvHint{display:block}}" +
      /* phone turned sideways: video takes the whole screen */
      "@media (orientation:landscape) and (max-height:500px){" +
        ".fcvTop{position:absolute;top:8px;right:10px;z-index:3;padding:0}" +
        ".fcvBrand{display:none}" +
        ".fcvSkip{background:rgba(18,14,12,.72)}" +
        ".fcvStage{padding:0}" +
        ".fcvBottom{display:none}" +
        ".fcvFrame{box-shadow:none}" +
      "}" +
      ".fcvHide{display:none !important}";
    var style = document.createElement("style");
    style.id = "fcVideoStyle";
    style.textContent = css;
    document.head.appendChild(style);

    /* ---------- markup ---------- */
    var wrap = document.createElement("div");
    wrap.id = "fcVideo";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", "4th and Cold video: " + v.title);
    wrap.innerHTML =
      '<div class="fcvTop">' +
        '<div class="fcvBrand">4TH &amp; COLD<b></b></div>' +
        '<button type="button" class="fcvSkip">Skip to squares ✕</button>' +
      '</div>' +
      '<div class="fcvStage">' +
        '<div class="fcvFrame">' +
          '<video playsinline webkit-playsinline preload="auto"></video>' +
          '<button type="button" class="fcvSound fcvHide"><span>🔊 TAP FOR SOUND</span></button>' +
          '<button type="button" class="fcvPlay fcvHide" aria-label="Play video"><span></span></button>' +
        '</div>' +
      '</div>' +
      '<div class="fcvBottom">' +
        '<button type="button" class="fcvCta"></button>' +
        '<p class="fcvTapNote fcvHide">Sound is off — tap anywhere to turn it on</p>' +
        '<p class="fcvHint">Turn your phone sideways for the big screen</p>' +
      '</div>';

    var stage = wrap.querySelector(".fcvStage");
    var frame = wrap.querySelector(".fcvFrame");
    var video = wrap.querySelector("video");
    var soundBtn = wrap.querySelector(".fcvSound");
    var playBtn = wrap.querySelector(".fcvPlay");
    var skipBtn = wrap.querySelector(".fcvSkip");
    var ctaBtn = wrap.querySelector(".fcvCta");
    var tapNote = wrap.querySelector(".fcvTapNote");
    wrap.querySelector(".fcvBrand b").textContent = v.title;
    ctaBtn.textContent = v.cta + " →";

    video.poster = v.poster;
    video.src = v.src;

    var prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.appendChild(wrap);

    /* ---------- keep the picture as large as the space allows ---------- */
    function fit() {
      var ratio = (video.videoWidth && video.videoHeight) ? video.videoWidth / video.videoHeight : 16 / 9;
      var w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      var fw = Math.min(w, h * ratio);
      frame.style.width = Math.floor(fw) + "px";
      frame.style.height = Math.floor(fw / ratio) + "px";
    }
    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("orientationchange", function () { setTimeout(fit, 250); });
    video.addEventListener("loadedmetadata", fit);

    /* ---------- playback: sound if the browser allows it, otherwise
       muted with a big "tap for sound", otherwise a play button ---------- */
    function show(el) { el.classList.remove("fcvHide"); }
    function hide(el) { el.classList.add("fcvHide"); }

    function tryPlay() {
      var p;
      try { p = video.play(); } catch (e) { return Promise.reject(e); }
      return (p && p.then) ? p : Promise.resolve();
    }

    var waitingForSound = false;

    function start() {
      video.muted = false;
      tryPlay().catch(function () {
        if (!v.mutedAutoplay) return Promise.reject();
        video.muted = true;
        video.setAttribute("muted", "");
        waitingForSound = true;
        return tryPlay().then(function () {
          show(soundBtn);
          show(tapNote);
        }, function (e) { waitingForSound = false; throw e; });
      }).catch(function () {
        // Sound-only mode, or autoplay fully blocked (e.g. iPhone Low Power Mode):
        // one tap on the play button starts it with sound.
        show(playBtn);
      });
    }

    function soundOn() {
      if (!waitingForSound) return;
      waitingForSound = false;
      video.muted = false;
      video.removeAttribute("muted");
      video.volume = 1;
      if (video.currentTime < 20) { try { video.currentTime = 0; } catch (_) {} }
      hide(soundBtn);
      hide(tapNote);
      video.controls = true;
      tryPlay().catch(function () {});
    }

    video.addEventListener("playing", function () {
      hide(playBtn);
      // native pause / scrub / fullscreen once it's rolling with sound
      if (!waitingForSound) video.controls = true;
    });

    // While it is playing silently, the first tap anywhere on the overlay
    // (other than Skip / Claim your squares) turns the sound on.
    wrap.addEventListener("click", function (e) {
      if (!waitingForSound) return;
      if (e.target.closest && e.target.closest(".fcvSkip,.fcvCta")) return;
      soundOn();
    });

    playBtn.addEventListener("click", function () {
      video.muted = false;
      video.removeAttribute("muted");
      hide(playBtn);
      tryPlay().catch(function () { show(playBtn); });
    });

    /* ---------- leaving the video = arriving on the board ---------- */
    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      try { video.pause(); } catch (_) {}
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener("resize", fit);
      document.removeEventListener("keydown", onKey);
      // Drop ?play=... so a refresh shows the board, not the video again.
      try {
        var u = new URL(window.location.href);
        u.searchParams.delete(PARAM);
        window.history.replaceState(null, "", u.pathname + (u.searchParams.toString() ? "?" + u.searchParams.toString() : "") + u.hash);
      } catch (_) {}
      wrap.classList.add("fcvOut");
      setTimeout(function () {
        try { video.removeAttribute("src"); video.load(); } catch (_) {} // stop downloading
        wrap.remove();
        style.remove();
        window.scrollTo(0, 0);
      }, 380);
    }
    function onKey(e) { if (e.key === "Escape") close(); }

    skipBtn.addEventListener("click", close);
    ctaBtn.addEventListener("click", close);
    video.addEventListener("ended", close);
    video.addEventListener("error", close); // missing/broken file: just show the board
    document.addEventListener("keydown", onKey);

    start();
  }
})();
