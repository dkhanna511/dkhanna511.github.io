/**
 * Portfolio behaviour — Dheeraj Khanna
 * Theme, navigation, scrollspy, and third-party init.
 */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------------------------------------------------------
   * Theme toggle
   * The initial theme is applied by an inline script in <head>
   * so there is no flash; this only handles user toggling.
   * ------------------------------------------------------- */
  const themeToggle = $("#theme-toggle");

  function currentTheme() {
    const stored = document.documentElement.getAttribute("data-theme");
    if (stored) return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {
        /* storage unavailable (private mode) — theme still applies for this page */
      }
    });
  }

  /* ---------------------------------------------------------
   * Mobile navigation
   * ------------------------------------------------------- */
  const burger = $("#nav-burger");
  const navLinks = $("#nav-links");

  function closeNav() {
    if (!navLinks) return;
    navLinks.classList.remove("open");
    if (burger) {
      burger.setAttribute("aria-expanded", "false");
      const icon = burger.querySelector("i");
      if (icon) icon.className = "bi bi-list";
    }
  }

  if (burger && navLinks) {
    burger.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
      const icon = burger.querySelector("i");
      if (icon) icon.className = open ? "bi bi-x" : "bi bi-list";
    });

    $$("a", navLinks).forEach((a) => a.addEventListener("click", closeNav));

    document.addEventListener("click", (e) => {
      if (!navLinks.contains(e.target) && !burger.contains(e.target)) closeNav();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNav();
    });
  }

  /* ---------------------------------------------------------
   * Nav border on scroll + scrollspy
   * ------------------------------------------------------- */
  const siteNav = $("#site-nav");
  const spyLinks = $$(".nav-links a").filter((a) => a.hash && $(a.hash));

  function onScroll() {
    const y = window.scrollY;

    if (siteNav) siteNav.classList.toggle("scrolled", y > 8);

    const scrollTopBtn = $(".scroll-top");
    if (scrollTopBtn) scrollTopBtn.classList.toggle("active", y > 300);

    // scrollspy — highlight the section currently under the nav
    let active = null;
    const probe = y + (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 68) + 40;
    spyLinks.forEach((link) => {
      const section = $(link.hash);
      if (!section) return;
      if (probe >= section.offsetTop && probe < section.offsetTop + section.offsetHeight) {
        active = link;
      }
    });
    spyLinks.forEach((l) => l.classList.toggle("active", l === active));
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("load", onScroll);
  onScroll();

  /* ---------------------------------------------------------
   * Smooth scroll for in-page anchors, offset for the fixed nav
   * ------------------------------------------------------- */
  $$('a[href^="#"]').forEach((anchor) => {
    const href = anchor.getAttribute("href");
    if (!href || href === "#") return;

    anchor.addEventListener("click", (e) => {
      const target = $(href);
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 68;
      window.scrollTo({ top: target.offsetTop - navH - 12, behavior: "smooth" });
      history.replaceState(null, "", href);
    });
  });

  const scrollTopBtn = $(".scroll-top");
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------------------------------------------------------
   * Preloader
   * ------------------------------------------------------- */
  const preloader = $("#preloader");
  if (preloader) {
    window.addEventListener("load", () => preloader.remove());
    // safety net so a slow asset can never trap the page behind the loader
    setTimeout(() => preloader.remove(), 4000);
  }

  /* ---------------------------------------------------------
   * Third-party init (each guarded — pages load different bundles)
   * ------------------------------------------------------- */
  window.addEventListener("load", () => {
    if (typeof AOS !== "undefined") {
      AOS.init({ duration: 550, easing: "ease-out-cubic", once: true, mirror: false, offset: 40 });
    }

    if (typeof PureCounter !== "undefined") new PureCounter();

    if (typeof GLightbox !== "undefined") GLightbox({ selector: ".glightbox" });

    const typedEl = $(".typed");
    if (typedEl && typeof Typed !== "undefined") {
      new Typed(".typed", {
        strings: typedEl.getAttribute("data-typed-items").split(","),
        loop: true,
        typeSpeed: 65,
        backSpeed: 32,
        backDelay: 2200,
      });
    }

    // Swiper (project detail pages)
    if (typeof Swiper !== "undefined") {
      $$(".init-swiper").forEach((el) => {
        const cfgEl = el.querySelector(".swiper-config");
        if (!cfgEl) return;
        try {
          new Swiper(el, JSON.parse(cfgEl.innerHTML.trim()));
        } catch (err) {
          console.warn("Swiper config parse failed", err);
        }
      });
    }

    // Isotope filtering (projects grid)
    if (typeof Isotope !== "undefined" && typeof imagesLoaded !== "undefined") {
      $$(".isotope-layout").forEach((wrap) => {
        const container = wrap.querySelector(".isotope-container");
        if (!container) return;

        let iso;
        imagesLoaded(container, () => {
          iso = new Isotope(container, {
            itemSelector: ".isotope-item",
            layoutMode: wrap.getAttribute("data-layout") || "masonry",
            filter: wrap.getAttribute("data-default-filter") || "*",
            sortBy: wrap.getAttribute("data-sort") || "original-order",
          });
        });

        $$(".isotope-filters li", wrap).forEach((btn) => {
          btn.addEventListener("click", () => {
            const active = wrap.querySelector(".isotope-filters .filter-active");
            if (active) active.classList.remove("filter-active");
            btn.classList.add("filter-active");
            if (iso) iso.arrange({ filter: btn.getAttribute("data-filter") });
          });
        });
      });
    }
  });

  /* ---------------------------------------------------------
   * Land correctly when arriving with a hash
   * ------------------------------------------------------- */
  window.addEventListener("load", () => {
    if (!window.location.hash) return;
    const target = $(window.location.hash);
    if (!target) return;
    setTimeout(() => {
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 68;
      window.scrollTo({ top: target.offsetTop - navH - 12, behavior: "smooth" });
    }, 120);
  });
})();
