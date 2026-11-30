(function () {
  "use strict";

  // Header shadow on scroll
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  function setNav(open) {
    if (!toggle || !mobileNav) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileNav.classList.toggle("is-open", open);
    mobileNav.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });
    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setNav(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setNav(false);
    });
    window.matchMedia("(min-width: 1081px)").addEventListener("change", function (e) {
      if (e.matches) setNav(false);
    });
  }

  // Reveal on scroll (respects reduced motion via CSS)
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Enquiry form
  var form = document.getElementById("enquiry-form");
  if (!form) return;

  var params = new URLSearchParams(window.location.search);
  var interest = params.get("interest");
  var select = form.elements["interest"];
  if (interest && select) {
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].value === interest) { select.selectedIndex = i; break; }
    }
  }

  var loadedAt = Date.now();
  var status = document.getElementById("form-status");
  var submitBtn = document.getElementById("submit-btn");
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var phoneRe = /^\+?[0-9\s()-]{7,20}$/;

  function showError(name, message) {
    var field = form.elements[name];
    var err = document.getElementById("err-" + name);
    if (field) field.setAttribute("aria-invalid", message ? "true" : "false");
    if (err) {
      err.textContent = message || "";
      err.classList.toggle("is-shown", !!message);
    }
  }

  function validate() {
    var ok = true;
    var first = null;
    function check(name, valid, message) {
      showError(name, valid ? "" : message);
      if (!valid) { ok = false; if (!first) first = form.elements[name]; }
    }
    var v = function (n) { return (form.elements[n].value || "").trim(); };
    check("name", v("name").length >= 2, "Please enter your full name.");
    check("email", emailRe.test(v("email")), "Please enter a valid email address.");
    check("whatsapp", phoneRe.test(v("whatsapp")), "Please enter a WhatsApp number with country code, e.g. +971 55 000 0000.");
    check("country", v("country").length >= 2, "Please enter your country of residence.");
    check("budget", v("budget") !== "", "Please select an investment budget.");
    check("interest", v("interest") !== "", "Please select what you are interested in.");
    check("message", v("message").length >= 10, "Please share a few words about your goals (at least 10 characters).");
    check("consent", form.elements["consent"].checked, "Please confirm you agree to be contacted.");
    if (first) first.focus();
    return ok;
  }

  function setStatus(type, html) {
    status.className = "form-status is-shown " + (type === "success" ? "is-success" : "is-error");
    status.innerHTML = html;
    status.setAttribute("role", "status");
    status.focus && status.setAttribute("tabindex", "-1");
    status.focus && status.focus();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.className = "form-status";
    status.innerHTML = "";
    if (form.elements["website"].value) { // honeypot tripped: pretend success without sending
      setStatus("success", "Thank you. Khizer will be in touch shortly.");
      return;
    }
    if (Date.now() - loadedAt < 2500) { // too fast for a human
      setStatus("error", "Please take a moment to review your details, then send again.");
      return;
    }
    if (!validate()) return;

    var payload = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.name === "website") return;
      payload[el.name] = el.type === "checkbox" ? el.checked : el.value.trim();
    });
    payload.page = window.location.pathname;

    submitBtn.disabled = true;
    var originalLabel = submitBtn.textContent;
    submitBtn.textContent = "Sending...";

    fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.ok && data.ok) {
          form.reset();
          setStatus("success", "<strong>Thank you, your enquiry has been received.</strong> Khizer will personally review it and reply shortly. For a faster response, you can also <a href=\"https://wa.me/971554154974\" target=\"_blank\" rel=\"noopener\">chat on WhatsApp</a>.");
        } else {
          throw new Error(data.error || "Your enquiry could not be sent.");
        }
      });
    }).catch(function (err) {
      setStatus("error", (err && err.message ? err.message : "Your enquiry could not be sent.") + " Please try again, or <a href=\"https://wa.me/971554154974\" target=\"_blank\" rel=\"noopener\">message Khizer on WhatsApp</a> directly.");
    }).finally(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    });
  });
})();
