# Jo-Nutrition-Website

# SETUP 

Using Node. See package.json for more info.

## Clone repo
Run `git clone <repo>`

## Select which node, latest is cool
`nvm use node`

## Install node packages
Run `npm i` to install the Node packages.

### Address any vulnerabilities if any
`npm audit`

### Once happy with these 
`npm audit fix`

# Dev Environment
`npm run start`

# Production Files
`npm run build-prod`

## Site map
Create one here www.xml-sitemaps.com

# Deploying
Netlify runs `npm run build-prod` and publishes `dist/`. Settings are in `netlify.toml`: Node 26, redirects from `*.html` to extensionless URLs, and cache headers for JS, CSS and fonts.

# Dev server
`npm run start` serves the site at http://localhost:8080 and is reachable from this machine only.

To test on a phone on the same network, bind to all interfaces and open `http://<machine-ip>:8080` on the phone:
- macOS/Linux: `HOST=0.0.0.0 npm start`
- Windows (cmd): `set HOST=0.0.0.0 && npm start`

`build-prod` and `build-dev` use `cp -r`, so the full build needs macOS, Linux or WSL.

# Images
1. Put the original in `src/originals/`.
2. Add a job to the list in `scripts/optimise-images.js`.
3. Run `npm run images`. It writes WebP files to `src/media/`.
4. Commit the WebP output. Netlify does not run this step.
5. The two venue maps (Chiswick and Richmond, `venue-map-chiswick` and `venue-map-richmond`) are regenerated with `node scripts/make-venue-map.js` (needs network access), then `npm run images`.

# Adding a page
1. Create `src/<name>.html`, `src/<name>.js` and `src/<name>.css`.
2. Add an entry in `webpack.pages.js`.
3. Add a redirect rule in `netlify.toml`.
4. Add a nav link on every page.
5. Add an entry in `src/sitemap.xml`.
6. Run `npm run build-prod`.
7. Open the page on the deploy preview with the dev tools console open and check for CSP violations.

# Project notes
- `.kiro/steering/` holds project notes for the Kiro assistant, including the 2026-12-09 security audit and CSP decisions.
- `.kiro/specs/` holds the specs for the 2026-11-27 code review.

# Scripts
- `npm start`: build into `dev/` and run the dev server.
- `npm run build-prod`: webpack production build and static file copy into `dist/`.
- `npm run build-dev`: webpack development build and static file copy into `dev/`.
- `npm run build-all`: `clean`, then both builds.
- `npm run clean`: deletes `dist/` and `dev/`, then recreates each with an empty `media/` folder.
- `npm run images`: optimise images from `src/originals/` into `src/media/`.
- `npm run env`: print environment variables.
