# AGENTS.md — project conventions

## Scope

Static personal website for Saken Meiirzhan (Information Systems, KBTU). Plain HTML5 + vanilla CSS + vanilla JS. No frameworks, no build step, no npm dependencies, no backend, no database. Must remain uploadable as-is to shared hosting (e.g. InfinityFree `htdocs`).

## Hard rules

- **Never add private data or invent facts.** Only the information provided by the site owner may appear. If content is missing, put a clearly marked `TODO` in the locale file — never fabricate achievements, links, photos, contact details or numbers.
- No phone number, home address, student ID, grades, documents, private photos or other private identifiers, ever. The owner-approved uploaded photos are allowed; do not add any other personal media without explicit approval.
- No secrets, API keys, or third-party tracking scripts.
- No CDNs: system fonts only, no external libraries.

## Conventions

### i18n keys

- ALL user-visible text lives in `locales/{kk,ru,en,tur}.json` — never hard-coded in HTML.
- HTML elements reference text with `data-i18n="dotted.key"` (textContent) or `data-i18n-attr="attrName:dotted.key"` (attribute, e.g. `alt`, `aria-label`).
- Keys are namespaced: `site.*` (shared chrome), `nav.*` (menu), `pages.<page>.*` (per-page content), `form.*` (contact form).
- Array values in JSON are supported: joined with ", " for chips, rendered as `<li>` items when the target is a `<ul>`.
- Default language: `ru`. Fallback for missing keys: `en`. All four locales must stay structurally identical — when you add a key, add it to all four files.
- Language switching: buttons with `data-lang-option="<code>"`; supported codes live in `SUPPORTED` in `js/i18n.js`. Choice persists in `localStorage` (key `site-lang`) and the URL (`?lang=xx`).
- Every page: `<body data-page="<name>">` matching `pages.<name>` keys, so `<title>` and meta description localize.

### CSS naming

- Single file `css/style.css`. CSS custom properties in `:root` and `[data-theme="dark"]`.
- Block__element--modifier (BEM-ish) class names: `.site-header__brand`, `.lang__btn--active`.
- Spacing on an 8px scale via `--space-1..6`. No magic pixel values for spacing where a variable fits.
- Mobile-first: base styles for small screens, enhancements in `@media (min-width: 720px)`.
- Themes: `data-theme="light|dark"` on `<html>`, set by `js/main.js`; respect `prefers-color-scheme` and `prefers-reduced-motion`.

### JS

- Three JavaScript files only: `js/i18n.js` (translation engine), `js/main.js` (theme, menu, email obfuscation, form, reveal), and `js/chatbot.js` (local FAQ assistant). Plain ES5-style IIFEs, no modules, no dependencies.
- Behaviour hooks are `data-*` attributes where needed: `data-theme-toggle`, `data-menu-toggle`, `data-site-nav`, `data-lang-option`, `data-email`, `data-contact-form`, `data-reveal`, `data-year`, `data-page`.
- The FAQ assistant must answer only from the `chatbot.faq` arrays in the locale JSON files. Its matching keywords and synonyms must also live in those locale files. Never add generated answers, open-ended AI behavior, external API calls, private data, or facts not already approved for the site.
- The FAQ assistant must render all visitor input and answers with `textContent`, never `innerHTML`, and must not store or send questions anywhere.
- The email address is assembled in JS (obfuscation) — never write the full address into HTML source.
- The contact form only opens `mailto:`; it stores and sends nothing.

## Commands

No build. Validate with:

```bash
python3 -m http.server 8000   # serve locally
node -e "['en','ru','kk','tur'].forEach(l=>JSON.parse(require('fs').readFileSync('locales/'+l+'.json')))"
```

## Acceptance criteria

- [ ] Site works when uploaded to `htdocs` as-is (no build, no server code).
- [ ] All 4 languages render completely on every page; no key shows as raw key text.
- [ ] Switching language updates text, `<html lang>`, `<title>`, meta description, aria-labels, URL and persists after reload.
- [ ] Light/dark toggle works and persists; system preference respected by default.
- [ ] Layout is usable from 360px width; hamburger menu opens/closes via mouse, touch, keyboard and Escape.
- [ ] Keyboard-only users can: skip to content, navigate the menu, switch language, use the form; focus is always visible.
- [ ] Contact form shows validation messages in the current language and opens the mail client on valid input.
- [ ] FAQ assistant appears on every page, updates with the current language, traps keyboard focus while open, closes with Escape, and answers only from locale FAQ data.
- [ ] Full email address never appears in HTML source.
- [ ] No fabricated content; any missing fact is a marked TODO in locale files.
- [ ] No unused code, no lorem ipsum, no placeholder content.
