/* ==========================================================================
   FINEST HIZ & HERZ — EDITABLE CONTENT
   ==========================================================================
   This is the ONLY file you need to edit to change what appears on the
   website. Everything is labelled below. After editing, just save the file
   and refresh the page (no server, no rebuild).

   Quick guide:
   - Text between "quotes" is what visitors see. Change it, save, done.
   - Leave " " (empty) to hide something, e.g. instagram: "" hides the icon.
   - To add a service: copy one { ... } block and change its values.
   ========================================================================== */

window.SITE = {

  /* ---------------------------------------------------------------- brand */
  brand: {
    name: "Finest Hiz & Herz",
    tagline: "Beauty Salon & Spa",
    heroTitle: "That very special place for you",
    heroSubtitle: "Hair, skin, nails and spa care by a team of skilled professionals. Visit us at Solaron Plaza, Akowonjo — and let every arrival be an adventure to remember.",
    aboutTitle: "Welcome to Finest Hiz & Herz",
    aboutText: "Welcome to Finest Hiz & Herz Beauty Salon & Spa — that very special place for you! We run a salon with extra-extra services for your utmost convenience, staffed by a team of skilled professionals. Visit us today and we promise your every arrival will be an adventure to remember.",
    missionTitle: "Our promise",
    missionText: "Every client leaves feeling like the best version of themselves. From precision haircuts and protective styling to facials, nails and full glam — we blend skill, warmth and hygiene into every visit.",
    values: [
      "Skilled professionals, trained and passionate about their craft",
      "Spotless, welcoming studio — hygiene always comes first",
      "Honest advice for your hair, skin and nails",
      "A warm welcome — every visit feels like coming home"
    ]
  },

  /* -------------------------------------------------------------- contact */
  contact: {
    phone: "0816 475 2226",
    tel: "tel:+2348164752226",            /* phone link — change digits only */
    whatsapp: "https://wa.me/2348164752226", /* WhatsApp link — change digits only */
    email: "finesthizandherz@gmail.com",
    address: "Solaron Plaza, 17 Akowonjo Road, Alimosho, Lagos 102213, Nigeria",
    hoursNote: "Open daily · Closes 9 PM",
    hours: [
      { days: "Monday — Sunday", time: "9:00 AM – 9:00 PM" }
    ],
    rating: "4.9",
    reviewCount: "169",
    googleReviewsUrl: "https://www.google.com/search?q=Finest+Hiz+%26+Herz+Beauty+Salon+%26+Spa+Akowonjo",
    mapsLink: "https://www.google.com/maps/search/?api=1&query=Solaron+Plaza,+17+Akowonjo+Road,+Alimosho,+Lagos",
    mapEmbed: "https://www.google.com/maps?q=Solaron%20Plaza%2C%2017%20Akowonjo%20Road%2C%20Alimosho%2C%20Lagos&output=embed",
    instagram: "",                        /* e.g. "https://instagram.com/yourpage" */
    facebook: ""                          /* e.g. "https://facebook.com/yourpage" */
  },

  /* -------------------------------------------------------------- booking */
  booking: {
    /* The contact form works out of the box: if no form service is set up,
       submissions open WhatsApp with the details pre-filled. To receive
       submissions by email instead, pick ONE option below. */

    /* OPTION 1 — Web3Forms (free): go to https://web3forms.com, create an
       account, copy your Access Key, paste it here:
       e.g. web3formsKey: "a1b2c3d4-...." */
    web3formsKey: "",

    /* OPTION 2 — Formspree (free): go to https://formspree.io, create a
       form, copy its endpoint URL, paste it here:
       e.g. formspreeEndpoint: "https://formspree.io/f/xyzabcde" */
    formspreeEndpoint: "",

    /* OPTIONAL — replace the "Book" buttons with a scheduling link
       (Calendly, TidyCal, etc.). Leave "" to keep the booking form. */
    calendarUrl: "",

    /* OPTIONAL — online payment link (Paystack, bank transfer details page…).
       Leave "" to hide the "Pay online" button. */
    paymentUrl: ""
  },

  /* ------------------------------------------------------------ amenities */
  amenities: [
    "On-site services",
    "Wheelchair-accessible toilet",
    "Good for kids",
    "Appointment required",
    "Credit & debit cards accepted",
    "NFC mobile payments accepted"
  ],

  /* -------------------------------------------------------------- services
     icon: scissors | sparkles | nail | lipstick | lotus | bag
     price: leave "" to show "On request"                                    */
  services: [
    {
      id: "hair", name: "Hair", icon: "scissors",
      blurb: "Cuts, styling and protective styles crafted to suit your face and lifestyle.",
      items: [
        { name: "Haircut", price: "", desc: "Precision cuts tailored to your face shape and style." },
        { name: "Hairstyling", price: "", desc: "Blow-dry, setting and special-occasion styling." },
        { name: "Braids", price: "", desc: "Neat, long-lasting braids done by experienced hands." },
        { name: "Box Braids", price: "", desc: "Classic and knotless box braids, any length or size." },
        { name: "Dreadlocks", price: "", desc: "Starting, grooming and styling for healthy locs." },
        { name: "Hair Extensions", price: "", desc: "Sew-in, clip-in and fusion application." },
        { name: "Fixing", price: "", desc: "Wig fixing and re-installation done flawlessly." }
      ]
    },
    {
      id: "skin", name: "Skin & Face", icon: "sparkles",
      blurb: "Glow treatments and gentle care for radiant, healthy skin.",
      items: [
        { name: "Facials", price: "", desc: "Deep-cleansing facials for every skin type." },
        { name: "Waxing", price: "", desc: "Gentle, thorough waxing for smooth results." },
        { name: "Body Waxing", price: "", desc: "Full-body and targeted waxing packages." },
        { name: "Laser Hair Removal", price: "", desc: "Long-lasting smoothness with professional laser care." },
        { name: "Eyebrow Threading", price: "", desc: "Perfectly shaped brows with precise threading." },
        { name: "Tanning", price: "", desc: "Even, natural-looking glow in a safe setting." }
      ]
    },
    {
      id: "nails", name: "Nails", icon: "nail",
      blurb: "Immaculate manicures and pedicures, down to the last detail.",
      items: [
        { name: "Manicure", price: "", desc: "Shaping, cuticle care, polish and nail art." },
        { name: "Pedicure", price: "", desc: "Spa pedicures that leave your feet refreshed." }
      ]
    },
    {
      id: "beauty", name: "Beauty", icon: "lipstick",
      blurb: "Full glam, lashes and brows for your biggest moments.",
      items: [
        { name: "Makeup & Gele", price: "", desc: "Bridal, party and everyday glam — gele styling included." },
        { name: "Microblading", price: "", desc: "Natural, defined brows that last." },
        { name: "Semi-Permanent Lashes", price: "", desc: "Full sets and refills, applied with care." }
      ]
    },
    {
      id: "wellness", name: "Wellness", icon: "lotus",
      blurb: "Unwind and reset with restorative body treatments.",
      items: [
        { name: "Body Massage", price: "", desc: "Relaxing, therapeutic massage to melt the day away." }
      ]
    },
    {
      id: "store", name: "In-Store Boutique", icon: "bag",
      blurb: "Take the salon home with you.",
      items: [
        { name: "Wigs & Hair Products", price: "", desc: "Quality wigs, extensions and hair care products in store." },
        { name: "Salon Materials", price: "", desc: "Tools and materials for stylists and home care." }
      ]
    }
  ],

  /* ------------------------------------------------------------- training */
  training: {
    title: "Learn with us",
    text: "We offer hands-on training and apprenticeships for aspiring stylists and beauticians. Learn the craft from experienced professionals and start your own journey in beauty.",
    cta: "Enquire about training"
  },

  /* --------------------------------------------------------- testimonials
     rating: 1 to 5 stars                                                */
  testimonials: [
    {
      name: "Ayomikun Obafemi",
      rating: 5,
      text: "The staff were professional, friendly, and attentive. My hair came out exactly as I wanted, and the salon environment was clean and welcoming."
    },
    {
      name: "Lola Bee",
      rating: 5,
      text: "Great experience. Lovely atmosphere and clean kept. Loved how she washed my hair thoroughly."
    },
    {
      name: "Vinc Ieriq",
      rating: 5,
      text: "Highly skilled and dedicated stylists providing exceptional service."
    }
  ],

  /* ------------------------------------------------------- gallery images
     Put new photos in the assets/img/ folder, then add a line here.
     featured: true  → shows on the home page strip                       */
  gallery: [
    { src: "assets/img/nails-blue.jpg", caption: "Stiletto nails — royal blue with rhinestone detailing", tag: "Nails", featured: true },
    { src: "assets/img/locs-updo.jpg", caption: "Sculpted locs updo, styled in-salon", tag: "Hair", featured: true },
    { src: "assets/img/box-braids.jpg", caption: "Knotless box braids with gold cuffs", tag: "Hair", featured: true },
    { src: "assets/img/makeup-gold.jpg", caption: "Soft glam — gold shadow, glossy finish", tag: "Beauty", featured: true },
    { src: "assets/img/manicure-gold.jpg", caption: "Nude manicure with gold foil accents", tag: "Nails", featured: false },
    { src: "assets/img/lashes.jpg", caption: "Semi-permanent lash application", tag: "Beauty", featured: false },
    { src: "assets/img/salon.jpg", caption: "Inside the studio — mirrors, light and gold", tag: "Salon", featured: false },
    { src: "assets/img/facial.jpg", caption: "A quiet moment — facial treatment", tag: "Spa", featured: false }
  ],

  /* ----------------------------------------------------------- main photos
     Change the file names here (files live in assets/img/)                */
  images: {
    hero: "assets/img/hero.jpg",
    about: "assets/img/salon.jpg"
  }
};
