/* Finest Hiz & Herz — static site interactions
   Reads all content from assets/js/content.js (window.SITE). */
(function () {
  'use strict';

  const S = window.SITE || {};

  // ------------------------------------------------------------ helpers
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }
  function getPath(obj, path) {
    return path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
  }

  const ICONS = {
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>',
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.9 2.4L22 18.3l-2.1.9L19 21.6l-.9-2.4-2.1-.9 2.1-.9L19 15z"/>',
    nail: '<path d="M9 3h6v4a3 3 0 0 1-3 3 3 3 0 0 1-3-3V3z"/><path d="M12 10v3"/><path d="M8 13h8a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z"/>',
    lipstick: '<path d="M16 10H8a2 2 0 0 0-2 2v8h12v-8a2 2 0 0 0-2-2z"/><path d="M12 2c1.5 2 2 3 2 4a2 2 0 0 1-4 0c0-1 .5-2 2-4z"/><path d="M9 16h6"/>',
    lotus: '<path d="M12 21c-4.5 0-7-2.5-7-6 0-2.5 1.5-4.5 3.5-5.5C9 6.5 10.5 4.5 12 3c1.5 2 3 3.5 3.5 6.5C17.5 10.5 19 12.5 19 15c0 3.5-2.5 6-7 6z"/><path d="M5 15c2-1 4-1.5 7-1.5s5 .5 7 1.5"/><path d="M12 21v-7.5"/>',
    bag: '<path d="M6 7h12l1.5 13.5a1 1 0 0 1-1 1.1H5.5a1 1 0 0 1-1-1.1L6 7z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>'
  };
  function icon(name) {
    return '<svg class="icon" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.scissors) + '</svg>';
  }
  function stars(n) {
    return '<span class="stars gold-stars" aria-label="' + n + ' out of 5 stars">' + '★'.repeat(Math.max(1, n)) + '</span>';
  }

  // ------------------------------------------- 1. apply editable content
  function applyContent() {
    $$('[data-c]').forEach(el => {
      const v = getPath(S, el.dataset.c);
      if (v != null && v !== '') el.textContent = v;
    });
    $$('[data-c-href]').forEach(el => {
      const v = getPath(S, el.dataset.cHref);
      if (v != null && v !== '') el.setAttribute('href', v);
    });
    $$('[data-c-src]').forEach(el => {
      const v = getPath(S, el.dataset.cSrc);
      if (v != null && v !== '') el.setAttribute('src', v);
    });
    $$('[data-c-hide]').forEach(el => {
      const v = getPath(S, el.dataset.cHide);
      if (!v) el.style.display = 'none';
    });
    $$('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });
  }
  applyContent();

  // ------------------------------------------- 2. mobile nav
  const navToggle = $('#navToggle');
  const siteNav = $('#siteNav');
  const header = $('#siteHeader');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const open = siteNav.classList.toggle('is-open');
      navToggle.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    siteNav.addEventListener('click', e => {
      if (e.target.tagName === 'A') {
        siteNav.classList.remove('is-open');
        navToggle.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
  window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }, { passive: true });

  // ------------------------------------------- 3. category cards (home)
  const catGrid = $('#catGrid');
  if (catGrid && S.services) {
    catGrid.innerHTML = S.services.map(cat =>
      '<a class="cat-card" href="services.html#' + esc(cat.id) + '">' +
        '<span class="cat-icon">' + icon(cat.icon) + '</span>' +
        '<span class="cat-name">' + esc(cat.name) + '</span>' +
        '<span class="cat-blurb">' + esc(cat.blurb || '') + '</span>' +
        '<span class="cat-link">View services →</span>' +
      '</a>'
    ).join('');
  }

  // ------------------------------------------- 4. gallery strip (home)
  const stripGrid = $('#stripGrid');
  if (stripGrid && S.gallery) {
    const shots = S.gallery.filter(g => g.featured).slice(0, 4);
    const list = shots.length ? shots : S.gallery.slice(0, 4);
    stripGrid.innerHTML = list.map(g =>
      '<a class="strip-item" href="gallery.html">' +
        '<img src="' + esc(g.src) + '" alt="' + esc(g.caption) + '" loading="lazy" />' +
        '<span class="strip-cap">' + esc(g.caption) + '</span>' +
      '</a>'
    ).join('');
  }

  // ------------------------------------------- 5. amenities
  $$('[data-amenities]').forEach(box => {
    if (!S.amenities) return;
    const isList = box.tagName === 'UL';
    box.innerHTML = S.amenities.map(a =>
      isList
        ? '<li><span class="amenity-mark">✦</span>' + esc(a) + '</li>'
        : '<div class="amenity"><span class="amenity-mark">✦</span>' + esc(a) + '</div>'
    ).join('');
  });

  // ------------------------------------------- 5b. values list (about)
  const valueList = $('#valueList');
  if (valueList && S.brand && S.brand.values) {
    valueList.innerHTML = S.brand.values.map(v =>
      '<li><span class="amenity-mark">✦</span>' + esc(v) + '</li>'
    ).join('');
  }

  // ------------------------------------------- 6. testimonial carousel
  const carousel = $('[data-carousel]');
  if (carousel) {
    const slidesWrap = $('#tSlides');
    if (slidesWrap && S.testimonials) {
      slidesWrap.innerHTML = S.testimonials.map((t, i) =>
        '<figure class="t-slide' + (i === 0 ? ' is-active' : '') + '">' +
          stars(t.rating) +
          '<blockquote>“' + esc(t.text) + '”</blockquote>' +
          '<figcaption>— ' + esc(t.name) + '</figcaption>' +
        '</figure>'
      ).join('');
    }
    const slides = $$('.t-slide', carousel);
    const dotsWrap = $('.t-dots', carousel);
    let idx = 0;
    let timer = null;
    slides.forEach((_, i) => {
      const d = document.createElement('button');
      d.className = 't-dot' + (i === 0 ? ' is-active' : '');
      d.setAttribute('aria-label', 'Review ' + (i + 1));
      d.addEventListener('click', () => { go(i); restart(); });
      dotsWrap.appendChild(d);
    });
    const dots = Array.prototype.slice.call(dotsWrap.children);
    function go(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('is-active', k === idx));
      dots.forEach((d, k) => d.classList.toggle('is-active', k === idx));
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(() => go(idx + 1), 6000);
    }
    const prev = $('.t-prev', carousel);
    const next = $('.t-next', carousel);
    if (prev) prev.addEventListener('click', () => { go(idx - 1); restart(); });
    if (next) next.addEventListener('click', () => { go(idx + 1); restart(); });
    if (slides.length > 1) restart();
  }

  // ------------------------------------------- 7. services page
  const servicesList = $('#servicesList');
  if (servicesList && S.services) {
    servicesList.innerHTML = S.services.map(cat =>
      '<div class="service-cat" id="' + esc(cat.id) + '">' +
        '<div class="service-cat-head">' +
          '<span class="cat-icon">' + icon(cat.icon) + '</span>' +
          '<div><h2 class="service-cat-name">' + esc(cat.name) + '</h2>' +
          '<p class="muted-text">' + esc(cat.blurb || '') + '</p></div>' +
        '</div>' +
        '<div class="service-list">' +
          cat.items.map(s =>
            '<div class="service-item">' +
              '<div class="service-item-main">' +
                '<h3 class="service-name">' + esc(s.name) + '</h3>' +
                (s.desc ? '<p class="service-desc">' + esc(s.desc) + '</p>' : '') +
              '</div>' +
              '<span class="service-price">' + (s.price ? esc(s.price) : 'On request') + '</span>' +
            '</div>'
          ).join('') +
        '</div>' +
      '</div>'
    ).join('');
  }

  // ------------------------------------------- 8. gallery page + lightbox
  const galleryGrid = $('#galleryGrid');
  const galleryFilters = $('#galleryFilters');
  const lightbox = $('#lightbox');
  if (galleryGrid && S.gallery) {
    const items = S.gallery.map(g =>
      '<figure class="gallery-item" data-tag="' + esc(g.tag || '') + '">' +
        '<img src="' + esc(g.src) + '" alt="' + esc(g.caption) + '" loading="lazy" />' +
        '<figcaption class="gallery-cap">' + esc(g.caption) + '</figcaption>' +
      '</figure>'
    ).join('');
    galleryGrid.innerHTML = items;

    if (galleryFilters) {
      const tags = [];
      S.gallery.forEach(g => { if (g.tag && tags.indexOf(g.tag) === -1) tags.push(g.tag); });
      galleryFilters.innerHTML = '<button class="filter-chip is-active" data-filter="all">All</button>' +
        tags.map(t => '<button class="filter-chip" data-filter="' + esc(t) + '">' + esc(t) + '</button>').join('');
    }
  }
  if (galleryGrid && galleryFilters) {
    const figs = $$('.gallery-item', galleryGrid);
    galleryFilters.addEventListener('click', e => {
      const chip = e.target.closest('.filter-chip');
      if (!chip) return;
      $$('.filter-chip', galleryFilters).forEach(c => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      const f = chip.dataset.filter;
      figs.forEach(it => {
        it.style.display = (!f || f === 'all' || it.dataset.tag === f) ? '' : 'none';
      });
    });
  }
  if (galleryGrid && lightbox) {
    let current = [];
    let pos = 0;
    function openAt(i) {
      pos = i;
      $('#lbImg').src = current[pos].src;
      $('#lbImg').alt = current[pos].caption;
      $('#lbCap').textContent = current[pos].caption;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
    galleryGrid.addEventListener('click', e => {
      const fig = e.target.closest('.gallery-item');
      if (!fig) return;
      const visible = $$('.gallery-item', galleryGrid).filter(it => it.style.display !== 'none');
      current = visible.map(it => ({
        src: $('img', it).src,
        caption: $('.gallery-cap', it).textContent
      }));
      if (!current.length) return;
      openAt(Math.max(0, visible.indexOf(fig)));
    });
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', e => { e.stopPropagation(); openAt((pos - 1 + current.length) % current.length); });
    $('#lbNext').addEventListener('click', e => { e.stopPropagation(); openAt((pos + 1) % current.length); });
    lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });
    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') openAt((pos - 1 + current.length) % current.length);
      if (e.key === 'ArrowRight') openAt((pos + 1) % current.length);
    });
  }

  // ------------------------------------------- 9. reviews page
  const reviewGrid = $('#reviewGrid');
  if (reviewGrid && S.testimonials) {
    reviewGrid.innerHTML = S.testimonials.map(t =>
      '<article class="review-card">' +
        stars(t.rating) +
        '<p class="review-text">“' + esc(t.text) + '”</p>' +
        '<footer class="review-foot">' +
          '<span class="review-avatar" aria-hidden="true">' + esc((t.name || '?').charAt(0)) + '</span>' +
          '<cite class="review-name">' + esc(t.name) + '</cite>' +
        '</footer>' +
      '</article>'
    ).join('');
  }

  // ------------------------------------------- 10. hours table (location)
  const hoursBody = $('#hoursBody');
  if (hoursBody && S.contact && S.contact.hours) {
    hoursBody.innerHTML = S.contact.hours.map(h =>
      '<tr><td>' + esc(h.days) + '</td><td class="hours-time">' + esc(h.time) + '</td></tr>'
    ).join('');
  }

  // ------------------------------------------- 11. contact form
  const form = $('#bookForm');
  if (form) {
    // populate service dropdown
    const sel = $('#bkService');
    if (sel && S.services) {
      sel.innerHTML = '<option value="">Select a service…</option>' +
        S.services.map(cat =>
          '<optgroup label="' + esc(cat.name) + '">' +
          cat.items.map(s => '<option>' + esc(s.name) + '</option>').join('') +
          '</optgroup>'
        ).join('') +
        '<option>Training / Apprenticeship</option>' +
        '<option>Something else</option>';
    }

    const status = $('#bookStatus');
    const submitBtn = $('#bookSubmit');

    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#bkName').value.trim();
      const phone = $('#bkPhone').value.trim();
      if (!name || !phone) {
        status.textContent = 'Please fill in your name and phone number.';
        status.className = 'form-status is-error';
        return;
      }
      const fields = {
        name: name,
        phone: phone,
        email: $('#bkEmail').value.trim(),
        service: sel ? sel.value : '',
        date: $('#bkDate').value.trim(),
        message: $('#bkMsg').value.trim()
      };

      const B = S.booking || {};
      const whatsapp = (S.contact && S.contact.whatsapp) || '';

      // Try a configured form service first…
      if (B.formspreeEndpoint) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
        const fd = new FormData();
        Object.keys(fields).forEach(k => fd.append(k, fields[k]));
        fetch(B.formspreeEndpoint, { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } })
          .then(r => r.json())
          .then(() => {
            status.textContent = 'Thank you! Your request has been sent — we will reach out shortly to confirm.';
            status.className = 'form-status is-ok';
            form.reset();
          })
          .catch(() => fallbackWhatsApp())
          .finally(() => { submitBtn.disabled = false; submitBtn.textContent = 'Send booking request'; });
        return;
      }
      if (B.web3formsKey) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(Object.assign({ access_key: B.web3formsKey, subject: 'New booking request — ' + name }, fields))
        })
          .then(r => r.json())
          .then(d => {
            if (d.success) {
              status.textContent = 'Thank you! Your request has been sent — we will reach out shortly to confirm.';
              status.className = 'form-status is-ok';
              form.reset();
            } else throw new Error('nope');
          })
          .catch(() => fallbackWhatsApp())
          .finally(() => { submitBtn.disabled = false; submitBtn.textContent = 'Send booking request'; });
        return;
      }
      // …otherwise send it straight to WhatsApp (works with zero setup)
      fallbackWhatsApp();

      function fallbackWhatsApp() {
        if (!whatsapp) {
          status.textContent = 'Could not send your request. Please call us directly.';
          status.className = 'form-status is-error';
          return;
        }
        const lines = [
          'Hello! I would like to book an appointment.',
          'Name: ' + fields.name,
          'Phone: ' + fields.phone,
          fields.email ? 'Email: ' + fields.email : '',
          fields.service ? 'Service: ' + fields.service : '',
          fields.date ? 'Preferred time: ' + fields.date : '',
          fields.message ? 'Message: ' + fields.message : ''
        ].filter(Boolean);
        window.open(whatsapp + '?text=' + encodeURIComponent(lines.join('\n')), '_blank');
        status.textContent = 'Opening WhatsApp with your request — just press send.';
        status.className = 'form-status is-ok';
      }
    });
  }

  // ------------------------------------------- 12. optional extras
  const B2 = (S.booking || {});
  if (B2.calendarUrl) {
    $$('[data-calendar]').forEach(a => { a.setAttribute('href', B2.calendarUrl); a.style.display = ''; });
    $$('[data-calendar-hide]').forEach(a => { a.remove(); });
  }
  if (B2.paymentUrl) {
    $$('[data-payment]').forEach(a => { a.setAttribute('href', B2.paymentUrl); a.style.display = ''; });
  }
})();
