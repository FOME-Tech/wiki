/**
 * Downloads the firmware files that wiki pages are generated from. They aren't in git.
 * Runs before `npm start` and `npm run build`.
 *
 * To try a firmware change before it's merged, set FOME_FW_REF to its branch, tag or commit:
 * FOME_FW_REF=my-branch npm start
 */

const fs = require('fs');
const path = require('path');

const REF = process.env.FOME_FW_REF || 'master';
const DATA_DIR = path.join(__dirname, '../src/data');
const FILES = [
  'firmware/controllers/can/FOME_CAN_verbose.dbc',
  'firmware/controllers/lua/fome.d.lua',
];

const download = async (file) => {
  const url = `https://raw.githubusercontent.com/FOME-Tech/fome-fw/${REF}/${file}`;
  const target = path.join(DATA_DIR, path.basename(file));

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    fs.writeFileSync(target, await response.text());
    console.log(`Downloaded ${path.basename(file)} from fome-fw ${REF}`);
  } catch (error) {
    const message = `Could not download ${url}: ${error.message}`;
    // Keeps local builds working offline. CI never has an earlier download, so it fails there.
    if (!fs.existsSync(target)) {
      throw new Error(message);
    }
    console.warn(`${message}. Using the copy from an earlier download.`);
  }
};

fs.mkdirSync(DATA_DIR, { recursive: true });
Promise.all(FILES.map(download)).catch((error) => {
  console.error(error.message);
  process.exit(1);
});
