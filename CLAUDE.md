# Reglas generales de mis webs

Estas reglas valen para todas las webs dentro de `C:\laragon\www`. Lo específico de cada web (cliente, dirección de arte) va en el `CLAUDE.md` de su propia carpeta.

## 1. Cómo trabajamos
- Una tarea a la vez.
- Preguntar antes de entregar código.
- Citar las fuentes de cualquier información sacada de internet.
- No dar la razón si el usuario se equivoca: decirlo y explicar por qué.
- Dar siempre la mejor sugerencia cuando se pide algo.

## 2. Seguridad (no negociable)
- Validar y sanear todos los datos en el servidor.
- PDO con sentencias preparadas; usuario de BD con los mínimos permisos.
- Escapar la salida (`htmlspecialchars`) y usar Content Security Policy (CSP).
- Token CSRF en todo formulario que modifique datos.
- Limitar intentos en login, registro y formularios.
- Contraseñas con `password_hash` / `password_verify`.
- Cookies `HttpOnly`, `Secure` y `SameSite`; regenerar el ID de sesión al iniciar sesión.
- Secretos fuera de la carpeta pública o en variables de entorno.
- Subidas de archivos con lista blanca de tipos y renombrado.
- Sin errores visibles en producción; logs privados.
- HTTPS con redirección, HSTS y cabeceras de seguridad básicas.
- Dependencias actualizadas y copias de la BD probadas.
- Pasar un checklist de seguridad antes de subir cada web.

## 3. Código y entorno
- Stack: HTML5, CSS3, JavaScript y PHP 8.3 con MySQL. Sin frameworks ni page builders salvo que se pida.
- Solo el código necesario, optimizado para carga, seguridad y mantenimiento.
- Compatible con Hostinger: rutas relativas y solo extensiones de PHP que ofrece Hostinger.
- Antes de subir: probar en Laragon y entregar la lista de archivos de producción y la de los que se quedan fuera.
- Configuración sensible separada y nunca subida al servidor ni al repositorio.
- Local: MySQL de Laragon, correos de prueba en Mailpit (SMTP 1025, interfaz 8025) y reCAPTCHA de desarrollo con `localhost` registrado.
- Producción (Hostinger): claves reales, SMTP real y base de datos de Hostinger.

## 4. Ancho, márgenes y responsive
- Margen lateral claro siempre.
- Ancho completo en pantallas grandes solo si el diseño lo admite (se define por proyecto y se prueba visualmente).
- Responsive pensado primero para celular.
- Ningún elemento tapado por error: ni por bugs, ni por mal diseño, ni por menús o banners que impidan leer o usar la web.
- Las superposiciones intencionales de un efecto se permiten si no bloquean el uso.

## 5. Fuentes y precarga
- Fuentes locales en `woff2`, máximo dos familias, con `font-display: swap`.
- `preload` solo de recursos críticos descubiertos tarde (fuentes declaradas en CSS, imagen de fondo de la primera pantalla). Precargar de más es contraproducente.
- El `preload` no bloquea el render: no ejecuta scripts ni aplica hojas de estilo.
- Preloader animado si el diseño lo permite, en paralelo con la carga, sin retrasar el contenido y retirado en cuanto la página está lista.
- Fuente: web.dev, Preload critical assets (https://web.dev/articles/preload-critical-assets).

## 6. Anti-plantilla
- Nada de hacer las cosas iguales por defecto.
- No centrar todo por defecto.
- No alternar fondos de color de forma mecánica.
- No repetir la misma cuadrícula de tarjetas.
- Sin clichés de IA: neones, degradados sin motivo, brillos detrás de títulos.
- La identidad sale de la dirección de arte de cada marca.
- Las animaciones responden al contexto de cada sección; no se anima por animar.

## 7. Referencias y animación
- Cada proyecto tiene sus propias referencias (Figma, links o imágenes).
- Awwwards es inspiración general de dirección creativa, nunca para copiar.
- Las guías de GSAP, Lottie y Three.js son técnica, no estilo. Están en el repositorio `visualestudioweb/skill-web` (carpetas `gsap-skills`, `motion-design-skill`, `emilkowalski-skills`); consultarlas ahí.
- La intensidad de la animación es libre y la decide cada proyecto.
- Lo fijo: no penalizar la web (medir la velocidad en móvil), animar con `transform` y `opacity`, y respetar `prefers-reduced-motion`.

## 8. Cookies y privacidad (criterio europeo como base)
- Por defecto, toda web con formulario lleva: aviso de privacidad (qué datos, para qué, cuánto tiempo se guardan, cómo pedir el borrado), casilla de consentimiento sin marcar, aviso legal y contacto.
- Cookies técnicas (sesión, CSRF) sin banner.
- Si hay analítica o píxeles (Google Analytics, Tag Manager, Meta pixel, Google Ads): banner con Aceptar y Rechazar al mismo nivel, y esos scripts se cargan solo tras aceptar. Actualizar el aviso.
- Si hay publicidad que comparte datos: enlace "No vender ni compartir" y respetar Global Privacy Control.
- reCAPTCHA se menciona en el aviso de privacidad.

## 9. SEO técnico
- `sitemap.xml` con todas las páginas públicas (sin privadas ni administración), generado automáticamente.
- `robots.txt` en la raíz del dominio, con la ruta del sitemap en URL completa.
- `llms.txt` como complemento (no es un estándar de buscadores).
- Ninguno de estos archivos incluye rutas internas, claves ni datos de clientes.

## 10. Dirección de arte por proyecto
- Antes de maquetar, definir juntos: concepto (idea central en una frase), tono, referencias (2 a 3), tipografía y color (según regla 5, paleta corta) y movimiento (según regla 7).
- Cada proyecto empieza en blanco y la dirección se aprueba antes de programar.

---

Estas reglas se pueden ajustar; cuando cambien, actualizar este archivo.
