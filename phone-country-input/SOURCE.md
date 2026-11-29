# Origen

- Fecha de creación: 29/11/2026.
- Metadatos: libphonenumber-js 1.13.17 (npm, MIT), que incluye los metadatos de google/libphonenumber (Apache-2.0).
- Generador: `scripts/generate-countries.mjs`. Lista de países: en ese mismo archivo, `REGIONS`.
- Pruebas: `tests/test.mjs` (compara con libphonenumber-js 1.13.17, `libphonenumber-js/max`).
- Verificado: licencia de google/libphonenumber (Apache 2.0, LICENSE de la rama master) y de libphonenumber-js (MIT, LICENSE del paquete 1.13.17).

- Banderas: flag-icons (npm, MIT), carpeta `flags/4x3`, solo los 86 países de la lista. Fecha de copia: 29/11/2026.
- Versión de la librería: 1.1.0 (selector con bandera en un solo campo). Pruebas en Chromium (escritorio y 390 px).
- Versión 1.1.1: prefijo de análisis de libphonenumber (campo `parse`) y países preferidos (`preferred`).
