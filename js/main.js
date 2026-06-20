/* =====================================================================
   Alabama Landscaping Services, L.L.C. — main.js
   Vanilla JavaScript: mobile nav, active links, gallery filter,
   form validation, smooth scroll, scroll reveal.
   ===================================================================== */

(function () {
  "use strict";

  /* -------------------------------------------------------------------
     1. Mobile navigation toggle
     ------------------------------------------------------------------- */
  function initMobileNav() {
    var toggle = document.querySelector(".nav__toggle");
    var menu = document.querySelector(".nav__menu");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", function () {
      var isOpen = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Close the menu when a link is clicked (useful on mobile)
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });

    // Close menu if resized up to desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* -------------------------------------------------------------------
     2. Highlight active nav link based on current page
     ------------------------------------------------------------------- */
  function initActiveLink() {
    // Get current file name, default to index.html
    var path = window.location.pathname.split("/").pop() || "index.html";
    if (path === "") path = "index.html";

    document.querySelectorAll(".nav__link").forEach(function (link) {
      var href = link.getAttribute("href");
      if (href === path) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  /* -------------------------------------------------------------------
     3. Sticky header shadow on scroll
     ------------------------------------------------------------------- */
  function initStickyHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* -------------------------------------------------------------------
     4. Smooth scrolling for internal anchor links
        (native CSS handles most; this manages focus + offset)
     ------------------------------------------------------------------- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener("click", function (e) {
        var id = this.getAttribute("href");
        if (id === "#" || id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        // Move focus for accessibility after scrolling
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      });
    });
  }

  /* -------------------------------------------------------------------
     5. Gallery filtering
     ------------------------------------------------------------------- */
  function initGalleryFilter() {
    var buttons = document.querySelectorAll(".filter-btn");
    var items = document.querySelectorAll(".gallery-item");
    if (!buttons.length || !items.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter");

        // Update active button state
        buttons.forEach(function (b) {
          b.classList.remove("is-active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-pressed", "true");

        // Show / hide items
        items.forEach(function (item) {
          var cat = item.getAttribute("data-category");
          var match = filter === "all" || cat === filter;
          item.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  /* -------------------------------------------------------------------
     6. Contact form validation + fake success message
     ------------------------------------------------------------------- */
  function initContactForm() {
    var form = document.querySelector("#quote-form");
    if (!form) return;

    var successBox = document.querySelector("#form-success");

    // Helper: show error on a field
    function setError(field, message) {
      field.classList.add("invalid");
      field.setAttribute("aria-invalid", "true");
      var group = field.closest(".form-group");
      if (group) {
        var msg = group.querySelector(".error-msg");
        if (msg) msg.textContent = message;
      }
    }

    function clearError(field) {
      field.classList.remove("invalid");
      field.removeAttribute("aria-invalid");
      var group = field.closest(".form-group");
      if (group) {
        var msg = group.querySelector(".error-msg");
        if (msg) msg.textContent = "";
      }
    }

    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // Accepts digits, spaces, dashes, parentheses, leading +
    var phoneRe = /^[+]?[\d\s().-]{7,}$/;

    function validateField(field) {
      var value = field.value.trim();

      // Required check
      if (field.hasAttribute("required") && value === "") {
        setError(field, "This field is required.");
        return false;
      }
      // Type-specific checks
      if (value !== "") {
        if (field.type === "email" && !emailRe.test(value)) {
          setError(field, "Please enter a valid email address.");
          return false;
        }
        if (field.type === "tel" && !phoneRe.test(value)) {
          setError(field, "Please enter a valid phone number.");
          return false;
        }
      }
      clearError(field);
      return true;
    }

    // Live validation when leaving / changing a field
    form.querySelectorAll("input, select, textarea").forEach(function (field) {
      field.addEventListener("blur", function () { validateField(field); });
      field.addEventListener("input", function () {
        if (field.classList.contains("invalid")) validateField(field);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fields = form.querySelectorAll("input, select, textarea");
      var valid = true;
      var firstInvalid = null;

      fields.forEach(function (field) {
        if (!validateField(field)) {
          valid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // No real backend — show a friendly success message
      form.reset();
      if (successBox) {
        successBox.classList.add("is-visible");
        successBox.setAttribute("tabindex", "-1");
        successBox.focus({ preventScroll: true });
        successBox.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  /* -------------------------------------------------------------------
     7. Scroll reveal animations (IntersectionObserver)
     ------------------------------------------------------------------- */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;

    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    els.forEach(function (el) { observer.observe(el); });
  }

  /* -------------------------------------------------------------------
     8. Footer year
     ------------------------------------------------------------------- */
  function initYear() {
    var el = document.querySelector("#year");
    if (el) el.textContent = new Date().getFullYear();
  }

  /* -------------------------------------------------------------------
     Init everything once the DOM is ready
     ------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initMobileNav();
    initActiveLink();
    initStickyHeader();
    initSmoothScroll();
    initGalleryFilter();
    initContactForm();
    initReveal();
    initYear();
  });
})();
