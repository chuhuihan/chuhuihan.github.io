(function () {
  var CLICKS_TO_TOGGLE = 5;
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

    function applyProgress(next, animate) {
      progress = Math.max(0, Math.min(CLICKS_TO_TOGGLE, next));
      var ratio = progress / CLICKS_TO_TOGGLE;

      link.classList.toggle("no-anim", !animate);
      link.style.setProperty("--reveal-progress", String(ratio));
      link.classList.toggle("is-revealing", progress > 0 && progress < CLICKS_TO_TOGGLE);
      link.classList.toggle("is-ready", progress >= CLICKS_TO_TOGGLE);
      photo.classList.toggle("is-flipped", progress >= CLICKS_TO_TOGGLE);

      var locked = progress < CLICKS_TO_TOGGLE;
      link.setAttribute("aria-hidden", locked ? "true" : "false");
      if (locked) {
        link.setAttribute("tabindex", "-1");
      } else {
        link.removeAttribute("tabindex");
      }

      setUnlocked(progress >= CLICKS_TO_TOGGLE);
    }

    if (isUnlocked()) {
      // Keep casual photo; fade about link in with .fade-photo timing
      progress = CLICKS_TO_TOGGLE;
      setUnlocked(true);
      photo.classList.add("is-flipped");
      link.classList.remove("is-revealing", "no-anim");
      link.style.setProperty("--reveal-progress", "1");
      link.classList.add("is-ready", "about-enter");
      link.setAttribute("aria-hidden", "false");
      link.removeAttribute("tabindex");

      function finishEnter(event) {
        if (event && event.animationName && event.animationName !== "fadeInAbout") {
          return;
        }
        link.classList.remove("about-enter");
        link.removeEventListener("animationend", finishEnter);
      }

      link.addEventListener("animationend", finishEnter);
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
