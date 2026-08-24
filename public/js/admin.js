/* Finest Hiz & Herz — admin dashboard */
(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  const app = $('#adminApp');
  const loginView = $('#loginView');
  const dashView = $('#dashView');

  let D = null;          // working copy of the content document
  let uploads = [];      // files in /uploads
  let bookings = [];

  // ---------------------------------------------------------------- helpers
  async function api(path, opts) {
    const res = await fetch(path, opts);
    let data = {};
    try { data = await res.json(); } catch (e) { /* no body */ }
    if (!res.ok) throw new Error(data.error || ('Request failed (' + res.status + ')'));
    return data;
  }
  function flash(msg) {
    const el = $('#saveFlash');
    el.textContent = msg;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.textContent = ''; }, 2600);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }
  function el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  async function uploadFile(file) {
    const fd = new FormData();
    fd.append('file', file);
    return api('/api/admin/upload', { method: 'POST', body: fd });
  }

  // ---------------------------------------------------------------- auth
  function showLogin() { loginView.classList.remove('hidden'); dashView.classList.add('hidden'); }
  function showDash() { loginView.classList.add('hidden'); dashView.classList.remove('hidden'); }

  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#loginErr');
    err.textContent = '';
    try {
      await api('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: $('#adminPw').value })
      });
      location.reload();
    } catch (ex) {
      err.textContent = ex.message;
    }
  });

  $('#logoutBtn').addEventListener('click', async () => {
    await api('/api/admin/logout', { method: 'POST' }).catch(() => {});
    location.reload();
  });

  // ---------------------------------------------------------------- tabs
  const tabTitles = {
    overview: 'Overview & Bookings',
    site: 'Site Content',
    services: 'Services',
    gallery: 'Gallery & Media',
    testimonials: 'Testimonials',
    backup: 'Backup & Transfer'
  };
  $('#dashNav').addEventListener('click', (e) => {
    const tab = e.target.closest('.dash-tab');
    if (!tab) return;
    $$('.dash-tab').forEach(t => t.classList.toggle('is-active', t === tab));
    $$('.dash-pane').forEach(p => p.classList.toggle('is-active', p.id === 'pane-' + tab.dataset.tab));
    $('#tabTitle').textContent = tabTitles[tab.dataset.tab] || 'Overview';
    if (tab.dataset.tab === 'overview') loadBookings();
  });

  // ---------------------------------------------------------------- load
  async function refreshAll() {
    const [data, media, bk] = await Promise.all([
      api('/api/admin/data'),
      api('/api/admin/media'),
      api('/api/admin/bookings')
    ]);
    D = data;
    uploads = media;
    bookings = bk;
    renderAll();
  }
  function renderAll() {
    renderSiteForm();
    renderServices();
    renderGallery();
    renderMediaGrids();
    renderTestimonials();
    renderOverview();
  }

  // ---------------------------------------------------------------- save
  async function saveDoc() {
    collectSite();
    collectServices();
    collectGallery();
    collectTestimonials();
    await api('/api/admin/data', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(D)
    });
    flash('Saved ✓');
  }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-save]');
    if (btn) saveDoc().catch(err => flash('Error: ' + err.message));
  });

  // ================================================================ SITE
  function renderSiteForm() {
    $('#s_brandName').value = D.brand.name;
    $('#s_brandTag').value = D.brand.tagline;
    $('#s_heroTitle').value = D.brand.heroTitle;
    $('#s_heroSub').value = D.brand.heroSubtitle;
    $('#s_metaDesc').value = D.brand.metaDescription;
    $('#s_aboutTitle').value = D.brand.aboutTitle;
    $('#s_aboutText').value = D.brand.aboutText;
    $('#s_missionTitle').value = D.brand.missionTitle;
    $('#s_missionText').value = D.brand.missionText;
    $('#s_values').value = (D.brand.values || []).join('\n');
    $('#s_phone').value = D.contact.phone;
    $('#s_whatsapp').value = D.contact.whatsapp;
    $('#s_email').value = D.contact.email;
    $('#s_rating').value = D.contact.rating;
    $('#s_reviewCount').value = D.contact.reviewCount;
    $('#s_hoursNote').value = D.contact.hoursNote;
    $('#s_address').value = D.contact.address;
    $('#s_mapEmbed').value = D.contact.mapEmbed;
    $('#s_googleUrl').value = D.contact.googleReviewsUrl;
    $('#s_instagram').value = D.contact.instagram || '';
    $('#s_facebook').value = D.contact.facebook || '';
    $('#s_hours').value = (D.contact.hours || []).map(h => h.days + ' | ' + h.time).join('\n');
    $('#s_amenities').value = (D.amenities || []).join('\n');
    $('#s_trainTitle').value = D.training.title;
    $('#s_trainCta').value = D.training.cta;
    $('#s_trainText').value = D.training.text;
    $('#heroPickImg').src = D.media.hero;
    $('#aboutPickImg').src = D.media.about;
  }
  function collectSite() {
    D.brand.name = $('#s_brandName').value.trim();
    D.brand.tagline = $('#s_brandTag').value.trim();
    D.brand.heroTitle = $('#s_heroTitle').value.trim();
    D.brand.heroSubtitle = $('#s_heroSub').value.trim();
    D.brand.metaDescription = $('#s_metaDesc').value.trim();
    D.brand.aboutTitle = $('#s_aboutTitle').value.trim();
    D.brand.aboutText = $('#s_aboutText').value.trim();
    D.brand.missionTitle = $('#s_missionTitle').value.trim();
    D.brand.missionText = $('#s_missionText').value.trim();
    D.brand.values = $('#s_values').value.split('\n').map(s => s.trim()).filter(Boolean);
    D.contact.phone = $('#s_phone').value.trim();
    D.contact.whatsapp = $('#s_whatsapp').value.trim().replace(/\D/g, '');
    D.contact.email = $('#s_email').value.trim();
    D.contact.rating = $('#s_rating').value.trim();
    D.contact.reviewCount = $('#s_reviewCount').value.trim();
    D.contact.hoursNote = $('#s_hoursNote').value.trim();
    D.contact.address = $('#s_address').value.trim();
    D.contact.mapEmbed = $('#s_mapEmbed').value.trim();
    D.contact.googleReviewsUrl = $('#s_googleUrl').value.trim();
    D.contact.instagram = $('#s_instagram').value.trim();
    D.contact.facebook = $('#s_facebook').value.trim();
    D.contact.hours = $('#s_hours').value.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      const [days, time] = l.split('|').map(s => (s || '').trim());
      return { days: days || '—', time: time || '—' };
    });
    D.amenities = $('#s_amenities').value.split('\n').map(s => s.trim()).filter(Boolean);
    D.training.title = $('#s_trainTitle').value.trim();
    D.training.cta = $('#s_trainCta').value.trim();
    D.training.text = $('#s_trainText').value.trim();
  }

  // ============================================================ SERVICES
  const ICONS = ['scissors', 'sparkles', 'nail', 'lipstick', 'lotus', 'bag'];
  function renderServices() {
    const box = $('#servicesEditor');
    box.innerHTML = '';
    D.categories.forEach((cat, ci) => {
      const card = el(`<div class="a-card cat-editor" data-ci="${ci}">
        <div class="cat-head">
          <div class="f2 cat-fields">
            <div class="form-group"><label>Category name</label><input class="cat-name-in" value="${esc(cat.name)}" /></div>
            <div class="form-group"><label>Icon</label><select class="cat-icon-in">${ICONS.map(i => `<option ${i === cat.icon ? 'selected' : ''}>${i}</option>`).join('')}</select></div>
          </div>
          <div class="form-group grow"><label>Short blurb</label><input class="cat-blurb-in" value="${esc(cat.blurb || '')}" /></div>
          <button class="a-btn a-btn-danger cat-del">Delete category</button>
        </div>
        <div class="svc-rows">${cat.services.map((s, si) => `
          <div class="svc-row" data-si="${si}">
            <input class="svc-name" value="${esc(s.name)}" placeholder="Service name" />
            <input class="svc-price" value="${esc(s.price || '')}" placeholder="Price (optional)" />
            <input class="svc-desc" value="${esc(s.desc || '')}" placeholder="Short description (optional)" />
            <button class="a-btn a-btn-danger svc-del" title="Delete service">✕</button>
          </div>`).join('')}
        </div>
        <button class="a-btn a-btn-ghost svc-add">+ Add service</button>
      </div>`);
      box.appendChild(card);
    });
  }
  function collectServices() {
    $$('#servicesEditor .cat-editor').forEach((card, ci) => {
      const cat = D.categories[ci] || (D.categories[ci] = { id: 'cat-' + Date.now() + ci, services: [] });
      cat.name = $('.cat-name-in', card).value.trim();
      cat.icon = $('.cat-icon-in', card).value;
      cat.blurb = $('.cat-blurb-in', card).value.trim();
      cat.services = $$('.svc-row', card).map((row) => ({
        id: cat.services[row.dataset.si] ? cat.services[row.dataset.si].id : 's' + Date.now() + Math.random().toString(36).slice(2, 7),
        name: $('.svc-name', row).value.trim(),
        price: $('.svc-price', row).value.trim(),
        desc: $('.svc-desc', row).value.trim()
      })).filter(s => s.name);
    });
  }
  $('#servicesEditor').addEventListener('click', (e) => {
    const card = e.target.closest('.cat-editor');
    if (!card) return;
    const ci = Number(card.dataset.ci);
    if (e.target.closest('.svc-del')) {
      const row = e.target.closest('.svc-row');
      row.remove();
    } else if (e.target.closest('.svc-add')) {
      card.querySelector('.svc-rows').appendChild(el(
        `<div class="svc-row"><input class="svc-name" placeholder="Service name" /><input class="svc-price" placeholder="Price (optional)" /><input class="svc-desc" placeholder="Short description (optional)" /><button class="a-btn a-btn-danger svc-del" title="Delete service">✕</button></div>`
      ));
    } else if (e.target.closest('.cat-del')) {
      if (confirm('Delete this whole category and its services?')) {
        D.categories.splice(ci, 1);
        renderServices();
      }
    }
  });
  $('#addCategoryBtn').addEventListener('click', () => {
    D.categories.push({ id: 'cat-' + Date.now(), name: 'New category', icon: 'scissors', blurb: '', services: [] });
    renderServices();
  });

  // ============================================================== GALLERY
  function renderGallery() {
    // media grid
    const grid = $('#mediaGrid');
    grid.innerHTML = uploads.map(u => `
      <div class="media-cell" data-url="${esc(u.url)}">
        <img src="${esc(u.url)}" alt="" loading="lazy" />
        <div class="media-cell-foot">
          <span title="${esc(u.name)}">${esc(u.name)}</span>
          <button class="a-btn a-btn-danger media-del" data-name="${esc(u.name)}">Delete</button>
        </div>
      </div>`).join('') || '<p class="muted">No images uploaded yet.</p>';

    // gallery editor
    const ed = $('#galleryEditor');
    ed.innerHTML = D.gallery.map((g, i) => `
      <div class="g-row" data-gi="${i}">
        <img class="g-thumb" src="${esc(g.src)}" alt="" />
        <input class="g-cap" value="${esc(g.caption || '')}" placeholder="Caption" />
        <input class="g-tag" value="${esc(g.tag || '')}" placeholder="Tag (Nails, Hair…)" />
        <label class="g-feat"><input type="checkbox" class="g-feat-in" ${g.featured ? 'checked' : ''} /> Featured</label>
        <div class="g-actions">
          <button class="a-btn g-up" title="Move up">↑</button>
          <button class="a-btn g-down" title="Move down">↓</button>
          <button class="a-btn a-btn-danger g-del" title="Remove from gallery">✕</button>
        </div>
      </div>`).join('') || '<p class="muted">Gallery is empty — add images below.</p>';

    // refresh "add to gallery" select
    const sel = $('#newGalleryMedia');
    sel.innerHTML = '<option value="">— choose an uploaded image —</option>' +
      uploads.map(u => `<option value="${esc(u.url)}">${esc(u.name)}</option>`).join('');
  }
  function collectGallery() {
    D.gallery = $$('#galleryEditor .g-row').map((row) => ({
      id: D.gallery[row.dataset.gi] ? D.gallery[row.dataset.gi].id : 'g' + Date.now() + Math.random().toString(36).slice(2, 6),
      src: (D.gallery[row.dataset.gi] && D.gallery[row.dataset.gi].src) || '',
      caption: $('.g-cap', row).value.trim(),
      tag: $('.g-tag', row).value.trim(),
      featured: $('.g-feat-in', row).checked
    }));
  }
  $('#galleryEditor').addEventListener('click', (e) => {
    const row = e.target.closest('.g-row');
    if (!row) return;
    const gi = Number(row.dataset.gi);
    if (e.target.closest('.g-del')) row.remove();
    else if (e.target.closest('.g-up') && gi > 0) swapGallery(gi, gi - 1);
    else if (e.target.closest('.g-down') && gi < D.gallery.length - 1) swapGallery(gi, gi + 1);
  });
  function swapGallery(a, b) {
    const arr = D.gallery;
    [arr[a], arr[b]] = [arr[b], arr[a]];
    renderGallery();
  }
  $('#mediaGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('.media-del');
    if (!btn) return;
    if (!confirm('Delete this image from the server? It will also be removed from the gallery.')) return;
    api('/api/admin/media/' + encodeURIComponent(btn.dataset.name), { method: 'DELETE' })
      .then(() => refreshAll())
      .catch(err => flash('Error: ' + err.message));
  });
  $('#addGalleryBtn').addEventListener('click', () => {
    const src = $('#newGalleryMedia').value;
    if (!src) { flash('Choose an uploaded image first'); return; }
    D.gallery.push({
      id: 'g' + Date.now(),
      src: src,
      caption: $('#newGalleryCap').value.trim(),
      tag: $('#newGalleryTag').value.trim(),
      featured: false
    });
    $('#newGalleryCap').value = '';
    $('#newGalleryTag').value = '';
    renderGallery();
  });
  $('#uploadInput').addEventListener('change', async (e) => {
    const files = Array.prototype.slice.call(e.target.files);
    e.target.value = '';
    if (!files.length) return;
    const st = $('#uploadStatus');
    st.textContent = 'Uploading…';
    try {
      for (const f of files) await uploadFile(f);
      st.textContent = `Uploaded ${files.length} image(s).`;
      await refreshAll();
    } catch (err) {
      st.textContent = 'Error: ' + err.message;
    }
  });

  // ======================================================== MEDIA PICKERS
  let pickTarget = null; // 'hero' | 'about'
  $('#heroPick').addEventListener('click', (e) => openMediaModal(e, 'hero'));
  $('#aboutPick').addEventListener('click', (e) => openMediaModal(e, 'about'));
  function openMediaModal(e, which) {
    const btn = e.target.closest('[data-pick]');
    if (!btn) return;
    pickTarget = which;
    const grid = $('#modalMediaGrid');
    grid.innerHTML = uploads.map(u => `
      <div class="media-cell modal-cell" data-url="${esc(u.url)}">
        <img src="${esc(u.url)}" alt="" loading="lazy" />
      </div>`).join('') || '<p class="muted">No images yet — upload one first.</p>';
    $('#mediaModal').classList.remove('hidden');
  }
  $('#mediaModalClose').addEventListener('click', () => $('#mediaModal').classList.add('hidden'));
  $('#mediaModal').addEventListener('click', (e) => {
    if (e.target === $('#mediaModal')) $('#mediaModal').classList.add('hidden');
    const cell = e.target.closest('.modal-cell');
    if (!cell) return;
    D.media[pickTarget] = cell.dataset.url;
    $('#mediaModal').classList.add('hidden');
    renderSiteForm();
    flash('Main photo updated — click Save site content to keep it.');
  });
  $('#modalUploadBtn').addEventListener('click', () => $('#hiddenUpload').click());
  $('#hiddenUpload').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const res = await uploadFile(file);
      D.media[pickTarget] = res.url;
      await refreshAll();
      flash('Main photo updated — click Save site content to keep it.');
    } catch (err) { flash('Error: ' + err.message); }
  });

  // ========================================================= TESTIMONIALS
  function renderTestimonials() {
    const box = $('#testimonialsEditor');
    box.innerHTML = D.testimonials.map((t, i) => `
      <div class="a-card t-row" data-ti="${i}">
        <div class="f2">
          <div class="form-group"><label>Name</label><input class="t-name" value="${esc(t.name)}" /></div>
          <div class="form-group"><label>Rating</label><select class="t-rating">${[5, 4, 3, 2, 1].map(r => `<option ${r === t.rating ? 'selected' : ''}>${'★'.repeat(r)} (${r})</option>`).join('')}</select></div>
        </div>
        <div class="form-group"><label>Review text</label><textarea class="t-text" rows="3">${esc(t.text)}</textarea></div>
        <button class="a-btn a-btn-danger t-del">Delete testimonial</button>
      </div>`).join('') || '<p class="muted">No testimonials yet.</p>';
  }
  function collectTestimonials() {
    D.testimonials = $$('#testimonialsEditor .t-row').map((row, i) => ({
      id: D.testimonials[row.dataset.ti] ? D.testimonials[row.dataset.ti].id : i + 1,
      name: $('.t-name', row).value.trim(),
      rating: Number(($('.t-rating', row).value.match(/(\d)/) || [0, 5])[1]),
      text: $('.t-text', row).value.trim()
    })).filter(t => t.name && t.text);
  }
  $('#testimonialsEditor').addEventListener('click', (e) => {
    const row = e.target.closest('.t-row');
    if (row && e.target.closest('.t-del')) row.remove();
  });
  $('#addTestimonialBtn').addEventListener('click', () => {
    D.testimonials.push({ id: Date.now(), name: 'New client', rating: 5, text: '' });
    renderTestimonials();
  });

  // ============================================================== OVERVIEW
  function renderOverview() {
    const fresh = bookings.filter(b => b.status !== 'read').length;
    $('#statBookings').textContent = fresh;
    $('#statServices').textContent = D.categories.reduce((n, c) => n + (c.services || []).length, 0);
    $('#statGallery').textContent = D.gallery.length;
    $('#statRating').textContent = D.contact.rating + '★';
    renderBookings();
  }
  function renderBookings() {
    const list = $('#bookingsList');
    if (!bookings.length) {
      list.innerHTML = '<p class="muted">No booking requests yet. Requests from the "Book Appointment" form will appear here.</p>';
      return;
    }
    list.innerHTML = bookings.map(b => `
      <div class="booking ${b.status === 'new' ? 'is-new' : ''}">
        <div class="booking-main">
          <strong>${esc(b.name)}</strong>
          <span class="muted">${esc(b.phone)}</span>
          ${b.email ? `<span class="muted">${esc(b.email)}</span>` : ''}
          ${b.service ? `<span class="tag">${esc(b.service)}</span>` : ''}
          ${b.date ? `<span class="tag">${esc(b.date)}</span>` : ''}
          ${b.message ? `<p class="booking-msg">${esc(b.message)}</p>` : ''}
        </div>
        <div class="booking-side">
          <span class="muted">${new Date(b.createdAt).toLocaleString()}</span>
          <div>
            <button class="a-btn ${b.status === 'new' ? 'a-btn-gold' : ''} bk-read" data-id="${esc(b.id)}">${b.status === 'new' ? 'Mark read' : 'Read'}</button>
            <button class="a-btn a-btn-danger bk-del" data-id="${esc(b.id)}">Delete</button>
          </div>
        </div>
      </div>`).join('');
  }
  $('#bookingsList').addEventListener('click', async (e) => {
    const id = (e.target.closest('[data-id]') || {}).dataset && e.target.closest('[data-id]').dataset.id;
    if (!id) return;
    try {
      if (e.target.closest('.bk-del')) {
        if (!confirm('Delete this booking request?')) return;
        await api('/api/admin/bookings/' + encodeURIComponent(id), { method: 'DELETE' });
      } else if (e.target.closest('.bk-read')) {
        await api('/api/admin/bookings/' + encodeURIComponent(id), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'read' })
        });
      }
      bookings = await api('/api/admin/bookings');
      renderOverview();
    } catch (err) { flash('Error: ' + err.message); }
  });
  async function loadBookings() {
    bookings = await api('/api/admin/bookings').catch(() => bookings);
    renderBookings();
  }

  // =============================================================== BACKUP
  $('#backupBtn').addEventListener('click', async () => {
    try {
      const res = await fetch('/api/admin/backup');
      if (!res.ok) throw new Error('Backup failed');
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'finest-hiz-herz-backup.zip';
      a.click();
      URL.revokeObjectURL(a.href);
      flash('Backup downloaded ✓');
    } catch (err) { flash('Error: ' + err.message); }
  });
  $('#restoreInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!confirm('Restoring will replace ALL current site content and images with the backup. Continue?')) return;
    const st = $('#restoreStatus');
    st.textContent = 'Restoring…';
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api('/api/admin/restore', { method: 'POST', body: fd });
      st.textContent = res.message || 'Restored ✓';
      await refreshAll();
      flash('Restored ✓');
    } catch (err) {
      st.textContent = 'Error: ' + err.message;
    }
  });

  // ---------------------------------------------------------------- boot
  if (window.__LOGGED_IN__) {
    showDash();
    refreshAll().catch(err => {
      if (err.message.includes('401') || err.message.includes('Not authorised')) location.reload();
      else flash('Error loading data: ' + err.message);
    });
  } else {
    showLogin();
  }
})();
