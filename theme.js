(function () {
  var STORAGE_THEME = "theme";
  var STORAGE_ACCENT = "accent";
  var STORAGE_ATM = "atmosphere";
  var DEFAULT_THEME = "dark";
  var DEFAULT_ACCENT = "#5397e4";
  var DEFAULT_ATM = "none";
  var ALLOWED_ATM = {
    none: 1,
    glow: 1,
    grid: 1,
    motion: 1,
    horizon: 1,
    scan: 1
  };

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

  function normalizeHex(hex) {
    if (!hex) return DEFAULT_ACCENT;
    var cleaned = String(hex).trim().replace("#", "").toLowerCase();
    if (cleaned.length === 3) {
      cleaned = cleaned
        .split("")
        .map(function (ch) {
          return ch + ch;
        })
        .join("");
    }
    if (!/^[0-9a-f]{6}$/.test(cleaned)) return DEFAULT_ACCENT;
    return "#" + cleaned;
  }

  function applyAccent(accent) {
    accent = normalizeHex(accent);
    document.documentElement.style.setProperty("--accent", accent);
    document.documentElement.style.setProperty(
      "--accent-muted",
      hexToRgba(accent, 0.25)
    );
    try {
      localStorage.setItem(STORAGE_ACCENT, accent);
    } catch (e) {}

    var matched = false;
    document.querySelectorAll(".accent-swatch").forEach(function (btn) {
      var isMatch = normalizeHex(btn.getAttribute("data-accent")) === accent;
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
      if (isMatch) matched = true;
    });

    var customInput = document.getElementById("accent-custom");
    var customWrap = document.querySelector(".accent-custom");
    if (customInput) customInput.value = accent;
    if (customWrap) {
      customWrap.classList.toggle("is-active", !matched);
      customWrap.setAttribute("aria-pressed", !matched ? "true" : "false");
    }
  }

  function applyAtmosphere(mode) {
    if (!ALLOWED_ATM[mode]) mode = DEFAULT_ATM;
    document.body.setAttribute("data-atm", mode);
    var layer = document.querySelector(".home-atmosphere");
    if (layer) layer.setAttribute("data-atm", mode);
    try {
      localStorage.setItem(STORAGE_ATM, mode);
    } catch (e) {}
    document.querySelectorAll("[data-atm-option]").forEach(function (btn) {
      btn.setAttribute(
        "aria-pressed",
        btn.getAttribute("data-atm-option") === mode ? "true" : "false"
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
    var atmosphere = getStored(STORAGE_ATM, "") || getStored("atmPreview", DEFAULT_ATM);
    applyTheme(theme);
    applyAccent(accent);
    if (document.querySelector("[data-atm-option]")) {
      applyAtmosphere(atmosphere);
    }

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

    var customInput = document.getElementById("accent-custom");
    var colorPickerOpen = false;
    if (customInput) {
      customInput.addEventListener("input", function () {
        applyAccent(customInput.value);
      });
      customInput.addEventListener("change", function () {
        applyAccent(customInput.value);
      });
      customInput.addEventListener("focus", function () {
        colorPickerOpen = true;
      });
      customInput.addEventListener("blur", function () {
        colorPickerOpen = false;
      });
    }

    document.querySelectorAll("[data-atm-option]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyAtmosphere(btn.getAttribute("data-atm-option"));
      });
    });

    var dock = document.querySelector(".theme-dock");
    var hit = document.querySelector(".theme-dock-hit");
    var hint = document.querySelector(".theme-dock-hint");

    function closeDock() {
      if (!dock || colorPickerOpen) return;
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
