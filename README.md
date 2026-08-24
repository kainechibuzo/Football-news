# Finest Hiz & Herz Beauty Salon & Spa — Website

A modern, minimalist **white & gold** website for *Finest Hiz & Herz Beauty Salon & Spa*
(Solaron Plaza, 17 Akowonjo Road, Alimosho, Lagos) with a built-in **admin dashboard**
so all content and photos can be edited without touching code.

---

## Quick start (5 minutes)

```bash
npm install     # install dependencies (once)
npm start       # start the site
```

Then open:

- **Website:** http://localhost:3000
- **Admin dashboard:** http://localhost:3000/admin
  - Default password: `finest-hiz-herz`
  - **Change it** by setting an environment variable before starting:
    ```bash
    ADMIN_PASSWORD=your-strong-password npm start
    ```

---

## What's included

| Area | Details |
|---|---|
| Pages | Home, Services, Gallery, About, Reviews, Location & Hours, Contact/Book |
| Booking form | Requests are saved and appear in the admin dashboard (no email setup needed) |
| Admin dashboard | Edit every text, service, price, testimonial, photo, hours, map, phone number |
| Media manager | Upload/delete images; pick the hero & about photos; build the gallery |
| Backup & transfer | One-click **.zip backup** (all content + images) and restore from backup |
| Mobile | Sticky **Call Now / Book Now** bar, WhatsApp button, lightbox gallery |

## Project structure

```
Football-news/
├── server.js            # Express server + admin API
├── package.json
├── data/
│   ├── seed.json        # Default content (used on first run)
│   ├── data.json        # ALL site content — created on first start, edited via admin
│   └── bookings.json    # Booking inquiries from the contact form (created at runtime)
├── views/               # EJS page templates
│   ├── partials/        # header, footer, icons
│   ├── index.ejs …      # the 7 public pages
│   └── admin.ejs        # admin dashboard shell
└── public/
    ├── css/             # style.css (site) + admin.css (dashboard)
    ├── js/              # main.js (site) + admin.js (dashboard)
    └── uploads/         # all photos — upload new ones from the admin dashboard
```

## How content works

- All text and images are stored in **`data/data.json`** and the **`public/uploads/`**
  folder. The admin dashboard edits `data.json` and uploads images — **you never need
  to edit code or JSON by hand**.
- The booking form stores inquiries in `data/bookings.json`, viewable under
  **Overview & Bookings** in the admin dashboard.

## Transferring the project to the client

There are two equally easy ways:

**Option A — Backup zip (recommended, no technical setup needed)**
1. Log in to `/admin` → **Backup & Transfer** → **Download backup (.zip)**.
2. Send that zip to the client. It contains every word and every photo.
3. On the new machine: install Node.js, copy the project folder, run
   `npm install && npm start`, log in at `/admin` → **Restore from a backup**,
   upload the zip. Done — the site is identical.

**Option B — Copy the folder**
1. Copy the whole project folder (including `data/` and `public/uploads/`) to a
   USB drive / cloud storage and hand it over.
2. On the new machine: `npm install && npm start`.

**Deploying online (optional):** upload the folder to any Node host (Render, Railway,
Fly.io, or a VPS), run `npm install` and `npm start`, and make sure `data/` and
`public/uploads/` are persisted. Set `ADMIN_PASSWORD` to something secure.

## Customization quick reference

| Want to change… | Where |
|---|---|
| Phone, address, hours, map, rating | Admin → Site Content |
| Hero & about photos | Admin → Site Content → Main photos |
| Services & prices | Admin → Services |
| Gallery images & captions | Admin → Gallery & Media |
| Testimonials | Admin → Testimonials |
| Logo text / brand name | Admin → Site Content |
| Booking password | `ADMIN_PASSWORD` environment variable |

## Tech

- Node.js + Express + EJS (server-rendered, SEO-friendly)
- No database to install — content lives in portable JSON files
- Vanilla JS front-end (no build step, no frameworks)
