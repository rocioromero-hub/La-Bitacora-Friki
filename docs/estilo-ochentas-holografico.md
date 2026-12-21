# Guía de estilo: ochenteros, synthwave y holografía suave

Bitácora Friki · 21/12/2026 · Referencia de trabajo para Emma (diseño), Pedro (CSS) y Maria (JS).
Objetivo: perfilar el look ochentero/retro de la web **sin recargarla**. La base ya existe (fondo retro-neón, fuentes locales Retro Lagoon y Retron 2000, estanterías holográficas por sección). Esta guía fija qué se toma de las referencias, con qué intensidad y cómo se aplica en `index.html`, `styles.css` y `cursor.js`.

---

## 1. Referencias verificadas (consultadas el 21/12/2026)

| # | Referencia | Qué se toma | Qué no se toma |
|---|---|---|---|
| 1 | Wikipedia, *Synthwave* — <https://en.wikipedia.org/wiki/Synthwave> | Definición del género: nostalgia de los 80 (arcade, VHS, neón, rejillas en perspectiva, atardeceres degradados), paleta magenta/cian/violeta y estética deliberadamente artificial. | Saturación extrema y el «todo neón a la vez»: aquí el neón es acento, no fondo. |
| 2 | Wikipedia, *Y2K aesthetic* — <https://en.wikipedia.org/wiki/Y2K_aesthetic> | Lado holográfico: irisaciones, cromo, translucidez, brillos fríos y superficies «líquidas». | Frutas/estrellas Y2K, tipografías redondeadas y colores ácidos ajenos a la marca. |
| 3 | Wikipedia, *Vaporwave* — <https://en.wikipedia.org/wiki/Vaporwave> | Uso decorativo del degradado rosa/turquesa y el guiño irónico a la cultura pop de los 80-90. | Paleta pastel completa y el humor visual; la web mantiene fondo oscuro. |
| 4 | Awwwards, colección *Synthwave* — <https://www.awwwards.com/websites/synthwave/> | Panorama de recursos actuales: rejillas finas, luces de borde, marcos con brillo contenido, profundidad por capas. | Efectos pesados (WebGL, scroll hijacking) que no caben en un sitio estático. |
| 5 | Codrops, *Custom Cursor Effects* (31/01/2019) — <https://tympanus.net/codrops/2019/01/31/custom-cursor-effects/> | Patrón técnico del cursor decorativo: capa propia, partículas con vida corta, sin interferir con la interacción. | Cursores que sustituyen al puntero nativo o capturan clics. |
| 6 | Codrops, *Beyond the Circle: Building a Custom-Shaped Cursor Trail with Three.js and TSL* (24/09/2026) — <https://tympanus.net/codrops/2026/09/24/custom-shaped-cursor-trail/> | Idea del rastro que sigue al puntero solo con interacción real; el cursor nativo sigue visible. | Three.js/WebGL: la pieza es un canvas 2D ligero. |
| 7 | Codrops, *Frontend Rewind 2023 – Day 23* (23/12/2023) — <https://tympanus.net/codrops/2023/12/23/frontend-rewind-2023-day-23/> | Recoge «3D Holographic Blob Shapes» de Pixel Buddha (irisación soñadora) y «GLASSWARE №001» (cristal iridiscente): material de referencia para los iconos. | Descargar o copiar los recursos (licencias y estilo ajenos). |
| 8 | Codrops, *Frontend Rewind 2023 – Day 07* (07/12/2023) — <https://tympanus.net/codrops/2023/12/07/frontend-rewind-2023-day-07/> | «Iridescent crystal with raymarching» de Varun Vachhar y «Iconbuddy»: cristal iridiscente y catálogo de iconos como inspiración. | Técnicas de raymarching; los iconos son SVG locales. |
| 9 | 3dicons — <https://3dicons.co/> | Referencia de icono 3D: volumen claro, luz superior, colores vivos pero limpios, coherencia de familia. | Los SVG del set (CC0) no se reutilizan: se dibujan iconos propios. |
| 10 | Microsoft Fluent UI Emoji — <https://github.com/microsoft/fluentui-emoji> | Referencia de acabado 3D pulido (volumen, brillo, sombra) y de licencia clara (MIT). | Sus assets: no se copian. |
| 11 | Wikimedia Commons, *File:Synthwave.svg* (j4p4n, Openclipart, CC0 1.0) y *Category:Synthwave* — <https://commons.wikimedia.org/wiki/File:Synthwave.svg> | Composición clásica del paisaje synthwave: cielo degradado, sol rayado, horizonte con montañas en silueta y rejilla de neón en perspectiva. Solo se usa como referencia visual (se descargó en la carpeta temporal de trabajo). | El archivo en sí: el fondo del sitio es un **SVG original** (`assets/backgrounds/synthwave-sunset.svg`), sin recursos de terceros. |

