import { REVIEWS, FAQS, DESKTOP_SERVICES, REAL_SALON_GALLERY, SERVICE_RATE_CARDS, MAKEUP_COMBOS, ACADEMY_COURSES, SITE } from './data.js';

// 1. Mobile Header Scroll & Luxury Drawer
const mobHeader = document.getElementById('mobHeader');
const menuBtn = document.getElementById('mobMenuBtn');
const drawer = document.getElementById('mobDrawer');
const overlay = document.getElementById('mobOverlay');
const drawerClose = document.getElementById('mobDrawerClose');

function openDrawer() {
  if (!drawer || !overlay || !menuBtn) return;
  menuBtn.setAttribute('aria-expanded', 'true');
  menuBtn.setAttribute('aria-label', 'Close menu');
  drawer.classList.add('active');
  drawer.setAttribute('aria-hidden', 'false');
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  if (!drawer || !overlay || !menuBtn) return;
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.setAttribute('aria-label', 'Open menu');
  drawer.classList.remove('active');
  drawer.setAttribute('aria-hidden', 'true');
  overlay.classList.remove('active');
  document.body.style.overflow = '';
}

if (menuBtn) {
  menuBtn.addEventListener('click', () => {
    const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
    expanded ? closeDrawer() : openDrawer();
  });
}
if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
if (overlay) overlay.addEventListener('click', closeDrawer);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeDrawer();
    closePricingModal();
  }
});
document.querySelectorAll('.mob-drawer-link, .mob-drawer-cert').forEach((link) => {
  link.addEventListener('click', closeDrawer);
});

window.addEventListener('scroll', () => {
  if (!mobHeader) return;
  mobHeader.classList.toggle('scrolled', window.scrollY > 12);
}, { passive: true });

