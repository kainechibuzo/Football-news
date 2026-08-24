/**
 * Finest Hiz & Herz Beauty Salon & Spa
 * ------------------------------------
 * Express server: serves the public site (EJS), the admin dashboard,
 * and a small JSON API. All content lives in data/data.json so the
 * whole project can be transferred by copying the folder (or using the
 * admin "Backup" feature).
 */
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const cookieParser = require('cookie-parser');
const AdmZip = require('adm-zip');

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DATA_FILE = path.join(DATA_DIR, 'data.json');
const SEED_FILE = path.join(DATA_DIR, 'seed.json');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
const UPLOAD_DIR = path.join(ROOT, 'public', 'uploads');

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'finest-hiz-herz';

// ---------------------------------------------------------------------------
// Tiny JSON store
// ---------------------------------------------------------------------------
function readJSON(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}
function writeJSON(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

// Site content — created from seed on first boot, then editable via admin.
let site = readJSON(DATA_FILE, null);
if (!site) {
  site = readJSON(SEED_FILE, null);
  writeJSON(DATA_FILE, site);
}
let bookings = readJSON(BOOKINGS_FILE, []);

function saveSite() {
  writeJSON(DATA_FILE, site);
}
function saveBookings() {
  writeJSON(BOOKINGS_FILE, bookings);
}

// ---------------------------------------------------------------------------
// App setup
// ---------------------------------------------------------------------------
const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(ROOT, 'views'));
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use(express.static(path.join(ROOT, 'public')));

// ---------------------------------------------------------------------------
// File uploads (images)
// ---------------------------------------------------------------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '') || '.jpg';
    cb(null, Date.now() + '-' + crypto.randomBytes(4).toString('hex') + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\//.test(file.mimetype)) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  }
});

// Separate uploader for backup .zip files (stored in memory)
const uploadBackup = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/\.zip$/i.test(file.originalname)) cb(null, true);
    else cb(new Error('Please upload a .zip backup file'));
  }
});

// ---------------------------------------------------------------------------
// Admin auth (simple token stored in an httpOnly cookie)
// ---------------------------------------------------------------------------
const sessions = new Map(); // token -> expiry

function requireAdmin(req, res, next) {
  const token = req.cookies && req.cookies.fh_admin;
  if (token && sessions.get(token) > Date.now()) return next();
  return res.status(401).json({ error: 'Not authorised. Please log in.' });
}

function authToken() {
  return crypto.randomBytes(24).toString('hex');
}

// ---------------------------------------------------------------------------
// Shared view data
// ---------------------------------------------------------------------------
function viewData(page, extra) {
  return Object.assign({ site, page, pageTitle: '' }, extra || {});
}

// ---------------------------------------------------------------------------
// PUBLIC PAGES
// ---------------------------------------------------------------------------
app.get('/', (req, res) => {
  const featured = site.gallery.filter(g => g.featured).slice(0, 4);
  const featuredAll = site.gallery.length ? site.gallery.slice(0, 4) : featured;
  res.render('index', viewData('home', { featured: featuredAll }));
});

app.get('/services', (req, res) => res.render('services', viewData('services')));
app.get('/gallery', (req, res) => res.render('gallery', viewData('gallery')));
app.get('/about', (req, res) => res.render('about', viewData('about')));
app.get('/reviews', (req, res) => res.render('reviews', viewData('reviews')));
app.get('/location', (req, res) => res.render('location', viewData('location')));
app.get('/contact', (req, res) => res.render('contact', viewData('contact')));

// ---------------------------------------------------------------------------
// BOOKING INQUIRY (public)
// ---------------------------------------------------------------------------
app.post('/api/book', (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  const phone = String(b.phone || '').trim();
  if (!name || !phone) {
    return res.status(400).json({ error: 'Please provide your name and phone number.' });
  }
  const booking = {
    id: Date.now().toString(36) + crypto.randomBytes(3).toString('hex'),
    name,
    phone,
    email: String(b.email || '').trim(),
    service: String(b.service || '').trim(),
    date: String(b.date || '').trim(),
    message: String(b.message || '').trim(),
    status: 'new',
    createdAt: new Date().toISOString()
  };
  bookings.unshift(booking);
  saveBookings();
  res.json({ ok: true, id: booking.id });
});

// ---------------------------------------------------------------------------
// ADMIN API
// ---------------------------------------------------------------------------
app.post('/api/admin/login', (req, res) => {
  const pw = String((req.body && req.body.password) || '');
  if (pw !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }
  const token = authToken();
  sessions.set(token, Date.now() + 7 * 24 * 3600 * 1000);
  res.cookie('fh_admin', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 7 * 24 * 3600 * 1000
  });
  res.json({ ok: true });
});

app.post('/api/admin/logout', (req, res) => {
  if (req.cookies && req.cookies.fh_admin) sessions.delete(req.cookies.fh_admin);
  res.clearCookie('fh_admin');
  res.json({ ok: true });
});

