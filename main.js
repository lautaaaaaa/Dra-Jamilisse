(function () {
  "use strict";

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "]", e); }
  }

  /* ── Nav scroll state ── */
  safe(function initNav() {
    var nav = document.querySelector(".nav");
    if (!nav) return;
    var scrolled = false;
    function check() {
      var s = window.scrollY > 60;
      if (s !== scrolled) { scrolled = s; nav.classList.toggle("is-scrolled", s); }
    }
    window.addEventListener("scroll", check, { passive: true });
    check();
  }, "initNav");

  /* ── Mobile menu ── */
  safe(function initMobileMenu() {
    var btn = document.querySelector(".nav__hamburger");
    var menu = document.getElementById("mobile-menu");
    if (!btn || !menu) return;
    var links = menu.querySelectorAll("a");
    function toggle() {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      menu.setAttribute("aria-hidden", String(open));
      document.body.style.overflow = open ? "" : "hidden";
    }
    btn.addEventListener("click", toggle);
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener("click", function () {
        btn.setAttribute("aria-expanded", "false");
        menu.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
      });
    }
  }, "initMobileMenu");

  /* ── Smooth scroll anchors ── */
  safe(function initSmoothScroll() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var navH = 72;
      var top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top: top, behavior: "smooth" });
    });
  }, "initSmoothScroll");

  /* ── Scroll reveal (IntersectionObserver) ── */
  safe(function initReveal() {
    var els = document.querySelectorAll("[data-reveal]");
    if (!els.length) return;

    if (typeof IntersectionObserver === "undefined") {
      for (var i = 0; i < els.length; i++) els[i].classList.add("is-revealed");
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) {
        if (entries[j].isIntersecting) {
          entries[j].target.classList.add("is-revealed");
          observer.unobserve(entries[j].target);
        }
      }
    }, { threshold: 0.05 });

    for (var k = 0; k < els.length; k++) observer.observe(els[k]);

    setTimeout(function () {
      for (var m = 0; m < els.length; m++) {
        if (!els[m].classList.contains("is-revealed")) els[m].classList.add("is-revealed");
      }
    }, 6000);
  }, "initReveal");

  /* ── WhatsApp float ── */
  safe(function initWaFloat() {
    var wa = document.getElementById("wa-float");
    if (!wa) return;
    var shown = false;
    function check() {
      var s = window.scrollY > 400;
      if (s !== shown) { shown = s; wa.classList.toggle("is-visible", s); }
    }
    window.addEventListener("scroll", check, { passive: true });
    check();
  }, "initWaFloat");

  /* ── Booking calendar (demo) ── */
  safe(function initCalendar() {
    var daysEl = document.getElementById("cal-days");
    var monthLabel = document.getElementById("cal-month-label");
    var prevBtn = document.getElementById("cal-prev");
    var nextBtn = document.getElementById("cal-next");
    var slotsWrap = document.getElementById("cal-slots");
    var slotsGrid = document.getElementById("cal-slots-grid");
    var formWrap = document.getElementById("cal-form-wrap");
    var successWrap = document.getElementById("cal-success");
    var form = document.getElementById("booking-form");
    if (!daysEl || !monthLabel) return;

    var MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    var SLOTS = ["8:00 AM", "8:30 AM", "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM"];

    var now = new Date();
    var currentMonth = now.getMonth();
    var currentYear = now.getFullYear();
    var selectedDate = null;
    var selectedSlot = null;

    function render() {
      monthLabel.textContent = MONTHS[currentMonth] + " " + currentYear;
      prevBtn.disabled = (currentMonth === now.getMonth() && currentYear === now.getFullYear());

      var first = new Date(currentYear, currentMonth, 1);
      var lastDay = new Date(currentYear, currentMonth + 1, 0).getDate();
      var startDay = first.getDay();

      daysEl.innerHTML = "";
      for (var e = 0; e < startDay; e++) {
        var empty = document.createElement("button");
        empty.className = "is-empty";
        empty.disabled = true;
        empty.textContent = "";
        daysEl.appendChild(empty);
      }
      for (var d = 1; d <= lastDay; d++) {
        var btn = document.createElement("button");
        btn.textContent = d;
        var dateObj = new Date(currentYear, currentMonth, d);
        var dayOfWeek = dateObj.getDay();
        var isPast = dateObj < new Date(now.getFullYear(), now.getMonth(), now.getDate());
        var isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

        if (isPast || isWeekend) {
          btn.disabled = true;
        } else {
          btn.setAttribute("data-day", d);
          btn.addEventListener("click", selectDay);
        }
        if (d === now.getDate() && currentMonth === now.getMonth() && currentYear === now.getFullYear()) {
          btn.classList.add("is-today");
        }
        if (selectedDate && d === selectedDate.getDate() && currentMonth === selectedDate.getMonth() && currentYear === selectedDate.getFullYear()) {
          btn.classList.add("is-selected");
        }
        daysEl.appendChild(btn);
      }
    }

    function selectDay(e) {
      var day = parseInt(e.target.getAttribute("data-day"), 10);
      selectedDate = new Date(currentYear, currentMonth, day);
      selectedSlot = null;
      render();
      showSlots();
    }

    function showSlots() {
      if (!slotsWrap || !slotsGrid) return;
      slotsWrap.style.display = "block";
      slotsGrid.innerHTML = "";
      for (var i = 0; i < SLOTS.length; i++) {
        var s = document.createElement("button");
        s.className = "slot";
        s.textContent = SLOTS[i];
        s.setAttribute("data-slot", SLOTS[i]);
        if (Math.random() < 0.2) {
          s.classList.add("slot--busy");
          s.disabled = true;
        }
        s.addEventListener("click", selectSlot);
        slotsGrid.appendChild(s);
      }
    }

    function selectSlot(e) {
      selectedSlot = e.target.getAttribute("data-slot");
      var all = slotsGrid.querySelectorAll(".slot");
      for (var i = 0; i < all.length; i++) all[i].classList.remove("is-selected");
      e.target.classList.add("is-selected");
      if (formWrap) formWrap.style.display = "block";
    }

    if (prevBtn) prevBtn.addEventListener("click", function () {
      if (currentMonth === 0) { currentMonth = 11; currentYear--; }
      else currentMonth--;
      selectedDate = null;
      if (slotsWrap) slotsWrap.style.display = "none";
      if (formWrap) formWrap.style.display = "none";
      render();
    });

    if (nextBtn) nextBtn.addEventListener("click", function () {
      if (currentMonth === 11) { currentMonth = 0; currentYear++; }
      else currentMonth++;
      selectedDate = null;
      if (slotsWrap) slotsWrap.style.display = "none";
      if (formWrap) formWrap.style.display = "none";
      render();
    });

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!selectedDate || !selectedSlot) return;
        var name = form.elements.name.value.trim();
        var phone = form.elements.phone.value.trim();
        if (!name || !phone) return;

        var B = window.__BRAND__;
        var msg = "Hola, me gustaría agendar una cita.\n"
          + "Nombre: " + name + "\n"
          + "Teléfono: " + phone + "\n"
          + "Ubicación: " + (form.elements.location.value || "Por confirmar") + "\n"
          + "Fecha: " + selectedDate.toLocaleDateString("es-PR") + "\n"
          + "Hora: " + selectedSlot;

        var waUrl = "https://wa.me/" + (B ? B.whatsapp : "17876625255") + "?text=" + encodeURIComponent(msg);
        window.open(waUrl, "_blank");

        form.style.display = "none";
        if (slotsWrap) slotsWrap.style.display = "none";
        if (successWrap) successWrap.style.display = "block";
      });
    }

    render();
  }, "initCalendar");

  /* ── Hero entrance (GSAP, on-load only, no ScrollTrigger) ── */
  safe(function initHeroReady() {
    if (typeof gsap === "undefined") return;

    gsap.from(".hero__eyebrow", { x: -20, opacity: 0, duration: 0.8, delay: 0.1, ease: "power2.out" });
    gsap.from(".hero__title", { y: 50, opacity: 0, duration: 1.1, delay: 0.2, ease: "power3.out" });
    gsap.from(".hero__sub", { y: 30, opacity: 0, duration: 1, delay: 0.5, ease: "power3.out" });
    gsap.from(".hero__actions", { y: 20, opacity: 0, duration: 0.9, delay: 0.75, ease: "power3.out" });
  }, "initHeroReady");

})();
