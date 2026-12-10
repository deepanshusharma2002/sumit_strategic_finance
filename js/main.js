/* ==========================================================================
   Summit Strategic Finance Solutions — main.js
   Navigation, scroll reveals, footer year, contact form
   ========================================================================== */

(function () {
  "use strict";

  var doc = document;
  var header = doc.querySelector("[data-header]");
  var navToggle = doc.querySelector("[data-nav-toggle]");
  var siteNav = doc.querySelector("[data-nav]");
  var body = doc.body;

  /* ---------- Sticky header state ---------- */
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  function setNav(open) {
    if (!navToggle || !siteNav) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    siteNav.classList.toggle("is-open", open);
    body.classList.toggle("nav-open", open);
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setNav(!isOpen);
      if (!isOpen) {
        var firstLink = siteNav.querySelector("a");
        if (firstLink) {
          window.setTimeout(function () {
            firstLink.focus({ preventScroll: true });
          }, 180);
        }
      }
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 1020px)").matches) setNav(false);
      });
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setNav(false);
        navToggle.focus();
      }
    });

    doc.addEventListener("click", function (event) {
      if (!siteNav.classList.contains("is-open")) return;
      if (siteNav.contains(event.target) || navToggle.contains(event.target)) return;
      setNav(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1020) setNav(false);
    });
  }

  /* ---------- Scroll reveals ---------- */
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));

  doc.querySelectorAll("[data-stagger]").forEach(function (group) {
    group.querySelectorAll(".reveal").forEach(function (item, index) {
      item.style.setProperty("--delay", index * 80 + "ms");
    });
  });

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!revealItems.length) {
    // nothing to do
  } else if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* ---------- Reveal fallback for fast scrolls and anchor jumps ---------- */
  if (revealItems.length && !reducedMotion) {
    var revealScheduled = false;

    function revealInViewport() {
      var viewport = window.innerHeight || doc.documentElement.clientHeight;
      revealItems.forEach(function (item) {
        if (item.classList.contains("is-visible")) return;
        var rect = item.getBoundingClientRect();
        if (rect.top < viewport * 0.95) item.classList.add("is-visible");
      });
    }

    function scheduleRevealCheck() {
      if (revealScheduled) return;
      revealScheduled = true;
      window.requestAnimationFrame(function () {
        revealScheduled = false;
        revealInViewport();
      });
    }

    window.addEventListener("scroll", scheduleRevealCheck, { passive: true });
    window.addEventListener("resize", scheduleRevealCheck);
    window.addEventListener("load", revealInViewport);
    window.addEventListener("hashchange", revealInViewport);
  }

  /* ---------- Footer year ---------- */
  doc.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Hero services slider ---------- */
  var heroSlider = doc.querySelector("[data-hero-slider]");
  if (heroSlider) {
    var slides = Array.prototype.slice.call(heroSlider.querySelectorAll(".hero-panel__slide"));
    var dots = Array.prototype.slice.call(heroSlider.querySelectorAll("[data-slide-dot]"));
    var current = 0;
    var timer = null;

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === current);
      });
    }

    function start() {
      if (reducedMotion || slides.length < 2) return;
      stop();
      timer = window.setInterval(function () {
        goTo(current + 1);
      }, 3200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        goTo(i);
        start();
      });
    });

    heroSlider.addEventListener("mouseenter", stop);
    heroSlider.addEventListener("mouseleave", start);
    start();
  }

  /* ---------- FAQ: keep one answer open at a time ---------- */
  var faqItems = Array.prototype.slice.call(doc.querySelectorAll(".faq-item"));
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Contact form (mailto handoff) ---------- */
  var form = doc.querySelector("[data-contact-form]");

  if (form) {
    var status = form.querySelector("[data-form-status]");
    var destination = form.getAttribute("data-email") || "hello@summit-strategic-finance.com";

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = new FormData(form);
      var firstName = String(data.get("firstName") || "").trim();
      var lastName = String(data.get("lastName") || "").trim();
      var email = String(data.get("email") || "").trim();
      var organization = String(data.get("organization") || "").trim();
      var role = String(data.get("role") || "").trim();
      var interest = String(data.get("interest") || "").trim();
      var message = String(data.get("message") || "").trim();
      var fullName = [firstName, lastName].filter(Boolean).join(" ");

      var subject = "Website inquiry" + (organization ? " — " + organization : fullName ? " — " + fullName : "");
      var bodyLines = [
        "Name: " + fullName,
        "Email: " + email,
        "Organization: " + (organization || "—"),
        "Role: " + (role || "—"),
        "Area of interest: " + (interest || "—"),
        "",
        "Message:",
        message
      ];

      var mailto =
        "mailto:" + destination +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(bodyLines.join("\n"));

      if (status) {
        status.innerHTML = "";
        status.classList.add("is-visible");
        status.classList.remove("is-error");

        var line1 = doc.createElement("span");
        line1.textContent = "Your email app should open with the inquiry ready to send. ";

        var line2 = doc.createElement("span");
        line2.textContent = "If it does not, email us directly at ";

        var direct = doc.createElement("a");
        direct.href = "mailto:" + destination;
        direct.textContent = destination;
        direct.style.color = "inherit";
        direct.style.textDecoration = "underline";
        direct.style.textUnderlineOffset = "2px";

        var line3 = doc.createElement("span");
        line3.textContent = ".";

        status.appendChild(line1);
        status.appendChild(line2);
        status.appendChild(direct);
        status.appendChild(line3);
      }

      window.location.href = mailto;
    });
  }
})();
