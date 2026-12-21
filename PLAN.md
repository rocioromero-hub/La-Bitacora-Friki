# Plan de trabajo

Cada agente registra en su sección el objetivo, los pasos previstos, los archivos implicados y las dependencias de su trabajo. Actualiza el plan si cambia el alcance; conserva las entradas de los demás agentes.

Antes de empezar, lee también `TASK.md`. Registra allí tus tareas con su estado y actualízalas al avanzar. Si se delega trabajo, cada agente registra sus propias tareas; la coordinación y las dependencias se anotan por separado. Los agentes coordinadores deben secuenciar las escrituras compartidas para evitar conflictos y releer los archivos antes de modificarlos.

Si el usuario prohíbe modificar archivos, no actualices estos documentos: comunica el plan y las tareas en la respuesta.

## Emma

- **Objetivo:** añadir el favicon local y retirar únicamente el logo/planeta de la cabecera de `code (1).html`.
- **Pasos:** verificar el recurso local, insertar el enlace favicon en `<head>`, eliminar el bloque visual del planeta y conservar el enlace y el texto BITÁCORA FRIKI.
- **Archivos:** `code (1).html`.
- **Dependencias:** favicon local `assets/favicon/retro-cassette.svg`.
- **Estado:** completado; favicon local enlazado, logo/planeta retirado y estructura de cabecera comprobada.

- **Nueva tarea:** diseñar las cintas VHS y conservar las portadas reales registradas.
- **Pasos:** revisar los recursos existentes, buscar un diseño VHS compatible, aplicar cajas VHS con las imágenes registradas y verificar 35 cintas.
- **Archivos:** `blockbuster.html`.
- **Dependencias:** portadas existentes en el archivo actual.
- **Estado:** completado; diseño VHS aplicado con las portadas registradas.

- **Nueva tarea:** analizar la imagen de referencia del pop-up guestbook y especificar el pop-up de ficha/registro de cintas.
- **Pasos:** inspeccionar `blockbuster.html`, `styles.css`, `index.html` y `assets/`; comprobar el estado del `#vhsModal` oculto, las 35 tarjetas activas y los 14 registros legacy; definir un `<dialog>` único con modos `detail` y `register`, estructura HTML accesible, clases BEM, hooks, textos, formulario, persistencia en `localStorage`, integración de cintas nuevas y reparto secuencial Timmy → Pedro → Maria.
- **Archivos:** `blockbuster.html`, `styles.css`, `blockbuster.js` (propuesta); sin modificaciones de código en este análisis.
- **Dependencias:** ninguno; imagen de referencia descrita por el usuario y código existente.
- **Estado:** completado; especificación entregada al coordinador (35/35 carátulas con metadatos legacy resueltos; sin cambios de archivos de código).

- **Nueva tarea:** revisar la coherencia del `<dialog id="vhsModal">` ya insertado por Timmy y cerrar el contrato de implementación para Pedro (CSS) y Maria (JS).
- **Pasos:** contrastar el diálogo con la referencia Poolsuite, detectar huecos que impiden el flujo (envío del formulario, botones por modo, panel de enlace compartido, estado de colección, regiones de estado), fijar selectores/estados CSS con valores concretos, definir responsabilidades JS por hook, esquema de `localStorage` y cambios mínimos de HTML.
- **Archivos:** `blockbuster.html` (solo lectura + parche propuesto), `styles.css` y `blockbuster.js` (contratos), `MEMORY.md`, `TASK.md`, `PLAN.md`.
- **Dependencias:** HTML de Timmy, metadatos de `#woodenCabinetLegacy` y API `window.BitacoraFrikiCovers`.
- **Estado:** completado; contrato entregado. Huecos detectados: formulario sin botón de envío ni de cancelación, botón de colección sin `aria-pressed` ni tratamiento por modo, ausencia de región de estado dentro del diálogo y `<img hidden>` que Tailwind preflight muestra por `img{display:block}`.

- **Nueva tarea:** definir la réplica del Blockbuster para La Libroteca y La Disquera.
- **Pasos:** reutilizar la estructura de estantería, ficha guestbook y alta; fijar 14 fichas legacy y 35 carátulas por página; adaptar textos, campos, formatos, IDs, claves de `localStorage` y paleta de acentos (oro para libros, magenta/cian para discos); indicar a Timmy el HTML y las portadas SVG, a Pedro el tema CSS y a Maria la adaptación del JS.
- **Archivos:** `libroteca.html`, `disquera.html`, `libroteca.js`, `disquera.js`, `styles.css`, `index.html`, `assets/covers/libroteca/`, `assets/covers/disquera/`.
- **Dependencias:** Blockbuster terminado y verificado; datos y portadas locales nuevas.
- **Estado:** completado; réplica definida, repartida y verificada. `libroteca.html` y `disquera.html` replican el Blockbuster con 14 fichas legacy y 35 carátulas por página, portadas SVG locales, claves `bitacoraFriki.libroteca.v1` / `bitacoraFriki.disquera.v1` y enlaces desde `index.html` y `blockbuster.html`; 29/29 + 29/29 pruebas funcionales y 6/6 + 6/6 de recarga superadas.

- **Nueva tarea:** buscar y verificar carátulas reales para La Libroteca y La Disquera, del mismo modo que en el Blockbuster.
- **Pasos:** extraer los 14 títulos canónicos de cada página; localizar en catálogos públicos sin clave (Open Library para libros; Cover Art Archive para discos, con MBID de release-group obtenidos de Wikidata) la edición/portada que corresponde a cada título y autor/artista; comprobar que cada URL https responde 200 con imagen real y dimensiones suficientes; entregar a Timmy/Maria la lista `OFFICIAL_COVER_URLS` con claves normalizadas y los hosts permitidos para el script inline y la API `window.BitacoraFrikiCovers`.
- **Archivos:** `libroteca.html`, `disquera.html` (solo lectura para el análisis); resultados en `TASK.md`, `PLAN.md` y `MEMORY.md`.
- **Dependencias:** conectividad a `openlibrary.org`, `covers.openlibrary.org`, `coverartarchive.org` y `api.deezer.com`; las portadas SVG locales existentes se conservan como respaldo offline.
- **Estado:** completado; 28/28 URLs verificadas (HTTP 200, `image/jpeg`, dimensiones reales) y confirmadas visualmente en hoja de contactos. Libros: `https://covers.openlibrary.org/b/id/<cover_i>-L.jpg?default=false` (Open Library, 14 ediciones en español salvo Snow Crash; host `covers.openlibrary.org`). Discos: `https://coverartarchive.org/release-group/<mbid>/front-500` (Cover Art Archive, 14 carátulas 500×500; host `coverartarchive.org`, redirige a nodos de Internet Archive). Se descartan MusicBrainz WS (503 en este entorno) y Deezer (CDN con 403). Lista entregada con claves normalizadas de los `aria-label`.

- **Nueva tarea:** analizar la imagen del televisor «MY 80s TV» y coordinar la sección Cinemanía (televisor + ventana de playlist).
- **Pasos:** describir la imagen (carcasa plateada, pantalla CRT a la izquierda, columna de mandos a la derecha, pegatina «MY 80s TV», botones y mano señaladora); decidir que Cinemanía pasa a ser una página propia `cinemania.html` enlazada desde la navegación de las cuatro páginas y desde la tarjeta «Cinemanía» de `index.html`; cerrar el contrato de DOM/IDs/estados para Timmy y Pedro y el contrato de datos y comportamiento para Maria; supervisar la integración y verificar el resultado.
- **Archivos:** `cinemania.html`, `cinemania.js`, `styles.css`, `index.html`, `blockbuster.html`, `libroteca.html`, `disquera.html`.
- **Dependencias:** ninguna externa; la imagen es solo referencia visual y el televisor se construye con HTML/CSS locales.
- **Estado:** completado; análisis de la imagen y contratos entregados y aplicados. `cinemania.html` cumple el contrato de 25 IDs (28 IDs únicos), los 14 títulos legacy por sección coinciden 1:1 con los `data-title` de las tres páginas y la verificación final suma 39/39 pruebas funcionales, 6/6 E2E de persistencia real, 18/18 comprobaciones de regresión y 5 capturas revisadas.

- **Nueva tarea:** buscar referencias visuales ochenteras/retro y perfilar el estilo de la web (estanterías holográficas más suaves e iconos 3D holográficos realistas en la pantalla principal) y coordinar con Pedro (CSS) y Maria (cursor retro con partículas).
- **Pasos:** revisar el estado visual actual de `index.html`, `styles.css`, `assets/retro-icons/` y las tres estanterías; buscar y verificar referencias de synthwave/80s, holografía suave Y2K e iconos 3D; redactar una guía de estilo breve con paleta, luz, materiales, grano y movimiento; diseñar los cuatro iconos 3D holográficos (VHS, tocadiscos, libros, TV CRT) y sustituir las miniaturas SVG de `index.html`; definir el contrato CSS para Pedro (bloque de estanterías holográficas suavizado, tarjetas de la portada y canvas del cursor) y el contrato JS para Maria (`cursor.js` con partículas retro, accesible y con movimiento reducido); supervisar la integración y verificar con capturas y pruebas headless.
- **Archivos:** `docs/estilo-ochentas-holografico.md`, `assets/retro-icons/3d/*`, `index.html`, `cursor.js`, `styles.css`, `blockbuster.html`, `disquera.html`, `libroteca.html`, `cinemania.html`, `TASK.md`, `PLAN.md`, `MEMORY.md`.
- **Dependencias:** ninguna externa para el CSS/JS; generador de imágenes local para los iconos 3D (sin recursos de terceros con licencia dudosa).
- **Estado:** completado; guía de estilo `docs/estilo-ochentas-holografico.md` (10 fuentes verificadas en esa tarea; 11 tras añadir la referencia del fondo synthwave), 4 iconos SVG 3D originales en `assets/retro-icons/3d/` integrados en `index.html` (el generador de imágenes falló con `Invalid credential` y se resolvió con SVG propios), estanterías suavizadas con irisado lento en `styles.css`, tarjetas de portada con halo/sombra/flotación y `cursor.js` con partículas neón suaves y API congelada en las cinco páginas. Verificado con `STATIC_FAIL=0`, capturas 1440×1000/390×844, pruebas del cursor 49/49 + 4/4 con movimiento reducido forzado y prueba de humo de las cinco páginas 24/24 con 0 errores de consola.

