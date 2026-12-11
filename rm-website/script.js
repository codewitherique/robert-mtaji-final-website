/* ==========================================================
   Robert Mtaji Enterprises – script.js
   1. Config: edit the arrays below to change photos/copy
   2. Hero carousel   3. Product image rotation
   4. Navigation      5. Google Maps   6. Enquiry form
   7. Call-to-action background video
   ========================================================== */
'use strict';

/* ---------- 1. CONFIGURATION ---------- */

// Hero – a single logistics (port) video. `duration` = ms each clip stays on screen.
// layout: 'cover' = full-bleed, 'portrait' = blurred fill + sharp clip on the right.
const HERO_SLIDES = [
  {
    video: 'videos/port-aerial.mp4', poster: 'videos/port-aerial-poster.jpg', layout: 'cover', duration: 12000,
    alt: 'Aerial view of a busy container port with ships and cranes',
    tag: 'Import & export trade',
    title: 'Connecting markets',
    accent: 'through global trade.',
    text: 'Supporting import and export trade with dependable supply, documentation support and port-to-port coordination.',
    buttons: [{ label: 'Request an Enquiry', href: '#contact', style: 'yellow' }]
  }
];
const HERO_INTERVAL = 5500; // ms (default for image slides)

// Product image collections (6 products). Add more file names to any array to expand it.
const PRODUCTS = [
  { name: 'Rice', desc: 'Quality rice supplied in bulk and sacks.',
    images: ['images/products/rice-market.jpg'] },
  { name: 'Sunflower Seeds & Oil', desc: 'Sunflower seeds for oil processing, and refined sunflower oil.',
    images: ['images/products/sunflower-seed-head.jpg', 'images/products/sunflower-oil.jpg', 'images/products/sunflower-flower.jpg'] },
  { name: 'Pulses & Pigeon Peas', desc: 'Split peas, pigeon peas and other pulses and legumes.',
    images: ['images/products/split-peas.jpg', 'images/products/pigeon-peas-bowl.jpg', 'images/products/grains-sacks.jpg'] },
  { name: 'Other Agricultural Commodities', desc: 'Green peas, potatoes, maize and other fresh commodities on request.',
    images: ['images/products/green-peas-harvest.jpg', 'images/products/potatoes-fork.jpg', 'images/products/potato-harvest.jpg', 'images/products/corn-hand.jpg'] },
  { name: 'Gold Ore', desc: 'Gold-bearing ore supplied to buyers and processors on request.',
    images: ['images/products/minerals-gold-ore.jpg', 'images/products/minerals-gold-nuggets.jpg', 'images/products/minerals-gold-black.jpg', 'images/products/minerals-gold-closeup.jpg'] },
  { name: 'Copper Ore', desc: 'Copper ore, including malachite-bearing material, on request.',
    images: ['images/products/minerals-copper-ore.jpg', 'images/products/minerals-copper-concentrate.jpg', 'images/products/minerals-copper-pieces.jpg'] },
  { name: 'Graphite', desc: 'Natural graphite and other industrial minerals on request.',
    images: ['images/products/minerals-graphite.jpg', 'images/products/minerals-graphite-closeup.jpg'] },
  { name: 'General Supplies', desc: 'Dependable bagged, palletised and bulk supplies for businesses.',
    images: ['images/products/wood-pellets-pallet.jpg'] },
  { name: 'Bulk Cargo & Freight', desc: 'Bagged commodities moved by road to plants, warehouses and ports.',
    images: ['images/products/truck-bags.jpg', 'images/products/warehouse.jpg'] }
];
const PRODUCT_INTERVAL = 4000; // ms between image changes

const OFFICE_ADDRESS = 'Samora Avenue, City House Building, Dar es Salaam, Tanzania';
const CONTACT_EMAIL = 'info@robertmtajienterprises.co.tz';

