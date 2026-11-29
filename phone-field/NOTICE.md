# Aviso de origen y cambios

Esta carpeta es una versión adaptada de **intl-tel-input 24.6.0**, publicada bajo licencia MIT.
La licencia MIT exige conservar el aviso de copyright original; por eso el archivo `LICENSE` se mantiene tal cual.

## Qué se ha cambiado

- Eliminada la geolocalización por IP (`geoIpLookup` y la detección automática de país). El país inicial es el que indica la página.
- Eliminada la carga de las utilidades desde una URL (`utilsScript` y cualquier carga por cadena). Las utilidades se pasan como función (`loadUtilsOnInit`) y se sirven desde esta misma carpeta.
- Renombrado el global `intlTelInput` a `PhoneField`, y el atributo `data-intl-tel-input-id` a `data-phone-field-id`.
- Eliminados los comentarios de ruta de código fuente y la lista de idiomas adicionales.
- Renombrado el global interno de las utilidades (`intlTelInputUtilsTemp` a `phoneFieldUtilsTemp`).
- Copiadas las imágenes de banderas y el globo, y el CSS sin cambios de estilo.

## Qué no se ha cambiado

- La lógica de formato y validación de números (libphonenumber, metadatos incluidos en las utilidades).
- Los 244 países de la lista interna (se limitan en uso con `onlyCountries`).
- El prefijo de clases CSS `iti__`.

## Dónde está el original

El paquete original sin cambios se puede descargar de npm (`intl-tel-input@24.6.0`) y su integridad está en `SOURCE.md`.

## Datos del validador PHP

`php/data/phone-countries.json` no viene de intl-tel-input. Son datos derivados de:

1. **libphonenumber** (Google), licencia Apache License 2.0. Texto completo en [`php/data/LICENSE-Apache-2.0.txt`](./php/data/LICENSE-Apache-2.0.txt). Fuente: https://github.com/google/libphonenumber
2. **libphonenumber-js 1.13.17** (@catamphetamine), licencia MIT, Copyright (c) 2016 @catamphetamine. Se usó para leer los metadatos de (1) al generar el JSON. Texto de la licencia en [`php/data/LICENSE-libphonenumber-js.txt`](./php/data/LICENSE-libphonenumber-js.txt). Fuente: https://gitlab.com/catamphetamine/libphonenumber-js

El JSON es una transformación de esos metadatos (patrones, longitudes y prefijos por país). El script que lo generó (`scripts/generate-countries.mjs`) ya no está en el repositorio; se conserva en el historial, commit `0fd4d6e`.
