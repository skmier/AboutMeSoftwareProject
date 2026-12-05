# Saken Meiirzhan — Personal Website

A plain static personal website for Saken Meiirzhan, a third-year Information Systems student at KBTU (Kazakh-British Technical University). Built as a student project for a software engineering course.

No frameworks, no build step, no npm dependencies, no backend, no database, no tracking.

## Features

- 7 pages: Home, Education, Subjects, Activities, Projects, Plans, Contact
- 4 complete languages: Kazakh (kk), Russian (ru), English (en), Turkish (tur) — default Russian, English as fallback for missing keys
- Language switcher in every header; choice persists in `localStorage` and the URL (`?lang=xx`)
- `<html lang>`, `<title>`, meta description and aria-labels update on every switch
- Light/dark mode via `prefers-color-scheme` with a manual toggle (persisted)
- Mobile-first responsive design (360px to wide desktop), hamburger menu on mobile
- Fade-in on scroll and hover transitions, disabled under `prefers-reduced-motion`
- Accessibility: semantic landmarks, skip-to-content link, visible focus styles, WCAG AA contrast, keyboard-navigable menu and language switcher, alt text everywhere
- Contact form with client-side validation in all languages; opens the visitor's mail client via `mailto:` — nothing is stored or sent from the site
- Email address obfuscated in JavaScript to reduce scraping
- Floating “Ask about me” automatic FAQ assistant on every page; it answers only from localized FAQ entries, works with keyboard and mobile layouts, and stores or sends nothing

## Privacy

No phone number, address, student ID, grades, documents or private identifiers appear anywhere on the site. Only the public email and public profile links are included. No secrets, API keys or tracking scripts exist in the code. The FAQ assistant does not store or send questions and cannot answer beyond its locale FAQ entries.

## Folder structure

```
index.html
education.html
subjects.html
activities.html
projects.html
plans.html
contact.html
css/style.css        — the only stylesheet (vanilla CSS, CSS variables, mobile-first)
js/main.js           — theme toggle, mobile menu, email obfuscation, form validation, scroll reveal
js/i18n.js           — language loading, data-i18n application, URL/localStorage persistence
js/chatbot.js        — local FAQ assistant, matching, focus trap and safe text rendering
locales/kk.json      — Kazakh texts
locales/ru.json      — Russian texts (default)
locales/en.json      — English texts (fallback)
locales/tur.json     — Turkish texts
assets/              — images (placeholder portrait SVG)
README.md
AGENTS.md
```

## How to run locally

Option 1 — just open `index.html` in a browser. (Language files load via `fetch`, which requires http(s) in some browsers; use option 2 if switching languages doesn't work from `file://`.)

Option 2 — serve the folder with any static server, e.g.:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## How to deploy to InfinityFree

1. Log in to the InfinityFree control panel and open your account.
2. Open **File Manager** (or connect via FTP).
3. Navigate to the `htdocs` folder.
4. Upload all files and folders from this project (the contents, not the enclosing folder), keeping the structure: `index.html`, the other HTML files, `css/`, `js/`, `locales/`, `assets/`.
5. Open your domain in a browser — the site should work as-is. No server configuration is needed.

## How to add a new language

1. Copy `locales/en.json` to `locales/<code>.json` (e.g. `de.json`) and translate every value. Keep the same keys — do not rename or remove keys.
2. In every HTML file, add a button inside the `.lang` group:

   ```html
   <button type="button" class="lang__btn" data-lang-option="de" aria-pressed="false">DE</button>
   ```

3. In `js/i18n.js`, add the code to the `SUPPORTED` array.
4. Validate the JSON (e.g. with a JSON linter). Missing keys fall back to English automatically.

## Fonts and licenses

- Fonts: system font stack only (`system-ui`, `-apple-system`, Segoe UI, Roboto, Helvetica Neue, Arial). No CDN fonts are used.
- Icons: inline SVGs drawn for this project (moon, hamburger menu) — no icon library, no license needed.
- No other third-party components are used; the design and wording are original (inspired only in spirit by simple personal sites such as karpathy.ai and lexfridman.com, not copied).

Everything in this repository is the project's own work.
