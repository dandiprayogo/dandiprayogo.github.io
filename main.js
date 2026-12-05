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
     STATE
     ------------------------------------------------------------ */
  var galleryCache = { showcase: [], archive: [] };

  /* ------------------------------------------------------------
     UTILITAS
     ------------------------------------------------------------ */
  function escapeHTML(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function $(id) { return document.getElementById(id); }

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
            '<span class="archive-stack">' + (date ? date + ' · ' : '') + stack + '</span>' +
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
     LOAD DATA
     ------------------------------------------------------------ */
  function loadGallery() {
    var gridEl        = $("showcaseGrid");
    var archiveEl     = $("archiveList");
    var statusEl      = $("gridStatus");
    var lastUpdatedEl = $("lastUpdated");
    var footerUpdatedEl = $("footerUpdated");

    var url = "gallery.json?v=" + Date.now();

    fetch(url, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        galleryCache.showcase = Array.isArray(data.showcase) ? data.showcase : [];
        galleryCache.archive  = Array.isArray(data.archive)  ? data.archive  : [];

        renderShowcase(gridEl, galleryCache.showcase);
        renderArchive(archiveEl, galleryCache.archive);

        if (data.lastUpdated) {
          if (lastUpdatedEl) lastUpdatedEl.textContent = data.lastUpdated;
          if (footerUpdatedEl) footerUpdatedEl.textContent = data.lastUpdated;
        }

        setupReveal();
        setupCardCursor();
        buildPaletteIndex();
      })
      .catch(function (err) {
        console.error("[gallery] gagal memuat:", err);
        if (statusEl) statusEl.hidden = false;
      });
  }

  /* ------------------------------------------------------------
     SCROLL REVEAL
     ------------------------------------------------------------ */
  var revealObserver = null;

  function setupReveal() {
    var els = document.querySelectorAll(".reveal:not(.is-visible)");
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
     CARD CURSOR HIGHLIGHT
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
     HEADER + PROGRESS + NAV ACTIVE
     ------------------------------------------------------------ */
  function setupScroll() {
    var header   = $("siteHeader");
    var progress = $("scrollProgress");
    var docEl    = document.documentElement;
    var navLinks = document.querySelectorAll(".nav a");

    var sections = Array.prototype.map.call(navLinks, function (a) {
      var id = a.getAttribute("href").replace("#", "");
      return { link: a, el: document.getElementById(id) };
    }).filter(function (s) { return s.el; });

    function updateNav() {
      var y = window.scrollY + 120;
      var current = null;
      sections.forEach(function (s) {
        if (s.el.offsetTop <= y) current = s;
      });
      navLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
      if (current) current.link.setAttribute("aria-current", "true");
    }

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
      updateNav();
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------
     THEME TOGGLE
     ------------------------------------------------------------ */
  function setupTheme() {
    var btn = $("themeToggle");
    if (!btn) return;
    var root = document.documentElement;

    function syncBtn() {
      var isLight = root.getAttribute("data-theme") === "light";
      btn.setAttribute("aria-pressed", isLight ? "true" : "false");
      btn.setAttribute("aria-label", isLight ? "Aktifkan tema gelap" : "Aktifkan tema terang");
    }
    syncBtn();

    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      if (next === "light") root.setAttribute("data-theme", "light");
      else root.removeAttribute("data-theme");
      try { localStorage.setItem("theme", next); } catch (e) {}
      syncBtn();
    });

    // Respons perubahan OS jika user belum memilih manual
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: light)");
      var handler = function (e) {
        var saved = null;
        try { saved = localStorage.getItem("theme"); } catch (err) {}
        if (saved) return;
        if (e.matches) root.setAttribute("data-theme", "light");
        else root.removeAttribute("data-theme");
        syncBtn();
      };
      if (mq.addEventListener) mq.addEventListener("change", handler);
      else if (mq.addListener) mq.addListener(handler);
    }
  }

  /* ------------------------------------------------------------
     COMMAND PALETTE
     ------------------------------------------------------------ */
  var paletteIndex = [];
  var paletteState = { open: false, active: 0, filtered: [] };

  function buildPaletteIndex() {
    var staticItems = [
      { kind: "Section", label: "Showcase — Selected work", href: "#showcase" },
      { kind: "Section", label: "Spotlight — Case study",    href: "#spotlight" },
      { kind: "Section", label: "Archive — Small tools",     href: "#archive" },
      { kind: "Section", label: "About — Profil",            href: "#about" },
      { kind: "Section", label: "Contact — Get in touch",    href: "#contact" },
      { kind: "Page",    label: "Case study: Workflow & Task Board", href: "workflow-task-board.html" },
      { kind: "Link",    label: "GitHub — dandiprayogo",     href: "https://github.com/dandiprayogo" }
    ];

    var showcaseItems = (galleryCache.showcase || []).map(function (p) {
      return { kind: "Project", label: p.title, href: p.link || "#showcase" };
    });
    var archiveItems = (galleryCache.archive || []).map(function (p) {
      return { kind: "Archive", label: p.title, href: p.link || "#archive" };
    });

    paletteIndex = staticItems.concat(showcaseItems, archiveItems);
  }

  function renderPaletteList(query) {
    var listEl = $("paletteList");
    if (!listEl) return;

    var q = (query || "").trim().toLowerCase();
    var filtered = q
      ? paletteIndex.filter(function (it) {
          return (it.label + " " + it.kind).toLowerCase().indexOf(q) !== -1;
        })
      : paletteIndex;

    paletteState.filtered = filtered;

    if (filtered.length === 0) {
      listEl.innerHTML = '<li class="palette-empty">Tidak ada hasil untuk “' + escapeHTML(query) + '”</li>';
      paletteState.active = -1;
      return;
    }

    if (paletteState.active < 0 || paletteState.active >= filtered.length) {
      paletteState.active = 0;
    }

    listEl.innerHTML = filtered.map(function (it, i) {
      var sel = i === paletteState.active ? ' aria-selected="true"' : "";
      return (
        '<li class="palette-item" role="option" data-index="' + i + '"' + sel + '>' +
          '<span class="palette-kind">' + escapeHTML(it.kind) + '</span>' +
          '<span class="palette-label">' + escapeHTML(it.label) + '</span>' +
        '</li>'
      );
    }).join("");
  }

  function openPalette() {
    var palette = $("palette");
    var input   = $("paletteInput");
    if (!palette || !input) return;
    palette.hidden = false;
    paletteState.open = true;
    paletteState.active = 0;
    input.value = "";
    renderPaletteList("");
    setTimeout(function () { input.focus(); }, 20);
  }

  function closePalette() {
    var palette = $("palette");
    if (!palette) return;
    palette.hidden = true;
    paletteState.open = false;
  }

  function movePalette(delta) {
    var len = paletteState.filtered.length;
    if (len === 0) return;
    paletteState.active = (paletteState.active + delta + len) % len;
    renderPaletteList($("paletteInput").value);
    var activeEl = document.querySelector('.palette-item[aria-selected="true"]');
    if (activeEl) activeEl.scrollIntoView({ block: "nearest" });
  }

  function activatePaletteItem() {
    var item = paletteState.filtered[paletteState.active];
    if (!item) return;
    closePalette();
    if (item.href.charAt(0) === "#") {
      var el = document.querySelector(item.href);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.open(item.href, item.href.indexOf("http") === 0 ? "_blank" : "_self");
    }
  }

  function setupPalette() {
    var trigger = $("paletteTrigger");
    var palette = $("palette");
    var input   = $("paletteInput");
    var list    = $("paletteList");
    if (!trigger || !palette || !input || !list) return;

    trigger.addEventListener("click", openPalette);

    palette.addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-palette-close")) closePalette();
    });

    input.addEventListener("input", function () {
      paletteState.active = 0;
      renderPaletteList(input.value);
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); movePalette(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); movePalette(-1); }
      else if (e.key === "Enter") { e.preventDefault(); activatePaletteItem(); }
      else if (e.key === "Escape") { e.preventDefault(); closePalette(); }
    });

    list.addEventListener("click", function (e) {
      var li = e.target.closest(".palette-item");
      if (!li) return;
      var idx = parseInt(li.getAttribute("data-index"), 10);
      if (!isNaN(idx)) {
        paletteState.active = idx;
        activatePaletteItem();
      }
    });

    // Global keyboard shortcut
    document.addEventListener("keydown", function (e) {
      var isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;
      var mod = isMac ? e.metaKey : e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (paletteState.open) closePalette(); else openPalette();
      }
      if (e.key === "Escape" && paletteState.open) closePalette();
    });
  }

  /* ------------------------------------------------------------
     INIT
     ------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    var yearEl = $("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    setupTheme();
    setupScroll();
    setupPalette();
    setupReveal();
    loadGallery();
  });
})();
