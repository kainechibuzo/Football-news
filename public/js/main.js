/* Finest Hiz & Herz — public site interactions */
(function () {
  'use strict';

  // ---------- Mobile nav ----------
  const navToggle = document.getElementById('navToggle');
  const siteNav = document.getElementById('siteNav');
  const header = document.getElementById('siteHeader');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      const open = siteNav.classList.toggle('is-open');
      navToggle.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    siteNav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        siteNav.classList.remove('is-open');
        navToggle.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
  window.addEventListener('scroll', function () {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }, { passive: true });

  // ---------- Testimonial carousel ----------
  const carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    const slides = Array.prototype.slice.call(carousel.querySelectorAll('.t-slide'));
    const dotsWrap = carousel.querySelector('.t-dots');
    let idx = 0;
    let timer = null;
    slides.forEach(function (_, i) {
      const d = document.createElement('button');
      d.className = 't-dot' + (i === 0 ? ' is-active' : '');
      d.setAttribute('aria-label', 'Review ' + (i + 1));
      d.addEventListener('click', function () { go(i); restart(); });
      dotsWrap.appendChild(d);
    });
    const dots = Array.prototype.slice.call(dotsWrap.children);
    function go(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === idx); });
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === idx); });
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(function () { go(idx + 1); }, 6000);
    }
    carousel.querySelector('.t-prev').addEventListener('click', function () { go(idx - 1); restart(); });
    carousel.querySelector('.t-next').addEventListener('click', function () { go(idx + 1); restart(); });
    restart();
  }

  // ---------- Gallery filters + lightbox ----------
  const grid = document.getElementById('galleryGrid');
  const filters = document.getElementById('galleryFilters');
  const lightbox = document.getElementById('lightbox');
  if (grid && filters) {
    const items = Array.prototype.slice.call(grid.querySelectorAll('.gallery-item'));
    filters.addEventListener('click', function (e) {
      const chip = e.target.closest('.filter-chip');
      if (!chip) return;
      filters.querySelectorAll('.filter-chip').forEach(function (c) { c.classList.remove('is-active'); });
      chip.classList.add('is-active');
      const f = chip.dataset.filter;
      items.forEach(function (it) {
        it.style.display = (!f || f === 'all' || it.dataset.tag === f) ? '' : 'none';
      });
    });
  }
  if (grid && lightbox) {
    let current = [];
    let pos = 0;
    function openAt(i) {
      pos = i;
      const img = current[pos];
      document.getElementById('lbImg').src = img.src;
      document.getElementById('lbImg').alt = img.caption;
      document.getElementById('lbCap').textContent = img.caption;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
    grid.addEventListener('click', function (e) {
      const fig = e.target.closest('.gallery-item');
      if (!fig) return;
      const visible = items.filter(function (it) { return it.style.display !== 'none'; });
      current = visible.map(function (it) {
        return { src: it.querySelector('img').src, caption: it.querySelector('.gallery-cap').textContent };
      });
      if (!current.length) return;
      openAt(Math.max(0, visible.indexOf(fig)));
    });
    document.getElementById('lbClose').addEventListener('click', close);
    document.getElementById('lbPrev').addEventListener('click', function (e) { e.stopPropagation(); openAt((pos - 1 + current.length) % current.length); });
    document.getElementById('lbNext').addEventListener('click', function (e) { e.stopPropagation(); openAt((pos + 1) % current.length); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') openAt((pos - 1 + current.length) % current.length);
      if (e.key === 'ArrowRight') openAt((pos + 1) % current.length);
    });
  }

  // ---------- Booking form ----------
  const form = document.getElementById('bookForm');
  if (form) {
    const status = document.getElementById('bookStatus');
    const submitBtn = document.getElementById('bookSubmit');
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const name = document.getElementById('bkName').value.trim();
      const phone = document.getElementById('bkPhone').value.trim();
      if (!name || !phone) {
        status.textContent = 'Please fill in your name and phone number.';
        status.className = 'form-status is-error';
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      try {
        const res = await fetch('/api/book', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name,
            phone: phone,
            email: document.getElementById('bkEmail').value.trim(),
            service: document.getElementById('bkService').value,
            date: document.getElementById('bkDate').value.trim(),
            message: document.getElementById('bkMsg').value.trim()
          })
        });
        const data = await res.json();
        if (data.ok) {
          status.textContent = 'Thank you! Your request has been received — we will reach out shortly to confirm.';
          status.className = 'form-status is-ok';
          form.reset();
        } else {
          status.textContent = data.error || 'Something went wrong. Please try again.';
          status.className = 'form-status is-error';
        }
      } catch (err) {
        status.textContent = 'Could not reach the server. Please call or WhatsApp us instead.';
        status.className = 'form-status is-error';
      }
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send booking request';
    });
  }
})();
