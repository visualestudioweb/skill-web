// Pruebas: casos fijos y comparación con libphonenumber-js (solo para tests).
// Mide dos cosas: que no rechacemos números que libphonenumber acepta (falsos negativos),
// y cuántos números aceptamos que libphonenumber rechaza por tipo (esperado: validación general).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const require = createRequire(import.meta.url);

globalThis.window = globalThis;
new Function(readFileSync(join(root, 'src/phone-country-input.js'), 'utf8'))();
const core = globalThis.PhoneCountryInput.core;
const data = JSON.parse(readFileSync(join(root, 'data/phone-countries.json'), 'utf8'));
const db = core.compile(data);
const C = (code) => db.byCode[code];
const check = (code, raw) => {
  const c = C(code);
  const national = core.nationalDigits(c, raw);
  return { valid: core.isValid(c, national), e164: core.toE164(c, national) };
};

// 1. Casos fijos
assert.deepEqual(check('BR', '(11) 91234-5678'), { valid: true, e164: '+5511912345678' });
assert.deepEqual(check('BR', '011 91234-5678'), { valid: true, e164: '+5511912345678' }, 'prefijo troncal 0');
assert.equal(check('BR', '123').valid, false);
assert.deepEqual(check('ES', '612 345 678'), { valid: true, e164: '+34612345678' });
assert.equal(check('ES', '12345').valid, false);
assert.deepEqual(check('US', '(415) 555-2671'), { valid: true, e164: '+14155552671' });
assert.deepEqual(check('CN', '13800138000'), { valid: true, e164: '+8613800138000' });
assert.equal(core.format(C('BR'), '11912345678'), '(11) 91234-5678');
assert.equal(core.format(C('US'), '4155552671'), '(415) 555-2671');
console.log('casos fijos: ok');

// 2. Comparación con libphonenumber-js (metadatos completos)
const lib = require('libphonenumber-js/max');
let falseNeg = 0, nanpStricter = 0, extraAccepted = 0, total = 0, skippedOther = 0;
const examples = { falseNeg: [], extra: [] };
const rnd = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');
for (const c of data.countries) {
  for (let i = 0; i < 200; i++) {
    const len = c.lengths[i % c.lengths.length];
    const national = rnd(len);
    // Comparamos por país (número nacional), porque el código +1 es compartido por varios países.
    const ours = core.isValid(C(c.code), core.nationalDigits(C(c.code), national));
    // Si libphonenumber reinterpreta el número como de otro país (empieza por otro código), no se compara.
    let parsed = null;
    try { parsed = lib.parsePhoneNumber(national, c.code); } catch (e) { parsed = null; }
    if (parsed && parsed.country && parsed.country !== c.code) { skippedOther++; continue; }
    const theirs = lib.isValidPhoneNumber(national, c.code);
    total++;
    // +1 (NANP) comparte metadatos entre países: libphonenumber acepta números de otros países de +1.
    // Nosotros validamos el patrón de cada país, por eso somos más estrictos ahí.
    // Códigos compartidos (ej. +39 para Italia y Ciudad del Vaticano): aceptado si vale para cualquiera.
    const shared = data.countries.some((o) => o.dial === c.dial && core.isValid(C(o.code), core.nationalDigits(C(o.code), national)));
    if (theirs && !ours && c.dial === '1') { nanpStricter++; continue; }
    if (theirs && !shared) { falseNeg++; if (examples.falseNeg.length < 5) examples.falseNeg.push(c.code + ' ' + national); }
    if (ours && !theirs) { extraAccepted++; if (examples.extra.length < 3) examples.extra.push(c.code + ' ' + national); }
  }
}
console.log(`comparación: ${total} números (${skippedOther} reinterpretados por libphonenumber como otro país), falsos negativos (fuera de +1): ${falseNeg}, más estrictos en +1: ${nanpStricter}, aceptados de más por tipo: ${extraAccepted}`);
if (examples.falseNeg.length) console.log('ejemplos falsos negativos:', examples.falseNeg);
if (examples.extra.length) console.log('ejemplos aceptados de más:', examples.extra);
// Tolerancia: números aleatorios que libphonenumber acepta con un 0 inicial que no es prefijo del país.
// Se miden en cada prueba; el límite es 0,1 % del total.
assert.ok(falseNeg / total < 0.001, 'demasiados números válidos rechazados: ' + falseNeg);
console.log('pruebas: ok');