- **Nueva tarea:** buscar una imagen de fondo distinta inspirada en la referencia synthwave y coordinar con Pedro (estilos) y Maria (animación).
- **Pasos:** revisar la referencia de synthwave (atardecer rayado, horizonte de neón, montañas y rejilla en perspectiva) y el fondo actual `retro-neon-pattern.svg`; diseñar un paisaje SVG original `assets/backgrounds/synthwave-sunset.svg` con `preserveAspectRatio="xMidYMid slice"` y opacidades contenidas; integrar la capa fija en `styles.css` con variables `--scene-*` por sección (`body` y `body.page-libroteca`/`page-disquera`/`page-cinemania`) sin tapar contenido; animar solo la capa del paisaje con `synthwave-drift` y desactivarla con movimiento reducido; verificar con capturas en las cinco páginas (escritorio y móvil), animación en Chrome headless, `prefers-reduced-motion` y prueba de humo.
- **Archivos:** `assets/backgrounds/synthwave-sunset.svg` (nuevo), `styles.css`, `docs/estilo-ochentas-holografico.md`, `TASK.md`, `PLAN.md`, `MEMORY.md`.
- **Dependencias:** ninguna externa; sin cambios de HTML ni de JS (solo CSS y un recurso SVG local).
- **Fecha:** 21/12/2026.
- **Estado:** completado; `assets/backgrounds/synthwave-sunset.svg` (1600×1000, 13 643 B, XML válido, UTF-8 sin BOM, LF, `preserveAspectRatio="xMidYMid slice"`, sin recursos externos) sustituye al patrón `retro-neon-pattern.svg` (que se conserva como respaldo) como paisaje fijo bajo el contenido; referencia visual Wikimedia Commons `File:Synthwave.svg` (CC0, solo consulta) añadida a la guía junto con la sección 6 «Fondo synthwave». `styles.css` con `body::after` fijo (`z-index:-1`, `pointer-events:none`, velo + dos tintes + paisaje), variables `--scene-*` por sección, encuadre `cover` en pantallas verticales, `body` transparente en las estanterías para anular su `<style>` inline y `synthwave-drift` (42 s, alterna) anulada con movimiento reducido reutilizando el `!important` existente. Verificado con capturas 1440×1000/390×844/768×1024 de las cinco páginas, prueba de fondo 66/66 + 15/15 con movimiento reducido forzado, humo 24/24, cursor 49/49 + 4/4 y `STATIC_FAIL=0`; `styles.css` 4216/4216 CRLF, 557/557 llaves, 9 `!important` preexistentes (0 nuevos).

## Timmy

- **Objetivo:** adaptar `code.html` a la pantalla de inicio de la referencia retro neón.
- **Pasos:** reconstruir el documento HTML válido, aplicar la composición de cabecera, título, subtítulo y carrusel, conservar los recursos visuales de categorías y verificar la estructura.
- **Archivos:** `code.html`.
- **Dependencias:** referencia visual adjunta y recursos de imagen existentes.
- **Estado:** completado; estructura HTML comprobada.

- **Ajuste de cabecera:** eliminar la estrella SVG junto a «BITÁCORA FRIKI» y retirar sus estilos huérfanos.
- **Estado:** completado; cabecera comprobada.

- **Nueva tarea:** sustituir las miniaturas raster de las cuatro categorías por SVG 3D retro compatibles.
- **Pasos:** integrar los recursos 3D Fluency aprobados por Emma como SVG inline, conservar accesibilidad y comprobar la estructura.
- **Dependencias:** recursos exactos proporcionados por Emma.
- **Estado:** completado; cuatro SVG inline integrados y estructura HTML comprobada.

- **Nueva tarea:** retirar el bloque `<style>` de `code.html` y enlazar `styles.css`.
- **Pasos:** conservar el HTML, eliminar únicamente el bloque de estilos interno, añadir `<link rel="stylesheet" href="styles.css">` y verificar la estructura.
- **Dependencias:** Pedro debe crear `styles.css` con los estilos equivalentes.
- **Estado:** completado; migración comprobada y estilos internos ausentes.

- **Ajuste visual:** contenedor de miniaturas aumentado a 210px, `overflow: visible`, imagen limitada a 230px y centrada para evitar recortes.
- **Estado:** completado; ajuste CSS comprobado.

- **Ajuste de composición:** `home-hero` usa flexbox con centrado vertical y el showcase conserva separación superior.
- **Estado:** completado; centro vertical comprobado.

- **Nueva tarea:** integrar los cuatro SVG originales locales en las miniaturas de categorías.
- **Pasos:** sustituir los SVG inline de Icons8 por etiquetas `<img>` con recursos locales, actualizar los selectores relacionados en `styles.css` y verificar estructura y URLs.
- **Dependencias:** recursos locales exactos creados por Emma.
- **Estado:** completado; cuatro recursos locales integrados, selectores CSS actualizados y estructura comprobada.

- **Nueva tarea:** eliminar los dos botones de flechas del showcase.
- **Pasos:** retirar únicamente el botón anterior y el botón siguiente, conservar el showcase, la cuadrícula y los cuatro artículos, y verificar el balance HTML.
- **Dependencias:** ninguna.
- **Estado:** completado; ambos botones eliminados y estructura comprobada.

- **Nueva tarea:** eliminar las referencias externas a Google Fonts del `<head>`.
- **Pasos:** retirar únicamente los dos preconnect y el enlace CSS de Caprasimo/Silkscreen, conservar el enlace a `styles.css` y verificar referencias.
- **Dependencias:** ninguna.
- **Estado:** completado; referencias externas eliminadas y enlace local conservado.

- **Nueva tarea:** aplicar el estilo exacto de la cabecera de `index.html` a `code (1).html`.
- **Pasos:** reemplazar el header antiguo por las clases `home-header`, `home-header__inner`, `brand`, `main-nav`, `header-actions`, `search-button` y `login-button`; conservar el contenido de la página y verificar el balance HTML.
- **Archivos:** `code (1).html`.
- **Dependencias:** estilos de `styles.css` y estructura de `index.html`.
- **Estado:** completado; cabecera coincidente con el índice y estructura comprobada.

- **Nueva tarea:** integrar 35 cintas VHS retro ochenteras en la estantería activa de `code (1).html`, usando los títulos y las URLs de portadas registrados sin inventar recursos.
- **Pasos:** localizar el archivo solicitado, extraer los 35 pares `data-title`/URL, diseñar o seleccionar recursos VHS reutilizables con licencia clara, sustituir únicamente los divs `.vhs-cover-card` dentro de `#woodenCabinet`, conservar ids y filas, coordinar el acabado de madera con Pedro y verificar imágenes, balance HTML y cantidad.
- **Archivos:** `code (1).html`; recursos SVG locales si se crean.
- **Dependencias:** archivo `code (1).html` ausente en el directorio del proyecto; se requiere la ruta o archivo correcto.
- **Estado:** bloqueado; no existe `code (1).html` en el proyecto ni en `C:\Users\Nitropc\Downloads`.

- **Nueva tarea:** enlazar `blockbuster.html` con `index.html` en ambos sentidos.
- **Pasos:** convertir la tarjeta «El Blockbuster» de `index.html` en un enlace a `blockbuster.html`, actualizar el enlace de navegación «El Blockbuster» en `index.html`, apuntar la marca y «Inicio» de `blockbuster.html` a `index.html`, marcar «El Blockbuster» como sección activa y dirigir el resto de secciones a sus anclas de `index.html`; añadir foco visible al enlace de la tarjeta y verificar los destinos.
- **Archivos:** `index.html`, `blockbuster.html`, `styles.css`.
- **Dependencias:** estructura existente de ambas páginas y estilos de `styles.css`.
- **Estado:** completado; enlaces en ambos sentidos comprobados, anclas de `index.html` existentes, HTML balanceado y CSS con llaves equilibradas.

- **Nueva tarea:** construir el HTML del pop-up único de ficha/registro de cintas en `blockbuster.html`.
- **Pasos:** añadir `id="registerTapeBtn"`, `aria-haspopup="dialog"` y `aria-controls="vhsModal"` al botón «REGISTRAR CINTA»; retirar el `#vhsModal` oculto antiguo; insertar tras `<footer>` el `<dialog id="vhsModal">` con barra de título, portada, acciones, panel de enlace, ficha guestbook, formulario completo y `#vhsAppStatus`; convertir las 35 `.vhs-cover-card` activas de `div` a `button` conservando `aria-label`, `data-label` y `--cover`; enlazar `blockbuster.js` y verificar balance, IDs únicos y conteos.
- **Archivos:** `blockbuster.html`.
- **Dependencias:** especificación de Emma; estilos de Pedro y lógica de Maria para completar la verificación funcional.
- **Estado:** completado; botón, 35 botones de carátula, `<dialog>` completo con hook `#vhsModal`, `#vhsAppStatus` y `<script src="blockbuster.js" defer>` insertados; HTML balanceado y sin IDs duplicados. Verificación funcional pendiente de Pedro (CSS) y Maria (JS).

- **Nueva tarea:** crear las páginas `libroteca.html` y `disquera.html` replicando el Blockbuster.
- **Pasos:** reutilizar cabecera, estantería, `<dialog>` y hooks; generar 5 filas de 7 carátulas por página con 14 títulos únicos repetidos; crear 14 portadas SVG locales por página; insertar una estantería legacy oculta con los metadatos de las 14 fichas; adaptar textos, formulario, `aria-label`, `data-label` y `--cover`; enlazar el JS propio y actualizar la navegación y las tarjetas de `index.html` y `blockbuster.html`.
- **Archivos:** `libroteca.html`, `disquera.html`, `index.html`, `blockbuster.html`, `assets/covers/libroteca/`, `assets/covers/disquera/`.
- **Dependencias:** contrato de Emma, datos de los 14 libros/discos y estilos de Pedro.
- **Estado:** completado; `libroteca.html`, `disquera.html` y 14+14 portadas SVG locales creados, parches de texto aplicados (sinopsis, formatos, placeholders), HTML balanceado (427 tokens, 0 errores) y 0 IDs duplicados (61 IDs). Enlaces de `index.html` (nav y tarjetas) y de `blockbuster.html` (nav) actualizados a `libroteca.html` y `disquera.html` y verificados en navegador.

