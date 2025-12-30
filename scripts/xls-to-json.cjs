const fs = require('fs');
const XLSX = require('xlsx');

const input = process.argv[2];
if (!input) {
  console.error('Usage: node scripts/xls-to-json.cjs <file.xlsx>');
  process.exit(1);
}

const wb = XLSX.readFile(input);
const sheetName = wb.SheetNames[0];
const ws = wb.Sheets[sheetName];

const grid = XLSX.utils.sheet_to_json(ws, {
  header: 1,
  defval: '',
});

const out = input.replace(/\.xlsx$/i, '.json');
fs.writeFileSync(out, JSON.stringify(grid, null, 2), 'utf8');

console.log('✔ JSON written to:', out);
