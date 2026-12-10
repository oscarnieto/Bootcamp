## Publicación (obligatorio)

- La web se publica con GitHub Pages desde la rama `main`: https://oscarnieto.github.io/Bootcamp/
- Después de cada cambio, sin esperar a que se pida: `git add -A`, commit con un mensaje breve en español y `git push origin main`. No dejar cambios sin subir al terminar un turno.
- Trabajar siempre directamente sobre `main`, sin ramas ni pull requests.
- Si `git push` o `curl` fallan con «SSL certificate … unable to get local issuer certificate», es la red corporativa (inspección HTTPS de Versa Networks): usar `/usr/bin/git` y `/usr/bin/curl` del sistema, que confían en los certificados del llavero de macOS. No desactivar la verificación SSL.
- **Cada vez que se haga un cambio**, terminar la respuesta con el enlace de GitHub Pages para verlo, con `?v=<hash corto del commit>` al final para evitar la caché (p. ej. `https://oscarnieto.github.io/Bootcamp/?v=a1b2c3d`). Si el cambio es en otra página, enlazar esa página.
- GitHub Pages deja los CSS y JS 10 minutos en la caché del navegador y el `?v=` del enlace solo renueva la página: al cambiar `css/estilos.css` o `js/main.js`, actualizar el `?v=AAAAMMDDhhmm` de su `<link>`/`<script>` en **todas** las páginas HTML para que el cambio se vea al momento.
- Antes de dar el enlace, esperar a que el despliegue termine: consultar `https://api.github.com/repos/oscarnieto/Bootcamp/actions/runs?per_page=1` hasta que `head_sha` coincida con el commit subido y `status` sea `completed` (si `conclusion` no es `success`, avisar).
- Esa API, sin autenticar, solo admite 60 consultas por hora: consultar como mucho cada 30 s y con una sola espera a la vez (parar la anterior al subir otro commit). Si se agota, comprobar el despliegue mirando que la página publicada ya pida el `?v=` nuevo de `css/estilos.css`.

## Estructura

- Web estática sin compilación: páginas `.html` en la raíz, estilos en `css/estilos.css`, código en `js/main.js`, imágenes en `img/`.
- `.nojekyll` en la raíz para que GitHub Pages sirva los archivos tal cual. No borrarlo.
- Cabecera, menú y pie se repiten en cada página HTML: al cambiarlos, actualizar todas las páginas.
- Los textos van al tamaño exacto de Figma (nodo 326:1713; antes se pidió reducirlos un 5 % y el diseño nuevo ya trae los tamaños buenos). Cada `font-size` se multiplica por `--t` (1, en `:root`) para poder escalarlos todos a la vez si se pide. Los textos nuevos también deben usar `var(--t)`.

## Maquetación desde Figma

- Programar el diseño de Figma tal cual: medidas, tipografías, colores, espaciados y textos exactos. No inventar ni "mejorar" el diseño.
- Imágenes: usar siempre las de Figma. Exportarlas a 2x del tamaño en que se muestran y optimizarlas en peso con buena resolución: AVIF (calidad ~60) con JPEG de respaldo (calidad ~78), o PNG si necesitan transparencia, con `<picture>`. Convertir con `sips` y **siempre con ancho y alto pares** (con medidas impares `sips` genera AVIF que se ven en blanco); si hace falta, recortar 1 px con `sips -c`. Guardarlas en `img/`, con `width`/`height` y `loading="lazy"` salvo en la primera pantalla.
- Si falta algo (textos, imágenes, iconos, versión móvil, enlaces…), avisar en el momento y dejar un hueco visible marcado como `PENDIENTE`; nunca inventarlo.
- El archivo de Figma está en un equipo de pago donde la cuenta tiene asiento de solo lectura: el conector de Figma se queda sin consultas enseguida. Alternativa que funciona: abrir el enlace en el navegador integrado con la sesión del usuario (en Dev Mode) y usar desde la consola la API de plugins de solo lectura (`figma.getNodeById`, `getStyledTextSegments`, `figma.getImageByHash(h).getBytesAsync()` para las imágenes originales y `exportAsync` para renders). Los datos se pasan con `fetch` a un receptor local en `127.0.0.1`. Las imágenes `CROP` se recortan con su `imageTransform` (`[[sx,0,tx],[0,sy,ty]]`: zona visible de `tx` a `tx+sx` del ancho y de `ty` a `ty+sy` del alto); las `FILL` se cubren centradas.

