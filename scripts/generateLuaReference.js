/**
 * Writes the Lua function reference page from the firmware's Lua definitions.
 * Runs before `npm start` and `npm run build`.
 */

const fs = require('fs');
const path = require('path');

const SOURCE = path.join(__dirname, '../src/data/fome.d.lua');
const PAGE = path.join(__dirname, '../docs/14-Lua/02-Function-Reference.md');
const SOURCE_URL =
  'https://github.com/FOME-Tech/fome-fw/blob/master/firmware/controllers/lua/fome.d.lua';

const HEADER = `---
sidebar_position: 1.5
custom_edit_url: ${SOURCE_URL}
mdx:
  format: md
---

# Lua Function Reference

Every function that FOME adds to Lua. For how to write a script, see [Lua Scripting](/Lua/Lua-Scripting).

Some functions return \`nil\` when there is no value, for example because a sensor has failed. Check for that before you
use the result in a calculation, or \`onTick\` ends early with an error.

:::info
This page is generated from the [Lua definitions in the firmware](${SOURCE_URL}) and describes the latest version. Code
editors that support EmmyLua can use the same file for completion and error checking.
:::
`;

const CALLBACK_TYPE = /^fun\(/;

/** @param {string} type */
const isCallback = (type, aliases) => CALLBACK_TYPE.test(aliases[type]?.type ?? type);

/** "number|nil" -> "number or nil" */
const describeType = (type, aliases) => {
  if (isCallback(type, aliases)) {
    return 'function';
  }
  if (type === 'FomeSensorName') {
    return '[sensor name](#sensor-names)';
  }
  if (type === 'FomeChannelName') {
    return 'string';
  }
  const parts = aliases[type]?.values.map(({ value }) => value) ?? type.split('|');
  return parts
    .map((part) => part.replace(/^(\w+)\[\]$/, 'table of $1s'))
    .join(', ')
    .replace(/, ([^,]+)$/, ' or $1');
};

/** Leaves out cells that have no heading */
const renderTable = (headings, rows) =>
  [headings, headings.map(() => '---'), ...rows]
    .map((cells) => `| ${cells.slice(0, headings.length).join(' | ')} |`.replace(/ {2,}/g, ' '))
    .join('\n');

const escapeCell = (text) => text.replace(/\|/g, '\\|');

/** Collects `---@alias` blocks: either a type on the same line, or a list of values */
const parseAliases = (source) => {
  const aliases = {};
  for (const [, name, type, list] of source.matchAll(
    /^---@alias (\w+) ?(.*)\n((?:---\|.*\n)*)/gm,
  )) {
    const values = [...list.matchAll(/^---\| ("[^"]+"|\d+)(?: # (.*))?$/gm)].map((match) => ({
      value: match[1],
      description: match[2] ?? '',
    }));
    aliases[name] = { type, values };
  }
  return aliases;
};

/** Splits a comment block into its description and its annotations */
const parseComment = (comment) => {
  const lines = comment
    .split('\n')
    .filter(Boolean)
    .map((line) => line.replace(/^--- ?/, ''));
  const tags = (name) =>
    lines
      .filter((line) => line.startsWith(`@${name} `))
      .map((line) => line.slice(name.length + 2).trim());

  return {
    description: lines
      .filter((line) => !line.startsWith('@'))
      .join('\n')
      .trim(),
    params: tags('param').map((tag) => {
      const [, name, optional, type, description] = tag.match(/^(\w+)(\?)? (\S+) ?(.*)$/);
      return { name, type, description: optional ? `Optional. ${description}` : description };
    }),
    returns: tags('return').map((tag) => {
      // "number|nil index Index for `table3d`": the name is only for code editors
      const [, type, description] = tag.match(/^(\S+) ?\w* ?(.*)$/);
      return { type, description };
    }),
    overloads: tags('overload').map((tag) =>
      tag
        .slice('fun('.length, -1)
        .split(', ')
        .map((param) => param.split(':')[0]),
    ),
  };
};

const renderFunction = (comment, name, signature, aliases, level) => {
  const { description, params, returns, overloads } = parseComment(comment);
  // Methods are called on the script's own object, so show `timer:reset()` instead of `Timer:reset()`
  const shownName = name.replace(/^(\w+):/, (match) => match.toLowerCase());
  const parts = [`${'#'.repeat(level)} \`${shownName}(${signature})\``];

  if (description) {
    parts.push(description);
  }
  if (overloads.length > 0) {
    parts.push(
      `Can also be called as ${overloads
        .map((names) => `\`${name}(${names.join(', ')})\``)
        .join(', ')
        .replace(/, (`[^`]+`)$/, ' or $1')}.`,
    );
  }
  if (params.length > 0) {
    const rows = params.map((param) => [
      `\`${param.name}\``,
      describeType(param.type, aliases),
      escapeCell(param.description),
    ]);
    const hasDescriptions = params.some((param) => param.description);
    parts.push(
      renderTable(['Parameter', 'Type', ...(hasDescriptions ? ['Description'] : [])], rows),
    );
  }
  for (const { type, description: details } of returns) {
    parts.push(`**Returns:** ${describeType(type, aliases)}${details ? `. ${details}` : ''}`);
  }
  return parts.join('\n\n');
};

const generate = (source) => {
  const aliases = parseAliases(source);
  const output = [HEADER.trim()];

  // Section banner, class with its description, or function with its comment
  const blocks =
    /^-{80}\n-- (.+)\n((?:-- .+\n)*)-{80}$|((?:^---(?!-).*\n)+)(?:^(\w+) = \{\}$|^function ([\w.:]+)\((.*)\) end$)/gm;

  for (const [, section, intro, comment, className, name, signature] of source.matchAll(blocks)) {
    if (section) {
      output.push(`## ${section}`);
      if (intro) {
        output.push(intro.replace(/^-- /gm, '').trim());
      }
      if (section === 'Sensors') {
        output.push(
          '### Sensor names',
          "Upper and lower case don't matter.",
          aliases.FomeSensorName.values.map(({ value }) => `\`${value}\``).join(', '),
        );
      }
    } else if (className) {
      output.push(`### \`${className}\``, parseComment(comment).description);
    } else {
      output.push(renderFunction(comment, name, signature, aliases, /[.:]/.test(name) ? 4 : 3));
      if (name === 'getChannel') {
        output.push(
          renderTable(
            ['Name', 'Value'],
            aliases.FomeChannelName.values.map(({ value, description }) => [
              `\`${value}\``,
              description,
            ]),
          ),
        );
      }
    }
  }

  return `${output.join('\n\n')}\n`;
};

fs.writeFileSync(PAGE, generate(fs.readFileSync(SOURCE, 'utf8')));
console.log(`Generated ${path.relative(process.cwd(), PAGE)}`);
