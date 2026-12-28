# Tomo Fujii's portfolio

A single static page built with [Astro](https://astro.build), TypeScript and Tailwind CSS, hosted on Vercel.

## Commands

| Command           | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm install`     | Install the dependencies                  |
| `npm run dev`     | Start the dev server on `localhost:4321`  |
| `npm run check`   | Check types in the `.astro` files         |
| `npm run build`   | Build the site into `dist/`               |
| `npm run preview` | Serve the built site locally              |

## Where things are

- `src/pages/index.astro`: the page, made of the sections in `src/components/`
- `src/styles/global.css`: colors, fonts and shared styles
- `src/links.ts`: email and profile addresses, with their icons
- `src/assets/logos/`: company logos from their official sites, which belong to those companies
- `src/assets/`: photos, resized and converted at build time
- `vercel.json`: redirects from the old `/about` and `/contact` pages

## Dependency overrides

`package.json` overrides `css-select`, `css-what` and `domutils`. Astro uses them through SVGO, and the versions SVGO asks for have known vulnerabilities. Remove the overrides once `npm audit` is clean without them.