// Helper: Render a rate card's desktop pricing HTML
function renderRateCardDesktopBody(card) {
  if (card.table) {
    const ths = card.table.columns.map((c) => `<th>${c}</th>`).join('');
    const trs = card.table.rows.map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('');
    return `
      <div style="overflow-x:auto">
        <table class="svc-price-table">
          <thead><tr>${ths}</tr></thead>
          <tbody>${trs}</tbody>
        </table>
      </div>
    `;
  }
  return `
    <div class="svc-groups-grid">
      ${card.groups.map((g) => `
        <div>
          <h3 class="svc-group-title">${g.heading}</h3>
          <ul class="svc-price-list">
            ${g.items.map(([name, price]) => `
              <li class="svc-price-row">
                <span>${name}</span>
                <span class="price">${price}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      `).join('')}
    </div>
  `;
}

// Instant Pricing Modal (Desktop Index)
const modalBackdrop = document.getElementById('pricingModalBackdrop');
const modalBody = document.getElementById('pricingModalBody');
const modalClose = document.getElementById('pricingModalClose');

function openPricingModal(anchorId) {
  const card = SERVICE_RATE_CARDS.find((c) => c.anchor === String(anchorId));
  if (!card || !modalBackdrop || !modalBody) return false;
  modalBody.innerHTML = `
    <span class="section-eyebrow">${card.subtitle}</span>
    <h2 class="section-title" id="pricingModalTitle" style="margin-bottom:20px">${card.title} <em>Pricing</em></h2>
    ${renderRateCardDesktopBody(card)}
    <div class="pricing-modal-actions">
      <a class="btn-gold-luxury" href="${SITE.whatsapp}?text=${encodeURIComponent('Hello, I would like to book ' + card.title + ' at Cute\'s Cut')}" target="_blank" rel="noopener noreferrer">Book ${card.title} on WhatsApp &rarr;</a>
      <a class="btn-outline-gold" href="/services.html#${card.anchor}">Open Full Services Menu</a>
    </div>
  `;
  modalBackdrop.classList.add('open');
  modalBackdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  return true;
}

function closePricingModal() {
  if (!modalBackdrop) return;
  modalBackdrop.classList.remove('open');
  modalBackdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

if (modalClose) modalClose.addEventListener('click', closePricingModal);
if (modalBackdrop) {
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closePricingModal();
  });
}

// 2. Mobile Interior Gallery Reveal
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.hjmg-card').forEach((el) => io.observe(el));

// 3. Desktop Services Grid & Category Tabs (on index.html)
const servicesGrid = document.getElementById('deskServicesGrid');
if (servicesGrid) {
  servicesGrid.innerHTML = DESKTOP_SERVICES.map((s) => `
    <a class="desk-service-card" href="${s.href}" data-cat="${s.category}" data-anchor="${s.anchor}">
      <div class="desk-service-img">
        <img src="${s.img}" alt="${s.title}" loading="lazy" />
        <span class="desk-service-cat">${s.category}</span>
        <span class="desk-service-price">${s.fromPrice}</span>
      </div>
      <div class="desk-service-body">
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
        <span class="desk-service-link">View Pricing &rarr;</span>
      </div>
    </a>
  `).join('');

  servicesGrid.querySelectorAll('.desk-service-card').forEach((cardEl) => {
    cardEl.addEventListener('click', (e) => {
      if (window.innerWidth >= 960) {
        e.preventDefault();
        openPricingModal(cardEl.dataset.anchor);
      }
    });
  });

  // Also wire Extensions special card on desktop
  document.querySelectorAll('.desk-special-card[href*="#15"]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (window.innerWidth >= 960) {
        e.preventDefault();
        openPricingModal('15');
      }
    });
  });

  document.querySelectorAll('.desk-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.desk-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      servicesGrid.querySelectorAll('.desk-service-card').forEach((card) => {
        const show = filter === 'All' || card.dataset.cat === filter;
        card.classList.toggle('hidden', !show);
      });
    });
  });
}

// 3b. Desktop Real Salon Interior Gallery (6 actual Cute's Cut photos)
const deskInteriorGrid = document.getElementById('deskInteriorGrid');
if (deskInteriorGrid) {
  deskInteriorGrid.innerHTML = REAL_SALON_GALLERY.map((item) => `
    <div class="desk-interior-card${item.span === 'wide' ? ' wide' : ''}">
      <img src="${item.img}" alt="${item.title}" loading="lazy" />
      <div class="desk-interior-caption">${item.title}</div>
    </div>
  `).join('');
}

// 4. Full Services & Pricing Page (services.html)
const pricingRoot = document.getElementById('servicesPricingRoot');
if (pricingRoot) {
  const jumpPills = SERVICE_RATE_CARDS.map((c) => `
    <a class="svc-jump-pill" href="#${c.anchor}">${c.title}</a>
  `).join('');

  const sectionsHTML = SERVICE_RATE_CARDS.map((c) => `
    <section id="${c.anchor}" class="svc-rate-section">
      <!-- Mobile: Exact cutescut.com rate-card image -->
      <div class="mobile-only">
        <div class="svc-mob-card">
          <img src="${c.mobileImg}" alt="${c.title} Pricing" loading="lazy" />
        </div>
      </div>
      <!-- Desktop: Redesigned interactive pricing menu -->
      <div class="desktop-only">
        <div class="svc-desk-card">
          <div class="svc-desk-head">
            <div>
              <p>${c.subtitle}</p>
              <h2>${c.title}</h2>
            </div>
            <a class="btn-gold-luxury" href="${SITE.whatsapp}?text=${encodeURIComponent('Hello, I would like to book ' + c.title + ' at Cute\'s Cut')}" target="_blank" rel="noopener noreferrer">Book ${c.title} &rarr;</a>
          </div>
          ${renderRateCardDesktopBody(c)}
        </div>
      </div>
    </section>
  `).join('');

  pricingRoot.innerHTML = `
    <div class="mobile-only svc-mob-stack" id="svcMobStack"></div>
    <div class="desktop-only svc-desk-wrap">
      <div class="desk-container">
        <span class="section-eyebrow">Cute's Cut Salon &middot; Rate Card</span>
        <h1 class="section-title">Services &amp; <em>Pricing</em></h1>
        <p class="section-sub">Transparent salon pricing across facials, hydra treatments, bleach &amp; clean-ups, waxing, nail extensions, body spa, bridal makeup, extensions, and hairstyling.</p>
        <div class="svc-jump-bar">${jumpPills}</div>
        <div id="svcDeskStack"></div>
      </div>
    </div>
  `;

  // Place anchored sections inside a single shared flow so #1..#15 exist only once in DOM
  pricingRoot.innerHTML = `
    <div class="desktop-only" style="padding:48px 0 12px;background:var(--cream-soft)">
      <div class="desk-container">
        <span class="section-eyebrow">Cute's Cut Salon &middot; Rate Card</span>
        <h1 class="section-title">Services &amp; <em>Pricing</em></h1>
        <p class="section-sub">Transparent salon pricing across facials, hydra treatments, bleach &amp; clean-ups, waxing, nail extensions, body spa, bridal makeup, extensions, and hairstyling.</p>
        <div class="svc-jump-bar">${jumpPills}</div>
      </div>
    </div>
    <div class="svc-sections-flow">${sectionsHTML}</div>
  `;

  // Wrap desktop cards in .desk-container via CSS or quick class
  pricingRoot.querySelectorAll('.svc-rate-section .desktop-only').forEach((el) => {
    el.classList.add('desk-container');
  });
  pricingRoot.querySelectorAll('.svc-rate-section .mobile-only').forEach((el) => {
    el.style.padding = '8px 12px';
  });

  if (window.location.hash) {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) {
      setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    }
  }
}

// 4b. Makeup Combos & Single Rate Card (makeup.html)
const makeupCombosGrid = document.getElementById('makeupCombosGrid');
if (makeupCombosGrid) {
  makeupCombosGrid.innerHTML = MAKEUP_COMBOS.map((pkg) => `
    <article class="pkg-card${pkg.featured ? ' featured' : ''}">
      <div class="pkg-left">
        <div>
          <span class="pkg-eyebrow">${pkg.subtitle}</span>
          <h2 class="pkg-title" style="margin-bottom:8px">${pkg.name}</h2>
          <div class="pkg-price" style="margin-bottom:16px;padding-bottom:12px">${pkg.price}</div>
        </div>
        <a class="btn-gold-luxury" href="${SITE.whatsapp}?text=${encodeURIComponent('Hello, I would like to book the ' + pkg.name + ' (' + pkg.price + ') package')}" target="_blank" rel="noopener noreferrer" style="justify-content:center">Book Package &rarr;</a>
      </div>
      <div>
        <h3 class="course-mod-title" style="margin-bottom:12px">Package Inclusions</h3>
        <ul class="pkg-list">
          ${pkg.features.map((f) => `<li>${f}</li>`).join('')}
        </ul>
      </div>
    </article>
  `).join('');
}

const makeupSingleRateCard = document.getElementById('makeupSingleRateCard');
if (makeupSingleRateCard) {
  const makeupCard = SERVICE_RATE_CARDS.find((c) => c.anchor === '6');
  if (makeupCard) {
    makeupSingleRateCard.innerHTML = `
      <div class="svc-desk-card">
        <div class="svc-desk-head">
          <div>
            <p>Single-Occasion Packages</p>
            <h2>Make Up Rate Card</h2>
          </div>
          <a class="btn-primary-luxury" href="${SITE.whatsapp}?text=${encodeURIComponent('Hello, I would like to enquire about Makeup pricing')}" target="_blank" rel="noopener noreferrer">Enquire on WhatsApp &rarr;</a>
        </div>
        ${renderRateCardDesktopBody(makeupCard)}
      </div>
    `;
  }
}

// 4c. Academy Courses & Diplomas (courses.html)
const coursesGrid = document.getElementById('academyCoursesGrid');
if (coursesGrid) {
  coursesGrid.innerHTML = ACADEMY_COURSES.map((c) => `
    <article class="course-card" data-course-cat="${c.category}">
      <div class="course-left">
        <div>
          <div class="course-meta-row">
            <span class="course-badge">${c.category}</span>
            <span class="course-duration">${c.duration}</span>
          </div>
          <span class="pkg-eyebrow">${c.level}</span>
          <h2 class="pkg-title" style="margin-bottom:8px">${c.title}</h2>
          <div class="pkg-price" style="margin-bottom:16px;padding-bottom:12px">${c.price}</div>
        </div>
        <a class="btn-primary-luxury" href="${SITE.whatsapp}?text=${encodeURIComponent('Hello, I want admission details for ' + c.title + ' (' + c.price + ')')}" target="_blank" rel="noopener noreferrer" style="justify-content:center">Enquire for Admission &rarr;</a>
      </div>
      <div class="course-modules">
        ${c.modules.map((m) => `
          <div>
            <h3 class="course-mod-title">${m.name}</h3>
            <div class="course-mod-items">
              ${m.items.map((it) => `<span>${it}</span>`).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </article>
  `).join('');

  document.querySelectorAll('#courseFilterTabs .desk-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#courseFilterTabs .desk-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.dataset.courseCat;
      coursesGrid.querySelectorAll('.course-card').forEach((card) => {
        const show = cat === 'All' || card.dataset.courseCat === cat;
        card.classList.toggle('hidden', !show);
      });
    });
  });
}