> Nota de producción: el generador de imágenes integrado no estaba disponible (`Invalid credential`), así que los cuatro iconos 3D se han dibujado como **SVG originales** con gradientes, luces y sombras. No hay recursos de terceros en `assets/retro-icons/3d/`. Del mismo modo, el nuevo fondo synthwave es un SVG original dibujado a mano inspirado en la referencia 11 y en la estética descrita en la referencia 1.

---

## 2. Identidad visual: «neón de archivo, holograma de vitrina»

La idea rectora: la web es un **archivo retro** (VHS, vinilo, libros, TV CRT) visto a través de una **vitrina holográfica suave**. El fondo oscuro manda; el color llega en forma de luz pastel, reflejos y partículas.

### 2.1 Paleta

**Base (no cambia):**

| Uso | Color |
|---|---|
| Fondo espacio | `#070716` |
| Superficies oscuras | `#121221` / `#0d0d1c` |
| Púrpura cyber | `#4A2CFF` |
| Cian neón | `#00D4FF` |
| Rosa neón | `#FF3399` |
| Blanco cálido | `#F7F2FF` |
| Papel guestbook | `#dcd8cf` / `#ece8df` |
| Barra de título | `#202028` |

**Acentos por sección (estanterías, iconos y tarjetas):**

| Sección | Acento principal | Acento claro | Tercer tono | Uso |
|---|---|---|---|---|
| El Blockbuster | `#a9d4ff` (azul) | `#e2f3ff` | `#c9bcff` (violeta frío) | `--shelf-accent*`, `--card-accent-rgb: 126, 214, 255` |
| La Disquera | `#ffb3df` (rosa) | `#ffe4f4` | `#cbbdff` (lavanda) | `--shelf-accent*`, `--card-accent-rgb: 255, 155, 214` |
| La Libroteca | `#ffe9a0` (mantequilla) | `#fff6d4` | `#d3eec0` (verde menta) | `--shelf-accent*`, `--card-accent-rgb: 255, 224, 140` |
| Cinemanía | `#baa4ff` (violeta) | `#c8ecff` | — | `--card-accent-rgb: 186, 164, 255` |

**Neón suave para el cursor (paleta de partículas):**
`#7ce8ff` (cian), `#a9b8ff` (azul), `#d3a6ff` (violeta), `#ff9bd5` (rosa), `#ffe39a` (mantequilla), `#ffffff` (destello, ~16 % de las partículas).

Regla: los colores de sección tiñen luz (bordes, halos, reflejos), **no** bloques opacos grandes. Los textos siguen en blanco cálido para no perder contraste.

### 2.2 Luz y material

- **Luz superior fría** (como un tubo fluorescente de videoclub) y **rebote de color** desde abajo (el acento de cada sección en las baldas).
- **Holograma = luz, no pintura opaca:** alfas entre `0.10` y `0.48` en degradados; el fondo se sigue viendo a través del irisado.
- **Cristal:** brillos especulares estrechos y alargados, un borde claro superior y una sombra interior oscura que da grosor.
- **Sombras:** siempre oscuras y contenidas (`rgba(8, 6, 40, 0.5-0.6)`), con un halo de color pequeño alrededor del objeto.
- **Iridiscencia:** el color viaja despacio a lo largo de la superficie (gradiente con `background-position` animado), nunca parpadea.

### 2.3 Grano, líneas y escaneo

- Las líneas de rejilla y los escaneos CRT existentes se mantienen, pero en las estanterías se han hecho **finas (1 px) y tenues** (`alpha 0.05-0.06`), separadas 24-28 px.
- El grano/scanline es textura de fondo; no se añaden viñetas nuevas ni ruido sobre el contenido.

### 2.4 Profundidad

- Tres planos: **fondo** (paisaje synthwave fijo + rejilla cian de `body::before`), **vitrina** (marco y baldas holográficas con `backdrop-filter` suave), **objetos** (portadas, iconos, partículas).
- Los iconos y tarjetas usan halo detrás (`::before`), sombra de contacto debajo (`::after`, elipse) y elevación al pasar el ratón (`translateY(-6px) scale(1.04)`).
- En estanterías, el marco deja entrever el fondo (`rgba` + `backdrop-filter: blur(3px) saturate(1.05)`); el interior se oscurece para que las portadas sigan siendo legibles.