/* ---------- helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Loads an image; resolves true if it exists, false if the file is missing. */
function probeImage(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

/* Hide any <img data-fallback> whose file is missing (the container's navy backdrop shows instead). */
$$('img[data-fallback]').forEach(img => {
  const mark = () => img.classList.add('is-missing');
  img.addEventListener('error', mark);
  if (img.complete && img.naturalWidth === 0) mark();
});

/* ---------- 2. HERO CAROUSEL ---------- */
(function heroCarousel() {
  const wrap = $('#heroSlides');
  const dots = $('#heroDots');
  const hero = $('#home');
  let current = 0, timer = null;

  HERO_SLIDES.forEach((s, i) => {
    const slide = document.createElement('div');
    slide.className = 'slide' + (i === 0 ? ' is-active' : '');
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${i + 1} of ${HERO_SLIDES.length}`);

    const media = [];
    if (s.video) {
      slide.classList.add('slide--video');
      if (s.layout === 'portrait') slide.classList.add('slide--portrait');
      const mk = cls => {
        const v = document.createElement('video');
        v.className = cls; v.src = s.video; v.poster = s.poster || '';
        v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
        v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'metadata';
        v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
        v.addEventListener('error', () => { v.style.display = 'none'; });
        return v;
      };
      if (s.layout === 'portrait') media.push(mk('slide__video slide__video--blur'));
      media.push(mk('slide__video slide__video--main'));
      slide.setAttribute('aria-label', `${i + 1} of ${HERO_SLIDES.length}: ${s.alt}`);
    } else {
      const img = document.createElement('img');
      img.className = 'slide__img';
      img.src = s.image; img.alt = s.alt;
      if (s.pos) img.style.setProperty('--pos', s.pos);
      img.decoding = 'async';
      if (i > 0) img.loading = 'lazy';
      img.addEventListener('error', () => { img.style.display = 'none'; });
      media.push(img);
    }

    const content = document.createElement('div');
    content.className = 'container';
    content.style.height = '100%';
    content.innerHTML = `
      <div class="slide__content">
        <span class="slide__tag"></span>
        <h1></h1><p></p><div class="slide__btns"></div>
      </div>`;
    $('.slide__tag', content).textContent = s.tag;
    const h1 = $('h1', content);
    h1.append(document.createTextNode(s.title + ' '));
    const em = document.createElement('em'); em.textContent = s.accent; h1.appendChild(em);
    $('p', content).textContent = s.text;
    s.buttons.forEach(b => {
      const a = document.createElement('a');
      a.className = `btn btn--${b.style}`; a.href = b.href; a.textContent = b.label;
      $('.slide__btns', content).appendChild(a);
    });

    slide.append(...media, content);
    wrap.appendChild(slide);

    const dot = document.createElement('button');
    dot.type = 'button'; dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    dot.addEventListener('click', () => { go(i); restart(); });
    dots.appendChild(dot);
  });

  const slides = $$('.slide', wrap), dotBtns = $$('button', dots);

  function playVideos() {
    slides.forEach((sl, i) => $$('video', sl).forEach(v => {
      if (i === current && !reduceMotion) { v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      else v.pause();
    }));
  }
  function go(n) {
    current = (n + slides.length) % slides.length;
    slides.forEach((s, i) => {
      s.classList.toggle('is-active', i === current);
      s.setAttribute('aria-hidden', i === current ? 'false' : 'true');
    });
    dotBtns.forEach((d, i) => d.setAttribute('aria-selected', i === current ? 'true' : 'false'));
    playVideos();
  }
  // each slide can set its own duration (video slides stay longer)
  const delay = () => HERO_SLIDES[current].duration || HERO_INTERVAL;
  const tick = () => { go(current + 1); timer = setTimeout(tick, delay()); };
  const start = () => { if (!reduceMotion && !timer) timer = setTimeout(tick, delay()); };
  const stop = () => { clearTimeout(timer); timer = null; };
  const restart = () => { stop(); start(); };

  $('#heroPrev').addEventListener('click', () => { go(current - 1); restart(); });
  $('#heroNext').addEventListener('click', () => { go(current + 1); restart(); });
  hero.addEventListener('mouseenter', stop);   // pause on hover
  hero.addEventListener('mouseleave', start);  // resume on leave
  hero.addEventListener('focusin', stop);
  hero.addEventListener('focusout', start);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  if (slides.length < 2) {
    $('#heroPrev').hidden = true; $('#heroNext').hidden = true; dots.hidden = true;
    go(0);
    return;
  }
  go(0); start();
})();

/* ---------- 3. PRODUCT IMAGE ROTATION ---------- */
(function productRotation() {
  const grid = $('#productGrid');
  const cards = [];

  PRODUCTS.forEach(p => {
    const el = document.createElement('article');
    el.className = 'product';
    el.innerHTML = `<div class="product__media"></div>
      <div class="product__body"><h3></h3><p></p></div>`;
    $('h3', el).textContent = p.name;
    $('p', el).textContent = p.desc;
    grid.appendChild(el);
    cards.push({ el, media: $('.product__media', el), data: p, slides: [], dots: [], idx: 0, timer: null });
  });

  function show(card, n) {
    card.slides[card.idx].classList.remove('is-active');
    card.dots[card.idx] && card.dots[card.idx].classList.remove('is-active');
    card.idx = (n + card.slides.length) % card.slides.length;
    card.slides[card.idx].classList.add('is-active');
    card.dots[card.idx] && card.dots[card.idx].classList.add('is-active');
  }
  const play = card => {
    if (card.slides.length < 2 || reduceMotion || card.timer) return;
    card.timer = setInterval(() => show(card, card.idx + 1), PRODUCT_INTERVAL);
  };
  const pause = card => { clearInterval(card.timer); card.timer = null; };

  // Load only images that exist, so missing files never show as broken links.
  async function init(card, offset) {
    const checks = await Promise.all(card.data.images.map(probeImage));
    const valid = card.data.images.filter((_, i) => checks[i]);
    if (!valid.length) return;
    valid.forEach((src, i) => {
      // Each slide = blurred copy of the photo as backdrop + the full photo (never cropped) on top.
      const slide = document.createElement('div');
      slide.className = 'pslide' + (i === 0 ? ' is-active' : '');
      slide.style.setProperty('--bg', `url("${src}")`);
      const img = document.createElement('img');
      img.src = src; img.alt = `${card.data.name} – photo ${i + 1}`;
      img.loading = 'lazy'; img.decoding = 'async';
      slide.appendChild(img);
      card.media.appendChild(slide);
      card.slides.push(slide);
    });
    if (valid.length > 1) {
      const dots = document.createElement('div');
      dots.className = 'product__dots';
      valid.forEach((_, i) => {
        const d = document.createElement('button');
        d.type = 'button'; d.setAttribute('aria-label', `Show photo ${i + 1} of ${card.data.name}`);
        if (i === 0) d.classList.add('is-active');
        d.addEventListener('click', () => { show(card, i); pause(card); play(card); });
        dots.appendChild(d); card.dots.push(d);
      });
      card.media.appendChild(dots);
      card.el.addEventListener('mouseenter', () => pause(card));
      card.el.addEventListener('mouseleave', () => play(card));
      // Stagger start times so cards don't all change together.
      setTimeout(() => play(card), offset);
    }
  }
  cards.forEach((c, i) => init(c, i * 450));
})();

/* ---------- 4. NAVIGATION ---------- */
(function navigation() {
  const nav = $('#nav'), toggle = $('#navToggle'), menu = $('#navMenu');
  const links = $$('a', menu);

  const setOpen = open => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
  links.forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

  window.addEventListener('scroll', () => nav.classList.toggle('is-stuck', window.scrollY > 10), { passive: true });

  // Highlight the current section in the menu.
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));
})();

/* ---------- 5. GOOGLE MAPS ----------
   The iframe src and the "Open in Google Maps" link are also hard-coded in index.html, so the map
   works even if this script fails. Here we only (re)build them from MAP_QUERY and add a fallback. */
const MAP_QUERY = 'Samora Avenue, City House Building, Dar es Salaam, Tanzania';
(function maps() {
  const q = encodeURIComponent(MAP_QUERY);
  const frame = $('#mapFrame'), btn = $('#mapBtn'), box = $('.map__frame');
  const embed = `https://maps.google.com/maps?q=${q}&hl=en&z=16&output=embed`;
  if (frame.getAttribute('src') !== embed) frame.src = embed;
  btn.href = `https://www.google.com/maps/search/?api=1&query=${q}`;
  // If the embed is blocked/offline, show a clear fallback instead of a blank grey box.
  let loaded = false;
  frame.addEventListener('load', () => { loaded = true; box.classList.remove('is-failed'); });
  setTimeout(() => { if (!loaded) box.classList.add('is-failed'); }, 8000);
})();

/* ---------- 6. ENQUIRY FORM ---------- */
(function enquiryForm() {
  const form = $('#enquiryForm'), note = $('#formNote');
  const rules = {
    fName: v => v.trim().length >= 2 || 'Please enter your full name.',
    fEmail: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
    fInterest: v => v !== '' || 'Please choose an area of interest.',
    fMessage: v => v.trim().length >= 10 || 'Please write a message of at least 10 characters.'
  };

  function check(id) {
    const field = $('#' + id), box = field.closest('.field'), out = $(`.error[data-for="${id}"]`);
    const res = rules[id] ? rules[id](field.value) : true;
    box.classList.toggle('has-error', res !== true);
    out.textContent = res === true ? '' : res;
    field.setAttribute('aria-invalid', res === true ? 'false' : 'true');
    return res === true;
  }
  Object.keys(rules).forEach(id => $('#' + id).addEventListener('blur', () => check(id)));

  // "Discuss a Requirement" links pre-select the dropdown.
  $$('[data-interest]').forEach(a => a.addEventListener('click', () => {
    $('#fInterest').value = a.dataset.interest;
  }));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { note.textContent = 'Please correct the highlighted fields.'; return; }

    const name = $('#fName').value.trim();
    const company = $('#fCompany').value.trim() || 'Not provided';
    const email = $('#fEmail').value.trim();
    const interest = $('#fInterest').value;
    const message = $('#fMessage').value.trim();

    const subject = `Enquiry: ${interest} – ${name}`;
    const body =
`Hello Robert Mtaji Enterprises,

Full Name: ${name}
Company: ${company}
Email: ${email}
Area of Interest: ${interest}

Message:
${message}

Kind regards,
${name}`;

    note.textContent = 'Opening your email app with the enquiry ready to send…';
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();

/* ---------- 7. CTA BACKGROUND VIDEO (plays only while visible) ---------- */
(function ctaVideo() {
  const v = $('.cta__bg');
  if (!v || v.tagName !== 'VIDEO' || reduceMotion) return;
  v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
      }), { threshold: 0.15 })
    : null;
  if (io) io.observe(v); else v.play().catch(() => {});
})();
