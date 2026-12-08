---
name: gsap-patterns-ernesto
description: Patrones y trampas de GSAP (ScrollTrigger, Flip, SplitText, matchMedia) ya probados en webs de Ernesto. Úsalo antes de construir cualquier animación con GSAP, junto a las guías oficiales de gsap-skills/.
---

# GSAP: patrones y trampas probados (obra propia)

Complementa las guías oficiales de esta carpeta (gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-plugins, gsap-performance…); no las sustituye. Nació del prototipo "Alba Terra" (2026-12-08), donde la primera versión tuvo errores por no leer todas las guías antes de construir.

## Antes de escribir código
1. Lee COMPLETAS las guías de `skills/*` de esta carpeta (core, timeline, scrolltrigger, plugins, performance, utils), más `motion-design-skill` y `emilkowalski-skills`.
2. Lee el `CLAUDE.md` de `visualestudioweb/archivos` (reglas 4, 5, 6, 9, 11, 12 y 15).
3. GSAP y plugins locales: `npm i gsap` (todos los plugins son gratis, incluido SplitText), copiados a `js/vendor/`. Sin CDN. Fuentes woff2 locales.

## Reglas de código
- Un solo `gsap.matchMedia()` con condiciones `isDesktop / isMobile / reduceMotion`. Con `reduceMotion` no hay animación (los cambios de estado ocurren con duración 0). En móvil: sin pin ni scrub, solo fundidos cortos.
- Animar `transform` y opacidad (`autoAlpha`). Evitar `clip-path`, `width`, `top`, salvo que el diseño lo pida y se mida en móvil. Flip anima width/height por naturaleza: aceptado, con `scale:false` si hay `border-radius`, para que el borde no se deforme.
- ScrollTrigger solo en tweens o timelines de nivel superior, creados en orden de página; los que dependen de un pin se crean después de él. `scrub` o `toggleActions`, nunca ambos. Tarjetas con `ScrollTrigger.batch`.
- SplitText: esperar `document.fonts.ready`; `autoSplit: true` y que `onSplit` devuelva la animación (si no, se duplican). La máscara (`mask: 'lines'`) recorta las letras que bajan (g, y, p): usar `linesClass` y en CSS `padding-block-end` con el mismo margen negativo.
- Imágenes con ancho y alto declarados, para que no se desajusten los triggers.

## Patrón: un elemento que viaja entre secciones (Flip)
Código de referencia: `ejemplo-arco-flip/main.js`.
- Un solo elemento y un hueco `[data-slot]` de tamaño fijo por sección.
- Un ScrollTrigger por sección con solo `start` (`top 80%`): `onEnter` mueve al hueco de esa sección y `onLeaveBack` al de la anterior. NO usar `end` ni `onEnterBack`: con secciones con pin los rangos no coinciden y al subir todo llega tarde.
- Mover el elemento ANTES de que empiece la animación de texto de la sección (start temprano y un respiro al inicio del scrub).
- Durante el vuelo, `z-index` alto con clase temporal (`is-flying`) para que no pase por detrás de las tarjetas; al terminar vuelve a su capa.
- Sincronizar sin animar en el evento `refresh` de ScrollTrigger (recarga a mitad de página).

## Verificación
- Primera pantalla con título, subtítulo y botón completos en 1200x730, 1366x768, 1440x900, 1920x1080 y 390x844 (tamaño del título con `min(cqw, svh)`).
- Probar scroll hacia abajo Y hacia arriba, y recarga a mitad de página, comprobando en cada tramo en qué hueco está el elemento viajero.
- Probar también en la vista publicada y con una ventana pequeña (~800x430), porque Ernesto la revisa así.
- Errores de fluidez: Ernesto graba un video; se parte en fotogramas con ffmpeg (1 por segundo), se avisa de que solo se vieron fotogramas y se pregunta en qué segundo falla.
- Cero errores de consola y de red. Por `file://` las fuentes con `crossorigin` fallan: probar por http (Laragon).
