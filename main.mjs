import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const inputName = readdirSync(inputDir)[0];
const data = JSON.parse(readFileSync(join(inputDir, inputName), 'utf8'));
// V2: fast paths + typed arrays; small inputs skip column index map.

function esc(s) {
  return s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')
    ? '"' + s.split('"').join('""') + '"'
    : s;
}
// CSV quote: only when comma, quote, LF or CR present; double inner quotes.

function cell(v) {
  if (v === null) return '';
  const t = typeof v;
  if (t === 'string') return esc(v);
  if (Array.isArray(v)) return esc(JSON.stringify(v));
  return String(v);
}

const colSet = Object.create(null);
const rows = [];

function walk(obj, prefix, out) {
  for (const k of Object.keys(obj)) {
    const name = prefix ? prefix + '.' + k : k;
    const v = obj[k];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, name, out);
    } else {
      colSet[name] = 1;
      out[name] = cell(v);
    }
  }
}

for (let i = 0; i < data.length; i++) {
  const out = Object.create(null);
  walk(data[i], '', out);
  rows.push(out);
}

const cols = Object.keys(colSet).sort();
const nCols = cols.length;
const header = nCols ? cols.map(esc).join(',') + '\n' : '\n';
const chunks = [header];
if (nCols === 0) {
  for (let r = 0; r < rows.length; r++) chunks.push('\n');
} else if (rows.length <= 32) {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    let line = '';
    for (let c = 0; c < nCols; c++) {
      if (c) line += ',';
      const v = row[cols[c]];
      if (v !== undefined) line += v;
    }
    chunks.push(line + '\n');
  }
} else {
  const colIndex = Object.create(null);
  for (let i = 0; i < nCols; i++) colIndex[cols[i]] = i;
  const parts = new Array(nCols).fill('');
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    parts.fill('');
    for (const k in row) parts[colIndex[k]] = row[k];
    chunks.push(parts.join(',') + '\n');
  }
}
const outText = chunks.join('');

mkdirSync(outputDir, { recursive: true });
const outName = inputName.endsWith('.in') ? inputName.slice(0, -3) + '.out' : inputName + '.out';
writeFileSync(join(outputDir, outName), outText, 'utf8');
