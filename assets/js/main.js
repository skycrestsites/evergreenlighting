/* EverGreen Holiday Lighting */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     Form delivery
     Set FORM_ENDPOINT to a form backend URL (Formspree, Web3Forms, Basin,
     Getform, your own API, …) that accepts a POST of form fields and
     returns 2xx. The live site has no public email or phone, so until this
     is set the form asks visitors to message EverGreen on Facebook instead.
     ------------------------------------------------------------------ */
  var FORM_ENDPOINT = "";
  var FACEBOOK = "https://www.facebook.com/profile.php?id=61567592549676";

  var root = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  /* ---------------- Header shadow + mobile quote bar ---------------- */
  var hero = document.querySelector(".hero, .page-hero");
  var contact = document.getElementById("contact");
  function onScroll() {
    var y = window.scrollY;
    body.classList.toggle("is-scrolled", y > 10);
    var pastHero = hero ? y > hero.offsetTop + hero.offsetHeight - 120 : y > 400;
    var atForm = false;
    if (contact) {
      var r = contact.getBoundingClientRect();
      atForm = r.top < window.innerHeight * 0.6 && r.bottom > 0;
    }
    body.classList.toggle("show-bar", pastHero && !atForm);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------------- Mobile menu ---------------- */
  var burger = document.querySelector(".burger");
  var menu = document.getElementById("mobile-menu");
  var burgerLabel = document.querySelector(".js-burger-label");
  function setMenu(open) {
    body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    if (burgerLabel) burgerLabel.textContent = open ? "Close Menu" : "Open Menu";
    menu.inert = !open;
  }
  if (burger && menu) {
    menu.inert = true;
    burger.addEventListener("click", function () { setMenu(!body.classList.contains("menu-open")); });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("menu-open")) { setMenu(false); burger.focus(); }
    });
    window.matchMedia("(min-width: 900px)").addEventListener("change", function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* ---------------- Lightbox (gallery) ---------------- */
  var lb = document.getElementById("lightbox");
  if (lb) {
    var lbImg = lb.querySelector("img");
    var lbCount = lb.querySelector(".lightbox-count");
    var group = [];
    var current = 0;
    var lastFocus = null;

    var show = function (i) {
      current = (i + group.length) % group.length;
      var btn = group[current];
      lbImg.src = btn.getAttribute("data-src");
      var thumb = btn.querySelector("img");
      lbImg.alt = thumb ? thumb.alt : "";
      lbCount.textContent = current + 1 + " / " + group.length;
    };
    var open = function (btn) {
      var name = btn.getAttribute("data-lightbox");
      group = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox="' + name + '"]'));
      lastFocus = btn;
      lb.hidden = false;
      body.classList.add("lightbox-open");
      show(group.indexOf(btn));
      lb.querySelector(".lightbox-close").focus();
    };
    var close = function () {
      lb.hidden = true;
      body.classList.remove("lightbox-open");
      lbImg.removeAttribute("src");
      if (lastFocus) lastFocus.focus();
    };

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-lightbox]");
      if (btn) { e.preventDefault(); open(btn); }
    });
    lb.querySelector(".lightbox-close").addEventListener("click", close);
    lb.querySelectorAll(".lightbox-arrow").forEach(function (a) {
      a.addEventListener("click", function () { show(current + Number(a.getAttribute("data-dir"))); });
    });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.tagName === "FIGURE") close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "Tab") {
        // keep focus inside the viewer
        var f = lb.querySelectorAll("button");
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var lbStart = null;
    lb.addEventListener("pointerdown", function (e) { lbStart = e.clientX; });
    lb.addEventListener("pointerup", function (e) {
      if (lbStart === null) return;
      var dx = e.clientX - lbStart;
      lbStart = null;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------------- FAQ: one open at a time ---------------- */
  var faqs = document.querySelectorAll(".faq details");
  faqs.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ---------------- Scroll reveal ---------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------------- Quote form ---------------- */
  var LABELS = {
    first_name: "First Name",
    last_name: "Last Name",
    address1: "Address",
    city: "City",
    state: "State",
    zip: "ZIP Code",
    email: "Email",
    phone: "Phone number",
    message: "Message"
  };

  function clearErrors(form) {
    form.querySelectorAll(".field-error").forEach(function (n) { n.remove(); });
    form.querySelectorAll(".is-invalid").forEach(function (n) {
      n.classList.remove("is-invalid");
      n.removeAttribute("aria-invalid");
    });
  }
  function showError(input, msg) {
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    var err = document.createElement("span");
    err.className = "field-error";
    err.textContent = msg;
    input.insertAdjacentElement("afterend", err);
  }
  function validate(form) {
    clearErrors(form);
    var firstBad = null;
    form.querySelectorAll("[required]").forEach(function (input) {
      var name = LABELS[input.name] || "This field";
      var val = input.value.trim();
      var msg = "";
      if (!val) msg = name + " is required.";
      else if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) msg = "Email addresses should follow the format user@domain.com.";
      else if (input.type === "tel" && val.replace(/\D/g, "").length < 10) msg = "Please enter a valid phone number.";
      if (msg) { showError(input, msg); firstBad = firstBad || input; }
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }
  function facebookMessage(status, lead) {
    status.innerHTML = "";
    status.append(lead + " ");
    var a = document.createElement("a");
    a.href = FACEBOOK;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "message us on Facebook";
    status.append("Please ", a, " and we'll get your quote started.");
  }

  document.querySelectorAll("form[data-form]").forEach(function (form) {
    var status = form.querySelector(".form-status");
    var btn = form.querySelector("button[type=submit]");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(form)) return;

      var fd = new FormData(form);
      if (fd.get("_gotcha")) return; // bot
      fd.delete("_gotcha");
      fd.append("_subject", "New quote request: " + (fd.get("first_name") || "") + " " + (fd.get("last_name") || ""));
      fd.append("page", location.pathname);

      if (!FORM_ENDPOINT) {
        facebookMessage(status, "Online quote requests are being connected.");
        return;
      }

      btn.disabled = true;
      status.textContent = "Sending…";
      fetch(FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: fd })
        .then(function (res) {
          if (!res.ok) throw new Error(res.status);
          form.reset();
          form.querySelectorAll("fieldset, .field, .row-2, button, .form-title").forEach(function (n) { n.hidden = true; });
          status.classList.add("form-success");
          status.textContent = "Thank you! Your quote request has been received. We'll review your property details and get back to you with your custom quote soon.";
        })
        .catch(function () {
          btn.disabled = false;
          facebookMessage(status, "Something went wrong sending your request.");
        });
    });
  });
})();
