// SUN ICE — weekly retailer build
// Reads the rolling distributor/retailer CSV, joins against the geocode cache,
// emits a slim retailers.json for the public locator.
//
// Run: node scripts/build-retailers.mjs <path-to-csv>
//
// Handles both the older 3-month export and the newer 4-month export, and the
// newer export's extra Address column (used to make Directions deep-links land
// on the actual storefront). Pins are still placed at the city centroid — that
// is plenty for a "find a store near me" locator.
//
// New cities not in geocode-cache.json print to stderr — add them by hand
// (or wire up a real geocoder here) before the next build.

import fs from 'node:fs';
import path from 'node:path';

const csvPath = process.argv[2] || 'uploads/new-rolling-4mo.csv';
const cachePath = 'scripts/geocode-cache.json';
const outPath = 'scripts/retailers.json';

const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
const csv = fs.readFileSync(csvPath, 'utf8');

function parseLine(line) {
  const out = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') { q = !q; continue; }
    if (c === ',' && !q) { out.push(cur); cur = ''; continue; }
    cur += c;
  }
  out.push(cur);
  return out;
}

// Title-case messy ALL-CAPS / inconsistent address strings.
function tc(str) {
  return str.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

// "Banko Beverage - Allentown, PA" -> "Banko Beverage"
// "Muller Inc., PA"                -> "Muller Inc."
// "Wilson-McGinley  Inc., PA"      -> "Wilson-McGinley Inc."
function cleanDist(d) {
  return d.split(/\s+-\s+/)[0].replace(/,\s*[A-Z]{2}\.?$/, '').replace(/\s+/g, ' ').trim();
}

const lines = csv.split(/\r?\n/).filter(l => l.trim());
const header = parseLine(lines[0]);
// Column indexes (defensive in case the export reshuffles). The rolling total
// column is matched as "<N> months ... units sold" so 3-mo and 4-mo both work;
// we prefer the LAST such column (the trailing rolling-total, not a monthly).
const rollingIdxs = header
  .map((h, i) => (/\d+\s*months.*units sold/i.test(h) ? i : -1))
  .filter(i => i >= 0);
const ix = {
  distributor: header.findIndex(h => /distributor/i.test(h)),
  name:        header.findIndex(h => /retail.*account/i.test(h)),
  addr:        header.findIndex(h => /address/i.test(h)),
  city:        header.findIndex(h => /^city$/i.test(h)),
  state:       header.findIndex(h => /^state$/i.test(h)),
  zip:         header.findIndex(h => /zip/i.test(h)),
  units:       rollingIdxs.length ? rollingIdxs[0] : -1,
};

if (ix.name < 0 || ix.city < 0 || ix.state < 0 || ix.units < 0) {
  console.error('✖ Could not locate required columns. Found:', JSON.stringify(ix));
  console.error('  Header was:', header.join(' | '));
  process.exit(1);
}

const missing = new Set();
const seen = new Set();   // dedupe: same name + city + state
const out = [];
let nudge = 0;            // tiny offset for stores sharing a city centroid

for (let i = 1; i < lines.length; i++) {
  const c = parseLine(lines[i]);
  const name = (c[ix.name] || '').trim();
  const addr = ix.addr >= 0 ? (c[ix.addr] || '').trim() : '';
  const city = (c[ix.city] || '').trim();
  const state = (c[ix.state] || '').trim();
  const zip = ix.zip >= 0 ? (c[ix.zip] || '').trim() : '';
  const dist = (c[ix.distributor] || '').trim();
  const units = parseInt(c[ix.units] || '0', 10) || 0;

  if (!name || !city || !state) continue;
  if (units <= 0) continue;                    // hide retailers with no rolling sales

  const key = cache[`${city.toUpperCase()}, ${state}`];
  if (!key) { missing.add(`${city.toUpperCase()}, ${state}`); continue; }

  const dedupeKey = `${name}|${city}|${state}`.toLowerCase();
  if (seen.has(dedupeKey)) continue;
  seen.add(dedupeKey);

  // Spread coincident points so clustering shows individual pins when zoomed.
  // ~0.0015° ≈ 165m. Walks a golden-angle spiral around the city centroid.
  const r = 0.0015 + (nudge % 6) * 0.0008;
  const angle = (nudge * 137.508) * Math.PI / 180;
  const lat = +(key.lat + r * Math.sin(angle)).toFixed(5);
  const lng = +(key.lng + r * Math.cos(angle)).toFixed(5);
  nudge++;

  out.push({
    n: name,
    a: addr ? tc(addr) : '',
    c: city,
    s: state,
    z: zip,
    d: cleanDist(dist),
    lat, lng,
  });
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify({
  generated: new Date().toISOString(),
  count: out.length,
  retailers: out,
}, null, 0));

console.log(`✔ wrote ${out.length} retailers to ${outPath}`);
if (missing.size) {
  console.error(`\n⚠ ${missing.size} cities not in geocode-cache.json:`);
  [...missing].sort().forEach(m => console.error('   ' + m));
  console.error('\nAdd lat/lng for each, then re-run.');
  process.exit(1);
}
