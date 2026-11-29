# phone-field

Campo de teléfono con selector de país (bandera, prefijo y formato por país) y validación del número según el país elegido.

Sin geolocalización, sin CDN y sin cargas de terceros: todo se sirve desde esta carpeta.

Base: intl-tel-input 24.6.0 adaptada (ver `NOTICE.md`, `SOURCE.md` y `LICENSE`).

## Archivos

- `js/phone-field.js`: el selector (global `window.PhoneField`).
- `js/phone-field-utils.js`: formato y validación (metadatos de libphonenumber). Se carga como módulo ES.
- `css/phone-field.css`: estilos.
- `img/`: banderas y globo en WebP.
- `example.html`: ejemplo de uso.

## Uso

```html
<link rel="stylesheet" href="css/phone-field.css">
<input id="phone" type="tel" name="phone">
<script src="js/phone-field.js"></script>
<script type="module">
  import utils from './js/phone-field-utils.js';
  const phone = window.PhoneField(document.getElementById('phone'), {
    initialCountry: 'br',
    countryOrder: ['br', 'us', 'es'],   // países que aparecen primero
    onlyCountries: ['br', 'us', 'es'],  // lista de países disponibles (códigos ISO en minúsculas)
    separateDialCode: true,
    strictMode: true,
    nationalMode: false,
    loadUtilsOnInit: () => Promise.resolve({ default: utils }),
  });
  phone.isValidNumber(); // true / false según el país elegido
  phone.getNumber();     // número en formato internacional (E.164)
</script>
```

## Opciones que importan

- `initialCountry`: país seleccionado al cargar (código ISO en minúsculas).
- `countryOrder`: países que aparecen al principio de la lista.
- `onlyCountries`: limita la lista. Para el formulario de Vértice, los países que se quieran ofrecer.
- `i18n`: textos de la interfaz (buscador, aria).

`loadUtilsOnInit` debe ser una función que devuelva una promesa con el módulo de utilidades. No acepta URL.

## Límites conocidos

- La validación comprueba que el número sea posible y válido según el tipo de número del país. No confirma que el número exista ni que esté activo.
- La lista interna tiene 244 países; `onlyCountries` solo limita cuáles se muestran.
- Las clases CSS mantienen el prefijo `iti__`.
- Probado solo en Chromium (headless). Falta probar en Firefox y Safari.

## Pruebas

Abrir `example.html` con un servidor local (por ejemplo `python3 -m http.server 8765` dentro de esta carpeta) y visitar `http://localhost:8765/example.html`.
