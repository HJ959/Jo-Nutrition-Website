// One-off: makes the venue maps for the Location sections (The Greenhouse Therapy Rooms,
// 86A Chiswick High Road, London, and 36 Paradise Road, Richmond) by stitching OpenStreetMap tiles.
// Run from the repo root with: node scripts/make-venue-map.js
// Output: src/originals/venue-map-chiswick.png and venue-map-richmond.png. Then run `npm run images`
// to make src/media/venue-map-chiswick.webp and venue-map-richmond.webp.
// The tiles are tinted to the site's navy (see makeMap). Needs network access. The map data is OpenStreetMap, so the pages must show the visible
// credit "© OpenStreetMap contributors" (linked to https://www.openstreetmap.org/copyright).
//
// Coordinates (checked 2026-12-10). The Google Maps place pin is used for each site:
// - Chiswick, 86A Chiswick High Road. Google Maps pin (given by Henry): 51°29'35.1"N 0°15'01.7"W = 51.4930833, -0.2504722.
//   OpenStreetMap node "Fletchers" (the shop below the rooms): 51.4931159, -0.2504935. About 4 m apart.
//   Nominatim returns the road only for this address.
// - Richmond, 36 Paradise Road. Google Maps pin (given by Henry): 51.4604159, -0.3013633.
//   Nominatim, "36 Paradise Road Richmond TW9 1SE" (building): 51.4604492, -0.3014484. About 6 m apart.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ZOOM = 17;
const OUT_W = 640;
const OUT_H = 427;
const COLS = 5;
const ROWS = 3;
const TILE = 256;
const NAVY = 'rgb(78,109,179)'; // --navy in src/main.css
const USER_AGENT = 'jo-nutrition-website one-off venue map generator (static site build, not a live service)';
const OUT_DIR = path.join(__dirname, '..', 'src', 'originals');
const SITES = [
  { name: 'chiswick', lat: 51.4930833, lon: -0.2504722, out: 'venue-map-chiswick.png' },
  { name: 'richmond', lat: 51.4604159, lon: -0.3013633, out: 'venue-map-richmond.png' },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Web Mercator: lat/lon to fractional tile coordinates.
function toTile(lat, lon, zoom) {
  const n = 2 ** zoom;
  const x = ((lon + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

async function fetchTile(z, x, y) {
  const res = await fetch(`https://tile.openstreetmap.org/${z}/${x}/${y}.png`, {
    headers: { 'User-Agent': USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`Tile ${z}/${x}/${y} failed: HTTP ${res.status}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function makeMap(site) {
  const OUT = path.join(OUT_DIR, site.out);
  const { x, y } = toTile(site.lat, site.lon, ZOOM);
  const centreTileX = Math.floor(x);
  const centreTileY = Math.floor(y);
  const firstX = centreTileX - Math.floor(COLS / 2);
  const firstY = centreTileY - Math.floor(ROWS / 2);

  // Venue position in the stitched canvas.
  const pinX = Math.round((x - firstX) * TILE);
  const pinY = Math.round((y - firstY) * TILE);

  const layers = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const input = await fetchTile(ZOOM, firstX + col, firstY + row);
      layers.push({ input, left: col * TILE, top: row * TILE });
      await sleep(500);
    }
  }

  // Pin: tip at (pinX, pinY). The SVG is 40x56 with the tip at the bottom centre.
  const pinSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="56" viewBox="0 0 40 56">` +
      `<path d="M20 54 C20 54 4 34 4 20 a16 16 0 1 1 32 0 C36 34 20 54 20 54 Z" fill="${NAVY}" stroke="#fff" stroke-width="3"/>` +
      `<circle cx="20" cy="20" r="6" fill="#fff"/></svg>`
  );

  // Centre the crop on the point between the pin tip and the pin head, so the whole pin is in view.
  const cropLeft = Math.min(Math.max(pinX - Math.round(OUT_W / 2), 0), COLS * TILE - OUT_W);
  const cropTop = Math.min(Math.max(pinY - 28 - Math.round(OUT_H / 2), 0), ROWS * TILE - OUT_H);

  const tiles = await sharp({
    create: { width: COLS * TILE, height: ROWS * TILE, channels: 3, background: '#ffffff' },
  })
    .composite(layers)
    .png()
    .toBuffer();

  // Tint the tiles to the site's navy before the pin is added, so the pin keeps its full colour.
  // Saturation 0.2, then a navy soft-light overlay (chosen by eye on 2026-12-10).
  const tinted = await sharp(tiles)
    .modulate({ saturation: 0.2 })
    .composite([
      {
        input: { create: { width: COLS * TILE, height: ROWS * TILE, channels: 3, background: NAVY } },
        blend: 'soft-light',
      },
    ])
    .png()
    .toBuffer();

  const stitched = await sharp(tinted)
    .composite([{ input: pinSvg, left: pinX - 20, top: pinY - 56 }])
    .png()
    .toBuffer();

  const info = await sharp(stitched)
    .extract({ left: cropLeft, top: cropTop, width: OUT_W, height: OUT_H })
    .png()
    .toFile(OUT);
  console.log(info.width + 'x' + info.height, info.size, 'bytes ->', path.relative(process.cwd(), OUT));
  console.log('Pin at', pinX - cropLeft, pinY - cropTop, 'in the cropped image');
}

async function main() {
  for (const site of SITES) {
    await makeMap(site);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
