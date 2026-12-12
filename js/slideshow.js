(function () {
  function initAboutShelf(root) {
    var tabBtns = Array.prototype.slice.call(root.querySelectorAll("[data-tab]"));
    var panels = Array.prototype.slice.call(root.querySelectorAll("[data-panel]"));
    var lbRoot = document.getElementById("about-lightbox");
    var lbImg = document.getElementById("about-lightbox-img");
    var lbCaption = document.getElementById("about-lightbox-caption");
    if (!lbRoot || !lbImg || !lbCaption) return;

    var lightbox = { open: false, images: [], index: 0, label: "" };

    function paintLightbox() {
      var item = lightbox.images[lightbox.index];
      if (!item) return;
      lbImg.src = item.src;
      lbImg.alt = item.alt;
      lbCaption.textContent =
        lightbox.label +
        " · " +
        (lightbox.index + 1) +
        " / " +
        lightbox.images.length +
        (item.caption ? " · " + item.caption : "");
    }

    function openLightbox(images, index, label) {
      lightbox = {
        open: true,
        images: images,
        index: index || 0,
        label: label || "",
      };
      paintLightbox();
      lbRoot.hidden = false;
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      lightbox.open = false;
      lbRoot.hidden = true;
      document.body.style.overflow = "";
    }

    function stepLightbox(delta) {
      if (!lightbox.open || !lightbox.images.length) return;
      var n = lightbox.images.length;
      lightbox.index = (((lightbox.index + delta) % n) + n) % n;
      paintLightbox();
    }

    lbRoot.querySelectorAll("[data-lightbox-close]").forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });
    lbRoot.querySelector("[data-lightbox-prev]").addEventListener("click", function () {
      stepLightbox(-1);
    });
    lbRoot.querySelector("[data-lightbox-next]").addEventListener("click", function () {
      stepLightbox(1);
    });

    document.addEventListener("keydown", function (e) {
      if (!lightbox.open) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });

    function applySetFrame(panel) {
      var viewport = panel.querySelector("[data-viewport]");
      var media = panel.querySelector(".about-shelf-media");
      var ratio = panel.getAttribute("data-frame") || "4 / 3";
      var value = panel.getAttribute("data-frame-value") || "1.333";
      var orient = panel.getAttribute("data-orient") || "landscape";
      panel.style.setProperty("--shelf-ratio", ratio);
      panel.style.setProperty("--shelf-ratio-value", value);
      if (viewport) {
        viewport.style.setProperty("--shelf-ratio", ratio);
        viewport.style.setProperty("--shelf-ratio-value", value);
      }
      if (media) {
        media.style.setProperty("--shelf-ratio-value", value);
      }
      root.classList.toggle("is-portrait", orient === "portrait");
      root.classList.toggle("is-landscape", orient !== "portrait");
    }

    function activatePanel(id) {
      tabBtns.forEach(function (b) {
        var on = b.getAttribute("data-tab") === id;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      panels.forEach(function (panel) {
        var on = panel.getAttribute("data-panel") === id;
        panel.classList.toggle("is-active", on);
        if (on) applySetFrame(panel);
      });
    }

    tabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activatePanel(btn.getAttribute("data-tab"));
      });
    });

    panels.forEach(function (panel) {
      var viewport = panel.querySelector("[data-viewport]");
      var track = panel.querySelector("[data-track]");
      var progress = panel.querySelector("[data-progress]");
      var slides = Array.prototype.slice.call(
        panel.querySelectorAll(".about-shelf-slide")
      );
      var images = slides.map(function (slide) {
        var img = slide.querySelector("img");
        return {
          src: img.getAttribute("src"),
          alt: img.getAttribute("alt") || "",
          caption: img.getAttribute("data-caption") || "",
        };
      });
      var label = panel.getAttribute("data-label") || "";
      var index = 0;
      var startX = 0;
      var startY = 0;
      var deltaX = 0;
      var dragging = false;
      var moved = false;
      var axis = null;
      var activePointer = null;
      var isTouch = false;

      applySetFrame(panel);

      function apply(instant) {
        if (instant) track.classList.add("is-instant");
        else track.classList.remove("is-instant");
        track.style.transform =
          "translateX(calc(" + -index * 100 + "% + " + deltaX + "px))";
        progress.style.width = ((index + 1) / slides.length) * 100 + "%";
        if (instant) {
          void track.offsetWidth;
          track.classList.remove("is-instant");
        }
      }

      function show(next) {
        index = ((next % slides.length) + slides.length) % slides.length;
        deltaX = 0;
        apply(false);
      }

      function expand() {
        openLightbox(images, index, label);
      }

      function resetGesture() {
        dragging = false;
        moved = false;
        axis = null;
        activePointer = null;
        deltaX = 0;
        viewport.classList.remove("is-dragging");
        track.classList.remove("is-instant");
      }

      panel.querySelector("[data-prev]").addEventListener("click", function () {
        show(index - 1);
      });
      panel.querySelector("[data-next]").addEventListener("click", function () {
        show(index + 1);
      });

      viewport.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        isTouch = e.pointerType === "touch" || e.pointerType === "pen";
        dragging = true;
        moved = false;
        axis = null;
        activePointer = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        deltaX = 0;
        // Desktop keeps immediate capture; phone waits until the gesture is clearly horizontal
        // so vertical page scrolling still works.
        if (!isTouch) {
          viewport.setPointerCapture(e.pointerId);
          viewport.classList.add("is-dragging");
          track.classList.add("is-instant");
        }
      });
      viewport.addEventListener("pointermove", function (e) {
        if (!dragging || e.pointerId !== activePointer) return;
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;

        if (!axis) {
          if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
          axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
          if (axis === "y") {
            // Vertical intent: abandon gallery drag so the page can scroll.
            if (viewport.hasPointerCapture && viewport.hasPointerCapture(e.pointerId)) {
              viewport.releasePointerCapture(e.pointerId);
            }
            resetGesture();
            apply(false);
            return;
          }
          if (isTouch) {
            try {
              viewport.setPointerCapture(e.pointerId);
            } catch (err) {}
            viewport.classList.add("is-dragging");
            track.classList.add("is-instant");
          }
        }

        if (axis !== "x") return;
        deltaX = dx;
        if (Math.abs(deltaX) > 8) moved = true;
        apply(true);
      });
      function onUp(e) {
        if (!dragging || (activePointer != null && e.pointerId !== activePointer)) return;
        var wasTouch = isTouch;
        var wasMoved = moved;
        var wasAxis = axis;
        var finalDelta = deltaX;
        resetGesture();

        if (wasAxis === "y") {
          apply(false);
          return;
        }

        var threshold = viewport.clientWidth * 0.18;
        if (finalDelta < -threshold) show(index + 1);
        else if (finalDelta > threshold) show(index - 1);
        else if (!wasMoved && wasAxis !== "y") {
          // Phone: only open lightbox on a clear tap (no drag axis). Desktop unchanged.
          if (!wasTouch || wasAxis === null) expand();
          else show(index);
        } else {
          show(index);
        }
      }
      viewport.addEventListener("pointerup", onUp);
      viewport.addEventListener("pointercancel", onUp);

      show(0);
    });

    var active = root.querySelector(".about-shelf-panel.is-active") || panels[0];
    if (active) applySetFrame(active);
  }

  function init() {
    var shelf = document.querySelector("[data-about-shelf]");
    if (shelf) initAboutShelf(shelf);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
