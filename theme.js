(function () {
  var STORAGE_THEME = "theme";
  var STORAGE_ACCENT = "accent";
  var DEFAULT_THEME = "dark";
  var DEFAULT_ACCENT = "#5397e4";

  function hexToRgba(hex, alpha) {
    var cleaned = hex.replace("#", "");
    if (cleaned.length === 3) {
      cleaned = cleaned
        .split("")
        .map(function (ch) {
          return ch + ch;
        })
        .join("");
    }
    var num = parseInt(cleaned, 16);
    var r = (num >> 16) & 255;
    var g = (num >> 8) & 255;
    var b = num & 255;
    return "rgba(" + r + ", " + g + ", " + b + ", " + alpha + ")";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_THEME, theme);
    } catch (e) {}
    var toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
      toggle.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
    }
  }

  function applyAccent(accent) {
    document.documentElement.style.setProperty("--accent", accent);
    document.documentElement.style.setProperty(
      "--accent-muted",
      hexToRgba(accent, 0.25)
    );
    try {
      localStorage.setItem(STORAGE_ACCENT, accent);
    } catch (e) {}
    document.querySelectorAll(".accent-swatch").forEach(function (btn) {
      btn.setAttribute(
        "aria-pressed",
        btn.getAttribute("data-accent") === accent ? "true" : "false"
      );
    });
  }

  function getStored(key, fallback) {
    try {
      return localStorage.getItem(key) || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function init() {
    var theme = getStored(STORAGE_THEME, DEFAULT_THEME);
    var accent = getStored(STORAGE_ACCENT, DEFAULT_ACCENT);
    applyTheme(theme);
    applyAccent(accent);

    var toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var next =
          document.documentElement.getAttribute("data-theme") === "light"
            ? "dark"
            : "light";
        applyTheme(next);
      });
    }

    document.querySelectorAll(".accent-swatch").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyAccent(btn.getAttribute("data-accent"));
      });
    });

    var dock = document.querySelector(".theme-dock");
    var hit = document.querySelector(".theme-dock-hit");
    var hint = document.querySelector(".theme-dock-hint");

    function closeDock() {
      if (!dock) return;
      dock.classList.remove("is-open");
      var active = document.activeElement;
      if (active && dock.contains(active) && typeof active.blur === "function") {
        active.blur();
      }
    }

    if (dock && hit && hint) {
      hint.addEventListener("click", function (event) {
        event.stopPropagation();
        dock.classList.toggle("is-open");
      });

      // Close on mouse leave so a clicked control's focus doesn't keep it open
      hit.addEventListener("mouseleave", closeDock);

      document.addEventListener("click", function (event) {
        if (!dock.contains(event.target)) {
          closeDock();
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
