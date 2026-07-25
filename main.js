/* =========================================================================
   ARIANNA — interactions
   Vanilla JS, no dependencies. Progressive enhancement: without this file
   the page still renders and every photo is still reachable.
   ========================================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- header background after scroll ----------------------------------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 60);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---- mobile menu ------------------------------------------------------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  function closeMenu() {
    document.body.classList.remove("menu-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
  }

  /* ---- fade images in as they load --------------------------------------- */
  document.querySelectorAll(".shot__img, .break img").forEach(function (img) {
    if (img.complete && img.naturalWidth > 0) {
      img.classList.add("is-loaded");
    } else {
      img.addEventListener("load", function () { img.classList.add("is-loaded"); }, { once: true });
      img.addEventListener("error", function () { img.classList.add("is-loaded"); }, { once: true });
    }
  });

  /* ---- reveal on scroll --------------------------------------------------- */
  var revealables = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealables.forEach(function (el) { el.classList.add("in-view"); });
  } else {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in-view"); obs.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---- drag-to-scroll the film strips ------------------------------------ */
  document.querySelectorAll(".strip").forEach(function (strip) {
    var down = false, moved = false, justDragged = false, startX = 0, startLeft = 0;

    strip.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;      // native touch scrolling is better
      down = true; moved = false;
      startX = e.clientX;
      startLeft = strip.scrollLeft;
    });

    strip.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        strip.classList.add("dragging");
        strip.setPointerCapture(e.pointerId);
      }
      if (moved) {
        e.preventDefault();
        strip.scrollLeft = startLeft - dx;
      }
    });

    // Swallow only the click that immediately follows a drag, so a plain
    // click still opens the lightbox.
    strip.addEventListener("click", function (ev) {
      if (!justDragged) return;
      justDragged = false;
      ev.stopPropagation();
      ev.preventDefault();
    }, true);

    function release(e) {
      if (!down) return;
      down = false;
      if (moved) {
        strip.classList.remove("dragging");
        if (e && e.pointerId != null && strip.hasPointerCapture && strip.hasPointerCapture(e.pointerId)) {
          strip.releasePointerCapture(e.pointerId);
        }
        justDragged = true;
        window.setTimeout(function () { justDragged = false; }, 0);
      }
    }
    strip.addEventListener("pointerup", release);
    strip.addEventListener("pointercancel", release);
    strip.addEventListener("pointerleave", release);

    // trackpad horizontal scroll already works; nudge vertical wheel into horizontal
    strip.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (e.deltaY === 0) return;
      var max = strip.scrollWidth - strip.clientWidth;
      if ((strip.scrollLeft <= 0 && e.deltaY < 0) || (strip.scrollLeft >= max && e.deltaY > 0)) return;
      e.preventDefault();
      strip.scrollLeft += e.deltaY;
    }, { passive: false });
  });

  /* ---- lightbox ----------------------------------------------------------- */
  var nodes = Array.prototype.slice.call(document.querySelectorAll(".shot, .break"));
  var items = nodes.map(function (el) {
    var img = el.querySelector("img");
    var cap = el.querySelector(".shot__cap");
    var name = el.getAttribute("data-name");
    return {
      webp: "assets/img/" + name + "-2000.webp",
      jpg: "assets/img/" + name + "-2000.jpg",
      alt: img ? img.getAttribute("alt") : "",
      label: cap ? cap.textContent : (img ? img.getAttribute("alt") : "")
    };
  });

  var lb = document.querySelector(".lightbox");
  if (lb && items.length) {
    var lbImg = lb.querySelector(".lightbox__img");
    var lbCap = lb.querySelector(".lightbox__cap");
    var lbCount = lb.querySelector(".lb-count");
    var btnClose = lb.querySelector(".lb-close");
    var btnPrev = lb.querySelector(".lb-prev");
    var btnNext = lb.querySelector(".lb-next");
    var current = 0;
    var lastFocus = null;

    var supportsWebp = (function () {
      var c = document.createElement("canvas");
      return c.toDataURL && c.toDataURL("image/webp").indexOf("image/webp") === 0;
    })();

    function srcFor(i) { return supportsWebp ? items[i].webp : items[i].jpg; }
    function preload(i) {
      if (i < 0 || i >= items.length) return;
      var p = new Image();
      p.src = srcFor(i);
    }

    function render() {
      var it = items[current];
      lbImg.style.opacity = "0";
      var loader = new Image();
      loader.onload = function () { lbImg.src = loader.src; lbImg.alt = it.alt; lbImg.style.opacity = "1"; };
      loader.onerror = function () { lbImg.src = it.jpg; lbImg.alt = it.alt; lbImg.style.opacity = "1"; };
      loader.src = srcFor(current);
      lbCap.textContent = it.label;
      lbCount.textContent = (current + 1) + " / " + items.length;
      preload(current + 1);
      preload(current - 1);
    }

    function open(i) {
      current = i;
      lastFocus = document.activeElement;
      lb.classList.add("show");
      document.body.classList.add("lb-open");
      render();
      requestAnimationFrame(function () { lb.classList.add("in"); });
      btnClose.focus();
    }
    function close() {
      lb.classList.remove("in");
      document.body.classList.remove("lb-open");
      window.setTimeout(function () { lb.classList.remove("show"); lbImg.src = ""; }, reduceMotion ? 0 : 300);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function go(d) { current = (current + d + items.length) % items.length; render(); }

    nodes.forEach(function (el, i) {
      var trigger = el.querySelector(".shot__btn") || el;
      trigger.addEventListener("click", function () { open(i); });
      if (el.classList.contains("break")) {
        el.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); }
        });
      }
    });

    btnClose.addEventListener("click", function (e) { e.stopPropagation(); close(); });
    btnPrev.addEventListener("click", function (e) { e.stopPropagation(); go(-1); });
    btnNext.addEventListener("click", function (e) { e.stopPropagation(); go(1); });
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("lightbox__stage")) close();
    });

    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("show")) {
        if (e.key === "Escape") closeMenu();
        return;
      }
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "Tab") {
        var f = [btnClose, btnPrev, btnNext];
        var idx = f.indexOf(document.activeElement);
        e.preventDefault();
        var next = e.shiftKey ? idx - 1 : idx + 1;
        if (next < 0) next = f.length - 1;
        if (next >= f.length) next = 0;
        f[next].focus();
      }
    });

    var sx = 0, sy = 0;
    lb.addEventListener("touchstart", function (e) {
      sx = e.changedTouches[0].clientX; sy = e.changedTouches[0].clientY;
    }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ---- year ---------------------------------------------------------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