- **Nueva tarea:** integrar las carátulas reales verificadas por Emma en `libroteca.html` y `disquera.html`.
- **Pasos:** añadir antes de `<script src="libroteca.js|disquera.js" defer>` un script inline con el mismo patrón que `blockbuster.html`: `OFFICIAL_COVER_URLS` congelado con las 14 entradas de la página, `ALLOWED_COVER_HOSTS`, `normalizeTitle`, `resolveCoverUrl`, `applyCoverToTape`, `window.BitacoraFrikiCovers` congelado y `applyRegisteredCovers` en `DOMContentLoaded` sobre `#woodenCabinet .vhs-cover-card`; en `onload` aplicar la URL remota a `--cover` y `data-cover-status="resolved"`, y si falta carátula o falla la carga conservar el SVG local y marcar `data-cover-status="local"`. Verificar balance HTML, IDs únicos y ausencia de `!important` nuevos.
- **Archivos:** `libroteca.html`, `disquera.html`.
- **Dependencias:** lista verificada de Emma y ajustes de Pedro (CSS) y Maria (JS).
- **Estado:** completado; `libroteca.html` y `disquera.html` con script inline de carátulas verificadas (14+14 entradas congeladas, API `window.BitacoraFrikiCovers` congelada, respaldo `data-cover-status="local"` con el SVG local intacto), HTML balanceado (414 tokens, 0 errores) y 0 IDs duplicados (75 IDs) por página, 14/14 URLs https con host permitido, 35/35 tarjetas `resolved` con red y 35/35 `local` con los hosts bloqueados, 15/15 + 15/15 comprobaciones de la API y 11/11 + 11/11 de respaldo, 0 mensajes inesperados de consola.
- **Nueva tarea:** crear `cinemania.html` con el televisor CRT retro y la ventana de playlist.
- **Pasos:** crear la página con la cabecera común y `Cinemanía` activa (`aria-current="page"`), `body.page-cinemania`, bloque `<main class="cinemania-main">` con `h1` «CINEMANÍA» y rejilla de dos columnas: televisor `.retro-tv` (carcasa, pantalla y panel de mandos) y ventana de playlist `.tv-playlist.vhs-modal__window` con barra `.vhs-modal__titlebar` (icono, título `CINEMANÍA // PLAYLIST - ARCHIVO DE ENLACES`, líneas, botón de actualizar), cuerpo con resumen, lista `#playlistList`, estado vacío `#playlistEmpty`, región `aria-live` `#playlistStatus` y pie con el canal actual; usar exactamente los IDs del contrato de Emma; enlazar `cinemania.js` con `defer`; actualizar la navegación de `index.html`, `blockbuster.html`, `libroteca.html` y `disquera.html` a `cinemania.html` y convertir la tarjeta «Cinemanía» de `index.html` en enlace.
- **Archivos:** `cinemania.html`, `index.html`, `blockbuster.html`, `libroteca.html`, `disquera.html`.
- **Dependencias:** contrato de Emma, estilos de Pedro y JS de Maria.
- **Estado:** completado; `cinemania.html` creado (HTML balanceado, 222 tokens, 28 IDs únicos, 25/25 del contrato, 0 clases pop-up faltantes, sin Tailwind CDN, `cinemania.js` con `defer`, 0 handlers inline), navegación de las cuatro páginas existentes apuntando a `cinemania.html` con `aria-current="page"` y tarjeta `#cinemania` de `index.html` enlazada; regresión Blockbuster 6/6, `index.html` 4/4, La Libroteca 4/4 y La Disquera 4/4.

- **Nueva tarea:** eliminar el botón «Iniciar sesión» de la cabecera porque la bitácora pasa a ser pública.
- **Pasos:** retirar el enlace `<a class="login-button" href="#login">Iniciar sesión</a>` de `index.html`, `blockbuster.html`, `libroteca.html`, `disquera.html` y `cinemania.html`; conservar `.header-actions`, el botón de búsqueda, la marca y la navegación principal; no dejar referencias a `#login`; verificar balance HTML, ausencia del botón, aspecto de la cabecera en captura y regresiones.
- **Archivos:** `index.html`, `blockbuster.html`, `libroteca.html`, `disquera.html`, `cinemania.html`.
- **Dependencias:** ninguna; cambio solicitado directamente por el usuario.
- **Estado:** completado; enlace `<a class="login-button" href="#login">Iniciar sesión</a>` retirado de las cinco páginas (0 coincidencias de `login-button`/`#login`/«Iniciar sesión» en HTML, CSS y JS), `.header-actions` conserva el botón de búsqueda, HTML balanceado (110/750/412/412/220 tokens, 0 errores) y 0 IDs duplicados, capturas de cabecera revisadas a 1440×900 y 480px y pruebas de Cinemanía (12/12 + 27/27) y regresión (Blockbuster 6/6, `index.html` 4/4, La Libroteca 4/4, La Disquera 4/4) sin fallos.

- **Nueva tarea:** eliminar el botón de colección («AÑADIR A MI COLECCIÓN» / «AÑADIR A MI BIBLIOTECA») de las ventanas pop-up de ficha/registro.
- **Pasos:** retirar el `<button class="vhs-modal__action vhs-modal__action--collection" id="vhsModalCollectionBtn" …>` del bloque `.vhs-modal__actions` en `blockbuster.html`, `libroteca.html` y `disquera.html`; conservar el botón «AÑADIR LINK», el panel de enlace y el resto del `<dialog>`; comprobar HTML balanceado, IDs únicos, ausencia de restos y capturas de ficha y alta en las tres páginas.
- **Archivos:** `blockbuster.html`, `libroteca.html`, `disquera.html`.
- **Dependencias:** ninguna; cambio solicitado directamente por el usuario.
- **Estado:** completado; `#vhsModalCollectionBtn` retirado de `blockbuster.html`, `libroteca.html` y `disquera.html` (0 referencias a `collection` en las tres páginas) y `.vhs-modal__actions` conserva solo `#vhsModalLinkBtn`; HTML balanceado (744/406/406 tokens, 0 errores) y 0 IDs duplicados (74 IDs por página); capturas de ficha y alta revisadas sin el botón.

- **Nueva tarea:** vaciar las estanterías de las tres secciones, eliminar la pegatina de la TV en Cinemanía y añadir el buscador global.
- **Pasos:** retirar de `blockbuster.html`, `libroteca.html` y `disquera.html` las 35 `.vhs-cover-card` de `#woodenCabinet` y los 14 `.vhs-box-3d` de `#woodenCabinetLegacy` (conservando los contenedores, filas, estantes, cabecera, `#registerTapeBtn`, `<dialog>`, scripts inline y APIs); añadir el aviso `.vhs-empty-shelf` dentro de `#woodenCabinet`; eliminar el bloque `.retro-tv__sticker` de `cinemania.html`; insertar el `<dialog id="searchModal">` reutilizando la ventana de los pop-ups en las cinco páginas, marcar `.search-button` y enlazar `search.js` con `defer`.
- **Archivos:** `index.html`, `blockbuster.html`, `libroteca.html`, `disquera.html`, `cinemania.html`.
- **Dependencias:** ninguno.
- **Estado:** completado; `blockbuster.html`, `libroteca.html` y `disquera.html` sin `.vhs-cover-card` ni `.vhs-box-3d` estáticos (se conservan `#woodenCabinetLegacy` vacío, 5 filas y 5 estantes base) y con aviso `.vhs-empty-shelf` visible/centrado; `cinemania.html` sin pegatina `.retro-tv__sticker` (0 coincidencias de `sticker` en el repo) y TV intacta; `#searchModal`, `.search-button` y `search.js` en las cinco páginas; HTML balanceado y 0 IDs duplicados (14/68/68/68/36); pruebas `NF_TOTAL_FAIL=0`, funcionales 33/33 + 9/9, regresión 7/7 + 5/5 + 5/5 + 5/5, Cinemanía 12/12 + 27/27, carátulas 9/9 + 9/9 offline y online y E2E 6/6.

- **Nueva tarea:** añadir MANGA al formato de La Libroteca, actualizar los formatos de El Blockbuster y La Disquera a formatos actuales y crear el pop-up de bienvenida de `index.html`.
- **Pasos:** añadir `<option value="MANGA">MANGA</option>` en el `<select id="vhsFormFormat">` de `libroteca.html`; añadir `DVD`, `BLU-RAY`, `4K UHD` y `STREAMING` en `blockbuster.html` y `CD` y `STREAMING` en `disquera.html` conservando las opciones existentes (la validación de `*.js` lee las opciones del propio `<select>`); insertar `<dialog id="welcomeModal">` en `index.html` reutilizando `.vhs-modal__window`/`.vhs-modal__titlebar` con el texto exacto «¡Bienvenido a La Bitácora Friki! Una comunidad donde puedes guardar, reseñar y explorar las opiniones de otras personas con tus mismos gustos, todo en un mismo lugar.», botón de aceptar, botón ✕ y `<script src="welcome.js" defer>`.
- **Archivos:** `libroteca.html`, `blockbuster.html`, `disquera.html`, `index.html`.
- **Dependencias:** CSS de Pedro y `welcome.js` de Maria.
- **Estado:** completado; opciones `MANGA` en La Libroteca, `DVD`/`BLU-RAY`/`4K UHD`/`STREAMING` en El Blockbuster y `CD`/`STREAMING` en La Disquera añadidas conservando las existentes y el valor por defecto; `<dialog id="welcomeModal">` con el texto exacto, botones ENTRAR/✕, `aria-modal`/`aria-labelledby`/`aria-describedby` y `welcome.js` con `defer` en `index.html`. Verificado con `STATIC_FAIL=0`, `nf-runner` (alta real con MANGA/STREAMING/CD y búsqueda por formato, 27/27 ×3) y `pages-smoke-runner` (formato y bienvenida).

## Pedro

- **Objetivo:** extraer los estilos de `code.html` a `styles.css` sin cambios visuales.
- **Pasos:** copiar el bloque `<style>` actual a `styles.css`, conservar reglas y media queries, verificar que el CSS sea equivalente.
- **Archivos:** `styles.css`.
- **Dependencias:** lectura del bloque de estilos de `code.html`.
- **Estado:** completado; CSS extraído sin modificar valores ni selectores y comparado con el bloque original.

- **Nueva tarea:** eliminar únicamente los estilos de las flechas de carrusel.
- **Pasos:** retirar `.carousel-button`, sus estados hover/focus y el selector SVG; convertir `.showcase` a una sola columna y retirar el ajuste responsive de las flechas; verificar llaves CSS.
- **Archivos:** `styles.css`.
- **Dependencias:** estado actual de `styles.css`.
- **Estado:** completado; estilos de carrusel retirados y estructura CSS comprobada.

- **Nueva tarea:** integrar las fuentes locales Retro Lagoon y Retron 2000.

- **Nueva tarea:** integrar el favicon local y eliminar la estrella del título.
- **Pasos:** añadir el enlace al favicon local en `<head>`, retirar únicamente el SVG `hero-title__star` y verificar estructura y recursos.
- **Dependencias:** favicon local creado por Emma.
- **Estado:** completado; favicon integrado, estrella retirada y estructura comprobada.
- **Pasos:** añadir los dos `@font-face`, aplicar Retro Lagoon a los títulos y Retron 2000 al texto general, conservar el resto de estilos y verificar llaves y rutas locales.
- **Archivos:** `styles.css`.
- **Dependencias:** archivos locales de fuentes existentes.
- **Estado:** completado; fuentes locales integradas y rutas comprobadas.

- **Nueva tarea:** integrar el patrón local retro-neon en el fondo de `body`.
- **Pasos:** añadir el patrón como primera capa del fondo, configurar los cuatro tamaños de capa y conservar los tres degradados existentes; verificar llaves y ruta local.
- **Archivos:** `styles.css`.
- **Dependencias:** archivo local `assets/backgrounds/retro-neon-pattern.svg`.
- **Estado:** completado; patrón integrado y ruta comprobada.

- **Nueva tarea:** animar suavemente el patrón de fondo de `body`.
- **Pasos:** añadir `retro-pattern-drift` al fondo de `body`, crear el keyframe lineal continuo que desplaza solo la primera capa y conservar el tamaño de cuatro capas; verificar llaves y equivalencia 0%/100%.
- **Archivos:** `styles.css`.
- **Dependencias:** patrón local integrado en `body`.
- **Estado:** completado; animación añadida y estructura CSS comprobada.

- **Nueva tarea:** eliminar los estilos huérfanos de la estrella del título.
- **Pasos:** retirar únicamente la regla base `.hero-title__star` y su ajuste responsive, conservar los demás selectores y verificar llaves y referencias.
- **Archivos:** `styles.css`.
- **Dependencias:** Timmy eliminará el SVG correspondiente del HTML.
- **Estado:** completado; ambas reglas retiradas y referencias verificadas.