### 2.5 Movimiento

- **Lento y continuo** para la luz: `shelf-iridescence` 18 s (marco) / 22 s (baldas), alterno; deriva del paisaje de fondo `synthwave-drift` 42 s alterna; flotación de iconos `category-float` 7 s con desfases de −1.8 s entre tarjetas.
- **Corto y reactivo** para interacción: hover/focus de ~240 ms; partículas del cursor de 0.5 a 1.1 s de vida.
- Se anima **solo** `background-position`, `opacity` y `translate`/`transform` (nada de `width`, `top` o `box-shadow` por frame).
- **Obligatorio** `prefers-reduced-motion: reduce`: sin irisado, sin flotación, sin deriva del fondo, sin partículas y `.cursor-fx` oculto. En puntero táctil (`hover: none` / `pointer: coarse`) no se crea el canvas del cursor.

### 2.6 Tipografía y componentes

- Sin cambios: Retro Lagoon solo en títulos (evitar cifras que Retro Lagoon no dibuja bien) y Retron 2000 en texto/UI. No añadir fuentes externas.
- Los pop-ups, buscador, bienvenida y Cinemanía conservan su estilo; esta guía solo aporta luz y material donde ya había madera o neón plano.
- Accesibilidad: el foco visible (`outline: 2px solid var(--cyan)`, `outline-offset`) no se toca ni se desactiva.

---

## 3. Iconos 3D holográficos (pantalla principal)

**Archivos:** `assets/retro-icons/3d/blockbuster-vhs.svg`, `disquera-vinyl.svg`, `libroteca-books.svg`, `cinemania-tv.svg` (los SVG planos anteriores de `assets/retro-icons/` se conservan como respaldo).

**Contrato visual**

1. Lienzo `viewBox="0 0 256 256"`, fondo transparente; la forma se funde con la página gracias al halo y a la sombra de contacto.
2. Perspectiva coherente: luz principal arriba-izquierda, caras frontales más claras que las laterales, volumen construido con degradados y no con trazos negros.
3. Material iridiscente: cada icono combina su acento de sección con un segundo tono frío (azul→violeta, rosa→lavanda, mantequilla→menta, violeta→cian) y un especular blanco.
4. Sombra `#shadow` con doble `feDropShadow`: una oscura pegada al objeto y otra de color muy suave; elipse `aura` difuminada detrás y elipse `ground` debajo.
5. Destellos puntuales (estrellas de 4 puntas y motas) con moderación: 3-5 por icono, nunca tapando la silueta.
6. Familia: mismo grosor de bisel, mismo grado de redondeo, misma intensidad de brillo.

**Contrato técnico**

- SVG autocontenido sin scripts ni recursos externos; `role="img"`, `aria-labelledby="titulo desc"`, `<title>` y `<desc>` en español, `aria-hidden` no (la imagen tiene texto alternativo en el `<img>`).
- En `index.html`: `<img src="assets/retro-icons/3d/…" alt="… holográfico en 3D" width="256" height="256">` dentro de `.category-card__visual`; no cambian enlaces, textos ni estructura.
- IDs internos de gradientes/filtros únicos por archivo (prefijo por icono) para poder incrustarlos en la misma página sin colisiones.

**Contrato CSS de las tarjetas (Pedro)**

- `.category-card` define `--card-accent-rgb` y `--card-accent-2-rgb`; `#blockbuster`, `#disquera`, `#libroteca` y `#cinemania` fijan los suyos.
- `.category-card__visual` (`position: relative; isolation: isolate`): `::before` es el halo circular difuminado (`z-index: 0`), `::after` la sombra de contacto elíptica (`z-index: 1`) y la `img` va en `z-index: 2` con doble `drop-shadow` (oscuro + acento).
- Flotación con la propiedad `translate` (`category-float`), no con `transform`, para que el hover (`transform: translateY(-5px) scale(1.04)`) no pise la animación.
- Alturas: 218 px en escritorio, 150 px en `≤620 px` y 126 px en `≤400 px`; en móvil la imagen sigue posicionada en absoluto dentro del visual.
- No se usa `mix-blend-mode: screen` en los iconos: el fondo transparente y los halos ya se integran sin aclarar los colores.

---