app.get('/api/admin/session', requireAdmin, (req, res) => res.json({ ok: true }));

// Full content document — the admin edits everything through this.
app.get('/api/admin/data', requireAdmin, (req, res) => res.json(site));

app.put('/api/admin/data', requireAdmin, (req, res) => {
  const next = req.body;
  if (!next || typeof next !== 'object' || !next.brand || !next.contact) {
    return res.status(400).json({ error: 'Invalid content document.' });
  }
  site = next;
  saveSite();
  res.json({ ok: true });
});

// Upload a single image -> { url }
app.post('/api/admin/upload', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file received.' });
  res.json({ ok: true, url: '/uploads/' + req.file.filename });
});

// List all uploaded media
app.get('/api/admin/media', requireAdmin, (req, res) => {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const files = fs.readdirSync(UPLOAD_DIR)
    .filter(f => /^[a-zA-Z0-9._-]+$/.test(f))
    .map(f => {
      const st = fs.statSync(path.join(UPLOAD_DIR, f));
      return { name: f, url: '/uploads/' + f, size: st.size, mtime: st.mtimeMs };
    })
    .sort((a, b) => b.mtime - a.mtime);
  res.json(files);
});

// Delete a media file (also removes references from content)
app.delete('/api/admin/media/:filename', requireAdmin, (req, res) => {
  const name = path.basename(req.params.filename);
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) return res.status(400).json({ error: 'Bad filename' });
  const file = path.join(UPLOAD_DIR, name);
  if (fs.existsSync(file)) fs.unlinkSync(file);
  const url = '/uploads/' + name;
  // strip references
  ['hero', 'about'].forEach(k => {
    if (site.media && site.media[k] === url) site.media[k] = '';
  });
  site.gallery = (site.gallery || []).filter(g => g.src !== url);
  saveSite();
  res.json({ ok: true });
});

// Bookings
app.get('/api/admin/bookings', requireAdmin, (req, res) => res.json(bookings));

app.patch('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const b = bookings.find(x => x.id === req.params.id);
  if (!b) return res.status(404).json({ error: 'Not found' });
  b.status = (req.body && req.body.status === 'read') ? 'read' : 'new';
  saveBookings();
  res.json({ ok: true });
});

app.delete('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  bookings = bookings.filter(x => x.id !== req.params.id);
  saveBookings();
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// BACKUP / RESTORE — for easy transfer to the client
// ---------------------------------------------------------------------------
app.get('/api/admin/backup', requireAdmin, (req, res) => {
  const zip = new AdmZip();
  zip.addFile('data.json', Buffer.from(JSON.stringify(site, null, 2), 'utf8'));
  zip.addFile('bookings.json', Buffer.from(JSON.stringify(bookings, null, 2), 'utf8'));
  if (fs.existsSync(UPLOAD_DIR)) {
    for (const f of fs.readdirSync(UPLOAD_DIR)) {
      const p = path.join(UPLOAD_DIR, f);
      if (fs.statSync(p).isFile()) zip.addLocalFile(p, 'uploads');
    }
  }
  const stamp = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="finest-hiz-herz-backup-${stamp}.zip"`);
  res.send(zip.toBuffer());
});

app.post('/api/admin/restore', requireAdmin, uploadBackup.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No backup file received.' });
  try {
    const zip = new AdmZip(req.file.buffer);
    const entry = zip.getEntry('data.json');
    if (!entry) return res.status(400).json({ error: 'No data.json found in backup.' });
    const next = JSON.parse(entry.getData().toString('utf8'));
    if (!next.brand || !next.contact) return res.status(400).json({ error: 'Invalid backup file.' });

    // restore content
    site = next;
    saveSite();

    // restore uploads
    const entries = zip.getEntries().filter(e => e.entryName.startsWith('uploads/') && !e.isDirectory);
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    for (const e of entries) {
      const name = path.basename(e.entryName);
      if (/^[a-zA-Z0-9._-]+$/.test(name)) fs.writeFileSync(path.join(UPLOAD_DIR, name), e.getData());
    }
    res.json({ ok: true, message: `Restored. ${entries.length} image(s) imported.` });
  } catch (err) {
    res.status(400).json({ error: 'Could not read backup: ' + err.message });
  }
});

// ---------------------------------------------------------------------------
// ADMIN PAGE
// ---------------------------------------------------------------------------
app.get('/admin', (req, res) => {
  const loggedIn = !!(req.cookies && req.cookies.fh_admin && sessions.get(req.cookies.fh_admin) > Date.now());
  res.render('admin', viewData('admin', { loggedIn, dataJson: JSON.stringify(site) }));
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Finest Hiz & Herz — running on http://0.0.0.0:${PORT}`);
  console.log(`Admin dashboard: http://localhost:${PORT}/admin`);
  console.log(`Admin password: ${ADMIN_PASSWORD} (set ADMIN_PASSWORD env var to change)`);
});
