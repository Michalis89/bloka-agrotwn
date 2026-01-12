#!/usr/bin/env node
/**
 * Usage: node scripts/aoa-to-grouped-json.cjs input.json output.json
 *
 * Converts an array-of-arrays (AOA) export to grouped JSON:
 * {
 *   "<policeDepartment>": { gepad: "<last known gepad>", incidents: [ ... ] }
 * }
 *
 * Rules:
 * 1) Identify header row: col0 includes "ΓΕΠΑΔ" and col1 includes "ΔΙΕΥΘΥΝΣΗ".
 * 2) Columns mapping: 0 gepad, 1 policeDepartment, 2 startTime, 3 location, 4 trafficMeasures, 5 status.
 * 3) Skip rows empty or containing "ΣΥΝΟΛΟ" in any cell.
 * 4) Fill-down merged cells: empty gepad/policeDepartment take previous non-empty.
 * 5) startTime: if numeric (Excel serial), convert to DD/MM/YYYY.
 * 6) Only create incident when policeDepartment present and at least one of startTime/location/status/trafficMeasures non-empty.
 * 7) Group by policeDepartment, keeping last known gepad per group.
 * 8) Print debug: #incidents, #departments, first 2 departments with counts.
 */

const fs = require('node:fs');
const path = require('node:path');

function usageAndExit() {
  console.error('Usage: node scripts/aoa-to-grouped-json.cjs input.json output.json');
  process.exit(1);
}

function excelDateToString(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return String(value || '').trim();
  // Excel serial date to JS Date (Excel epoch 1899-12-31, plus 1 to align)
  const date = new Date(Date.UTC(1899, 11, 30 + value));
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const year = date.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

function isHeaderRow(row) {
  if (!Array.isArray(row)) return false;
  const c0 = String(row[0] || '').toUpperCase();
  const c1 = String(row[1] || '').toUpperCase();
  return c0.includes('ΓΕΠΑΔ') && c1.includes('ΔΙΕΥΘΥΝΣΗ');
}

function isRowEmpty(row) {
  return !row || row.every((cell) => String(cell || '').trim() === '');
}

function hasTotal(row) {
  return row.some((cell) => String(cell || '').toUpperCase().includes('ΣΥΝΟΛΟ'));
}

function normalizeCell(cell) {
  return typeof cell === 'string' ? cell.trim() : cell;
}

/**
 * Extract timestamp from filename pattern: PREFIX-DD.MM.YYYY-HH.MM.json
 * Example: "ΒΕ-29.12.2025-19.30.json" => "29/12/2025 19:30"
 */
function extractTimestampFromFilename(filename) {
  const basename = path.basename(filename);
  const match = basename.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})-(\d{1,2})\.(\d{2})/);
  if (match) {
    const [, day, month, year, hours, minutes] = match;
    return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year} ${hours.padStart(2, '0')}:${minutes}`;
  }
  return null;
}

function main() {
  const [, , inputArg, outputArg] = process.argv;
  if (!inputArg || !outputArg) {
    usageAndExit();
  }

  const inputPath = path.resolve(process.cwd(), inputArg);
  const outputPath = path.resolve(process.cwd(), outputArg);

  const raw = fs.readFileSync(inputPath, 'utf8');
  const aoa = JSON.parse(raw);

  const headerIndex = aoa.findIndex(isHeaderRow);
  if (headerIndex === -1) {
    throw new Error('Header row not found (expected col0 includes "ΓΕΠΑΔ" and col1 includes "ΔΙΕΥΘΥΝΣΗ").');
  }

  // Extract timestamp from input filename
  const lastUpdate = extractTimestampFromFilename(inputArg);

  let lastGepad = '';
  let lastDept = '';
  const groups = {};
  let incidentCount = 0;

  for (let i = headerIndex + 1; i < aoa.length; i++) {
    const row = aoa[i];
    if (!Array.isArray(row)) continue;
    if (isRowEmpty(row)) continue;
    if (hasTotal(row)) continue;

    const gepadRaw = normalizeCell(row[0]);
    const deptRaw = normalizeCell(row[1]);
    const startTimeRaw = normalizeCell(row[2]);
    const locationRaw = normalizeCell(row[3]);
    const trafficRaw = normalizeCell(row[4]);
    const statusRaw = normalizeCell(row[5]);

    const gepad = gepadRaw ? String(gepadRaw).trim() : lastGepad;
    const policeDepartment = deptRaw ? String(deptRaw).trim() : lastDept;

    if (gepad) lastGepad = gepad;
    if (policeDepartment) lastDept = policeDepartment;

    const startTime =
      typeof startTimeRaw === 'number' ? excelDateToString(startTimeRaw) : String(startTimeRaw || '').trim();
    const location = String(locationRaw || '').trim();
    const trafficMeasures = String(trafficRaw || '').trim();
    const status = String(statusRaw || '').trim();

    const hasData = Boolean(policeDepartment) && [startTime, location, trafficMeasures, status].some((v) => v);
    if (!hasData) {
      continue;
    }

    if (!groups[policeDepartment]) {
      groups[policeDepartment] = { gepad: gepad || lastGepad || '', incidents: [] };
    }
    groups[policeDepartment].gepad = gepad || groups[policeDepartment].gepad;
    groups[policeDepartment].incidents.push({
      startTime,
      location,
      trafficMeasures,
      status,
    });
    incidentCount++;
  }

  // Add metadata if timestamp was extracted
  const output = { ...groups };
  if (lastUpdate) {
    output._metadata = { lastUpdate };
  }

  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), 'utf8');

  const deptKeys = Object.keys(groups);
  console.log(`Incidents: ${incidentCount}`);
  console.log(`Departments: ${deptKeys.length}`);
  if (lastUpdate) {
    console.log(`Last Update: ${lastUpdate}`);
  }
  deptKeys.slice(0, 2).forEach((k) => {
    console.log(` - ${k}: ${groups[k].incidents.length} incidents`);
  });
}

main();
