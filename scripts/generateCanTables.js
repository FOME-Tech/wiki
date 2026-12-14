/**
 * Writes the CAN message tables from the firmware's DBC file, as Markdown that the CAN page includes.
 * Runs before `npm start` and `npm run build`.
 */

const fs = require('fs');
const path = require('path');
const { Dbc } = require('candied');

const SOURCE = path.join(__dirname, '../src/data/FOME_CAN_verbose.dbc');
const TARGET = path.join(__dirname, '../docs/13-CAN/_messages.md');

/** Escapes what Markdown tables and MDX would read as syntax */
const escapeCell = (value) => String(value ?? '').replace(/[|<{\\]/g, '\\$&');

const renderTable = (headings, rows) =>
  [headings, headings.map(() => '---'), ...rows.map((cells) => cells.map(escapeCell))]
    .map((cells) => `| ${cells.join(' | ')} |`.replace(/ {2,}/g, ' '))
    .join('\n');

/** A DBC uses 0 for both when no range is set */
const renderRange = ({ min, max }) => (min === 0 && max === 0 ? '' : `${min}..${max}`);

const renderMessage = (message) =>
  [
    `### Message ${message.name}`,
    renderTable(
      ['Name', 'CAN ID', 'DLC', 'Description'],
      [
        [
          message.name,
          `${message.id} (0x${message.id.toString(16)})`,
          message.dlc,
          message.description,
        ],
      ],
    ),
    renderTable(
      ['Signal', 'Type', 'Start', 'Length', 'Factor', 'Offset', 'Min/Max', 'Unit', 'Description'],
      Array.from(message.signals.values()).map((signal) => [
        signal.name,
        `${signal.dataType} (${signal.endian === 'Intel' ? 'LE' : 'BE'})`,
        signal.startBit,
        signal.length,
        signal.factor,
        signal.offset,
        renderRange(signal),
        signal.unit?.replace(/ /g, '\u00a0'), // keeps "deg C" on one line
        signal.description,
      ]),
    ),
  ].join('\n\n');

const { messages } = new Dbc().load(fs.readFileSync(SOURCE, 'utf8'));
if (messages.size === 0) {
  throw new Error(`No CAN messages found in ${SOURCE}`);
}

const tables = Array.from(messages.values())
  .sort((a, b) => Number(a.id) - Number(b.id))
  .map(renderMessage);
fs.writeFileSync(TARGET, `${tables.join('\n\n')}\n`);
console.log(`Generated ${path.relative(process.cwd(), TARGET)}`);
