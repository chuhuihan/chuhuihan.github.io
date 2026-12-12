(function () {
  var GALLERIES = [
    {
      id: "soccer",
      label: "soccer",
      link: {
        href: "https://www.instagram.com/chusocc/",
        text: "follow me @chusocc!",
      },
      images: [
        { src: "../media/about/soccer/team.JPEG", alt: "Soccer team photo", caption: "team" },
        { src: "../media/about/soccer/action.JPEG", alt: "Soccer action shot", caption: "action" },
        { src: "../media/about/soccer/solo.JPEG", alt: "Soccer portrait", caption: "solo" },
        { src: "../media/about/soccer/offsides.JPEG", alt: "Soccer offsides moment", caption: "offsides" },
        { src: "../media/about/soccer/soloturned.JPEG", alt: "Soccer portrait turned", caption: "turned" },
      ],
    },
    {
      id: "food",
      label: "some dishes i've cooked",
      images: [
        { src: "../media/about/food/macandsteak.jpeg", alt: "Mac and steak", caption: "mac & steak" },
        { src: "../media/about/food/katsucurry.jpeg", alt: "Katsu curry", caption: "katsu curry" },
        { src: "../media/about/food/kimchijjigae.jpeg", alt: "Kimchi jjigae", caption: "kimchi jjigae" },
        { src: "../media/about/food/tomatoegg.jpeg", alt: "Tomato egg", caption: "tomato egg" },
      ],
    },
    {
      id: "cat",
      label: "cat",
      images: [
        { src: "../media/about/cat/cat.jpeg", alt: "Cat portrait", caption: "portrait" },
        { src: "../media/about/cat/catloaf.jpeg", alt: "Cat loaf", caption: "loaf" },
        { src: "../media/about/cat/catsleepy.jpeg", alt: "Sleepy cat", caption: "sleepy" },
        { src: "../media/about/cat/catshrimp.jpeg", alt: "Cat shrimp pose", caption: "shrimp" },
        { src: "../media/about/cat/catbed.jpeg", alt: "Cat in bed", caption: "bed" },
      ],
    },
  ];

  var HINTS = {
    "shelf-swipe":
      "Hybrid A: one centered shelf. Tabs switch sets; drag/arrows browse; click (without dragging) or Expand opens lightbox.",
    "shelf-mosaic":
      "Hybrid B: one centered shelf. Tabs switch sets; mosaic peeks the active set; click a tile to open lightbox.",
    current: "Baseline: square frame, fade crossfade, clickable dots. Hover pauses autoplay.",
    polaroid: "Stacked polaroids with slight tilt. Use ‹ › to flip through prints.",
    mosaic: "Overlapping peek tiles. Hover to lift; click to expand one photo in place.",
    swipe: "Drag / swipe the photo, or use arrows. Thin progress bar tracks position.",
    kenburns: "Soft crossfade plus slow zoom/pan on the active still. Hover pauses.",
    lightbox: "Same compact gallery — click the photo (or press Enter) to open a larger viewer with arrow keys.",
    tabbed: "One shared viewer. Switch soccer / food / cat with the tabs above the frame.",
    scrub: "Move across the thumbnail strip to scrub-preview. Click a thumb to lock it.",
  };

  var TILTS = [-3.5, 2.8, -1.8, 4.2, -2.4];
  var INTERVAL_MS = 4000;
  var stage = document.getElementById("lab-stage");
  var hint = document.getElementById("lab-hint");
  var tabs = Array.prototype.slice.call(
    document.querySelectorAll(".lab-picker [data-style]")
  );
  var cleanups = [];
  var lightboxState = { open: false, images: [], index: 0, setLabel: "" };

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function labelHtml(gallery) {
    var html = esc(gallery.label);
    if (gallery.link) {
      html +=
        ' <a href="' +
        esc(gallery.link.href) +
        '" target="_blank" rel="noopener noreferrer" class="link-accent underline decoration-dotted underline-offset-4">' +
        esc(gallery.link.text) +
        "</a>";
    }
    return html;
  }

  function preferReducedMotion() {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function onCleanup(fn) {
    cleanups.push(fn);
  }

  function runCleanups() {
    while (cleanups.length) {
      try {
        cleanups.pop()();
      } catch (e) {}
    }
  }

  function bindAutoplay(root, show, getIndex) {
    var timer = null;
    function start() {
      stop();
      if (preferReducedMotion()) return;
      timer = window.setInterval(function () {
        show(getIndex() + 1);
      }, INTERVAL_MS);
    }
    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }
    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", function (event) {
      if (!root.contains(event.relatedTarget)) start();
    });
    onCleanup(stop);
    start();
    return { start: start, stop: stop };
  }

  function initFadeDots(root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll("[data-slide]"));
    var dots = Array.prototype.slice.call(root.querySelectorAll("[data-dot]"));
    if (!slides.length) return;
    var index = 0;
    function show(next) {
      index = ((next % slides.length) + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === index);
        if (slide.classList.contains("kb-ready")) {
          slide.classList.toggle("kb-alt", index % 2 === 1);
        }
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === index);
      });
    }
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        show(i);
        auto.start();
      });
    });
    show(0);
    var auto = bindAutoplay(root, show, function () {
      return index;
    });
  }

  /* ——— Renderers ——— */

  function renderCurrent() {
    var html = '<div class="lab-grid">';
    GALLERIES.forEach(function (g) {
      html += '<section class="lab-current" data-proto="fade">';
      html += '<p class="lab-set-label">' + labelHtml(g) + "</p>";
      html += '<div class="lab-current-frame">';
      g.images.forEach(function (img, i) {
        html +=
          '<img src="' +
          esc(img.src) +
          '" alt="' +
          esc(img.alt) +
          '"' +
          (i === 0 ? ' class="is-active"' : "") +
          " data-slide />";
      });
      html += "</div><div class=\"lab-dots\" role=\"tablist\">";
      g.images.forEach(function (_, i) {
        html +=
          '<button type="button"' +
          (i === 0 ? ' class="is-active"' : "") +
          ' aria-label="Show photo ' +
          (i + 1) +
          '" data-dot></button>';
      });
      html += "</div></section>";
    });
    html += "</div>";
    stage.innerHTML = html;
    stage.querySelectorAll('[data-proto="fade"]').forEach(initFadeDots);
  }

  function renderPolaroid() {
    var html = '<div class="lab-grid">';
    GALLERIES.forEach(function (g) {
      html += '<section class="lab-polaroid" data-proto="polaroid">';
      html += '<p class="lab-set-label">' + labelHtml(g) + "</p>";
      html += '<div class="lab-polaroid-stage">';
      g.images.forEach(function (img, i) {
        html +=
          '<figure class="lab-polaroid-card' +
          (i === 0 ? " is-active" : "") +
          '" style="--tilt:' +
          TILTS[i % TILTS.length] +
          'deg" data-card>' +
          '<img src="' +
          esc(img.src) +
          '" alt="' +
          esc(img.alt) +
          '" />' +
          "<figcaption>" +
          esc(img.caption) +
          "</figcaption></figure>";
      });
      html += "</div>";
      html +=
        '<div class="lab-polaroid-nav">' +
        '<button type="button" data-prev aria-label="Previous">‹</button>' +
        '<button type="button" data-next aria-label="Next">›</button>' +
        "</div></section>";
    });
    html += "</div>";
    stage.innerHTML = html;

    stage.querySelectorAll('[data-proto="polaroid"]').forEach(function (root) {
      var cards = Array.prototype.slice.call(root.querySelectorAll("[data-card]"));
      var index = 0;
      function show(next) {
        index = ((next % cards.length) + cards.length) % cards.length;
        cards.forEach(function (card, i) {
          card.classList.toggle("is-active", i === index);
        });
      }
      root.querySelector("[data-prev]").addEventListener("click", function () {
        show(index - 1);
      });
      root.querySelector("[data-next]").addEventListener("click", function () {
        show(index + 1);
      });
    });
  }

  function renderMosaic() {
    var html = '<div class="lab-grid">';
    GALLERIES.forEach(function (g) {
      html += '<section class="lab-mosaic" data-proto="mosaic">';
      html += '<p class="lab-set-label">' + labelHtml(g) + "</p>";
      html += '<div class="lab-mosaic-board">';
      g.images.forEach(function (img, i) {
        html +=
          '<button type="button" class="lab-mosaic-tile" data-tile aria-label="' +
          esc(img.alt) +
          '">' +
          '<img src="' +
          esc(img.src) +
          '" alt="" />' +
          "</button>";
      });
      html += "</div></section>";
    });
    html += "</div>";
    stage.innerHTML = html;

    stage.querySelectorAll('[data-proto="mosaic"]').forEach(function (root) {
      var tiles = Array.prototype.slice.call(root.querySelectorAll("[data-tile]"));
      tiles.forEach(function (tile) {
        tile.addEventListener("click", function () {
          var was = tile.classList.contains("is-expanded");
          tiles.forEach(function (t) {
            t.classList.remove("is-expanded", "is-focus");
          });
          if (!was) tile.classList.add("is-expanded", "is-focus");
        });
      });
    });
  }

  function renderSwipe() {
    var html = '<div class="lab-grid">';
    GALLERIES.forEach(function (g) {
      html += '<section class="lab-swipe" data-proto="swipe">';
      html += '<p class="lab-set-label">' + labelHtml(g) + "</p>";
      html += '<div class="lab-swipe-viewport" data-viewport>';
      html += '<div class="lab-swipe-track" data-track>';
      g.images.forEach(function (img) {
        html +=
          '<div class="lab-swipe-slide"><img src="' +
          esc(img.src) +
          '" alt="' +
          esc(img.alt) +
          '" draggable="false" /></div>';
      });
      html += "</div></div>";
      html +=
        '<div class="lab-swipe-controls">' +
        '<button type="button" data-prev aria-label="Previous">‹</button>' +
        '<div class="lab-swipe-progress"><span data-progress></span></div>' +
        '<button type="button" data-next aria-label="Next">›</button>' +
        "</div></section>";
    });
    html += "</div>";
    stage.innerHTML = html;

    stage.querySelectorAll('[data-proto="swipe"]').forEach(function (root) {
      var viewport = root.querySelector("[data-viewport]");
      var track = root.querySelector("[data-track]");
      var progress = root.querySelector("[data-progress]");
      var slides = Array.prototype.slice.call(root.querySelectorAll(".lab-swipe-slide"));
      var index = 0;
      var startX = 0;
      var deltaX = 0;
      var dragging = false;

      function apply(instant) {
        if (instant) track.classList.add("is-instant");
        else track.classList.remove("is-instant");
        track.style.transform =
          "translateX(calc(" + -index * 100 + "% + " + deltaX + "px))";
        progress.style.width = ((index + 1) / slides.length) * 100 + "%";
        if (instant) {
          // force reflow then restore transition
          void track.offsetWidth;
          track.classList.remove("is-instant");
        }
      }

      function show(next) {
        index = ((next % slides.length) + slides.length) % slides.length;
        deltaX = 0;
        apply(false);
      }

      root.querySelector("[data-prev]").addEventListener("click", function () {
        show(index - 1);
      });
      root.querySelector("[data-next]").addEventListener("click", function () {
        show(index + 1);
      });

      function onDown(clientX) {
        dragging = true;
        startX = clientX;
        deltaX = 0;
        viewport.classList.add("is-dragging");
        track.classList.add("is-instant");
      }
      function onMove(clientX) {
        if (!dragging) return;
        deltaX = clientX - startX;
        apply(true);
      }
      function onUp() {
        if (!dragging) return;
        dragging = false;
        viewport.classList.remove("is-dragging");
        track.classList.remove("is-instant");
        var threshold = viewport.clientWidth * 0.18;
        if (deltaX < -threshold) show(index + 1);
        else if (deltaX > threshold) show(index - 1);
        else show(index);
      }

      viewport.addEventListener("pointerdown", function (e) {
        viewport.setPointerCapture(e.pointerId);
        onDown(e.clientX);
      });
      viewport.addEventListener("pointermove", function (e) {
        onMove(e.clientX);
      });
      viewport.addEventListener("pointerup", onUp);
      viewport.addEventListener("pointercancel", onUp);

      show(0);
    });
  }

  function renderKenBurns() {
    var html = '<div class="lab-grid">';
    GALLERIES.forEach(function (g) {
      html += '<section class="lab-kb" data-proto="fade">';
      html += '<p class="lab-set-label">' + labelHtml(g) + "</p>";
      html += '<div class="lab-kb-frame">';
      g.images.forEach(function (img, i) {
        html +=
          '<img src="' +
          esc(img.src) +
          '" alt="' +
          esc(img.alt) +
          '" class="kb-ready' +
          (i === 0 ? " is-active" : "") +
          '" data-slide />';
      });
      html += "</div><div class=\"lab-dots\" role=\"tablist\">";
      g.images.forEach(function (_, i) {
        html +=
          '<button type="button"' +
          (i === 0 ? ' class="is-active"' : "") +
          ' aria-label="Show photo ' +
          (i + 1) +
          '" data-dot></button>';
      });
      html += "</div></section>";
    });
    html += "</div>";
    stage.innerHTML = html;
    stage.querySelectorAll('[data-proto="fade"]').forEach(initFadeDots);
  }

  function renderLightbox() {
    var html = '<div class="lab-grid">';
    GALLERIES.forEach(function (g, gi) {
      html += '<section class="lab-lb" data-proto="lightbox" data-gallery-index="' + gi + '">';
      html += '<p class="lab-set-label">' + labelHtml(g) + "</p>";
      html +=
        '<button type="button" class="lab-lb-frame" data-open-lightbox aria-label="Open ' +
        esc(g.label) +
        ' gallery">';
      g.images.forEach(function (img, i) {
        html +=
          '<img src="' +
          esc(img.src) +
          '" alt="' +
          esc(img.alt) +
          '"' +
          (i === 0 ? ' class="is-active"' : "") +
          " data-slide />";
      });
      html += '<span class="lab-lb-hint">click to expand</span></button>';
      html += '<div class="lab-dots" role="tablist">';
      g.images.forEach(function (_, i) {
        html +=
          '<button type="button"' +
          (i === 0 ? ' class="is-active"' : "") +
          ' aria-label="Show photo ' +
          (i + 1) +
          '" data-dot></button>';
      });
      html += "</div></section>";
    });
    html += "</div>";
    stage.innerHTML = html;

    stage.querySelectorAll('[data-proto="lightbox"]').forEach(function (root) {
      var slides = Array.prototype.slice.call(root.querySelectorAll("[data-slide]"));
      var dots = Array.prototype.slice.call(root.querySelectorAll("[data-dot]"));
      var openBtn = root.querySelector("[data-open-lightbox]");
      var gi = Number(root.getAttribute("data-gallery-index"));
      var index = 0;

      function show(next) {
        index = ((next % slides.length) + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
          slide.classList.toggle("is-active", i === index);
        });
        dots.forEach(function (dot, i) {
          dot.classList.toggle("is-active", i === index);
        });
      }

      dots.forEach(function (dot, i) {
        dot.addEventListener("click", function (e) {
          e.stopPropagation();
          show(i);
          auto.start();
        });
      });

      openBtn.addEventListener("click", function () {
        openLightbox(GALLERIES[gi].images, index, GALLERIES[gi].label);
      });

      show(0);
      var auto = bindAutoplay(root, show, function () {
        return index;
      });
    });
  }

  function renderTabbed() {
    var html = '<div class="lab-grid lab-grid--single">';
    html += '<section class="lab-tabs" data-proto="tabbed">';
    html += '<div class="lab-tabs-bar" role="tablist">';
    GALLERIES.forEach(function (g, i) {
      html +=
        '<button type="button" role="tab"' +
        (i === 0 ? ' class="is-active"' : "") +
        ' data-tab="' +
        esc(g.id) +
        '" aria-selected="' +
        (i === 0 ? "true" : "false") +
        '">' +
        esc(g.id) +
        "</button>";
    });
    html += "</div>";

    GALLERIES.forEach(function (g, i) {
      html +=
        '<div class="lab-tabs-panel' +
        (i === 0 ? " is-active" : "") +
        '" data-panel="' +
        esc(g.id) +
        '">';
      html += '<div class="lab-tabs-frame">';
      g.images.forEach(function (img, j) {
        html +=
          '<img src="' +
          esc(img.src) +
          '" alt="' +
          esc(img.alt) +
          '"' +
          (j === 0 ? ' class="is-active"' : "") +
          " data-slide />";
      });
      html += "</div>";
      html += '<div class="lab-tabs-meta">';
      html += "<p>" + labelHtml(g) + "</p>";
      html += '<div class="lab-dots" role="tablist">';
      g.images.forEach(function (_, j) {
        html +=
          '<button type="button"' +
          (j === 0 ? ' class="is-active"' : "") +
          ' aria-label="Show photo ' +
          (j + 1) +
          '" data-dot></button>';
      });
      html += "</div></div></div>";
    });

    html += "</section></div>";
    stage.innerHTML = html;

    var root = stage.querySelector('[data-proto="tabbed"]');
    var tabBtns = Array.prototype.slice.call(root.querySelectorAll("[data-tab]"));
    var panels = Array.prototype.slice.call(root.querySelectorAll("[data-panel]"));

    tabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-tab");
        tabBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        panels.forEach(function (panel) {
          panel.classList.toggle(
            "is-active",
            panel.getAttribute("data-panel") === id
          );
        });
      });
    });

    panels.forEach(initFadeDots);
  }

  function bindShelfTabs(root) {
    var tabBtns = Array.prototype.slice.call(root.querySelectorAll("[data-tab]"));
    var panels = Array.prototype.slice.call(root.querySelectorAll("[data-panel]"));
    tabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-tab");
        tabBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        panels.forEach(function (panel) {
          panel.classList.toggle(
            "is-active",
            panel.getAttribute("data-panel") === id
          );
        });
      });
    });
    return panels;
  }

  function renderShelfSwipe() {
    var html = '<section class="lab-shelf" data-proto="shelf-swipe">';
    html += '<div class="lab-shelf-tabs" role="tablist">';
    GALLERIES.forEach(function (g, i) {
      html +=
        '<button type="button" role="tab"' +
        (i === 0 ? ' class="is-active"' : "") +
        ' data-tab="' +
        esc(g.id) +
        '" aria-selected="' +
        (i === 0 ? "true" : "false") +
        '">' +
        esc(g.id) +
        "</button>";
    });
    html += "</div>";

    GALLERIES.forEach(function (g, i) {
      html +=
        '<div class="lab-shelf-panel' +
        (i === 0 ? " is-active" : "") +
        '" data-panel="' +
        esc(g.id) +
        '" data-gallery-index="' +
        i +
        '">';
      html +=
        '<div class="lab-shelf-swipe-viewport" data-viewport>' +
        '<span class="lab-shelf-swipe-hint">drag · click to expand</span>' +
        '<div class="lab-shelf-swipe-track" data-track>';
      g.images.forEach(function (img) {
        html +=
          '<div class="lab-shelf-swipe-slide"><img src="' +
          esc(img.src) +
          '" alt="' +
          esc(img.alt) +
          '" draggable="false" /></div>';
      });
      html += "</div></div>";
      html +=
        '<div class="lab-shelf-swipe-controls">' +
        '<button type="button" data-prev aria-label="Previous">‹</button>' +
        '<div class="lab-shelf-swipe-progress"><span data-progress></span></div>' +
        '<button type="button" data-next aria-label="Next">›</button>' +
        '<button type="button" class="lab-shelf-expand" data-expand>expand</button>' +
        "</div>";
      html += '<div class="lab-shelf-meta"><p>' + labelHtml(g) + "</p></div>";
      html += "</div>";
    });

    html += "</section>";
    stage.innerHTML = html;

    var root = stage.querySelector('[data-proto="shelf-swipe"]');
    bindShelfTabs(root);

    root.querySelectorAll("[data-panel]").forEach(function (panel) {
      var gi = Number(panel.getAttribute("data-gallery-index"));
      var gallery = GALLERIES[gi];
      var viewport = panel.querySelector("[data-viewport]");
      var track = panel.querySelector("[data-track]");
      var progress = panel.querySelector("[data-progress]");
      var slides = Array.prototype.slice.call(
        panel.querySelectorAll(".lab-shelf-swipe-slide")
      );
      var index = 0;
      var startX = 0;
      var deltaX = 0;
      var dragging = false;
      var moved = false;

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
        openLightbox(gallery.images, index, gallery.label);
      }

      panel.querySelector("[data-prev]").addEventListener("click", function () {
        show(index - 1);
      });
      panel.querySelector("[data-next]").addEventListener("click", function () {
        show(index + 1);
      });
      panel.querySelector("[data-expand]").addEventListener("click", expand);

      viewport.addEventListener("pointerdown", function (e) {
        viewport.setPointerCapture(e.pointerId);
        dragging = true;
        moved = false;
        startX = e.clientX;
        deltaX = 0;
        viewport.classList.add("is-dragging");
        track.classList.add("is-instant");
      });
      viewport.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        deltaX = e.clientX - startX;
        if (Math.abs(deltaX) > 8) moved = true;
        apply(true);
      });
      function onUp() {
        if (!dragging) return;
        dragging = false;
        viewport.classList.remove("is-dragging");
        track.classList.remove("is-instant");
        var threshold = viewport.clientWidth * 0.18;
        if (deltaX < -threshold) show(index + 1);
        else if (deltaX > threshold) show(index - 1);
        else if (!moved) expand();
        else show(index);
      }
      viewport.addEventListener("pointerup", onUp);
      viewport.addEventListener("pointercancel", onUp);

      show(0);
    });
  }

  function renderShelfMosaic() {
    var html = '<section class="lab-shelf" data-proto="shelf-mosaic">';
    html += '<div class="lab-shelf-tabs" role="tablist">';
    GALLERIES.forEach(function (g, i) {
      html +=
        '<button type="button" role="tab"' +
        (i === 0 ? ' class="is-active"' : "") +
        ' data-tab="' +
        esc(g.id) +
        '" aria-selected="' +
        (i === 0 ? "true" : "false") +
        '">' +
        esc(g.id) +
        "</button>";
    });
    html += "</div>";

    GALLERIES.forEach(function (g, i) {
      html +=
        '<div class="lab-shelf-panel' +
        (i === 0 ? " is-active" : "") +
        '" data-panel="' +
        esc(g.id) +
        '" data-gallery-index="' +
        i +
        '">';
      html += '<div class="lab-shelf-mosaic-board">';
      g.images.forEach(function (img, j) {
        html +=
          '<button type="button" class="lab-shelf-mosaic-tile" data-tile="' +
          j +
          '" aria-label="Open ' +
          esc(img.alt) +
          '">' +
          '<img src="' +
          esc(img.src) +
          '" alt="" />' +
          "</button>";
      });
      html += "</div>";
      html += '<div class="lab-shelf-meta"><p>' + labelHtml(g) + "</p></div>";
      html +=
        '<p class="lab-shelf-mosaic-note">hover to lift · click a photo to expand</p>';
      html += "</div>";
    });

    html += "</section>";
    stage.innerHTML = html;

    var root = stage.querySelector('[data-proto="shelf-mosaic"]');
    bindShelfTabs(root);

    root.querySelectorAll("[data-panel]").forEach(function (panel) {
      var gi = Number(panel.getAttribute("data-gallery-index"));
      var gallery = GALLERIES[gi];
      var tiles = Array.prototype.slice.call(panel.querySelectorAll("[data-tile]"));
      tiles.forEach(function (tile) {
        tile.addEventListener("mouseenter", function () {
          tiles.forEach(function (t) {
            t.classList.toggle("is-focus", t === tile);
          });
        });
        tile.addEventListener("mouseleave", function () {
          tile.classList.remove("is-focus");
        });
        tile.addEventListener("click", function () {
          var idx = Number(tile.getAttribute("data-tile"));
          openLightbox(gallery.images, idx, gallery.label);
        });
      });
    });
  }

  function renderScrub() {
    var html = '<div class="lab-grid">';
    GALLERIES.forEach(function (g) {
      html += '<section class="lab-scrub" data-proto="scrub">';
      html += '<p class="lab-set-label">' + labelHtml(g) + "</p>";
      html += '<div class="lab-scrub-frame">';
      g.images.forEach(function (img, i) {
        html +=
          '<img src="' +
          esc(img.src) +
          '" alt="' +
          esc(img.alt) +
          '"' +
          (i === 0 ? ' class="is-active"' : "") +
          " data-slide />";
      });
      html += "</div>";
      html += '<div class="lab-scrub-strip" data-strip>';
      g.images.forEach(function (img, i) {
        html +=
          '<button type="button"' +
          (i === 0 ? ' class="is-active"' : "") +
          ' aria-label="' +
          esc(img.alt) +
          '" data-thumb="' +
          i +
          '">' +
          '<img src="' +
          esc(img.src) +
          '" alt="" />' +
          "</button>";
      });
      html += "</div></section>";
    });
    html += "</div>";
    stage.innerHTML = html;

    stage.querySelectorAll('[data-proto="scrub"]').forEach(function (root) {
      var slides = Array.prototype.slice.call(root.querySelectorAll("[data-slide]"));
      var thumbs = Array.prototype.slice.call(root.querySelectorAll("[data-thumb]"));
      var strip = root.querySelector("[data-strip]");
      var locked = 0;

      function show(i) {
        locked = i;
        slides.forEach(function (slide, j) {
          slide.classList.toggle("is-active", j === i);
        });
        thumbs.forEach(function (thumb, j) {
          thumb.classList.toggle("is-active", j === i);
        });
      }

      thumbs.forEach(function (thumb, i) {
        thumb.addEventListener("mouseenter", function () {
          slides.forEach(function (slide, j) {
            slide.classList.toggle("is-active", j === i);
          });
          thumbs.forEach(function (t, j) {
            t.classList.toggle("is-active", j === i);
          });
        });
        thumb.addEventListener("click", function () {
          show(i);
        });
      });

      strip.addEventListener("mouseleave", function () {
        show(locked);
      });

      // touch: scrub by finger position across strip
      strip.addEventListener(
        "touchmove",
        function (e) {
          if (!e.touches.length) return;
          var rect = strip.getBoundingClientRect();
          var x = e.touches[0].clientX - rect.left;
          var ratio = Math.min(Math.max(x / rect.width, 0), 0.999);
          var i = Math.floor(ratio * thumbs.length);
          show(i);
        },
        { passive: true }
      );
    });
  }

  /* ——— Lightbox shell ——— */

  var lbRoot = document.getElementById("lab-lightbox");
  var lbImg = document.getElementById("lab-lightbox-img");
  var lbCaption = document.getElementById("lab-lightbox-caption");

  function paintLightbox() {
    var item = lightboxState.images[lightboxState.index];
    if (!item) return;
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCaption.textContent =
      lightboxState.setLabel +
      " · " +
      (lightboxState.index + 1) +
      " / " +
      lightboxState.images.length +
      (item.caption ? " · " + item.caption : "");
  }

  function openLightbox(images, index, setLabel) {
    lightboxState = {
      open: true,
      images: images,
      index: index || 0,
      setLabel: setLabel || "",
    };
    paintLightbox();
    lbRoot.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightboxState.open = false;
    lbRoot.hidden = true;
    document.body.style.overflow = "";
  }

  function stepLightbox(delta) {
    if (!lightboxState.open || !lightboxState.images.length) return;
    var n = lightboxState.images.length;
    lightboxState.index = (((lightboxState.index + delta) % n) + n) % n;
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
    if (!lightboxState.open) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });

  /* ——— Style switcher ——— */

  var RENDERERS = {
    "shelf-swipe": renderShelfSwipe,
    "shelf-mosaic": renderShelfMosaic,
    current: renderCurrent,
    polaroid: renderPolaroid,
    mosaic: renderMosaic,
    swipe: renderSwipe,
    kenburns: renderKenBurns,
    lightbox: renderLightbox,
    tabbed: renderTabbed,
    scrub: renderScrub,
  };

  function setStyle(style) {
    if (!RENDERERS[style]) style = "current";
    closeLightbox();
    runCleanups();
    tabs.forEach(function (tab) {
      var on = tab.getAttribute("data-style") === style;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
    });
    hint.textContent = HINTS[style] || "";
    RENDERERS[style]();
    try {
      localStorage.setItem("galleryLabStyle", style);
      history.replaceState(null, "", "#" + style);
    } catch (e) {}
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      setStyle(tab.getAttribute("data-style"));
    });
  });

  function bootStyle() {
    var fromHash = (location.hash || "").replace(/^#/, "");
    var fromStore = "";
    try {
      fromStore = localStorage.getItem("galleryLabStyle") || "";
    } catch (e) {}
    if (RENDERERS[fromHash]) return fromHash;
    if (RENDERERS[fromStore]) return fromStore;
    return "shelf-swipe";
  }

  setStyle(bootStyle());
})();