## 4. Estanterías holográficas suaves

**Dónde:** bloque «Estanterías holográficas suaves por sección» de `styles.css` (`body.page-blockbuster`, `body.page-disquera`, `body.page-libroteca`). Sustituye la versión de alto brillo anterior.

**Qué cambia respecto a la versión intensa**

| Elemento | Antes | Ahora |
|---|---|---|
| Vigas del marco (`#woodenCabinet::before/::after`) | Franjas blancas de hasta `alpha 0.5` y 2 px | Rejilla de 1 px (`alpha 0.05`), haz pastel direccional y velo iridiscente; bordes superior/inferior a `0.36`/`0.4` |
| Baldas (`.wood-tier-shelf`) | Líneas de `alpha 0.2`, brillo exterior `0.52` | Líneas de `alpha 0.06`, haz `--shelf-beam` (máximo `0.48`) y `--shelf-sheen`; sombra exterior `0.22` |
| Marco (`#woodenCabinet`) | Borde `0.78`, tres halos hasta `0.42` | Borde `0.54`, halos `0.2`/`0.1`, `backdrop-filter: blur(3px) saturate(1.05)` |
| Fondo interior (`.wood-shelf-depth-chamber`) | Vetas `alpha 0.42-0.62` | Vetas `0.14-0.38`, luz interior `0.08` |
| Aviso vacío (`.vhs-empty-shelf`) | Borde `0.78`, fondo `0.62` | Borde `0.5`, fondo `0.5`, `blur(3px)` |

**Irisado:** animación `shelf-iridescence` (`alternate`, `ease-in-out`) que mueve `background-position` de las capas `--shelf-beam` (180 % de ancho) y `--shelf-sheen` (240 %) entre `0%` y `100%`; con `prefers-reduced-motion: reduce` se pone `animation: none`.

**Reglas**

- El haz es luz pastel **sobre** las baldas; no se pone detrás de las portadas ni reduce su contraste.
- No se usan `!important` nuevos; la especificidad `body.page-… #woodenCabinet` ya gana a los estilos inline de Tailwind.
- Variables por sección: `--shelf-accent`, `--shelf-accent-rgb`, `--shelf-accent-2`, `--shelf-accent-2-rgb`, `--shelf-accent-3`, `--shelf-accent-3-rgb`, `--shelf-deep`, `--shelf-deep-rgb`, `--shelf-text`, `--shelf-beam`, `--shelf-sheen`.
- Al ajustar intensidades, mantener las alfas del haz entre `0.14` y `0.48` y los bordes por debajo de `0.55`.

---

## 5. Cursor retro con partículas

**Dónde:** `cursor.js` (IIFE estricta, `'use strict'`), enlazado con `defer` en las cinco páginas; estilos `.cursor-fx` al final de `styles.css`.

**Contrato de comportamiento (Maria)**

- Crea un único `<canvas id="cursorFx" class="cursor-fx" aria-hidden="true">` añadido a `<body>`; `position: fixed; inset: 0; z-index: 70; pointer-events: none; mix-blend-mode: screen; opacity: 0.92`.
- Se desactiva si `prefers-reduced-motion: reduce` o `(hover: none), (pointer: coarse)` coinciden en la carga: no crea canvas, no registra listeners y publica la API con `enabled: false`.
- `pointermove` (ratón/lápiz; `pointerType: 'touch'` se ignora): el primer movimiento solo fija la posición; a partir de 3 px de distancia crea 1-3 partículas repartidas a lo largo del tramo (más si el salto supera 36 px).
- `pointerdown`: pequeño estallido de 9 partículas (hasta 12).
- Partículas: 70 % píxeles (`fillRect`) y 30 % estrellas de 4 puntas (curvas cuadráticas con destello), vida 0.5-1.1 s, gravedad leve, frenado, rotación y parpadeo; alfa con curva suave y color de la paleta suave.
- Límite estricto `MAX_PARTICLES = 90` (si se supera, salen las más antiguas); `DPR` limitado a 2.
- `requestAnimationFrame` solo mientras hay partículas; al morir la última se detiene y el canvas queda transparente. Pausa y limpia con `visibilitychange` (pestaña oculta) y `blur` (reinicia el último punto).
- Listeners pasivos (`{ passive: true }`), **sin** `preventDefault`; nunca bloquea clics, scroll, foco ni modales.
- API congelada `window.BitacoraFrikiCursor`: `enabled`, `maxParticles`, `palette`, `spawn(x, y, { count, shape, energy })`, `burst(x, y, count)`, `count()`, `clear()`, `destroy()`. En modo desactivado devuelve la misma API con `enabled: false`, `maxParticles: 0` y funciones sin efecto.
- Sin `innerHTML`, `eval`, `document.write` ni dependencias externas. No guarda nada en `localStorage`.

