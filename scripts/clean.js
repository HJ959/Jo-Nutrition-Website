// Empties dist/ and dev/, recreating them (with media/) if missing.
const fs = require('fs');
const path = require('path');

for (const dir of ['dist', 'dev']) {
  const p = path.join(__dirname, '..', dir);
  fs.rmSync(p, { recursive: true, force: true });
  fs.mkdirSync(path.join(p, 'media'), { recursive: true });
}
