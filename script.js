// javascript
// Compact implementations for the functions described above.

function toggleMenu(hamburgerEl, navEl) {
  if (!hamburgerEl || !navEl) return;
  const isOpen = navEl.classList.toggle('open');
  hamburgerEl.classList.toggle('is-active', isOpen);
  hamburgerEl.setAttribute('aria-expanded', String(isOpen));
}

function filterProjects(category = 'all') {
  const projects = document.querySelectorAll('.project');
  const catNorm = String(category || 'all').trim().toLowerCase();

  projects.forEach(p => {
    const cats = String(p.dataset.category || '').split(',').map(s => s.trim().toLowerCase());
    const show = catNorm === 'all' || cats.includes(catNorm);
    p.style.display = show ? '' : 'none';
    p.classList.toggle('hidden', !show);
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    const btnCat = String(btn.dataset.category || btn.getAttribute('data-category') || '').toLowerCase();
    const active = (catNorm === 'all' && (btnCat === 'all' || btn.classList.contains('all'))) || btnCat === catNorm;
    btn.classList.toggle('active', active);
  });
}

let _lightboxOverlay = null;

function openLightbox(src, alt = '') {
  closeLightbox();

  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');

  const inner = document.createElement('div');
  inner.className = 'lightbox-inner';

  const closeBtn = document.createElement('button');
  closeBtn.className = 'lightbox-close';
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close');
  closeBtn.innerHTML = '&times;';

  const img = document.createElement('img');
  img.className = 'lightbox-img';
  img.src = src;
  img.alt = alt || '';

  inner.appendChild(closeBtn);
  inner.appendChild(img);
  if (alt) {
    const caption = document.createElement('p');
    caption.className = 'lightbox-caption';
    caption.textContent = alt;
    inner.appendChild(caption);
  }
  overlay.appendChild(inner);
  document.body.appendChild(overlay);

  // handlers
  closeBtn.addEventListener('click', closeLightbox);
  overlay.addEventListener('click', (ev) => {
    if (ev.target === overlay) closeLightbox();
  });
  document.addEventListener('keydown', _onLightboxKeyDown);
  document.body.style.overflow = 'hidden';
  _lightboxOverlay = overlay;
}

function closeLightbox() {
  if (!_lightboxOverlay) return;
  document.removeEventListener('keydown', _onLightboxKeyDown);
  _lightboxOverlay.remove();
  _lightboxOverlay = null;
  document.body.style.overflow = '';
}

function _onLightboxKeyDown(e) {
  if (e.key === 'Escape') closeLightbox();
}

// Delegated click handler for images/lightbox triggers
function attachLightboxDelegation() {
  document.body.addEventListener('click', (e) => {
    const trigger = e.target.closest('.project-image, [data-lightbox]');
    if (!trigger) return;
    const imgEl = trigger.tagName.toLowerCase() === 'img' ? trigger : trigger.querySelector('img') || trigger;
    const src = imgEl.getAttribute('src') || imgEl.dataset.src;
    const alt = imgEl.getAttribute('alt') || imgEl.dataset.alt || trigger.dataset.caption || '';
    if (src) {
      e.preventDefault();
      openLightbox(src, alt);
    }
  });
}

// Contact form helpers
function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

function showError(inputEl, message) {
  if (!inputEl) return;
  inputEl.classList.add('invalid');
  inputEl.setAttribute('aria-invalid', 'true');
  let msg = inputEl.parentElement.querySelector('.error-message');
  if (!msg) {
    msg = document.createElement('div');
    msg.className = 'error-message';
    inputEl.parentElement.appendChild(msg);
  }
  msg.textContent = message;
}

function clearError(inputEl) {
  if (!inputEl) return;
  inputEl.classList.remove('invalid');
  inputEl.removeAttribute('aria-invalid');
  const msg = inputEl.parentElement.querySelector('.error-message');
  if (msg) msg.textContent = '';
}

function validateField(inputEl, opts = {}) {
  if (!inputEl) return true;
  const val = String(inputEl.value || '').trim();
  if (inputEl.type === 'email' || inputEl.name === 'email' || opts.isEmail) {
    if (!val) { showError(inputEl, 'Email is required'); return false; }
    if (!validateEmail(val)) { showError(inputEl, 'Enter a valid email'); return false; }
  } else {
    if (!val) { showError(inputEl, `${(inputEl.getAttribute('name') || inputEl.id || 'Field').replace(/-/g, ' ')} is required`); return false; }
  }
  clearError(inputEl);
  return true;
}

// Simple HTML escape for captions
function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}

// Attach behavior helpers (example usage)
function initSiteScripts() {
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  if (hamburger) hamburger.addEventListener('click', () => toggleMenu(hamburger, navMenu));

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => filterProjects(btn.dataset.category || btn.getAttribute('data-category') || 'all'));
  });

  attachLightboxDelegation();

  // contact form wiring (if present)
  const form = document.getElementById('contact-form');
  if (form) {
    const nameEl = form.querySelector('input[name="name"], #name');
    const emailEl = form.querySelector('input[name="email"], #email');
    const messageEl = form.querySelector('textarea[name="message"], #message');

    [nameEl, emailEl, messageEl].forEach(el => {
      if (!el) return;
      el.addEventListener('input', () => validateField(el, { isEmail: el === emailEl }));
      el.addEventListener('blur', () => validateField(el, { isEmail: el === emailEl }));
    });

    form.addEventListener('submit', (ev) => {
      const ok = [nameEl, emailEl, messageEl].map(el => validateField(el, { isEmail: el === emailEl })).every(Boolean);
      if (!ok) {
        ev.preventDefault();
        const firstInvalid = form.querySelector('.invalid');
        if (firstInvalid) firstInvalid.focus();
      }
    });
  }
}

// call init on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSiteScripts);
} else {
  initSiteScripts();
}
