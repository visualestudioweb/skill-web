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
4. En el servidor (PHP), volver a validar el número con el país que llega en el formulario. Para eso, usar el validador de la regla de seguridad del proyecto, no el JavaScript solo.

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
