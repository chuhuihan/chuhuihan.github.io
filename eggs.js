(function () {
  var CLICKS_TO_TOGGLE = 3;
  var STORAGE_KEY = "aboutUnlocked";

  function isUnlocked() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function setUnlocked(value) {
    try {
      if (value) {
        localStorage.setItem(STORAGE_KEY, "1");
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {}
  }

  function init() {
    var photo = document.getElementById("photo-egg");
    var link = document.getElementById("about-reveal");
    if (!photo || !link) return;

    var progress = 0;
    var typeToken = 0;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // "abo" → "about" → "about me!"
    var PHRASE = "about me!";
    var STAGES = [0, 3, 5, 9];

    function prefixWidth(count) {
      var text = link.querySelector(".about-reveal-text");
      var cs = window.getComputedStyle(text);
      var probe = document.createElement("span");
      probe.style.position = "absolute";
      probe.style.visibility = "hidden";
      probe.style.whiteSpace = "pre";
      probe.style.font = cs.font;
      probe.style.letterSpacing = cs.letterSpacing;
      probe.textContent = count ? PHRASE.slice(0, count) : "";
      document.body.appendChild(probe);
      var width = probe.getBoundingClientRect().width;
      probe.remove();
      return width;
    }

    function typeRange(from, to, animate, finish) {
      var text = link.querySelector(".about-reveal-text");
      if (!text) return;
      var token = ++typeToken;
      var chars = Math.max(0, to - from);
      var fromPx = prefixWidth(from);
      var toPx = prefixWidth(to);

      if (!finish) link.classList.remove("is-typed");

      if (!animate || reduceMotion || chars === 0) {
        text.style.animation = "none";
        text.style.width = toPx + "px";
        if (finish && to > 0) link.classList.add("is-typed");
        return;
      }

      text.style.setProperty("--typed-from", fromPx + "px");
      text.style.setProperty("--typed-to", toPx + "px");
      text.style.width = fromPx + "px";
      text.style.animation = "none";
      void text.offsetWidth;
      var blink = finish
        ? "blink-caret 0.75s step-end 3 forwards"
        : "blink-caret 0.75s step-end infinite";
      text.style.animation =
        "type-step " + (chars * 75) + "ms steps(" + chars + ", end) forwards, " + blink;

      function onEnd(event) {
        if (token !== typeToken) return;
        if (!event || event.animationName !== "type-step") return;
        text.style.width = toPx + "px";
        if (finish) link.classList.add("is-typed");
        text.removeEventListener("animationend", onEnd);
      }

      text.addEventListener("animationend", onEnd);
    }

    function applyProgress(next, animate) {
      progress = Math.max(0, Math.min(CLICKS_TO_TOGGLE, next));
      var done = progress >= CLICKS_TO_TOGGLE;

      link.classList.toggle("no-anim", !animate);
      link.style.setProperty("--reveal-progress", progress > 0 ? "1" : "0");
      link.classList.toggle("is-showing", progress > 0);
      link.classList.toggle("is-ready", done);
      photo.classList.toggle("is-flipped", done);

      link.setAttribute("aria-hidden", done ? "false" : "true");
      if (done) {
        link.removeAttribute("tabindex");
      } else {
        link.setAttribute("tabindex", "-1");
      }

      setUnlocked(done);

      if (progress === 0) {
        typeRange(0, 0, false, false);
        return;
      }

      typeRange(animate ? STAGES[progress - 1] : STAGES[progress], STAGES[progress], animate, done);
    }

    if (isUnlocked()) {
      progress = CLICKS_TO_TOGGLE;
      setUnlocked(true);
      photo.classList.add("is-flipped");
      link.classList.remove("is-revealing", "no-anim", "about-enter");

      if (reduceMotion) {
        link.classList.add("is-showing", "is-ready", "is-typed");
        link.setAttribute("aria-hidden", "false");
        link.removeAttribute("tabindex");
        var full = link.querySelector(".about-reveal-text");
        if (full) full.style.width = prefixWidth(9) + "px";
      } else {
        link.setAttribute("aria-hidden", "true");
        link.setAttribute("tabindex", "-1");
        window.setTimeout(function () {
          link.classList.add("is-showing", "is-ready");
          link.setAttribute("aria-hidden", "false");
          link.removeAttribute("tabindex");
          typeRange(0, 9, true, true);
        }, 1000);
      }
    } else {
      applyProgress(0, false);
    }

    photo.addEventListener("click", function () {
      photo.classList.add("is-nudge");
      window.setTimeout(function () {
        photo.classList.remove("is-nudge");
      }, 180);

      // From casual/unlocked: one click resets everything
      if (progress >= CLICKS_TO_TOGGLE) {
        applyProgress(0, true);
        return;
      }

      applyProgress(progress + 1, true);
    });

    link.addEventListener("click", function (event) {
      if (progress < CLICKS_TO_TOGGLE) {
        event.preventDefault();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
