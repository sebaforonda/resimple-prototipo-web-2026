/* ================================================
   ReSimple — Main JavaScript
   GA4 events · Animations · FAQ · Map · Counter
   ================================================ */

'use strict';

// ── GA4 Event Tracking ─────────────────────────────
const RS = {
  track(event, params = {}) {
    if (typeof gtag === 'function') {
      gtag('event', event, { send_to: 'G-XXXXXXXXXX', ...params });
    }
    // Dev debug
    if (location.hostname === '' || location.hostname === 'localhost') {
      console.log('[GA4]', event, params);
    }
  },

  // Track all configured conversion events
  initTracking() {
    // App downloads
    document.querySelectorAll('[data-track="app_store_click"]').forEach(el => {
      el.addEventListener('click', () => RS.track('app_store_click', { platform: 'ios' }));
    });
    document.querySelectorAll('[data-track="play_store_click"]').forEach(el => {
      el.addEventListener('click', () => RS.track('play_store_click', { platform: 'android' }));
    });
    // Portal links
    document.querySelectorAll('[data-track="empresa_portal_click"]').forEach(el => {
      el.addEventListener('click', () => RS.track('empresa_portal_click'));
    });
    document.querySelectorAll('[data-track="gestor_portal_click"]').forEach(el => {
      el.addEventListener('click', () => RS.track('gestor_portal_click'));
    });
    document.querySelectorAll('[data-track="barometro_download"]').forEach(el => {
      el.addEventListener('click', () => RS.track('barometro_download', { format: 'pdf' }));
    });
    document.querySelectorAll('[data-track="licitacion_download"]').forEach(el => {
      el.addEventListener('click', () => RS.track('licitacion_download'));
    });
    // Map interaction
    document.querySelectorAll('.map-point, [data-track="map_search"]').forEach(el => {
      el.addEventListener('click', () => RS.track('map_search'));
    });
    // Forms
    document.querySelectorAll('form[data-track]').forEach(form => {
      form.addEventListener('submit', (e) => {
        RS.track(form.dataset.track, { form_id: form.id || 'unknown' });
      });
    });
    // Newsletter
    document.querySelectorAll('[data-track="newsletter_signup"]').forEach(el => {
      el.addEventListener('click', () => RS.track('newsletter_signup'));
    });
  }
};

// ── Mobile Menu ────────────────────────────────────
function initMobileMenu() {
  const btn = document.querySelector('.navbar__hamburger');
  const menu = document.querySelector('.navbar__mobile');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    menu.classList.toggle('open', open);
    btn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close on outside click
  menu.addEventListener('click', (e) => {
    if (e.target === menu) {
      menu.classList.remove('open');
      btn.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      menu.classList.remove('open');
      btn.classList.remove('open');
      document.body.style.overflow = '';
      btn.focus();
    }
  });
}

// ── Intersection Observer: Fade-in ─────────────────
function initScrollAnimations() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.fade-in').forEach(el => el.classList.add('visible'));
    return;
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.fade-in').forEach(el => obs.observe(el));
}

// ── Counter Animation ──────────────────────────────
function animateCounter(el) {
  const raw = el.dataset.count || el.textContent;
  const numStr = raw.replace(/[^\d.]/g, '');
  const suffix = raw.replace(/[\d.,]/g, '').trim();
  const target = parseFloat(numStr);
  const isDecimal = numStr.includes('.');
  const duration = 1800;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;
    el.textContent = (isDecimal ? current.toFixed(1) : Math.floor(current).toLocaleString('es-CL')) + suffix;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = (isDecimal ? target.toFixed(1) : target.toLocaleString('es-CL')) + suffix;
  }
  requestAnimationFrame(step);
}

function initCounters() {
  if (!('IntersectionObserver' in window)) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.impact__number, .barometro-highlight__stat, .barometro-highlight__mini-num').forEach(el => {
    if (el.dataset.count) obs.observe(el);
  });
}

// ── FAQ Accordion ──────────────────────────────────
function initFAQ() {
  document.querySelectorAll('.faq__question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq__item');
      const answer = item.querySelector('.faq__answer');
      const isOpen = item.classList.contains('open');

      // Close all others
      document.querySelectorAll('.faq__item.open').forEach(openItem => {
        openItem.classList.remove('open');
        openItem.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        // Smooth scroll into view on mobile
        if (window.innerWidth < 768) {
          setTimeout(() => item.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
        }
      }
    });
  });
}

// ── Checklist ──────────────────────────────────────
function initChecklist() {
  const items = document.querySelectorAll('.checklist__item');
  const result = document.querySelector('.checklist__result');
  if (!items.length) return;

  items.forEach(item => {
    item.addEventListener('click', () => {
      item.classList.toggle('checked');
      const box = item.querySelector('.checklist__checkbox');
      if (box) box.textContent = item.classList.contains('checked') ? '✓' : '';

      if (result) {
        const checkedCount = document.querySelectorAll('.checklist__item.checked').length;
        if (checkedCount > 0) {
          result.classList.add('visible');
          result.textContent = checkedCount === items.length
            ? '✅ Estás obligado por la Ley REP. ReSimple puede ayudarte a cumplir. Contáctanos.'
            : `Marcaste ${checkedCount} criterio(s). Consulta con nuestro equipo para verificar tu situación.`;
        } else {
          result.classList.remove('visible');
        }
      }
    });
  });
}

// ── Map Search ─────────────────────────────────────
function initMapSearch() {
  const input = document.querySelector('.map-section__input');
  const btn = document.querySelector('.map-section__search .btn');
  if (!input) return;

  const comunas = [
    'Santiago', 'Providencia', 'Las Condes', 'Ñuñoa', 'Maipú', 'Pudahuel',
    'La Florida', 'Peñalolén', 'San Bernardo', 'Quilicura', 'Recoleta',
    'Viña del Mar', 'Valparaíso', 'Concepción', 'Talcahuano', 'Temuco',
    'La Serena', 'Coquimbo', 'Antofagasta', 'Rancagua', 'Talca', 'Puerto Montt'
  ];

  // Autocomplete
  const datalist = document.createElement('datalist');
  datalist.id = 'comunas-list';
  comunas.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c;
    datalist.appendChild(opt);
  });
  input.setAttribute('list', 'comunas-list');
  input.parentNode.appendChild(datalist);

  function doSearch() {
    const q = input.value.trim();
    if (!q) return;
    RS.track('map_search', { comuna: q });
    const found = comunas.some(c => c.toLowerCase().includes(q.toLowerCase()));
    alert(found
      ? `✅ ¡${q} tiene servicio de ReSimple! Revisa los puntos en el mapa.`
      : `ℹ️ ${q} aún no tiene servicio directo. Contacta a municipio@resimple.cl para sumarse.`
    );
  }

  if (btn) btn.addEventListener('click', doSearch);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
}

// ── TOC Active Link ────────────────────────────────
function initTOC() {
  const links = document.querySelectorAll('.toc-link');
  if (!links.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.toc-link[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-20% 0px -70% 0px' });

  links.forEach(link => {
    const id = link.getAttribute('href')?.replace('#', '');
    if (id) {
      const target = document.getElementById(id);
      if (target) obs.observe(target);
    }
  });
}

// ── Navbar scroll effect ───────────────────────────
function initNavbarScroll() {
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.style.boxShadow = window.scrollY > 10 ? '0 2px 20px rgba(0,0,0,.08)' : '';
  }, { passive: true });
}

// ── Init all ───────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initScrollAnimations();
  initCounters();
  initFAQ();
  initChecklist();
  initMapSearch();
  initTOC();
  initNavbarScroll();
  RS.initTracking();
});