- **Nueva tarea:** crear un patrón SVG local retro ochentero para el fondo.
- **Pasos:** diseñar un patrón transparente de 256px con rejilla, estrellas y reflejos cian/magenta/violeta, validar XML y entregar el recurso a Pedro.
- **Archivos:** `assets/backgrounds/retro-neon-pattern.svg`.
- **Dependencias:** paleta actual de `styles.css`.
- **Estado:** completado; patrón SVG creado y validado.

- **Nueva tarea:** sustituir el botón de inicio de sesión de `code (1).html` por el enlace de `index.html`.
- **Pasos:** conservar el contenedor `header-actions`, reemplazar únicamente el botón actual por `<a class="login-button" href="#login">Iniciar sesión</a>`, eliminar el icono interno y verificar la clase y el texto exactos.
- **Archivos:** `code (1).html`.
- **Dependencias:** enlace de referencia existente en `index.html` y estilos existentes en `styles.css`.
- **Estado:** completado; enlace exacto integrado y verificado.

- **Nueva tarea:** aplicar las tipografías locales de `index.html` a `code (1).html`.
- **Pasos:** usar Retro Lagoon para títulos y Retron 2000 para texto general, configurar Tailwind con esos nombres locales, retirar inline styles y fuentes externas conflictivas, conservar `styles.css` y verificar HTML/CSS.
- **Archivos:** `code (1).html`, `styles.css`.
- **Dependencias:** fuentes locales existentes en `assets/fonts`.
- **Estado:** completado; tipografías locales exactas aplicadas y conflictos externos retirados.

- **Nueva tarea:** reforzar el acabado de madera y el diseño VHS de la estantería.
- **Pasos:** intensificar vetas y bordes de madera, añadir riel superior/inferior, dar profundidad a los estantes y añadir lomo/etiqueta VHS a las tarjetas.
- **Archivos:** `blockbuster.html`.
- **Dependencias:** estructura activa de `woodenCabinet` y recursos de portadas existentes.
- **Estado:** completado; acabado de madera y diseño VHS comprobados.

- **Nueva tarea:** estilizar el pop-up `.vhs-modal` y el formulario `.vhs-form` en `styles.css`.
- **Pasos:** añadir al final de `styles.css` el bloque de estilos del `<dialog>` y su `::backdrop`, ventana Poolsuite oscura, barra de título, columnas, portada con placeholder, botones de acción, ficha, nota guestbook, formulario, panel de enlace, estados de foco/error, `.vhs-sr-only`, scroll de `#woodenCabinet.vhs-cabinet--scroll`, reset de `button.vhs-cover-card`, responsive (≤760px y ≤380px) y `prefers-reduced-motion`, sin alterar reglas existentes de `index.html`.
- **Archivos:** `styles.css`.
- **Dependencias:** HTML del `<dialog>` ya insertado en `blockbuster.html`; paleta y fuentes existentes.
- **Estado:** completado; bloque de 869 líneas añadido al final de `styles.css`, prefijo original intacto, 193/193 llaves y prueba visual de ficha, registro, responsive y scroll de estantería.

- **Nueva tarea:** añadir el tema CSS de La Libroteca y La Disquera.
- **Pasos:** definir `--page-accent` por página (oro cálido para libros, magenta/cian para discos); aplicar el acento al botón de registro, riel de luz, IDs, meta, etiquetas, estrellas, foco y barra del diálogo; conservar las clases BEM y todas las reglas del Blockbuster; comprobar contraste y `prefers-reduced-motion`.
- **Archivos:** `styles.css`.
- **Dependencias:** HTML de Timmy y clases existentes `.vhs-*`.
- **Estado:** completado; bloque temático `.page-libroteca` (oro `#ffb347`) y `.page-disquera` (magenta `#ff2ca8` / cian `#5eead4`) añadido al final de `styles.css` (350 líneas nuevas, 244/244 llaves), un solo `!important` nuevo en `prefers-reduced-motion`; capturas de estantería, ficha y registro revisadas en ambas páginas y el Blockbuster conserva su aspecto original.

- **Nueva tarea:** presentar las portadas remotas de La Disquera (carátulas cuadradas 1:1).
- **Pasos:** en el bloque temático de `styles.css`, hacer que las tarjetas `body.page-disquera .vhs-cover-card[data-cover-status="resolved"]` muestren la capa `--cover` con `contain` sobre fondo oscuro (sin recortar los lados de la carátula) y que `body.page-disquera .vhs-modal__cover-image` use `object-fit: contain` sobre fondo oscuro para que la ficha muestre el disco completo; conservar `cover` en La Libroteca y el Blockbuster.
- **Archivos:** `styles.css`.
- **Dependencias:** HTML de Timmy con el script inline de carátulas.
- **Estado:** completado; reglas `body.page-disquera .vhs-cover-card[data-cover-status="resolved"]` (fondo oscuro + `background-size: cover, contain`) y `body.page-disquera .vhs-modal__cover-image` (`object-fit: contain` sobre `#0c0a1c`) añadidas a `styles.css`; 246/246 llaves, sin `!important` nuevos, capturas de estantería y ficha de disco con la carátula completa revisadas y Blockbuster sin cambios.
- **Nueva tarea:** estilizar Cinemanía (`body.page-cinemania`): televisor CRT «MY 80s TV» y ventana de playlist.
- **Pasos:** al final de `styles.css` y antes de `prefers-reduced-motion`, añadir el bloque `body.page-cinemania` con variables de acento (cian/verde fósforo y ámbar), fondo de página, rejilla de dos columnas (TV + playlist), carcasa metálica plateada con biseles, pantalla curva con reflejo/estática/OSD, capas del reproductor y mensajes, columna de mandos (LED, dos diales cromados con `--dial-angle`, pegatina «MY 80s TV» en CSS, tres botones redondos, mano señaladora decorativa), ventana de playlist con la apariencia de los pop-ups (borde y barra con el acento de página, cuerpo desplazable, elementos de lista, sección, título, host, estados hover/focus/seleccionado, estado vacío), responsive para <1100px y `prefers-reduced-motion`; no tocar las reglas existentes ni añadir `!important` innecesarios.
- **Archivos:** `styles.css`.
- **Dependencias:** `cinemania.html` de Timmy con los IDs y clases del contrato de Emma.
- **Estado:** completado; bloque `body.page-cinemania` añadido al final de `styles.css` (3037 líneas, 396/396 llaves, 8 `!important` existentes y 0 nuevos; 3 keyframes `cinemania-*`; `prefers-reduced-motion` incluye la página); capturas revisadas de playlist vacía, con enlaces, enlace externo y apagada a 1440×900 y de la vista en una columna a 900×1180.

- **Nueva tarea:** retirar de `styles.css` las reglas huérfanas del botón de inicio de sesión.
- **Pasos:** eliminar la regla base `.login-button` y su ajuste dentro de `@media (max-width: 620px)`; conservar `.header-actions` (con `gap` para el único hijo restante), `.search-button` y el resto del CSS; comprobar llaves, ausencia de `login-button` y capturas de la cabecera a 1440px y en móvil.
- **Archivos:** `styles.css`.
- **Dependencias:** retirada previa del botón en las cinco páginas (Timmy).
- **Estado:** completado; reglas `.login-button` eliminadas de `styles.css` (base y `@media (max-width: 620px)`); 3016 líneas, 394/394 llaves, 0 `login-button` y 8 `!important` existentes (0 nuevos); `.header-actions`, `.search-button` y el resto de reglas intactos, cabecera verificada en capturas a 1440×900 y 480px.

- **Nueva tarea:** retirar de `styles.css` las reglas del botón de colección y ajustar `.vhs-modal__actions` responsive.
- **Pasos:** eliminar `.vhs-modal__action--collection`, `#vhsModalCollectionBtn[data-state="added"]`, `#vhsModalCollectionBtn[aria-pressed="true"]`, `#vhsModalCollectionBtn[disabled]` y las variantes `body.page-libroteca`/`body.page-disquera` del botón; dejar `.vhs-modal__actions` en una columna en `max-width: 860px` al quedar un único botón; comprobar llaves, ausencia de restos y 0 `!important` nuevos.
- **Archivos:** `styles.css`.
- **Dependencias:** retirada previa del botón en el HTML (Timmy).
- **Estado:** completado; reglas `.vhs-modal__action--collection` y `#vhsModalCollectionBtn…` (base y temas Libroteca/Disquera) eliminadas de `styles.css`; `styles.css` queda en 2981 líneas, 388/388 llaves y 8 `!important` existentes (0 nuevos); `.vhs-modal__actions` en una columna en `max-width: 860px` y regla duplicada de `560px` retirada; capturas revisadas.

- **Nueva tarea:** estilizar el aviso de estantería vacía, eliminar el CSS de la pegatina de la TV y estilizar el buscador global.
- **Pasos:** añadir `.vhs-empty-shelf` en `styles.css` (centrado sobre `#woodenCabinet`, tonos madera/crema, tipografía Retron 2000, responsive), eliminar todas las reglas `.retro-tv__sticker*` (incluido su ajuste en `max-width: 680px`) y añadir el bloque `.search-modal*` (diálogo, entrada, estados, resultados, etiquetas por sección, acentos de página y responsive) reutilizando `.vhs-modal__window`/`__titlebar`, sin `!important` nuevos.
- **Archivos:** `styles.css`.
- **Dependencias:** HTML de Timmy.
- **Estado:** completado; `#woodenCabinet { position: relative; }` y `.vhs-empty-shelf` absoluto centrado (fondo `rgba(10,5,2,0.88)`, borde madera, Retron 2000, `pointer-events:none`, `z-index:5`, sin `!important` ni override móvil porque las páginas usan lienzo fijo de 1440px), 0 reglas `.retro-tv__sticker*`, bloque `.search-modal*` al final con cabecera `.vhs-modal__titlebar` reutilizada, acentos por sección y `::backdrop`; `styles.css` 3214 líneas, 424/424 llaves y 8 `!important` existentes (0 nuevos).

- **Nueva tarea:** estilizar el pop-up de bienvenida de `index.html`.
- **Pasos:** añadir al final de `styles.css` el bloque `.welcome-modal*`: `dialog.welcome-modal` centrado, `:not([open])` oculto, `::backdrop`, `.welcome-modal__window` con `max-height`, cuerpo centrado, texto con frase destacada en cian, botón `.welcome-modal__accept` con hover/focus visible, ajuste responsive y `prefers-reduced-motion`, reutilizando `.vhs-modal__window`/`.vhs-modal__titlebar`/`.vhs-modal__close` sin `!important` nuevos.
- **Archivos:** `styles.css`.
- **Dependencias:** HTML de Timmy.
- **Estado:** completado; bloque `.welcome-modal*` añadido al final de `styles.css` (3331 líneas, 441/441 llaves, 8 `!important` preexistentes y 0 nuevos, CRLF conservado), con `dialog.welcome-modal`, `::backdrop`, `.welcome-modal__window/__body/__text/__lead/__accept`, `:hover`, `:focus-visible`, `@media (max-width: 560px)` y `prefers-reduced-motion`; captura 1440×1000 revisada.

