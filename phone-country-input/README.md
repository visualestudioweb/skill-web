# phone-country-input

Selector de país y campo de teléfono para formularios. Sin dependencias en la web, sin servicios de terceros, sin geolocalización.

- El usuario elige el país en un desplegable. El campo aplica el formato de ese país y valida el número.
- Funciona en el navegador (`src/phone-country-input.js`) y se valida de nuevo en PHP (`src/phone-validator.php`).
- Cubre 86 países: América, China (incluidos Hong Kong, Macao y Taiwán) y Europa.

## Uso en la web

Copia `data/phone-countries.js`, `src/phone-country-input.js`, `src/phone-country-input.css` y la carpeta `flags/` al proyecto. Para el servidor, copia `src/phone-validator.php` y `data/phone-countries.json`.

```html
<link rel="stylesheet" href="css/phone-country-input.css">
<label for="phone">Teléfono</label>
<input id="phone" type="tel" name="phone">
<p id="phone-feedback" role="alert"></p>

<script src="js/phone-countries.js"></script>
<script src="js/phone-country-input.js"></script>
<script>
  var phone = new PhoneCountryInput({
    phoneInput: document.getElementById('phone'),
    feedback: document.getElementById('phone-feedback'),
    defaultCountry: 'BR',
    flagsPath: 'img/flags/',            // carpeta con los SVG de banderas
    preferred: ['BR', 'US', 'ES'],      // países que aparecen arriba de la lista
    messages: { invalid: 'Número inválido para el país seleccionado.' }
  });
</script>
```

La librería crea el desplegable de país con bandera y prefijo dentro del mismo campo. Envía el código del país en un campo oculto `country` (por ejemplo `BR`), que el servidor valida con `PhoneCountryValidator`.

- `phone.validate()` devuelve `true` o `false` y marca el campo con `.is-valid` o `.is-invalid`.
- `phone.getE164()` devuelve el número como `+5511912345678`, o cadena vacía si no es válido.
- `phone.setCountry('ES')` cambia de país.
- El evento `phone-country:change` se emite en el campo cuando cambia el país.

En el servidor:

```php
require __DIR__ . '/src/phone-validator.php';
$v = new PhoneCountryValidator(__DIR__ . '/data/phone-countries.json');
$r = $v->check($_POST['country'] ?? '', $_POST['phone'] ?? '');
if ($r === null) { /* número no válido: responder error */ }
$e164 = $r['e164'];
```

## Qué valida y qué no

- **Valida:** que el número tenga una longitud posible para el país y encaje con el patrón nacional de ese país.
- **Acepta el prefijo troncal** (el `0` de Brasil, por ejemplo) y el código de país pegado al principio.
- **No valida el tipo** (móvil o fijo). Por eso acepta algunos números que una validación por tipo rechazaría. Ver `tests/` para las cifras.
- **En +1 (Norteamérica y Caribe)** es más estricto que la librería original: solo acepta el patrón de cada país.
- Con números nacionales que empiezan por 0 hay casos raros (en las pruebas, 1 de cada ~16.000 números aleatorios de Bielorrusia) en los que libphonenumber acepta algo que aquí no. Es un límite conocido.
- El formato visual solo se aplica cuando el número coincide con un patrón completo. Mientras se escribe se muestran solo los dígitos.

## Países preferidos

La opción `preferred` pone esos países arriba de la lista, en el orden dado. El resto sigue en orden alfabético.

## Banderas

`flags/` tiene un SVG por país (flag-icons, MIT). Se cargan solo cuando se muestran. Si no quieres archivos, pasa `flagUrl: function (code) { return '...'; }` para usar otra fuente local, por ejemplo data URIs.

## Datos

`data/phone-countries.js` y `data/phone-countries.json` se generan con:

```bash
npm install          # solo para generar datos y tests
npm run generate     # regenera los datos
npm test             # pruebas y comparación con libphonenumber-js
```

Los datos salen de los metadatos de libphonenumber (Google, Apache-2.0), empaquetados en libphonenumber-js (MIT). Ver `NOTICE.md` y `SOURCE.md`.

Para cambiar un país o un formato: edita la lista de países en `scripts/generate-countries.mjs` o actualiza la versión de libphonenumber-js, ejecuta `npm run generate` y `npm test`. No edites los archivos `data/` a mano.

## Tamaño

`data/phone-countries.js` ocupa unos 34 KB sin comprimir y unos 7 KB comprimido (medido el 29/11/2026). Solo es un archivo local, cargado con la web.

## Limitaciones

- La máscara se actualiza al escribir y puede mover el cursor si se edita en medio del número.
- El desplegable muestra el nombre en español. Si la web es multilingüe, cambia la tabla de países.
- Los planes de numeración cambian. Revisa la tabla cada cierto tiempo.
