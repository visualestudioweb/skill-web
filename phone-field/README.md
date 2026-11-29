# phone-field

Campo de teléfono con selector de país (bandera, prefijo, formato y validación por país).

Sin geolocalización, sin CDN y sin cargas de terceros: todo se sirve desde esta carpeta. Funciona abriendo el HTML directamente o por http (Laragon y Hostinger).

Base: intl-tel-input 24.6.0 adaptada (ver `NOTICE.md`, `SOURCE.md` y `LICENSE`).

## Archivos

- `js/phone-field-utils.js`: formato y validación (metadatos de libphonenumber). Va antes que `phone-field.js`.
- `js/phone-field.js`: el selector (global `window.PhoneField`).
- `css/phone-field.css`: estilos, con modo oscuro automático.
- `img/`: banderas y globo en WebP.
- `example.html`: ejemplo de uso.
- `php/phone-validator.php` y `php/data/phone-countries.json`: validación en el servidor. Los datos vienen de libphonenumber (Apache-2.0) y libphonenumber-js (MIT); licencias en `php/data/` y detalle en `NOTICE.md`.

## Cómo usarla en una web nueva

1. Copiar la carpeta `phone-field/` dentro de la web, tal cual (por ejemplo, `assets/phone-field/`). No cambiar los nombres de los archivos.
2. En la página, poner el CSS en el `<head>` y los dos scripts antes de `</body>`, en este orden:

```html
<link rel="stylesheet" href="assets/phone-field/css/phone-field.css">
<input id="phone" type="tel" name="telefono" autocomplete="tel">
<script src="assets/phone-field/js/phone-field-utils.js"></script>
<script src="assets/phone-field/js/phone-field.js"></script>
<script>
  const phone = window.PhoneField(document.getElementById('phone'), {
    initialCountry: 'br',
    countryOrder: ['br', 'us', 'es'],   // países que aparecen primero
    onlyCountries: ['br', 'us', 'es'],  // países disponibles (códigos ISO en minúsculas)
    separateDialCode: true,
    strictMode: true,
    nationalMode: false,
    loadUtilsOnInit: () => Promise.resolve({ default: window.PhoneFieldUtils }),
  });
</script>
```

3. Antes de enviar el formulario, comprobar `phone.isValidNumber()`. Para guardar el número, usar `phone.getNumber()` (formato internacional E.164).
4. En el servidor (PHP 8.3), volver a validar el número. El JavaScript no basta. El validador está en `php/phone-validator.php` y usa `php/data/phone-countries.json`:

```php
require __DIR__ . '/assets/phone-field/php/phone-validator.php';
$v = new PhoneCountryValidator(__DIR__ . '/assets/phone-field/php/data/phone-countries.json');
$r = $v->check($_POST['pais'] ?? '', $_POST['telefono'] ?? ''); // null si no es válido
if ($r === null) { /* rechazar */ }
$e164 = $r['e164']; // p. ej. +5511912345678
```

El formulario también debe enviar el país. Añade `<input type="hidden" name="pais" id="pais">` y, antes de enviar, rellénalo con `document.getElementById('pais').value = phone.getSelectedCountryData().iso2.toUpperCase();`.

## Opciones que importan

- `initialCountry`: país seleccionado al cargar (código ISO en minúsculas).
- `countryOrder`: países que aparecen al principio de la lista.
- `onlyCountries`: lista de países disponibles. Ponerla siempre con los países que vende la web.
- `i18n`: textos de la interfaz (buscador y aria). Por defecto en inglés.

`loadUtilsOnInit` debe ser una función que devuelva una promesa con el módulo de utilidades. No acepta URL.

## Límites conocidos

- La validación comprueba que el número sea posible y válido según el tipo de número del país. No confirma que exista ni que esté activo.
- La lista interna tiene 244 países; `onlyCountries` solo limita cuáles se muestran.
- Las clases CSS mantienen el prefijo `iti__`.
- Probado en Chromium, abriendo el archivo directamente y por http. Falta probar en Firefox y Safari.

## Pruebas

Abrir `example.html` directamente o con un servidor local (por ejemplo, `python3 -m http.server 8765` dentro de esta carpeta) y visitar `http://localhost:8765/example.html`.