- **Nueva tarea:** estanterías holográficas por sección (azul en El Blockbuster, rosa en La Disquera, amarillo en La Libroteca).
- **Pasos:** añadir la clase `page-blockbuster` al `<body>` de `blockbuster.html` (mismo patrón que `page-libroteca`/`page-disquera`); definir en `styles.css` variables `--shelf-*` por sección en tonos pastel (azul `#9cc9ff`/`#d6efff`/`#c3b5ff` en Blockbuster, rosa `#ffa8dc`/`#ffe0f2`/`#cbb8ff` con destello aqua en Disquera, amarillo `#ffe98f`/`#fff8d2`/`#d8f5a6` en Libroteca) y reglas con especificidad superior a los estilos inline para `#woodenCabinet` (borde pastel semitransparente, fondo translúcido con `backdrop-filter: blur(2px) saturate(1.12)` y resplandor suave), `#woodenCabinet::before`/`::after` (vigas holográficas con degradados `rgba`), `.wood-tier-shelf` (baldas iridiscentes transparentes), `.wood-shelf-depth-chamber` (fondo tintado translúcido con vetas holográficas), `#woodenCabinet.wood-grain-frame` (trasera translúcida), `.vhs-shelf-surface`, `.vhs-shelf-row` y `.vhs-empty-shelf`; conservar CRLF y los 8 `!important` existentes.
- **Archivos:** `styles.css`, `blockbuster.html`.
- **Dependencias:** ninguna.
- **Estado:** completado; estanterías holográficas pastel y translúcidas (azul en El Blockbuster, rosa en La Disquera, amarillo en La Libroteca) verificadas en capturas 1440×1000 con estantería vacía y con fichas; `styles.css` con 453/453 llaves, 8 `!important` preexistentes (0 nuevos) y CRLF conservado; `STATIC_FAIL=0`, `NF_TOTAL_FAIL=0`, `REGRESSION_ALL_OK` y `RETRO_TOTAL_FAIL=0`.

- **Nueva tarea:** responsive del sitio para ordenador, tablet y móvil.
- **Pasos:** revisar capturas y desbordes actuales en 1440, 1024, 768, 390 px; hacer fluida la portada `index.html` y mantener la navegación visible en tablet/móvil; retirar el ancho/alto fijo inline de `blockbuster.html`, `disquera.html` y `libroteca.html` pasando el layout de escritorio a `styles.css`; adaptar en `styles.css` las estanterías (marco, filas, fichas, baldas, aviso vacío), la cabecera, los modales y Cinemanía con media queries para ordenador (>1024 px), tablet (641–1024 px) y móvil (≤640 px); conservar CRLF, los 8 `!important` existentes y el esquema de `localStorage`.
- **Archivos:** `styles.css`, `index.html`, `blockbuster.html`, `disquera.html`, `libroteca.html`, `cinemania.html`.
- **Dependencias:** ninguna.
- **Estado:** completado; breakpoints >1024 px / 641-1024 px / <=640 px. Retirados los estilos inline fijos de `body` (1440x900) y `<main data-purpose="bookshelf-scene">` (846 px) en las tres páginas de estantería (`blockbuster.html`, `disquera.html`, `libroteca.html`), sin tocar IDs, estructura ni scripts; el layout de escritorio pasa a `styles.css` (cuerpo flex de hasta 1440 px, `main` de 1280 px, estantería de 720 px en ordenador >1024 px, fluida con 4 columnas por fila en tablet <=1024 px y 3 columnas + fichas 74x102 px en móvil <=640 px, aviso vacío legible y cabecera/filas compactas <=400 px). Cabecera común en `@media (max-width: 960px)`: dos filas (marca + búsqueda, navegación debajo en una fila desplazable horizontalmente sin scrollbar), visible en las 5 páginas; `body::before` a `inset: 0`. Portada `index.html` fluida: rejilla de categorías de 2 columnas en móvil (se conservan 2 columnas también <=400 px con texto más pequeño e ilustraciones de 118 px de alto), ilustraciones con `position:absolute; inset:8px; object-fit:contain` dentro de `.category-card__visual` (140 px a <=620 px, 118 px a <=400 px) para que no se solapen con los títulos. Cinemanía mantiene sus media queries 1120/680 px y usa la cabecera común; buscador, bienvenida y modales ya caben a 390 px (revisados). `styles.css`: 513/513 llaves, 8 `!important` preexistentes (0 nuevos), CRLF conservado, 3918 líneas. Verificación: `probe-mobile.js` con 0 desbordes y `scrollWidth == innerWidth` en `index`, `blockbuster`, `disquera`, `libroteca` a 360/390/414/600/640/768/820/1024/1280/1440 px (en Cinemanía el único nodo fuera de rango es `.retro-tv__noise`, decorativo y recortado por `overflow:hidden` de `.retro-tv__screen`); capturas revisadas a 1440x1000, 1024x768, 768x1024, 390x844, 360x740 y 600x900 (vacías, con fichas propias y con 7 fichas, y modales de registro, buscador y bienvenida); `STATIC_FAIL=0`, `RETRO_TOTAL_FAIL=0`, `NF_TOTAL_FAIL=0`, `REGRESSION_ALL_OK`, funcionales 33/33 + 9/9, Cinemanía 12/12 + 27/27, E2E 6/6 y carátulas 9/9 + 9/9.

- **Nueva tarea:** integrar en `styles.css` el nuevo fondo synthwave (`assets/backgrounds/synthwave-sunset.svg`) como capa fija y tintada por sección.
- **Pasos:** pasar el fondo de `body` a un pseudo-elemento fijo `body::after` (`position: fixed; inset: 0; z-index: -1; pointer-events: none`) con el paisaje SVG como última capa (`background-size: 108% 108%` y `background-repeat: no-repeat`), un velo oscuro superior/inferior para legibilidad y los tintes radiales de cada sección; retirar el fondo propio de `body` (dejando `html` con el color base) y convertir `body.page-libroteca`, `body.page-disquera` y `body.page-cinemania` en variables `--scene-*` (posiciones y colores de tinte y base) consumidas por `body::after`; conservar `body::before` (rejilla cian) y los 9 `!important` existentes; añadir `animation: none` para `body::after` en `prefers-reduced-motion`.
- **Archivos:** `assets/backgrounds/synthwave-sunset.svg` (nuevo), `styles.css`, `TASK.md`, `PLAN.md`, `MEMORY.md`.
- **Dependencias:** referencia synthwave investigada por Emma; animación `synthwave-drift` definida por Maria.
- **Estado:** completado; `body::after` fijo (`inset:0; z-index:-1; pointer-events:none`) con velo vertical + dos tintes radiales + paisaje SVG al 108 % sin repetición; `body` y `html` sin patrón (solo `html` con `var(--night)`), variables `--scene-base`/`--scene-tint-a*`/`--scene-tint-b*` por sección en `body`, `body.page-libroteca`, `body.page-disquera` y `body.page-cinemania`, encuadre `cover` con `--scene-from: 76% 42%`/`--scene-to: 88% 58%` en `@media (max-aspect-ratio: 1/1)`, `background: transparent` en `body.page-blockbuster`/`page-libroteca`/`page-disquera` para anular el fondo opaco inline de las estanterías, keyframes antiguos `retro-pattern-drift` retirados y `body::after` añadido al selector de `prefers-reduced-motion` existente sin `!important` nuevos. `styles.css` 4216/4216 CRLF, 557/557 llaves, 9 `!important` preexistentes (0 nuevos); capturas revisadas y prueba de fondo 66/66 + 15/15 en verde.

- **Nueva tarea:** añadir efecto VHS al fondo synthwave en capas fijas bajo el contenido.
- **Pasos:** crear un mosaico de ruido de cinta original `assets/backgrounds/vhs-noise.svg`; colocar en `html::before` dos bandas de seguimiento (`background-size` 24vh y 9vh) y en `html::after` scanlines, tinte cromático en bordes y el mosaico de ruido; reordenar `body::after` a `z-index: -3` y asignar `z-index: -2` a `html::before` y `-1` a `html::after` para que las capas queden sobre el paisaje y bajo el contenido; añadir el asset a la guía y a `static-check.ps1`.
- **Archivos:** `assets/backgrounds/vhs-noise.svg` (nuevo), `styles.css`, `docs/estilo-ochentas-holografico.md`, `TASK.md`, `PLAN.md`, `MEMORY.md`.
- **Dependencias:** ninguna externa; sin cambios de HTML ni de JS. Las animaciones las define Maria en el mismo bloque de `styles.css`.
- **Fecha:** 21/12/2026.
- **Estado:** completado; `assets/backgrounds/vhs-noise.svg` (160×160, 755 B, 11 líneas LF, XML válido, UTF-8 sin BOM, `feTurbulence` + `feColorMatrix`, sin recursos externos) aporta el grano; `body::after` pasa a `z-index: -3`, `html::before` (`z-index: -2`, caja fija de 30vh con bandas de 24vh y 7vh) y `html::after` (`z-index: -1`, scanlines 1px/4px, cromo cian/magenta en bordes y ruido repetido a 160px, opacidad 0.92); las tres capas son fijas con `pointer-events: none` y quedan bajo el contenido; `prefers-reduced-motion` añade `html::before`/`html::after` al `animation: none !important` existente y oculta `html::before` con `display: none` (sin `!important` nuevos). `styles.css` 4431/4431 CRLF, 601/601 llaves, 9 `!important` (0 nuevos); guía sección 6 actualizada; capturas 1440×1000, 390×844 y 768×1024 revisadas; `STATIC_FAIL=0` y pruebas de fondo/humo/cursor en verde.

## Maria

- **Nueva tarea:** automatizar carátulas oficiales verificables en `blockbuster.html`.
- **Pasos:** revisar las 35 tarjetas activas y el script existente, crear una resolución reutilizable sin secretos mediante una lista local aprobada, aplicar las URLs verificadas a las entradas registradas y dejar una función segura para nuevas cintas.
- **Archivos:** `blockbuster.html`.
- **Dependencias:** datos oficiales verificables y ausencia de flujo real de registro en el HTML.
- **Estado:** completado; 35 tarjetas activas resuelven una URL aprobada, las URLs AIDA se retiraron de la estantería activa y el balance HTML se verificó.

- **Seguimiento:** exponer una API interna mínima para futuras entradas.
- **Pasos:** conservar las funciones internas de resolución y aplicación, publicar únicamente `resolveCoverUrl` y `applyCoverToTape` mediante `window.BitacoraFrikiCovers`, congelar el namespace y verificar su unicidad.
- **Archivos:** `blockbuster.html`.
- **Dependencias:** IIFE de carátulas existente y ausencia de flujo real de registro.
- **Estado:** completado; namespace seguro publicado una sola vez y funciones reutilizables conservadas.

- **Nueva tarea:** buscar una animación adecuada para el patrón de fondo retro-neón.
- **Pasos:** revisar el fondo actual, comprobar soporte de animación CSS, seleccionar un desplazamiento continuo compatible con `prefers-reduced-motion` y coordinar su integración con Pedro.
- **Archivos:** `styles.css`.
- **Dependencias:** patrón local `assets/backgrounds/retro-neon-pattern.svg`.
- **Estado:** completado; animación de desplazamiento continuo integrada y comprobada.