// 5. Reviews Marquee (14 exact reviews duplicated for seamless loop)
const revTrack = document.getElementById('revMarqueeTrack');
if (revTrack) {
  const makeCard = (r) => {
    const initial = r.name.trim().charAt(0).toUpperCase();
    const stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
    return `
      <article class="rev-card">
        <div class="rev-card-top">
          <div class="rev-avatar" style="background:${r.color}">${initial}</div>
          <div>
            <div class="rev-name">${r.name}</div>
            <div class="rev-time">${r.time}</div>
          </div>
        </div>
        <div class="rev-stars" aria-label="${r.rating} out of 5 stars">${stars}</div>
        <p class="rev-text">${r.text}</p>
      </article>
    `;
  };
  const html = REVIEWS.map(makeCard).join('');
  revTrack.innerHTML = html + html;
}

// 6. FAQ Accordion
const faqGrid = document.getElementById('faqGrid');
if (faqGrid) {
  faqGrid.innerHTML = FAQS.map((f, idx) => `
    <div class="faq-item${idx === 0 ? ' open' : ''}">
      <button class="faq-q" type="button" aria-expanded="${idx === 0 ? 'true' : 'false'}">
        <span class="faq-q-left">
          <span class="faq-num">${f.num}</span>
          <span>${f.q}</span>
        </span>
        <span class="faq-toggle" aria-hidden="true">+</span>
      </button>
      <div class="faq-a">${f.a}</div>
    </div>
  `).join('');

  faqGrid.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });
}