---

## 6. Fondo synthwave (paisaje fijo)

**Archivos:** `assets/backgrounds/synthwave-sunset.svg` (nuevo, original, 1600 × 1000, 13,6 KB, UTF-8 sin BOM, LF) y `assets/backgrounds/vhs-noise.svg` (nuevo, original, mosaico de 160 × 160 con `feTurbulence` + `feColorMatrix`, 755 B, UTF-8 sin BOM, LF). El patrón anterior `assets/backgrounds/retro-neon-pattern.svg` se conserva como respaldo, pero ya no se usa en `styles.css`.

**Composición**

1. Cielo nocturno degradado (`#040314` → `#87247a` → `#b9348c`) con estrellas de varios tamaños y destellos de 4 puntas.
2. Sol rayado a la derecha (centro en `x=1180, y=480`, radio 160) con degradado amarillo → naranja → rosa → violeta, halo radial y franjas horizontales enmascaradas (`#sunMask`).
3. Horizonte en `y=650`: cordillera oscura a izquierda y derecha con filo iluminado en cian/violeta/rosa, resplandor y línea de horizonte, y reflejo tenue del sol sobre el suelo.
4. Suelo con rejilla de neón en perspectiva (líneas cian → azul → magenta → violeta) y degradado que la desvanece hacia el horizonte.
5. Oscurecido superior y viñeta integrados en el propio SVG. `preserveAspectRatio="xMidYMid slice"` para que cubra cualquier proporción sin deformarse; `role="img"`, `<title>` y `<desc>` en español.

**Integración CSS (Pedro)**

- El fondo vive en `body::after` (`position: fixed; inset: 0; z-index: -3; pointer-events: none`) para que sea estable al hacer scroll, no capture clics y quede siempre bajo el contenido. `body` y `html` ya no pintan el patrón; `html` conserva `background: var(--night)` y `body::after` lleva `background-color: var(--scene-base)` como respaldo si el SVG no cargara.
- Orden de capas bajo el contenido (de atrás hacia delante): `body::after` (`z-index: -3`, paisaje + velos + tintes), `html::before` (`z-index: -2`, bandas de seguimiento VHS) y `html::after` (`z-index: -1`, scanlines + cromo en bordes + grano). Las tres son `position: fixed` con `pointer-events: none`; ninguna captura el puntero.
- Capas de `body::after` (de arriba abajo): velo vertical oscuro semitransparente, tinte radial A, tinte radial B y el paisaje SVG. Las tres superiores son solo luz/velo; el paisaje queda al fondo.
- Variables por sección (en `body` y en `body.page-libroteca`, `body.page-disquera`, `body.page-cinemania`): `--scene-base`, `--scene-tint-a-pos`, `--scene-tint-a` (RGB), `--scene-tint-a-alpha`, `--scene-tint-b-pos`, `--scene-tint-b`, `--scene-tint-b-alpha`. Tintes: portada/Blockbuster violeta + magenta; Libroteca ámbar + coral; Disquera magenta + turquesa; Cinemanía turquesa + magenta.
- Escritorio: `background-size: 108% 108%` con `no-repeat` para permitir la deriva sin mostrar bordes. En pantallas verticales (`@media (max-aspect-ratio: 1/1)`) se cambia a `cover` con encuadre desplazado al sol (`--scene-from: 76% 42%`, `--scene-to: 88% 58%`) para que el sol y la rejilla sigan viéndose en móvil y tablet.
- Las estanterías traen un `body` con fondo propio en su `<style>` inline (`#070716` opaco); se neutraliza con `body.page-blockbuster, body.page-libroteca, body.page-disquera { background: transparent; }`, que gana por especificidad sin `!important` nuevos.
- Se conserva `body::before` (rejilla cian de 34 px con máscara) como textura fina sobre el fondo.

**Efecto VHS (Pedro + Maria)**