- **Nueva tarea:** crear un favicon retro más representativo.
- **Pasos:** diseñar un casete neón de 64px, validar XML y entregar el recurso a Timmy.
- **Archivos:** `assets/favicon/retro-cassette.svg`.
- **Dependencias:** paleta retro-neón actual.
- **Estado:** completado; favicon SVG creado y validado.

- **Nueva tarea:** implementar la interacción del pop-up de cinta en `blockbuster.js`.
- **Pasos:** crear un IIFE estricto con inicialización en `DOMContentLoaded`; abrir el `<dialog>` en modo `register` desde `#registerTapeBtn` y en modo `detail` al pulsar cualquier `.vhs-cover-card`; cruzar títulos con la estantería legacy normalizada (alias `alien` y `twin peaks`) y usar `window.BitacoraFrikiCovers.resolveCoverUrl`; gestionar cierre por ✕, `cancel`/Escape y overlay, foco inicial, trampa de foco y restauración; implementar panel `+ AÑADIR LINK`, alternancia `+ AÑADIR A MI COLECCIÓN`, validación y vista previa del formulario; persistir en `localStorage` con clave `bitacoraFriki.vhs.v1` (`customTapes`, `collection`, `links`, `nextCustomNumber`); insertar cintas nuevas en filas propias `data-custom-row="true"` con `.vhs-cabinet--scroll`; anunciar resultados en `#vhsAppStatus`.
- **Archivos:** `blockbuster.js` (nuevo), `blockbuster.html` (solo referencia al script).
- **Dependencias:** HTML del diálogo y estilos `.vhs-modal`/`.vhs-form` de Pedro; API `window.BitacoraFrikiCovers` existente.
- **Estado:** completado; `blockbuster.js` creado y verificado con 35/35 carátulas, fichas legacy/custom, alta, persistencia, colección, enlaces, cierre y foco.

- **Nueva tarea:** crear `libroteca.js` y `disquera.js`.
- **Pasos:** partir de `blockbuster.js`; cambiar la clave de `localStorage`, los textos de barra/ficha/alta, las etiquetas de validación y los IDs `#L-`/`#D-`; adaptar el sufijo de duración (`PÁG`/`MIN`); permitir portadas locales `assets/covers/...` además de URLs https; conservar la IIFE estricta, la accesibilidad, el foco y el renderizado seguro de filas nuevas.
- **Archivos:** `libroteca.js`, `disquera.js`.
- **Dependencias:** HTML de Timmy y estilos de Pedro.
- **Estado:** completado; `libroteca.js` y `disquera.js` creados (IIFE estricta, sin `innerHTML`/`eval`), claves y validaciones propias, `LEGACY_ALIASES` vacío, `isCoverSource` con regex local `assets/covers/(libroteca|disquera)/*.svg` y `MAX_DURATION=9999` en Libroteca. Verificado en Chrome headless: 29/29 pruebas por página, 6/6 de recarga con persistencia y 0 errores de consola.

- **Nueva tarea:** compatibilizar `libroteca.js` y `disquera.js` con las carátulas remotas y su respaldo local.
- **Pasos:** en `resolveRecordForCard`, si la tarjeta quedó en `data-cover-status="local"` (sin carátula oficial o fallo de red), no usar la URL remota y devolver la portada SVG local leída de `--cover`; conservar `resolveOfficialCover` basado en `window.BitacoraFrikiCovers.resolveCoverUrl`, `isCoverSource` (https o SVG local) y sin cambios en las URLs de usuario.
- **Archivos:** `libroteca.js`, `disquera.js`.
- **Dependencias:** API `window.BitacoraFrikiCovers` del script inline de Timmy.
- **Estado:** completado; `libroteca.js` y `disquera.js` adaptados (`remoteFailed = card.dataset.coverStatus === 'local'`); verificado en Chrome headless: 29/29 + 29/29 pruebas funcionales y 6/6 + 6/6 de recarga, ficha legacy con carátula remota (Dune / The Dark Side of the Moon), ficha legacy con respaldo local al bloquear los hosts de imágenes (`assets/covers/...svg`, sin placeholder), 0 errores de consola y sin `innerHTML`/`eval`/`document.write`.
- **Nueva tarea:** crear `cinemania.js` (televisor + playlist de Cinemanía).
- **Pasos:** IIFE estricto sin `innerHTML`/`eval`/`document.write`; catálogo local de títulos legacy por sección con el mismo `normalizeTitle` de las páginas; leer `bitacoraFriki.vhs.v1`, `bitacoraFriki.disquera.v1` y `bitacoraFriki.libroteca.v1` (`links` + `customTapes[].link`), validando `https:` con `new URL`; construir la playlist en el DOM (sección, título, host, botón de sintonizar y enlace externo `noopener noreferrer`); resolver embeds seguros para YouTube (`youtube-nocookie.com/embed/<id>`), Vimeo (`player.vimeo.com/video/<id>`) y Spotify (`open.spotify.com/embed/<tipo>/<id>`) y mostrar aviso + enlace externo para el resto; gobernar encendido/apagado, canal anterior/siguiente/aleatorio, abrir enlace actual, refresco (botón, `storage`, foco/visibilidad, sondeo con firma sin reiniciar el iframe si nada cambió), estados `data-power`/`data-state`, OSD, LED, `aria-live`, foco visible y `window.BitacoraFrikiTV` congelado (`readPlaylist`, `resolveEmbed`, `refresh`) para pruebas.
- **Archivos:** `cinemania.js`.
- **Dependencias:** `cinemania.html` de Timmy, estilos de Pedro y el formato de `localStorage` de `blockbuster.js`, `disquera.js` y `libroteca.js`.
- **Estado:** completado; `cinemania.js` creado (955 líneas, IIFE estricta, 0 `innerHTML`/`eval`/`document.write`, sin escrituras en `localStorage`, `window.BitacoraFrikiTV` congelado). Verificado en Chrome headless: 12/12 playlist vacía + 27/27 playlist completa (18 entradas de las tres secciones, alias de Blockbuster, `customTapes[].link`, claves extra, solo `https:`, XSS como texto, `resolveEmbed` YouTube/Vimeo/Spotify, `sandbox` del iframe, estados, diales, aleatorio, encendido/apagado, OSD, refresco por botón/`storage`/foco/sondeo con firma, conservación de canal, JSON corrupto y claves hostiles), 6/6 E2E con la interfaz real de las tres fichas y lectura posterior en Cinemanía con el mismo perfil, 0 errores de consola.


- **Nueva tarea:** limpiar en `blockbuster.js`, `libroteca.js` y `disquera.js` la lógica del botón de colección.
- **Pasos:** eliminar `TEXT.collectionAdd`/`collectionAdded`, `syncCollectionButton`, `handleCollectionToggle`, las referencias `els.collectionBtn`/`collectionMark`/`collectionLabel` (asignación, eventos y bloques de `populateDetail`/`populateRegister`/`resetModalState`) y el campo `collection` del estado (`createEmptyState`, `sanitizeCollection`, validación y lectura); conservar `links`, `customTapes`, el panel de enlace y el alta; verificar IIFE estricta sin `innerHTML`/`eval`/`document.write` y pruebas funcionales, de recarga y de Cinemanía.
- **Archivos:** `blockbuster.js`, `libroteca.js`, `disquera.js`.
- **Dependencias:** retirada previa del botón en el HTML (Timmy); `cinemania.js` no lee el campo `collection`.
- **Estado:** completado; lógica del botón de colección eliminada de `blockbuster.js` (1444 líneas), `libroteca.js` y `disquera.js` (1453 líneas), con 0 referencias a `collection` y estado guardado `{version, customTapes[], links{}, nextCustomNumber}`; IIFE estricta sin `innerHTML`/`eval`/`document.write`; pruebas funcionales 28/28 + 28/28, recarga 6/6 + 6/6 y E2E de enlaces 6/6 sin errores inesperados.

- **Nueva tarea:** compatibilizar `renderCustomTapes` con la estantería vacía y crear el motor de búsqueda global.
- **Pasos:** en `blockbuster.js`, `libroteca.js` y `disquera.js`, tras retirar filas/estantes propias, ocultar la fila, el estante base y el aviso `.vhs-empty-shelf` cuando `state.customTapes.length > 0` y mostrarlos cuando sea 0; mantener la lectura legacy sin avisos con `#woodenCabinetLegacy` vacío; añadir apertura de ficha por `#ficha=<id>` y por el evento `bitacora:abrir-ficha` (init y `hashchange`). Crear `search.js` con lectura de `customTapes` de las tres claves, normalización, filtro por términos, orden por relevancia, render seguro con `createElement`/`textContent`, estados vacío/sin resultados y API congelada `window.BitacoraFrikiSearch`.
- **Archivos:** `blockbuster.js`, `libroteca.js`, `disquera.js`, `search.js`.
- **Dependencias:** HTML de Timmy y CSS de Pedro.
- **Estado:** completado; `renderCustomTapes` alterna con `hidden` filas/estantes base y `.vhs-empty-shelf` según `customTapes.length` (0 fichas: 5 filas/5 estantes base y aviso visibles, sin `.vhs-cabinet--scroll`; con fichas: base y aviso ocultos, filas de 7 `data-custom-row="true"` y estantes `data-custom-shelf="true"`, scroll al final); `parseHashCardId`/`openCardById`/`openCardFromHash`/`handleOpenCardRequest` abren la ficha por `#ficha=<id>`, `hashchange` y `bitacora:abrir-ficha` (ignoran ids inexistentes); `search.js` (499 líneas, IIFE estricta, sin `innerHTML`/`eval`/`document.write`) indexa título, sección, director/autor, año, distribuidor/sello, formato, sinopsis, reseña, tapeId y enlace de las tres claves, normaliza sin acentos, filtra con AND de términos, ordena por relevancia y pinta con `createElement`/`textContent`; API congelada `window.BitacoraFrikiSearch`; `NF_TOTAL_FAIL=0`, funcionales 33/33 + 9/9, deeplink 5/5, carátulas 9/9 + 9/9 offline/online y E2E 6/6.

- **Nueva tarea:** crear `welcome.js` para el pop-up de bienvenida y verificar los formatos nuevos.
- **Pasos:** crear `welcome.js` (IIFE estricta, sin `innerHTML`/`eval`/`document.write`) que abra `#welcomeModal` con `showModal()` en cada carga de `index.html`, enfoque `#welcomeAcceptBtn`, cierre con botón, `cancel`/Escape o clic en el backdrop y reabra en `pageshow` con `event.persisted` (vuelta desde la caché de historial); confirmar que `blockbuster.js`, `libroteca.js` y `disquera.js` derivan `formatValues` de las opciones del `<select>`; ampliar `nf-runner.js` (bienvenida + formatos), `test-runner.js` (MANGA/STREAMING en alta y búsqueda por formato), `pages-smoke-runner.js` y `static-cinemania-check.ps1`, y añadir `welcome.js` a las copias de `run-nf.ps1`, `run-cinemania-regression.ps1` y `run-cinemania-tests.ps1`.
- **Archivos:** `welcome.js`, `index.html`, `TASK.md`, `PLAN.md`, `MEMORY.md` (y harness en `lf-test`).
- **Dependencias:** HTML de Timmy y CSS de Pedro.
- **Estado:** completado; `welcome.js` creado (99 líneas, IIFE estricta, sin `innerHTML`/`eval`/`document.write`, sin almacenamiento) y enlazado en `index.html`; `blockbuster.js`, `libroteca.js` y `disquera.js` no requieren cambios (`formatValues` se deriva de las `<option>`); harness actualizado (`nf-runner.js` W0–W6 + formatos, `pages-smoke-runner.js`, `static-cinemania-check.ps1` y copias de `welcome.js` en `run-nf.ps1`, `run-cinemania-regression.ps1`, `run-cinemania-tests.ps1`, `run-cinemania-e2e.ps1`, `run-cinemania-shots.ps1`, `run-nf-shots.ps1` y `run-retro-scan.ps1`). Verificado: `NF_TOTAL_FAIL=0`, regresión `REGRESSION_ALL_OK` y `STATIC_FAIL=0`.