## Animaciones y efectos de scroll

- Añadir animaciones solo cuando se pidan, con el efecto de ScrollKit indicado.
- Usar exclusivamente ScrollKit (skill `scrollkit`). Archivos del kit: `scroll-kit/css/scroll-kit.css` y `scroll-kit/js/scroll-kit.js`.
- Catálogo de efectos con códigos E01–E31, snippets y recetas: `.claude/skills/scrollkit/EFECTOS.md`. Leerlo antes de añadir cualquier animación.
- Cuando se pida un efecto por código (p. ej. "E16 en la galería"), aplicar el snippet exacto de su ficha.
- No modificar los archivos del kit salvo petición expresa. El diseño va en el CSS del proyecto.
- Toda página HTML nueva parte de `.claude/skills/scrollkit/plantilla.html`.
- Efectos que no estén en el kit solo si se piden expresamente; anotarlos aquí.

### Efectos aplicados en `index.html`

- Textos sin ninguna animación (pedido expresamente): se quitaron E09 de los titulares, E11 de la frase de la introducción y la entrada línea a línea de los párrafos.
- Del kit: E01 (smooth scroll, `data-sk-lerp="0.08"`), E07 (barra de progreso amarilla de 2 px arriba), E19 en el vídeo (el recorte inicial se calcula en `js/main.js` antes de que arranque el kit), E16 + E17 (zoom de 1,2 a 1) en el fondo de «Duración y horarios», E16 en el fondo del pie, E24 entre «¿Dónde estaremos?» y el pie, E14 en las letras de la palabra «bootcamp» del pie (SVG en línea; `data-start="top bottom"` y recorrido de 120 para que se dispare antes del final de la página).
- Fuera del kit, pedidos expresamente: carruseles con arrastre y barra arrastrable; capa azul con la cita del profesorado (Figma 278:1331), que sube de abajo arriba con aceleración y deceleración suaves (se probó que entrara por el lado del cursor y se descartó).
- Carruseles: no usar `data-lenis-prevent` (Lenis les pone `overscroll-behavior: contain` y la página deja de bajar con la rueda). El gesto horizontal se queda en el carrusel con `stopPropagation` en `js/main.js`.
- Mapa: MapLibre (se carga al acercarse a la sección) con el estilo `positron` de OpenFreeMap, gratuito y sin clave, quitando las capas `symbol` (nombres de calles y etiquetas). Los lugares están en `LUGARES` (`js/main.js`). CARTO pide ahora clave de API: no usarlo.

### Lecciones aprendidas en otros proyectos

- En `data-expand` (E19) escribir los porcentajes sin ceros finales (`16.9%`, no `16.90%`): GSAP los interpola mal.
- Las máscaras de E09/E10 cortan g, p, y: ampliarlas por abajo en `estilos.css` (`[data-reveal="lines"] > div`).
- Con E16, el marco necesita alto explícito (no `aspect-ratio`): Safari no resuelve la altura en % de la imagen y aparece una franja del fondo.
- Elementos al final de la página (p. ej. la marca del pie) necesitan `data-start="top bottom"`: nunca llegan al 85 % de la pantalla y no se animarían.
- Un vídeo dentro de una sección fijada con E19 no debe usar E29 (calcula mal la entrada y salida): controlarlo con IntersectionObserver en `js/main.js`.
