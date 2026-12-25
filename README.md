# KATA DIMENSION

The studio's site: a scroll-driven film with booking. Live at <https://kata.aba1.art>.

Kata Dimension™ is A1A trading as Kata Dimension.

## Stack

React 18 and Vite, with GSAP and Lenis for the scroll, Three.js for the particle logo, and Vercel functions for the forms. No database.

```
src/components/     one component per scene: hero, reel, services, passes, refreshes, characters, Hall of Fame, contact
src/content/*.json  every word and list on the page; the editor at /admin writes these
src/gl/             the logo particles and the 3D passes
src/legal/          the shared A1A legal lines (the original is in aba1art)
api/contact.js      the "Book a project" and "Say hello" forms
api/auth.js, callback.js   GitHub sign-in for the content editor
public/admin/       the content editor (Decap CMS)
terms/              terms, privacy and cookies, a page of its own
```

## Run it

```bash
npm install
npm run dev
npm run build     # production build in dist/
npm test
```

`npm run dev` serves the site only; the functions in `api/` run on Vercel. To edit content on your own machine, run `npx decap-server` next to `npm run dev` and open `/admin`.

## Changing content

Open `/admin` and sign in with GitHub (you need write access to this repository). Every save is a commit to `main`, and the site is rebuilt in about a minute.

## Email

A form sends one email: to the person who wrote, with the studio in copy and as the reply address. Resend sends it; if Resend fails, the same message goes out over SMTP.

## Environment

Copy `.env.example`; it explains each value. **This repository is public: never commit a real value.**

## Deploy

A push to `main` deploys production on Vercel. The site respects reduced motion, so check it with that setting on as well.

---

© 2026 A1A®. All rights reserved.