- **Nueva tarea:** crear la base de datos IndexedDB de registros por sección y el sistema de reseñas ampliadas en las fichas pop-up.
- **Pasos:** crear `bitacora-db.js` (IIFE estricta, sin `innerHTML`/`eval`/`document.write`) con la base `bitacoraFrikiDB` (almacén `records` con clave `seccion:id` e índice por sección; almacén `reviews` con índice `[seccion, titleKey]`), API congelada `window.BitacoraFrikiDB` (`saveRecord`, `saveRecords`, `getRecord`, `getAllRecords`, `addReview`, `getReviews`, `getAllReviews`, `normalizeTitle`, `isSupported`); en `blockbuster.js`, `disquera.js` y `libroteca.js` sincronizar los registros propios y de catálogo con IndexedDB, recuperar fichas propias si faltan en `localStorage` y guardar cada alta o cambio de enlace; añadir en `#vhsModalDetail` un bloque de reseñas ampliadas (lista, contador, aviso de título duplicado y formulario con alias opcional, nota 1–5 y texto de 10 a 600 caracteres) que agrega reseñas a la ficha existente y las comparte entre copias duplicadas del mismo título normalizado en la sección; estilos `.vhs-reviews*`/`.vhs-review-form*` en `styles.css` con CRLF y sin `!important` nuevos.
- **Archivos:** `bitacora-db.js` (nuevo), `blockbuster.html`, `disquera.html`, `libroteca.html`, `blockbuster.js`, `disquera.js`, `libroteca.js`, `styles.css`, `TASK.md`, `PLAN.md`, `MEMORY.md` (y harness en `lf-test`).
- **Dependencias:** APIs `window.BitacoraFrikiCovers` y `window.BitacoraFrikiSearch` existentes, esquema de `localStorage` `{version, customTapes[], links{}, nextCustomNumber}` y pruebas actuales.
- **Estado:** sustituida; IndexedDB solo guarda datos en el navegador local y no cumple el requisito de ver los registros desde otros dispositivos. Las reseñas ampliadas quedan pendientes.

- **Nueva tarea:** base de datos universal (compartida entre dispositivos y navegadores) para los registros y enlaces de las tres secciones.
- **Pasos:** crear `config.js` (proveedor `auto`/`supabase`/`server`/`local`, `supabaseUrl` y `supabaseKey`) y reescribir `db.js` con proveedor Supabase REST (tablas `entries` y `links`, RLS pública), proveedor `server` (API de `server.js`) y modo `local`; `syncSection` sube las fichas locales que falten o sean más recientes, migra enlaces y devuelve el estado remoto; `watchSection`/`watchAll` sincronizan al cargar, enfocar, volver a la pestaña, recuperar conexión y cada dos minutos; eventos `bitacora:datos-actualizados` y `bitacora:db-status`; integrar en las tres páginas de estantería (`data-sync-section`, `#syncBadge`, scripts `config.js` y `db.js`), en `index.html` y `cinemania.html`, y en `blockbuster.js`, `disquera.js`, `libroteca.js`, `search.js` y `cinemania.js`; añadir `supabase/schema.sql` y documentar en `README.md` los pasos de activación; estilos `.sync-badge` en `styles.css` (CRLF, sin `!important` nuevos).
- **Archivos:** `config.js` (nuevo), `db.js`, `supabase/schema.sql` (nuevo), `README.md`, `blockbuster.html`, `disquera.html`, `libroteca.html`, `index.html`, `cinemania.html`, `blockbuster.js`, `disquera.js`, `libroteca.js`, `search.js`, `cinemania.js`, `styles.css`, `TASK.md`, `PLAN.md`, `MEMORY.md`.
- **Dependencias:** cuenta gratuita de Supabase del propietario del sitio (URL y clave anónima) o un servidor Node con `server.js`; el sitio publicado en GitHub Pages no puede ejecutar `server.js`.
- **Estado:** completado (código y verificación local); pendiente solo subir el arreglo de permisos: el 21/12/2026 se probó la web contra el Supabase real del propietario (`hgytqtcidtethhmrvuao.supabase.co`, clave `sb_publishable_…` en `config.js`) y la API respondió `401 42501 permission denied for table public.entries/links`: `schema.sql` creaba RLS y políticas pero no los `GRANT` para el rol `anon`. Solución: `grant usage on schema public`, `grant select/insert/update on public.entries`, `grant select/insert/update/delete on public.links` y `grant usage, select on all sequences in schema public to anon` añadidos a `supabase/schema.sql` (idempotente; el propietario debe volver a ejecutarlo en SQL Editor). Además `db.js` añade el estado de badge `denied` («SUPABASE SIN PERMISOS · EJECUTA schema.sql») para 401/403/404, con `errorText` explicativo y estilo rosa en `styles.css`; verificado contra el Supabase real con el escenario `denied` (6/6: badge `denied`, guardado local funcionando, sin errores de consola). El resto de la batería se repitió tras el cambio: 0 fallos. `config.js` (nuevo, 20 líneas), `db.js` (1063 líneas, IIFE estricta, API congelada `window.BitacoraDB`), `supabase/schema.sql` (tablas `entries`/`links`, RLS pública con `select`/`insert`/`update` en `entries`, `select`/`insert`/`update`/`delete` en `links` y `notify pgrst, 'reload schema'`), `README.md` con pasos de activación, `#syncBadge` y `data-sync-section` en las tres estanterías (envoltorio del título con `flex-wrap` para que el badge baje de línea en móvil), scripts `config.js` + `db.js` antes del JS de sección en las cinco páginas, `SECTION_ID`, `updatedAt`, `syncNewTape`/`remapSyncedTape`/`syncSavedLink` y listener `bitacora:datos-actualizados` en `blockbuster.js`/`disquera.js`/`libroteca.js`, listener en `search.js` y `refreshPlaylist('db')` en `cinemania.js`, bloque `.sync-badge` al final de `styles.css` (CRLF, 3994/3994 líneas CRLF, 0 `!important` nuevos, 526/526 llaves). Decisiones adicionales: enlaces de catálogo se migran solo en la primera sincronización correcta (marca `bitacoraFriki.db.v1.<sección>.migrated`) para que un enlace borrado en otro dispositivo no «resucite»; los enlaces que fallan por red se guardan en `bitacoraFriki.db.v1.<sección>.pendingLinks` y se reintentan al inicio de la siguiente sincronización; `bulkLinks` de Supabase usa `resolution=ignore-duplicates`. Verificación con mock local de PostgREST + Chrome headless y perfiles separados: 0 fallos (ver `TASK.md`). Sin prueba contra Supabase real por falta de credenciales.

- **Nueva tarea:** animar el nuevo fondo synthwave con `synthwave-drift`.
- **Pasos:** definir en `styles.css` (junto a `retro-pattern-drift` o en el bloque del fondo) los keyframes `synthwave-drift`, que mueven solo la última capa (`background-position` del paisaje SVG) entre `38% 44%` y `62% 56%` con `ease-in-out` alterno y duración larga (~40 s), manteniendo fijas las posiciones de los degradados de tinte; aplicar la animación en `body::after`; retirar la animación antigua `retro-pattern-drift` de `body` si ya no se usa (o conservarla solo si algún elemento la necesita); añadir `animation: none` en `prefers-reduced-motion: reduce` para `body::after`; verificar en Chrome headless que `getComputedStyle(document.body, '::after').animationName` es `synthwave-drift`, que la animación progresa con el tiempo y que con `--force-prefers-reduced-motion` queda en `none`.
- **Archivos:** `styles.css`, `TASK.md`, `PLAN.md`, `MEMORY.md`.
- **Dependencias:** capa `body::after` definida por Pedro.
- **Estado:** completado; `@keyframes synthwave-drift` en `styles.css` mueve solo la última capa (`background-position` del paisaje) entre `38% 44%` y `62% 56%` (vertical: `76% 42%` → `88% 58%`) con `ease-in-out`, alterna, infinita y 42 s; `body::after` la aplica y en `prefers-reduced-motion: reduce` queda en `animation: none` reutilizando el `!important` preexistente. Chrome headless: animación `running` y avanzando en las cinco páginas (currentTime 399 → 1699 ms, `background-position` 38.0041% 44.0021% → 38.0756% 44.0378%), posiciones 38% 44% / 50% 50% / 62% 56% al 0/50/100 %, encuadre móvil y tablet verificado; con `--force-prefers-reduced-motion` 15/15: `animationName: none`, 0 animaciones y paisaje quieto en `50% 50%`.

- **Nueva tarea:** animar el efecto VHS del fondo y coordinarlo con `synthwave-drift`.
- **Pasos:** definir en `styles.css` los keyframes `vhs-tracking-roll` (bandas de seguimiento de arriba abajo), `vhs-grain` (saltos de posición del mosaico de ruido), `vhs-flicker` (parpadeo de opacidad de la capa de scanlines), `vhs-brightness-flicker` (variación leve de brillo del paisaje) y `vhs-scene-glitch` (micro-jitter con `scale` de sobreescaneo); aplicar animaciones múltiples en `body::after` (42 s + 9,5 s + 7,3 s) y en `html::before` (11 s) / `html::after` (0,48 s + 6,5 s); añadir `html::before` y `html::after` al bloque `prefers-reduced-motion` existente con `animation: none !important` (sin `!important` nuevos) y ocultar la banda de seguimiento con `display: none`.
- **Archivos:** `styles.css`, `TASK.md`, `PLAN.md`, `MEMORY.md`.
- **Dependencias:** capas `html::before`/`html::after` definidas por Pedro.
- **Fecha:** 21/12/2026.
- **Estado:** completado; `body::after` encadena `synthwave-drift` (42 s, `ease-in-out`, alterna), `vhs-scene-glitch` (9,5 s, `steps(1, end)`, micro-jitter con `translate3d` ±1,8 px y `scale(1.006)`) y `vhs-brightness-flicker` (7,3 s, opacidad 1 → 0.9/0.87/0.92); `html::before` usa `vhs-tracking-roll` (11 s, `linear`, `translate3d(0, -32vh, 0)` → `translate3d(0, 102vh, 0)`); `html::after` encadena `vhs-grain` (0,8 s, `steps(1, end)`, 8 saltos del ruido) y `vhs-flicker` (6,5 s, opacidad 0.92 → 0.86/0.8/0.95). Chrome headless 138/138 (animaciones `running` y avanzando en las cinco páginas, jitter/parpadeos/grano/banda comprobados por seek, grano 160×160, VHS activo en 390×844 y 768×1024) y 25/25 con `--force-prefers-reduced-motion` (`animationName: none`, 0 animaciones VHS, banda oculta, paisaje quieto en `50% 50%`, textura estática a 0.92); humo 24/24 y cursor 49/49 + 4/4.