- `html::before`: caja fija de `30vh` de alto con dos bandas de seguimiento (`24vh` y `7vh`) en degradado cian → blanco → magenta → negro, con un filo brillante en el centro de la banda principal; se dibuja con `top: 0; left: 0` y `transform: translate3d(0, -32vh, 0)` de base (fuera de pantalla).
- `html::after`: capa fija con tres fondos: scanlines (`repeating-linear-gradient` de 1 px oscuro cada 4 px, alfa 0.24), tinte cromático suave cian en el borde izquierdo y magenta en el derecho, y el mosaico de grano `url('assets/backgrounds/vhs-noise.svg')` repetido en celdas de 160 px. Opacidad base `0.92`.
- El contenido y sus modales quedan por encima de las tres capas; el efecto no se aplica al texto ni a las portadas. Se conserva `body::before` (rejilla cian de 34 px con máscara).

**Animación (Maria)**

- `@keyframes synthwave-drift`: mueve solo la última capa (`background-position` del paisaje) entre `38% 44%` y `62% 56%` con `ease-in-out`, `alternate`, `infinite` y 42 s; las tres capas de velo/tinte permanecen fijas en `0 0`.
- Las posiciones se parametrizan con `--scene-from` / `--scene-to` para reutilizar los mismos keyframes en móvil/tablet.
- `body::after` encadena además `vhs-scene-glitch` (9,5 s, `steps(1, end)`): `transform: translate3d(...) scale(1.006)` con micro-tiradas de ±1,8 px en los instantes 87-90 % y 97-98 % y sobreescaneo del 0,6 % para no descubrir bordes; y `vhs-brightness-flicker` (7,3 s, `steps(1, end)`), que baja la opacidad del paisaje a 0.87 / 0.9 / 0.92 en destellos breves.
- `html::before` usa `vhs-tracking-roll` (11 s, `linear`, `infinite`): desplaza la caja de bandas con `transform: translate3d(0, -32vh, 0)` → `translate3d(0, 102vh, 0)` (solo transform, capa pequeña y compositada).
- `html::after` encadena `vhs-grain` (0,8 s, `steps(1, end)`, 8 saltos de la capa de ruido con las scanlines y el cromo quietos en `0 0`) y `vhs-flicker` (6,5 s, `steps(1, end)`, opacidad 0.92 → 0.8 / 0.86 / 0.95).
- Con `prefers-reduced-motion: reduce` el bloque existente deja `html::before`, `html::after`, `body::after` y los temas de página en `animation: none !important` (reutilizando el `!important` preexistente, sin sumar ninguno) y oculta `html::before` con `display: none`; el paisaje queda quieto en `50% 50%` y `html::after` conserva la textura VHS estática (opacidad 0.92).

**Reglas**

- No añadir filtros pesados (`filter`, `backdrop-filter`) ni animar `background-size`: el movimiento usa `background-position`, `transform` y `opacity`, con `steps(1, end)` en grano y parpadeos.
- El velo superior/inferior y los tintes deben mantener el contraste del texto blanco sobre el sol (especialmente en móvil); el VHS queda debajo del contenido.
- `body::after`, `html::before` y `html::after` nunca llevan `z-index` positivo ni `pointer-events` distintos de `none`.

---

## 7. Lista de comprobación antes de publicar

- [ ] Los acentos de sección se leen como luz pastel, no como plástico opaco.
- [ ] Ningún elemento nuevo tapa texto, portadas ni foco visible.
- [ ] Los iconos se ven nítidos a 72, 120 y 230 px sobre el fondo oscuro.
- [ ] El fondo synthwave se ve en las cinco páginas (sol, montañas y rejilla) con el efecto VHS animado (scanlines, grano, banda de seguimiento, parpadeo y micro-jitter), sin tapar contenido, y en móvil el sol queda encuadrado.
- [ ] Con `prefers-reduced-motion: reduce`: sin irisado, sin flotación, sin deriva del fondo, sin animaciones VHS, banda de seguimiento oculta, sin partículas y `.cursor-fx` con `display: none`.
- [ ] En móvil/táctil no se crea `#cursorFx`.
- [ ] `styles.css` conserva CRLF, llaves equilibradas y los 9 `!important` preexistentes (0 nuevos).
- [ ] HTML, JS, SVG y MD en UTF-8 sin BOM; JS en IIFE estricta sin `innerHTML`/`eval`/`document.write`; `localStorage` intacto (`{version, customTapes[], links{}, nextCustomNumber}`).
- [ ] Pruebas en Chrome headless: carga de las cinco páginas sin errores de consola, iconos con `naturalWidth > 0`, cursor con partículas reales, fondo con animación y VHS activos/avanzando y todo detenido en movimiento reducido, API y modo reducido/táctil.
