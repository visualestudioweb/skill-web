// Genera data/phone-countries.json y data/phone-countries.js a partir de los
// metadatos de libphonenumber (Google, Apache-2.0) empaquetados en libphonenumber-js (MIT).
// Solo se ejecuta al crear los datos. La web no depende de esta herramienta en runtime.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const meta = require('libphonenumber-js/metadata.min.json');
const pkgVersion = require('libphonenumber-js/package.json').version;

// Países de América, China y Europa (sin territorios dependientes salvo los que tienen código propio).
const REGIONS = {
  america: 'AG AR BB BO BR BS BZ CA CL CO CR CU DM DO EC GD GT GY HN HT JM KN LC MX NI PA PE PY SR SV TT US UY VC VE',
  china: 'CN HK MO TW',
  europa: 'AL AD AT BY BE BA BG HR CY CZ DK EE FI FR DE GR HU IS IE IT XK LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB VA TR',
};

const names = new Intl.DisplayNames(['es'], { type: 'region' });
const seen = new Set();
const countries = [];

for (const [region, list] of Object.entries(REGIONS)) {
  for (const code of list.split(' ')) {
    if (seen.has(code)) continue;
    seen.add(code);
    const [dial, , nationalPattern, lengths, rawFormats, nationalPrefix, , parseRe, parseRepl] = meta.countries[code];
    const formats = Array.isArray(rawFormats) ? rawFormats : [];
    countries.push({
      code,
      name: names.of(code) || code,
      region,
      dial,
      pattern: nationalPattern,
      lengths,
      prefix: typeof nationalPrefix === 'string' ? nationalPrefix : '',
      // Regla de libphonenumber para quitar el prefijo al interpretar un número nacional.
      parse: typeof parseRe === 'string' ? parseRe : '',
      parseReplace: typeof parseRepl === 'string' ? parseRepl : '',
      // Solo lo necesario para dar formato: patrón, plantilla, último patrón de prefijos y regla de paréntesis.
      formats: formats.map(([pattern, replacement, leading, rule]) => [
        pattern,
        replacement,
        Array.isArray(leading) && leading.length ? leading[leading.length - 1] : '',
        typeof rule === 'string' ? rule : '',
      ]),
    });
  }
}

countries.sort((a, b) => a.name.localeCompare(b.name, 'es'));

const out = {
  generated_by: 'scripts/generate-countries.mjs',
  source: 'google/libphonenumber (Apache-2.0) vía libphonenumber-js ' + pkgVersion + ' (MIT)',
  countries,
};
const json = JSON.stringify(out);
writeFileSync(join(root, 'data/phone-countries.json'), json + '\n');
writeFileSync(join(root, 'data/phone-countries.js'), '/* Generado por scripts/generate-countries.mjs. No editar a mano. */\nwindow.PHONE_COUNTRIES = ' + json + ';\n');
console.log(`${countries.length} países, ${json.length} bytes sin comprimir`);
