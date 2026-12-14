/**
 * Checks two kinds of links that a build can't, by opening each one:
 * - links from TunerStudio to the wiki, which are in the firmware repo
 * - links from the wiki to other websites
 *
 * Prints every result. If there are broken links, also writes them as Markdown to the file given as an argument.
 *
 * usage: node scripts/checkLinks.js broken-links.md
 */

const fs = require('fs');

const FIRMWARE_URL = 'https://raw.githubusercontent.com/FOME-Tech/fome-fw/master/';
const FIRMWARE_FILES = [
  'firmware/tunerstudio/tunerstudio.template.ini',
  'firmware/integration/fome_config.txt',
];
const WIKI_FILES = ['docs/**/*.{md,mdx}', 'docusaurus.config.ts', 'README.md'];
const WIKI_HOST = 'wiki.fome.tech';

const CONCURRENCY = 8;
const ATTEMPTS = 3;
const RETRY_DELAY_MS = 5_000;
const TIMEOUT_MS = 30_000;

const URL_PATTERN = /https?:\/\/[^\s()[\]<>"'`\\$]+/g;

/** Maps each link to the places it's used in */
const collectLinks = (links, text, location, isWanted) => {
  for (const [match] of text.matchAll(URL_PATTERN)) {
    const url = match.replace(/[.,:;!*]+$/, '');
    if (URL.canParse(url) && isWanted(new URL(url))) {
      links.set(url, (links.get(url) ?? new Set()).add(location));
    }
  }
};

const getFirmwareLinks = async () => {
  const links = new Map();
  for (const file of FIRMWARE_FILES) {
    const response = await fetch(FIRMWARE_URL + file);
    if (!response.ok) {
      throw new Error(`Could not download ${FIRMWARE_URL + file}: HTTP ${response.status}`);
    }
    collectLinks(links, await response.text(), file, ({ hostname }) => hostname === WIKI_HOST);
  }
  if (links.size === 0) {
    throw new Error('Found no wiki links in the firmware, so this check needs an update');
  }
  return links;
};

const getExternalLinks = () => {
  const links = new Map();
  for (const file of fs.globSync(WIKI_FILES)) {
    collectLinks(
      links,
      fs.readFileSync(file, 'utf8'),
      file,
      ({ hostname }) => hostname !== WIKI_HOST && hostname !== 'localhost',
    );
  }
  return links;
};

/**
 * Only a missing page or website counts as broken. Many sites block automated requests or are down for a while,
 * so anything else is "unknown".
 */
const checkOnce = async (url) => {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; link checker)' },
    });
    await response.body?.cancel();
    const result = `HTTP ${response.status}`;
    if (response.ok) {
      return { status: 'ok', result };
    }
    return { status: [404, 410].includes(response.status) ? 'broken' : 'unknown', result };
  } catch (error) {
    const result = error.cause?.code ?? error.name;
    return { status: result === 'ENOTFOUND' ? 'broken' : 'unknown', result };
  }
};

const check = async (url) => {
  let outcome;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    outcome = await checkOnce(url);
    // A site that blocks automated requests won't change its mind
    if (outcome.status === 'ok' || outcome.result === 'HTTP 403') {
      break;
    }
    if (attempt < ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
  return outcome;
};

const checkAll = async (links) => {
  const queue = [...links.keys()].sort();
  const results = [];
  const worker = async () => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      const outcome = await check(url);
      console.log(`${outcome.status.padEnd(7)} ${outcome.result.padEnd(12)} ${url}`);
      results.push({ url, locations: [...links.get(url)], ...outcome });
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return results.sort((a, b) => a.url.localeCompare(b.url));
};

const renderSection = (title, intro, results) => {
  const broken = results.filter(({ status }) => status === 'broken');
  if (broken.length === 0) {
    return [];
  }
  const items = broken.map(
    ({ url, result, locations }) =>
      `- [ ] ${url} (${result})\n${locations.map((location) => `  - \`${location}\``).join('\n')}`,
  );
  return [`## ${title}\n\n${intro}\n\n${items.join('\n')}`];
};

const main = async () => {
  const firmware = await checkAll(await getFirmwareLinks());
  const external = await checkAll(getExternalLinks());

  const all = [...firmware, ...external];
  const count = (status) => all.filter((link) => link.status === status).length;
  console.log(
    `\n${all.length} links: ${count('ok')} ok, ${count('broken')} broken, ${count('unknown')} unknown`,
  );

  const sections = [
    ...renderSection(
      'TunerStudio help links',
      'These open from TunerStudio. Restore the short link in `docusaurus.config.ts`, or fix the link in fome-fw.',
      firmware,
    ),
    ...renderSection('Links to other websites', 'Update or remove these on the wiki.', external),
  ];
  const reportFile = process.argv[2];
  if (reportFile && sections.length > 0) {
    fs.writeFileSync(reportFile, `${sections.join('\n\n')}\n`);
  }
};

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