## Kevin

- **Nueva tarea:** revisar la integración final del Blockbuster y de las nuevas páginas.
- **Pasos:** comprobar HTML balanceado, IDs únicos, CSS con llaves equilibradas, JS estricto sin `innerHTML`/`eval`, portadas locales, persistencia independiente y enlaces desde `index.html`; probar fichas y alta en las tres páginas.
- **Archivos:** `blockbuster.html`, `libroteca.html`, `disquera.html`, `styles.css`, `blockbuster.js`, `libroteca.js`, `disquera.js`, `index.html`.
- **Dependencias:** Timmy, Pedro y Maria.
- **Estado:** completado; veredicto APTO. HTML balanceado en `index.html`, `blockbuster.html`, `libroteca.html` y `disquera.html` (0 errores, 0 IDs duplicados), 35 `.vhs-cover-card` y 14 `.vhs-box-3d` por página, 14+14 portadas locales existentes, CSS 244/244 llaves, JS estricto en IIFE sin `innerHTML`/`eval`, 29/29 + 29/29 pruebas funcionales y 6/6 + 6/6 de recarga en Chrome headless, Blockbuster sin regresiones y capturas revisadas. Observación menor no bloqueante: `data-duration` legacy del Blockbuster es texto libre (`SOFTWARE & VHS`).

- **Nueva tarea:** revisar la integración de las carátulas reales en `libroteca.html` y `disquera.html`.
- **Pasos:** comprobar HTML balanceado e IDs únicos, las 14+14 entradas de `OFFICIAL_COVER_URLS` con claves normalizadas, `ALLOWED_COVER_HOSTS` y API congelada, 35/35 tarjetas resueltas con red y 35/35 con respaldo local al bloquear los hosts de imágenes, ficha legacy con carátula remota y con respaldo local, CSS con llaves equilibradas sin `!important` nuevos, JS estricto sin `innerHTML`/`eval`, pruebas funcionales y de recarga, capturas de estantería y ficha y ausencia de regresiones en el Blockbuster.
- **Archivos:** `libroteca.html`, `disquera.html`, `styles.css`, `libroteca.js`, `disquera.js`, `TASK.md`, `PLAN.md`, `MEMORY.md`.
- **Dependencias:** Timmy, Pedro, Maria y la lista verificada de Emma.
- **Estado:** completado; veredicto APTO. HTML balanceado (414 tokens, 0 errores) y 0 IDs duplicados (75 IDs) en `libroteca.html` y `disquera.html`, 14+14 entradas `OFFICIAL_COVER_URLS` congeladas con claves normalizadas coincidentes y URLs https en los hosts permitidos, 35/35 tarjetas en `resolved` con red y 35/35 en `local` con los hosts de imágenes bloqueados (SVG local intacto y sin placeholder en la ficha), 15/15 + 15/15 comprobaciones de la API, 11/11 + 11/11 de respaldo, 29/29 + 29/29 pruebas funcionales, 6/6 + 6/6 de recarga, Blockbuster 6/6 sin regresiones, CSS 246/246 llaves sin `!important` nuevos y capturas de estantería y ficha revisadas.
- **Nueva tarea:** revisar la sección Cinemanía (televisor + playlist) y emitir veredicto.
- **Pasos:** comprobar HTML balanceado e IDs únicos de las cinco páginas, estructura de la ventana de playlist con clases del pop-up, contrato de IDs y estados, `cinemania.js` en IIFE estricta sin `innerHTML`/`eval`/`document.write`, validación https y de hosts embebibles, neutralización de entradas maliciosas en `localStorage`, pruebas en Chrome headless (playlist vacía, enlaces de las tres secciones, embebibles y externos, canales, encendido/apagado, refresco, persistencia real desde una ficha, teclado), CSS equilibrado sin `!important` nuevos, capturas revisadas y ausencia de regresiones en las cuatro páginas existentes.
- **Archivos:** `cinemania.html`, `cinemania.js`, `styles.css`, `index.html`, `blockbuster.html`, `libroteca.html`, `disquera.html`, `TASK.md`, `PLAN.md`, `MEMORY.md`.
- **Dependencias:** Timmy, Pedro, Maria y el contrato de Emma.
- **Estado:** completado; veredicto APTO. HTML balanceado en las cinco páginas (0 errores, 0 IDs duplicados), 25/25 IDs del contrato, 0 clases pop-up faltantes, CSS 396/396 llaves y 0 `!important` nuevos, `cinemania.js` en IIFE estricta sin `innerHTML`/`eval`/`document.write`, 12/12 + 27/27 pruebas funcionales, 6/6 E2E de persistencia real, Blockbuster 6/6, `index.html` 4/4, La Libroteca 4/4, La Disquera 4/4 y capturas revisadas. Observación no bloqueante: con red bloqueada el iframe del proveedor muestra su propia página de error dentro de la pantalla.

- **Nueva tarea:** revisar la retirada del botón de colección en las ventanas pop-up y emitir veredicto.
- **Pasos:** comprobar HTML balanceado e IDs únicos en las cinco páginas, 0 restos de `vhsModalCollectionBtn`/`vhs-modal__action--collection`/textos de colección en HTML, CSS y JS, CSS con llaves equilibradas y 0 `!important` nuevos, JS en IIFE estricta sin `innerHTML`/`eval`/`document.write`, pruebas funcionales y de recarga de La Libroteca y La Disquera, pruebas de Cinemanía, regresión de Blockbuster e `index.html` y capturas de ficha y alta.
- **Archivos:** `blockbuster.html`, `libroteca.html`, `disquera.html`, `styles.css`, `blockbuster.js`, `libroteca.js`, `disquera.js`, `TASK.md`, `PLAN.md`, `MEMORY.md`.
- **Dependencias:** Timmy, Pedro y Maria.
- **Estado:** completado; veredicto APTO. HTML balanceado en las cinco páginas (0 errores, 0 IDs duplicados), 0 restos del botón ni de `collection` en HTML/CSS/JS, `styles.css` 388/388 llaves y 0 `!important` nuevos, JS en IIFE estricta sin `innerHTML`/`eval`/`document.write`, pruebas funcionales 28/28 + 28/28, recarga 6/6 + 6/6, Cinemanía 12/12 + 27/27, E2E de enlaces 6/6, regresión Blockbuster 6/6 + `index.html` 4/4 + La Libroteca 4/4 + La Disquera 4/4 y 6 capturas de ficha y alta revisadas.

- **Nueva tarea:** revisar el vaciado de estanterías, la eliminación de la pegatina de la TV y el buscador global.
- **Pasos:** comprobar HTML balanceado e IDs únicos, 0 `.vhs-cover-card`/`.vhs-box-3d` estáticos por página, aviso vacío visible y oculto al registrar, 0 restos de la pegatina de la TV, 0 cifras estáticas en elementos con Retro Lagoon, buscador funcional en las cinco páginas (apertura, filtrado, sin resultados, apertura de ficha propia y de otra sección, cierre por Escape/overlay/botón), CSS sin `!important` nuevos, JS estricto y pruebas funcionales, de regresión, Cinemanía y E2E actualizadas.
- **Archivos:** `index.html`, `blockbuster.html`, `libroteca.html`, `disquera.html`, `cinemania.html`, `styles.css`, `blockbuster.js`, `libroteca.js`, `disquera.js`, `cinemania.js`, `search.js`, `TASK.md`, `PLAN.md`, `MEMORY.md`.
- **Dependencias:** Timmy, Pedro y Maria.
- **Estado:** completado; veredicto APTO. `STATIC_FAIL=0` (HTML balanceado en 5 páginas, 0 IDs duplicados, `#searchModal`/`.search-button`/`search.js` presentes y 0 `sticker` en cada página y en el repo), `RETRO_TOTAL_FAIL=0` (0 cifras estáticas en Retro Lagoon: 6/4/3/3/3 muestras), `NF_TOTAL_FAIL=0` (24/24 por estantería vacía, 21/21 index sembrado, 10/10 Cinemanía, 5/5 deeplink por sección, 4/4 hash inválido, navegación real index → Blockbuster), funcionales 33/33 + 9/9 por página, regresión 7/7 + 5/5 + 5/5 + 5/5 (`REGRESSION_ALL_OK`), Cinemanía 12/12 + 27/27, carátulas 9/9 + 9/9 offline y 9/9 + 9/9 online, E2E 6/6 (`FAILED_TOTAL=0`), CSS 3214 líneas / 424/424 llaves / 8 `!important` existentes (0 nuevos) y capturas revisadas (estanterías vacías, buscador con resultados, Cinemanía sin pegatina). Observación no bloqueante: las páginas de estantería conservan el `body` fijo de 1440px preexistente, por lo que a 390px se recorta el lienzo.

- **Nueva tarea:** revisar los formatos nuevos y el pop-up de bienvenida de `index.html`; emitir veredicto.
- **Pasos:** comprobar HTML balanceado e IDs únicos, opciones de formato en los tres `<select>` (MANGA en La Libroteca; DVD, BLU-RAY, 4K UHD y STREAMING en El Blockbuster; CD y STREAMING en La Disquera) y que el alta y el buscador los aceptan; pop-up de bienvenida presente solo en `index.html`, visible en cada carga con el texto exacto, cierre por botón/✕/Escape/backdrop, foco y reapertura en `pageshow` persistente; CSS sin `!important` nuevos, JS estricto, pruebas funcionales, de regresión, Cinemanía, carátulas, E2E y `NF_TOTAL_FAIL=0`; capturas revisadas.
- **Archivos:** `index.html`, `welcome.js`, `styles.css`, `blockbuster.html`, `libroteca.html`, `disquera.html`, `TASK.md`, `PLAN.md`, `MEMORY.md`.
- **Dependencias:** Timmy, Pedro y Maria.
- **Estado:** completado; veredicto APTO. `STATIC_FAIL=0` (HTML balanceado, 0 IDs duplicados, `welcomeModal` solo en `index.html`, texto exacto, formatos requeridos presentes y opciones existentes conservadas); `NF_TOTAL_FAIL=0` (vacíos 27/27 ×3, index 28/28 con W0–W6, Cinemanía 10/10, deeplinks 5/5 ×3, deepbad 4/4, navegación real OK); `REGRESSION_ALL_OK` (index 6/6, blockbuster 7/7, libroteca 7/7, disquera 7/7); `RETRO_TOTAL_FAIL=0`; funcionales 33/33 + 9/9 ×2; Cinemanía 12/12 + 27/27; E2E 6/6 (`FAILED_TOTAL=0`); carátulas 9/9 ×2 offline y 9/9 ×2 online; captura 1440×1000 del pop-up revisada.
