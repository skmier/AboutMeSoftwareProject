/* i18n: loads locale JSON, applies translations via data-i18n / data-i18n-attr */
(function () {
  'use strict';

  var SUPPORTED = ['ru', 'en', 'kk', 'tur'];
  var DEFAULT_LANG = 'ru';
  var FALLBACK_LANG = 'en';
  var STORAGE_KEY = 'site-lang';

  var current = null;
  var dict = {};
  var fallback = {};

  function detectLang() {
    var fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl && SUPPORTED.indexOf(fromUrl) !== -1) return fromUrl;
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (e) { /* storage unavailable */ }
    return DEFAULT_LANG;
  }

  function fetchJson(name) {
    return fetch('locales/' + name + '.json')
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
  }

  function lookup(obj, key) {
    var parts = key.split('.');
    var node = obj;
    for (var i = 0; i < parts.length; i++) {
      if (node == null || typeof node !== 'object') return undefined;
      node = node[parts[i]];
    }
    return node;
  }

  function t(key) {
    var val = lookup(dict, key);
    if (val === undefined || val === null) val = lookup(fallback, key);
    return val === undefined || val === null ? key : val;
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var val = t(el.getAttribute('data-i18n'));
      if (Array.isArray(val)) {
        el.textContent = '';
        var isList = el.tagName === 'UL' || el.tagName === 'OL';
        var isChips = el.classList.contains('chips');
        val.forEach(function (item) {
          var child = document.createElement(isList ? 'li' : 'span');
          if (isChips) child.className = 'chip';
          child.textContent = String(item);
          el.appendChild(child);
        });
      } else if (typeof val === 'string') {
        el.textContent = val;
      }
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      var spec = el.getAttribute('data-i18n-attr');
      var idx = spec.indexOf(':');
      if (idx === -1) return;
      var attr = spec.slice(0, idx).trim();
      var key = spec.slice(idx + 1).trim();
      var val = t(key);
      if (typeof val === 'string') el.setAttribute(attr, val);
    });
  }

  function applyPageMeta() {
    var page = document.body.getAttribute('data-page') || 'home';
    var p = t('pages.' + page);
    if (p && typeof p === 'object') {
      if (p.title) document.title = p.title;
      var meta = document.querySelector('meta[name="description"]');
      if (meta && p.meta) meta.setAttribute('content', p.meta);
    }
  }

  function updateLangSwitcher() {
    document.querySelectorAll('[data-lang-option]').forEach(function (btn) {
      var active = btn.getAttribute('data-lang-option') === current;
      btn.classList.toggle('lang__btn--active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function updateUrl() {
    var url = new URL(window.location.href);
    url.searchParams.set('lang', current);
    window.history.replaceState(null, '', url);
  }

  function applyAll() {
    document.documentElement.setAttribute('lang', current);
    applyTranslations();
    applyPageMeta();
    updateLangSwitcher();
    updateUrl();
    document.dispatchEvent(new CustomEvent('i18n:applied', { detail: { lang: current } }));
  }

  function loadAll() {
    return Promise.all([
      fetchJson(current),
      current === FALLBACK_LANG ? Promise.resolve(null) : fetchJson(FALLBACK_LANG)
    ]).then(function (results) {
      dict = results[0] || {};
      fallback = results[1] || {};
    });
  }

  function setLang(lang) {
    if (SUPPORTED.indexOf(lang) === -1 || lang === current) {
      if (SUPPORTED.indexOf(lang) === -1) return;
    }
    current = lang;
    try { window.localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
    loadAll().then(applyAll).catch(function () {
      /* keep page usable if a locale file fails to load */
    });
  }

  function init() {
    current = detectLang();
    var manualSwitcher = !!document.querySelector('[data-lang-option]');

    loadAll()
      .then(applyAll)
      .catch(function () { /* leave static content visible */ });

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-lang-option]');
      if (btn) {
        e.preventDefault();
        setLang(btn.getAttribute('data-lang-option'));
        return;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !manualSwitcher) return;
      /* nothing special needed; keyboard order is natural */
    });

    window.__i18n = { t: t, setLang: setLang, getLang: function () { return current; } };
    document.documentElement.setAttribute('data-i18n-ready', 'true');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
