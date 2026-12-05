/* Site behaviour: theme toggle, mobile menu, email obfuscation, contact form */
(function () {
  'use strict';

  var THEME_KEY = 'site-theme';

  /* ---------- Theme ---------- */
  function systemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    });
  }

  function initTheme() {
    var saved = null;
    try { saved = window.localStorage.getItem(THEME_KEY); } catch (e) { /* ignore */ }
    applyTheme(saved === 'dark' || saved === 'light' ? saved : systemTheme());

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-theme-toggle]');
      if (!btn) return;
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { window.localStorage.setItem(THEME_KEY, next); } catch (err) { /* ignore */ }
      applyTheme(next);
    });
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var nav = document.querySelector('[data-site-nav]');
    if (!toggle || !nav) return;

    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      var label = window.__i18n
        ? document.querySelector('[data-menu-label]')
        : null;
      if (label) {
        var key = open ? 'site.menuClose' : 'site.menu';
        var val = window.__i18n.t(key);
        if (typeof val === 'string') label.textContent = val;
      }
    }

    toggle.addEventListener('click', function () {
      setOpen(!nav.classList.contains('is-open'));
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (!e.target.closest('.site-header')) setOpen(false);
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
  }

  /* ---------- Obfuscated email ---------- */
  function initEmail() {
    document.querySelectorAll('[data-email]').forEach(function (el) {
      var parts = ['meiirzhanlinked', '@', 'gmail.com'];
      var addr = parts.join('');
      if (el.tagName === 'A') {
        el.setAttribute('href', 'mailto:' + addr);
      }
      el.textContent = addr;
    });
  }

  /* ---------- Contact form (mailto, nothing stored) ---------- */
  function initForm() {
    var form = document.querySelector('[data-contact-form]');
    if (!form) return;

    function msg(key, fallbackText) {
      if (window.__i18n) {
        var val = window.__i18n.t(key);
        if (val && val !== key) return val;
      }
      return fallbackText;
    }

    function setError(id, text) {
      var field = document.getElementById(id);
      var errorEl = document.getElementById(id + '-error');
      if (!field || !errorEl) return true;
      if (text) {
        errorEl.textContent = text;
        errorEl.hidden = false;
        field.setAttribute('aria-invalid', 'true');
        return false;
      }
      errorEl.textContent = '';
      errorEl.hidden = true;
      field.removeAttribute('aria-invalid');
      return true;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();

      var okName = setError('name', name ? '' : msg('form.errName', 'Please enter your name.'));
      var okEmail = setError('email',
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? '' : msg('form.errEmail', 'Please enter a valid email address.'));
      var okMsg = setError('message', message ? '' : msg('form.errMsg', 'Please write a message.'));
      if (!(okName && okEmail && okMsg)) return;

      var parts = ['meiirzhanlinked', '@', 'gmail.com'];
      var to = parts.join('');
      var subject = 'Website message from ' + name;
      var body = message + '\n\n---\n' + name + ' <' + email + '>';
      window.location.href = 'mailto:' + to +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      var note = document.getElementById('form-sent');
      if (note) {
        note.textContent = msg('form.sentNote', 'Your email application should open. Thank you!');
        note.hidden = false;
      }
      form.reset();
    });
  }

  /* ---------- Fade-in on scroll ---------- */
  function initReveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Current year in footer ---------- */
  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function init() {
    initTheme();
    initMenu();
    initEmail();
    initForm();
    initReveal();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
