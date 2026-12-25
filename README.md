# Vela App

**Live Demo:** https://akshayloq.github.io/vela-app/

A modern web application starting with an editorial, dual-theme login experience.

> **Status:** Early build — login & authentication UI complete. Core app features coming next!

## Features Implemented
- **Matched Dark & Light Hero Showcase** — Architectural glass sculpture imagery that transitions smoothly between dark obsidian and warm alabaster themes (`hero-dark.jpg` / `hero-light.jpg`), with pointer parallax and auto-advancing highlights.
- **Complete Auth Flows** — Sign In, Create Account, Forgot Password (with 30s resend countdown), and an interactive signed-in preview.
- **Social Sign-In UI** — Google, Apple, and GitHub buttons ready for OAuth integration.
- **Polished UX** — Inline validation, shake feedback, show/hide password toggle, Caps Lock warning, live 4-segment password strength meter, `localStorage` persistence for theme & remembered email, and full mobile responsiveness.
- **Zero-Dependency Setup** — Opens directly in any browser; central branding lives in `config.js`.
- **Fallback WebGL Shader** — Real-time optical glass ribbon shader (`hero-shader.js`) activates automatically if hero images are removed from `config.js`.

## Planned Roadmap
- [x] Editorial login, sign-up, and forgot-password UI
- [x] Dark / Light theme switching with matched hero artwork
- [ ] Decide final app name, brand colors, and copy (`config.js`)
- [ ] Main dashboard / home screen after login
- [ ] Real backend authentication (Email/Password + OAuth)
- [ ] Additional app pages & features (updates tracked in commits)
- [x] Live deployment via GitHub Pages

## Run Locally
Double-click `index.html`, or serve with Python:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Customize Branding
Edit `config.js` to change the brand name, tagline, hero images, carousel copy, social providers, and footer links.
