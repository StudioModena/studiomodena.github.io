/* Studio Modena S.r.l. - script del sito. Nessun cookie, nessun tracciamento, nessuna richiesta a server esterni. */
(function () {
  'use strict';
  var d = document;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var reduce = function () { return mq.matches; };

  /* ---- Menu mobile ---- */
  var toggle = d.querySelector('.nav-toggle');
  var nav = d.getElementById('menu-principale');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Apri il menu');
        toggle.focus();
      }
    });
  }

  /* ---- Ingresso delle sezioni allo scroll ---- */
  var reveals = d.querySelectorAll('.reveal, .draw-on-view');
  if ('IntersectionObserver' in window && !reduce()) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Contatori (il valore finale e' gia' scritto nell'HTML) ---- */
  function fmt(n, dec) {
    return n.toLocaleString('it-IT', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  var counters = d.querySelectorAll('.counter');
  counters.forEach(function (el) {
    var since = el.getAttribute('data-years-since');
    var to = since ? (new Date().getFullYear() - parseInt(since, 10)) : parseFloat(el.getAttribute('data-to'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    if (isNaN(to)) { return; }
    el.textContent = fmt(to, dec);                    /* valore corretto subito */
    if (reduce() || !('IntersectionObserver' in window)) { return; }
    var run = function () {
      var t0 = null, dur = 1400;
      function step(t) {
        if (t0 === null) { t0 = t; }
        var p = Math.min((t - t0) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(to * e, dec);
        if (p < 1) { requestAnimationFrame(step); } else { el.textContent = fmt(to, dec); }
      }
      requestAnimationFrame(step);
    };
    var co = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { el.textContent = fmt(0, dec); run(); co.disconnect(); }
    }, { threshold: 0.6 });
    co.observe(el);
  });

  /* ---- Parallasse lento (castello) ---- */
  var px = d.querySelectorAll('[data-parallax]');
  var ticking = false;
  function updateParallax() {
    ticking = false;
    px.forEach(function (el) {
      if (reduce()) { el.style.setProperty('--py', '0px'); return; }
      var host = el.parentElement.getBoundingClientRect();
      if (host.bottom < -200 || host.top > window.innerHeight + 200) { return; }
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0.12;
      var off = (window.innerHeight / 2 - (host.top + host.height / 2)) * speed;
      off = Math.max(-40, Math.min(40, off));
      el.style.setProperty('--py', off.toFixed(1) + 'px');
    });
  }
  if (px.length) {
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(updateParallax); }
    }, { passive: true });
    window.addEventListener('resize', updateParallax);
    updateParallax();
  }

  /* ---- Moduli: invio tramite il programma di posta dell'utente (mailto) ---- */
  /* Il sito e' statico: di default il modulo apre la mail gia' compilata verso l'indirizzo dello studio.
     Per usare un servizio di inoltro (es. Formspree) basta sostituire l'attributo action del <form>
     e togliere l'attributo data-mailto: vedi CHECKLIST_CONFORMITA.md. */
  d.querySelectorAll('form[data-mailto]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) { return; }
      var to = form.getAttribute('data-mailto');
      var subject = form.getAttribute('data-subject') || 'Richiesta dal sito';
      var lines = [];
      form.querySelectorAll('input, select, textarea').forEach(function (f) {
        if (!f.name || f.type === 'hidden') { return; }
        var label = f.getAttribute('data-label') || f.name;
        if (f.type === 'checkbox') {
          lines.push(label + ': ' + (f.checked ? 'si' : 'no'));
        } else if (f.value && f.value.trim() !== '') {
          lines.push(label + ': ' + f.value.trim());
        }
      });
      var body = lines.join('\n') + '\n\n(Messaggio generato dal modulo del sito studiomodenasrl.it)';
      var status = form.querySelector('.form-status');
      if (status) {
        status.hidden = false;
        status.textContent = 'Si aprirà il tuo programma di posta con il messaggio già pronto: controllalo e premi "Invia" da lì. Se non si apre nulla, scrivici a ' + to + ' o chiamaci allo 0175 230937.';
      }
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  });

  /* ---- WhatsApp: costruisce il link wa.me dalla costante in config.js ---- */
  /* Non carica alcuno script di terzi: il link si apre solo se l'utente clicca. */
  function waUrl(prefill) {
    var cfg = window.STUDIO_CONFIG || {};
    var n = String(cfg.whatsappNumero || "").replace(/\D/g, "");
    if (!n) { return null; }
    var u = "https://wa.me/" + n;
    if (prefill) { u += "?text=" + encodeURIComponent(prefill); }
    return u;
  }
  d.querySelectorAll("[data-wa]").forEach(function (el) {
    var url = waUrl(el.getAttribute("data-wa-prefill") || "");
    if (!url) { return; }
    if (el.tagName === "A") { el.setAttribute("href", url); return; }
    var a = d.createElement("a");
    a.className = el.className;
    a.setAttribute("data-wa", "");
    a.setAttribute("data-wa-prefill", el.getAttribute("data-wa-prefill") || "");
    a.setAttribute("href", url);
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener noreferrer");
    a.innerHTML = el.innerHTML;
    var todo = a.querySelector(".todo");
    if (todo) { todo.remove(); }
    var sr = a.querySelector(".sr-only");
    if (!sr) {
      sr = d.createElement("span");
      sr.className = "sr-only";
      sr.textContent = " (si apre in una nuova scheda)";
      a.appendChild(sr);
    }
    el.parentNode.replaceChild(a, el);
  });
  /* ---- v4: carosello compagnie (scorrimento lento, pausa con mouse/focus/tocco, fermo con reduced motion) ---- */
  d.querySelectorAll('[data-carosello]').forEach(function (car) {
    var vista = car.querySelector('.car-vista'), lista = car.querySelector('.car-lista');
    var prev = car.querySelector('[data-car-prev]'), next = car.querySelector('[data-car-next]');
    if (!vista || !lista) { return; }
    var orig = Array.prototype.slice.call(lista.children);
    var passo = function () { var it = orig[0]; var g = parseFloat(getComputedStyle(lista).columnGap) || 0; return it ? it.getBoundingClientRect().width + g : 300; };
    var setW = 0, pos = 0, pausa = false, attesa = 0, auto = !reduce();
    function clona() {
      // copie decorative per lo scorrimento continuo: nascoste ai lettori di schermo e non raggiungibili con Tab
      var giri = 0;
      setW = lista.scrollWidth + (parseFloat(getComputedStyle(lista).columnGap) || 0);
      while (lista.scrollWidth < setW + vista.clientWidth + 10 && giri < 12) {
        orig.forEach(function (el) {
          var c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.classList.add('car-clone');
          c.querySelectorAll('a,button').forEach(function (x) { x.setAttribute('tabindex', '-1'); });
          lista.appendChild(c);
        });
        giri++;
      }
    }
    function aggiornaCtrl() {
      var serve = vista.scrollWidth > vista.clientWidth + 2;
      car.classList.toggle('car-statico', !serve);
    }
    if (auto) { clona(); }
    aggiornaCtrl();
    window.addEventListener('resize', aggiornaCtrl);
    function vai(dir) {
      attesa = Date.now() + 6000;
      var dx = dir * passo();
      if (auto && setW) {
        if (dir < 0 && vista.scrollLeft < -dx + 2) { vista.scrollLeft += setW; }
        if (dir > 0 && vista.scrollLeft >= setW) { vista.scrollLeft -= setW; }
      }
      vista.scrollBy({ left: dx, behavior: reduce() ? 'auto' : 'smooth' });
    }
    if (prev) { prev.addEventListener('click', function () { vai(-1); }); }
    if (next) { next.addEventListener('click', function () { vai(1); }); }
    vista.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); vai(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); vai(-1); }
    });
    ['mouseenter', 'focusin'].forEach(function (ev) { car.addEventListener(ev, function () { pausa = true; }); });
    car.addEventListener('mouseleave', function () { pausa = car.contains(d.activeElement); });
    car.addEventListener('focusout', function (e) { if (!car.contains(e.relatedTarget)) { pausa = false; } });
    vista.addEventListener('touchstart', function () { attesa = Date.now() + 6000; }, { passive: true });
    if (mq.addEventListener) { mq.addEventListener('change', function () { if (reduce()) { auto = false; } }); }
    function giro() {
      if (auto && !pausa && !d.hidden && Date.now() > attesa && setW) {
        pos += 0.4;
        if (pos >= setW) { pos -= setW; }
        vista.scrollLeft = pos;
      } else if (auto) {
        pos = vista.scrollLeft;
        if (setW && pos >= setW + 2 && Date.now() > attesa - 5000) { pos -= setW; vista.scrollLeft = pos; }
      }
      if (auto) { window.requestAnimationFrame(giro); }
    }
    if (auto) { window.requestAnimationFrame(giro); }
  });
})();
