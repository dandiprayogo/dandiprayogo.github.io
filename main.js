/* ============================================================
   Dandi Prayogo (Binbin) — Digital Showroom
   main.js — Flat structure (semua file di root)
   ============================================================ */
(function () {
  "use strict";

  /* ------------------------------------------------------------
     KONSTANTA SVG
     ------------------------------------------------------------ */
  var ARROW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M5 12h14M12 5l7 7-7 7"/></svg>';

  var ARROW_EXTERNAL =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M7 17L17 7M7 7h10v10"/></svg>';

  /* ------------------------------------------------------------
     UTILITAS
     ------------------------------------------------------------ */
  function escapeHTML(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ------------------------------------------------------------
     RENDER: SHOWCASE GRID
     ------------------------------------------------------------ */
  function renderShowcase(el, items) {
    if (!el) return;
    el.innerHTML = items.map(function (item, i) {
      var title  = escapeHTML(item.title);
      var stack  = escapeHTML(item.stack);
      var desc   = escapeHTML(item.desc);
      var detail = escapeHTML(item.detail || "");
      var link   = escapeHTML(item.link);
      var label  = escapeHTML(item.linkLabel || "Lihat detail");
      var image  = escapeHTML(item.image);

      return (
        '<article class="card reveal" data-delay="' + (i % 2) + '">' +
          '<div class="card-media">' +
            '<img src="' + image + '" alt="Pratinjau ' + title + '" ' +
              'width="640" height="400" loading="lazy" ' +
              'onerror="this.style.display=\'none\'; this.nextElementSibling.style.display=\'grid\';" />' +
            '<div class="media-fallback" style="display:none;">' + title + '</div>' +
          '</div>' +
          '<div class="card-body">' +
            '<div class="card-top">' +
              '<h3 class="card-title">' + title + '</h3>' +
              '<span class="card-stack" title="' + stack + '">' + stack + '</span>' +
            '</div>' +
            '<p class="card-desc">' + desc + '</p>' +
            (detail ? '<div class="card-detail">' + detail + '</div>' : '') +
            '<div class="card-foot">' +
              '<a class="card-link" href="' + link + '" target="_blank" rel="noopener">' +
                label + ' ' + ARROW +
              '</a>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join("");
  }

  /* ------------------------------------------------------------
     RENDER: ARCHIVE LIST
     ------------------------------------------------------------ */
  function renderArchive(el, items) {
    if (!el) return;
    el.innerHTML = items.map(function (item, i) {
      var title = escapeHTML(item.title);
      var stack = escapeHTML(item.stack);
      var date  = escapeHTML(item.date || "");
      var desc  = escapeHTML(item.desc);
      var link  = escapeHTML(item.link);
      var num   = String(i + 1).padStart(2, "0");

      return (
        '<div class="archive-row reveal" data-delay="' + (i % 3) + '">' +
          '<span class="archive-num" aria-hidden="true">' + num + '</span>' +
          '<div>' +
            '<h3 class="archive-title">' + title + '</h3>' +
            '<span class="archive-stack">' +
              (date ? date + ' · ' : '') + stack +
            '</span>' +
          '</div>' +
          '<p class="archive-desc">' + desc + '</p>' +
          '<a class="archive-link" href="' + link + '" target="_blank" rel="noopener">' +
            'Buka ' + ARROW_EXTERNAL +
          '</a>' +
        '</div>'
      );
    }).join("");
  }

  /* ------------------------------------------------------------
     LOAD DATA GALERI (fetch JSON + fallback)
     ------------------------------------------------------------ */
  function loadGallery() {
    var gridEl        = document.getElementById("showcaseGrid");
    var archiveEl     = document.getElementById("archiveList");
    var statusEl      = document.getElementById("gridStatus");
    var lastUpdatedEl = document.getElementById("lastUpdated");

    // Flat path — gallery.json ada di root bersama index.html
    var url = "gallery.json?v=" + Date.now();

    fetch(url, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (Array.isArray(data.showcase)) renderShowcase(gridEl, data.showcase);
        if (Array.isArray(data.archive))  renderArchive(archiveEl, data.archive);
        if (data.lastUpdated && lastUpdatedEl) {
          lastUpdatedEl.textContent = data.lastUpdated;
        }
        setupReveal();      // observe elemen hasil render
        setupCardCursor();  // pasang efek kursor di card baru
      })
      .catch(function (err) {
        console.error("[gallery] gagal memuat:", err);
        if (statusEl) statusEl.hidden = false;
      });
  }

  /* ------------------------------------------------------------
     SCROLL REVEAL (IntersectionObserver)
     ------------------------------------------------------------ */
  var revealObserver = null;

  function setupReveal() {
    var els = document.querySelectorAll(".reveal:not(.is-visible)");

    // Fallback browser lama
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
    }

    els.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ------------------------------------------------------------
     CURSOR HIGHLIGHT DI CARD (desktop only)
     ------------------------------------------------------------ */
  function setupCardCursor() {
    if (window.matchMedia("(hover: none)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.querySelectorAll(".card").forEach(function (card) {
      if (card.dataset.cursorBound) return;
      card.dataset.cursorBound = "1";

      card.addEventListener("pointermove", function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
        card.style.setProperty("--my", (e.clientY - rect.top) + "px");
      });
    });
  }

  /* ------------------------------------------------------------
     HEADER STATE + SCROLL PROGRESS
     ------------------------------------------------------------ */
  function setupScroll() {
    var header   = document.getElementById("siteHeader");
    var progress = document.getElementById("scrollProgress");
    var docEl    = document.documentElement;

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;

      if (header) {
        if (y > 8) header.classList.add("is-scrolled");
        else       header.classList.remove("is-scrolled");
      }

      if (progress) {
        var scrollable = docEl.scrollHeight - window.innerHeight;
        var pct = scrollable > 0 ? (y / scrollable) * 100 : 0;
        progress.style.width = Math.min(100, Math.max(0, pct)) + "%";
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------
     INIT
     ------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    var yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    loadGallery();
    setupScroll();
    setupReveal();
  });
})();
