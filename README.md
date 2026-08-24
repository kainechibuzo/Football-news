# Finest Hiz & Herz Beauty Salon & Spa — Website

A beautiful, minimalist **white & gold** static website for *Finest Hiz & Herz Beauty
Salon & Spa* (Solaron Plaza, 17 Akowonjo Road, Alimosho, Lagos).

**100% static — no server, no database, no hosting costs.** It can be opened directly
from a folder, or hosted for free on Netlify, GitHub Pages, Vercel, or any cPanel
web host.

---

## Quick start

No installation needed. Open `index.html` in a browser — done.

To preview with a local server (optional):

```bash
python3 -m http.server 3000
# or: npx serve .
```

Then visit http://localhost:3000

---

## Editing the website (the easy part)

**Everything editable lives in one file: `assets/js/content.js`**

It is fully commented and organized into sections:

| Section in content.js | What it controls |
|---|---|
| `brand` | Site name, tagline, hero text, about text, mission, values |
| `contact` | Phone, WhatsApp, address, hours, rating, Google Maps link & embed |
| `booking` | Optional form service (Formspree / Web3Forms), Calendly link, Paystack link |
| `amenities` | Feature chips (wheelchair access, cards accepted, etc.) |
| `services` | All categories, services, prices and descriptions |
| `training` | Training / apprenticeship section |
| `testimonials` | Client reviews shown on Home and Reviews pages |
| `gallery` | Gallery images, captions, tags, which ones appear on Home |
| `images` | Hero and About photos |

To change something: open `content.js`, edit the text between quotes, save, refresh
the page. **No build step, no recompile.**

To add photos: drop image files into `assets/img/`, then add a line to the `gallery`
list (or change `images.hero` / `images.about`).

---

## The contact form — three options, zero code

The booking form works **out of the box**: submissions open WhatsApp with the details
pre-filled, ready to send to the salon's number (set in `contact.whatsapp`).

To receive submissions by **email** instead, pick one free service and paste one line
into `booking` in `content.js`:

- **Web3Forms** (https://web3forms.com) — free account, copy your Access Key into `web3formsKey`
- **Formspree** (https://formspree.io) — free account, copy your form's endpoint URL into `formspreeEndpoint`

Optional extras in the same `booking` section:

- `calendarUrl` — paste a **Calendly / TidyCal** link to replace the "Book" button with a scheduling widget
- `paymentUrl` — paste a **Paystack payment link** (or bank-transfer page) to show a "Pay online" button

---

## Hosting (free options)

**Netlify Drop (easiest):** go to https://app.netlify.com/drop and drag the whole
project folder in. You get a live public URL in seconds.

**GitHub Pages:** push this repo to GitHub → Settings → Pages → deploy from the
`main` branch.

**cPanel / shared hosting:** upload the files to `public_html` using File Manager or
FTP. Nothing else needed.

**Vercel:** import the repository — it detects a static site automatically.

---

## Transferring to the client

The entire project is plain files — transfer it any way you like:

1. **Zip the folder** (right-click → Compress) and send it. The client can open
   `index.html` locally or upload the folder to any host above.
2. **Git** — the repository itself is the transfer; `git clone` anywhere.
3. There is nothing to install, configure, or maintain on the receiving end.

---

## Project structure

```
Finest Hiz & Herz/
├── index.html            # Home
├── services.html         # Full service menu
├── gallery.html          # Photo gallery + lightbox
├── about.html            # Salon story
├── reviews.html          # Testimonials
├── location.html         # Map, address, hours
├── contact.html          # Booking form + contact details
├── assets/
│   ├── css/style.css     # White & gold design system
│   ├── js/content.js     # ★ ALL editable content (edit this)
│   ├── js/main.js        # Interactions (nav, carousel, lightbox, form)
│   └── img/              # Photos (drop new ones here)
└── README.md
```

## Tech

- Plain HTML + CSS + vanilla JavaScript — no frameworks, no build tools
- Google Fonts (Cormorant Garamond + Jost)
- Google Maps embed, WhatsApp deep links, click-to-call
- Works from a folder, any static host, or file:// — zero maintenance
