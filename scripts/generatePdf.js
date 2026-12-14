/*
 * Generate a PDF of the whole wiki with Prince (https://www.princexml.com/).
 * Follows the "next page" links of a running site, starting at the home page.
 *
 * usage (after "npm run build" and "npm run serve"):
 * "node scripts/generatePdf.js [site URL] [output file]"
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const siteUrl = process.argv[2] ?? 'http://localhost:3000/';
const output = process.argv[3] ?? 'pdf/wiki.fome.pdf';

/**
 * @param {string} startUrl
 * @returns {Promise<Array<string>>} URLs of all pages, in reading order
 */
const collectPages = async (startUrl) => {
  /** @type {Set<string>} */
  const pages = new Set();
  /** @type {string | undefined} */
  let url = startUrl;

  while (url && !pages.has(url)) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`${url} returned HTTP ${response.status}`);
    }
    pages.add(url);

    const html = await response.text();
    const nextLink = html.match(/<a\b[^>]*pagination-nav__link--next[^>]*>/)?.[0];
    const href = nextLink?.match(/href="([^"]+)"/)?.[1];
    url = href && new URL(href, url).href;
  }

  return [...pages];
};

const main = async () => {
  const pages = await collectPages(siteUrl);
  if (pages.length < 2) {
    throw new Error(`No "next page" links found at ${siteUrl}`);
  }
  console.log(`Generating ${output} from ${pages.length} pages`);

  fs.mkdirSync(path.dirname(output), { recursive: true });
  const { error, status } = spawnSync(
    'prince',
    [
      '--no-warn-css',
      `--style=${path.join(__dirname, 'print.css')}`,
      `--output=${output}`,
      ...pages,
    ],
    { stdio: 'inherit' },
  );
  if (error) {
    throw error;
  }
  if (status !== 0) {
    throw new Error(`Prince exited with status ${status}`);
  }

  console.log(`Done: ${(fs.statSync(output).size / 1e6).toFixed(1)} MB`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
