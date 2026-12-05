/* Bootcamp Real Estate · interacción de la página */
(function () {
  'use strict';

  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fuentesListas = function () {
    return document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  };

  /* ---------- E19: recorte inicial del vídeo según la pantalla ----------
     Se calcula antes de que arranque ScrollKit para que el marco empiece con
     el tamaño del diseño (ancho de contenido y proporción 1270 × 695,67). */
  var marco = document.querySelector('.video-sec__marco');
  if (marco && window.innerWidth >= 768) {
    var ancho = marco.parentNode.clientWidth;
    var alto = window.innerHeight;
    var cont = document.querySelector('.intro .contenedor');
    var pad = parseFloat(getComputedStyle(cont).paddingLeft) || 0;
    var anchoVideo = cont.getBoundingClientRect().width - 2 * pad;
    var altoVideo = anchoVideo * 695.666 / 1270;
    var arriba = Math.max(0, (alto - altoVideo) / 2) / alto * 100;
    var lados = Math.max(0, (ancho - anchoVideo) / 2) / ancho * 100;
    // Sin ceros finales ("16.9%", no "16.90%"): GSAP interpola mal esos valores
    marco.setAttribute('data-expand', parseFloat(arriba.toFixed(2)) + '% ' + parseFloat(lados.toFixed(2)) + '%');
    // Mismo recorte en CSS mientras arranca el kit, para que no se vea entero
    marco.style.setProperty('--recorte-y', arriba.toFixed(2) + '%');
    marco.style.setProperty('--recorte-x', lados.toFixed(2) + '%');
  }

  /* ---------- Párrafos línea a línea de izquierda a derecha ----------
     [data-lineas-izq]: cada línea, dentro de su máscara, entra deslizándose
     desde la izquierda, una detrás de otra, al llegar al párrafo. ScrollKit
     solo tiene la entrada de abajo arriba (E09); esto usa SplitText del kit.
     Efecto fuera del kit, pedido expresamente para todos los párrafos. */
  var lineasIzq = document.querySelectorAll('[data-lineas-izq]');
  if (lineasIzq.length) {
    document.addEventListener('DOMContentLoaded', function () {
      fuentesListas().then(function () {
        var gsap = window.gsap;
        var listo = gsap && window.SplitText && window.ScrollTrigger && !menosMovimiento;
        if (listo) gsap.registerPlugin(window.ScrollTrigger, window.SplitText);
        lineasIzq.forEach(function (el) {
          if (!listo) { el.style.visibility = 'visible'; return; }
          gsap.set(el, { autoAlpha: 1 });
          window.SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit: function (self) {
              return gsap.from(self.lines, {
                xPercent: -105, duration: 1.3, ease: 'expo.out', stagger: 0.12,
                delay: parseFloat(el.getAttribute('data-delay')) || 0,
                scrollTrigger: { trigger: el, start: 'top 85%', once: true }
              });
            }
          });
        });
        if (listo) window.ScrollTrigger.refresh();
      });
    });
  }

  /* ---------- Carrusel con arrastre ----------
     [data-carrusel]: lista con scroll horizontal (dedo, trackpad o rueda con
     mayúsculas). Con ratón también se arrastra; tras arrastrar no se abre el enlace.
     La rueda vertical sigue moviendo la página (la gestiona el smooth scroll);
     solo el gesto horizontal del trackpad se queda en el carrusel. */
  document.querySelectorAll('[data-carrusel]').forEach(function (pista) {
    pista.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation();
    });

    var arrastrando = false, movido = false, inicioX = 0, inicioScroll = 0;
    pista.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      arrastrando = true;
      movido = false;
      inicioX = e.clientX;
      inicioScroll = pista.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!arrastrando) return;
      var dx = e.clientX - inicioX;
      if (!movido && Math.abs(dx) > 5) { movido = true; pista.classList.add('is-arrastrando'); }
      if (movido) pista.scrollLeft = inicioScroll - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!arrastrando) return;
      arrastrando = false;
      pista.classList.remove('is-arrastrando');
    });
    pista.addEventListener('click', function (e) {
      if (movido) { e.preventDefault(); movido = false; }
    }, true);
    pista.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  /* ---------- Barra del carrusel ----------
     [data-carrusel-barra] = id del carrusel: el tramo grueso se desplaza con el
     scroll del carrusel; al pulsar en la barra salta bajo el puntero y al
     arrastrarla el carrusel le sigue. */
  document.querySelectorAll('[data-carrusel-barra]').forEach(function (barra) {
    var pista = document.getElementById(barra.getAttribute('data-carrusel-barra'));
    var pulgar = barra.querySelector('.barra__pulgar');
    if (!pista || !pulgar) return;

    var actualizar = function () {
      var max = pista.scrollWidth - pista.clientWidth;
      var avance = max > 0 ? Math.min(1, Math.max(0, pista.scrollLeft / max)) : 0;
      pulgar.style.transform = 'translateX(' + (avance * (barra.clientWidth - pulgar.offsetWidth)).toFixed(1) + 'px)';
    };
    pista.addEventListener('scroll', actualizar, { passive: true });
    window.addEventListener('resize', actualizar);
    actualizar();

    var agarre = null;
    var moverA = function (x) {
      var rect = barra.getBoundingClientRect();
      var recorrido = rect.width - pulgar.offsetWidth;
      var avance = recorrido > 0 ? Math.min(1, Math.max(0, (x - rect.left - agarre) / recorrido)) : 0;
      pista.scrollLeft = avance * (pista.scrollWidth - pista.clientWidth);
    };
    barra.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      var p = pulgar.getBoundingClientRect();
      agarre = e.clientX >= p.left && e.clientX <= p.right ? e.clientX - p.left : pulgar.offsetWidth / 2;
      barra.setPointerCapture(e.pointerId);
      barra.classList.add('is-arrastrando');
      pista.classList.add('is-desde-barra');
      moverA(e.clientX);
    });
    barra.addEventListener('pointermove', function (e) {
      if (agarre !== null) moverA(e.clientX);
    });
    var soltar = function () {
      agarre = null;
      barra.classList.remove('is-arrastrando');
      pista.classList.remove('is-desde-barra');
    };
    barra.addEventListener('pointerup', soltar);
    barra.addEventListener('pointercancel', soltar);
  });


  /* ---------- Profesorado: capa que entra por el lado del cursor ----------
     Al entrar el ratón en una tarjeta, la capa azul con la cita aparece desde
     el lado por el que ha entrado (arriba, derecha, abajo o izquierda) y, al
     salir, se va por el lado por el que sale. Con teclado o al tocar, la capa
     sube desde abajo (CSS). */
  var listaProfes = document.querySelector('.profesorado__lista');
  if (listaProfes && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    listaProfes.classList.add('js-lado');
    var ladoDe = function (tarjeta, e) {
      var r = tarjeta.getBoundingClientRect();
      // Posición del cursor respecto al centro, normalizada al tamaño de la tarjeta
      var x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
      var y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
      if (Math.abs(x) > Math.abs(y)) return x > 0 ? 'derecha' : 'izquierda';
      return y > 0 ? 'abajo' : 'arriba';
    };
    listaProfes.querySelectorAll('.profesor').forEach(function (tarjeta) {
      var capa = tarjeta.querySelector('.profesor__capa');
      if (!capa) return;
      tarjeta.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse') return;
        // Coloca la capa en el lado de entrada sin animar y luego la trae
        capa.style.transition = 'none';
        capa.setAttribute('data-lado', ladoDe(tarjeta, e));
        void capa.offsetWidth;
        capa.style.transition = '';
        tarjeta.classList.add('is-encima');
      });
      tarjeta.addEventListener('pointerleave', function (e) {
        if (e.pointerType !== 'mouse') return;
        capa.setAttribute('data-lado', ladoDe(tarjeta, e));
        tarjeta.classList.remove('is-encima');
      });
    });
  }

  /* ---------- Mapa de «¿Dónde estaremos?» ----------
     MapLibre con el mapa de OpenFreeMap (gratuito y sin clave), estilo
     «positron» sin las capas de texto: sin nombres de calles ni etiquetas.
     Marcadores propios; al pulsar uno se abre una ficha con imagen, título y
     texto. La librería se carga solo al acercarse a la sección.
     Para añadir lugares, sumar objetos a LUGARES; «imagen» es la ruta en img/
     (vacía = hueco PENDIENTE). */
  var LUGARES = [
    {
      lat: 40.4475,
      lng: -3.6922,
      titulo: 'Savills C81',
      texto: 'Paseo de la Castellana, 81 · Madrid',
      imagen: ''
    }
  ];
  var MAPLIBRE = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl';
  var ESTILO = 'https://tiles.openfreemap.org/styles/positron';

  var mapaEl = document.querySelector('[data-mapa]');

  var cargarLibreria = function () {
    return new Promise(function (resolver, fallar) {
      if (window.maplibregl) { resolver(); return; }
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = MAPLIBRE + '.css';
      document.head.appendChild(css);
      var js = document.createElement('script');
      js.src = MAPLIBRE + '.js';
      js.onload = resolver;
      js.onerror = fallar;
      document.head.appendChild(js);
    });
  };

  // Ficha del lugar, montada con nodos (sin HTML en texto)
  var crearFicha = function (lugar) {
    var ficha = document.createElement('div');
    ficha.className = 'ficha';
    var imagen = document.createElement('div');
    if (lugar.imagen) {
      imagen.className = 'ficha__imagen';
      var img = document.createElement('img');
      img.src = lugar.imagen;
      img.alt = '';
      imagen.appendChild(img);
    } else {
      imagen.className = 'ficha__imagen pendiente';
      var aviso = document.createElement('span');
      aviso.textContent = 'PENDIENTE · imagen';
      imagen.appendChild(aviso);
    }
    var cuerpo = document.createElement('div');
    cuerpo.className = 'ficha__cuerpo';
    var titulo = document.createElement('p');
    titulo.className = 'ficha__titulo';
    titulo.textContent = lugar.titulo;
    var texto = document.createElement('p');
    texto.className = 'ficha__texto';
    texto.textContent = lugar.texto;
    cuerpo.appendChild(titulo);
    cuerpo.appendChild(texto);
    ficha.appendChild(imagen);
    ficha.appendChild(cuerpo);
    return ficha;
  };

  var iniciarMapa = function (estilo) {
    var ml = window.maplibregl;
    // Fuera las capas de texto e iconos (nombres de calles, etiquetas, POI)
    estilo.layers = estilo.layers.filter(function (capa) { return capa.type !== 'symbol'; });
    delete estilo.sprite;
    delete estilo.glyphs;

    var puntos = LUGARES.map(function (l) { return [l.lng, l.lat]; });
    var mapa = new ml.Map({
      container: mapaEl,
      style: estilo,
      center: puntos[0],
      zoom: 15,
      minZoom: 3,
      maxZoom: 18,
      attributionControl: { compact: true },
      // La rueda sigue moviendo la página; zoom con Ctrl/⌘ + rueda y, en móvil, dos dedos
      cooperativeGestures: true,
      dragRotate: false,
      pitchWithRotate: false,
      locale: {
        'CooperativeGesturesHandler.WindowsHelpText': 'Usa Ctrl + rueda para acercar o alejar el mapa',
        'CooperativeGesturesHandler.MacHelpText': 'Usa ⌘ + rueda para acercar o alejar el mapa',
        'CooperativeGesturesHandler.MobileHelpText': 'Usa dos dedos para mover el mapa',
        'NavigationControl.ZoomIn': 'Acercar',
        'NavigationControl.ZoomOut': 'Alejar'
      }
    });
    mapa.touchZoomRotate.disableRotation();
    mapa.addControl(new ml.NavigationControl({ showCompass: false }), 'bottom-right');
    if (puntos.length > 1) {
      var limites = puntos.reduce(function (b, p) { return b.extend(p); }, new ml.LngLatBounds(puntos[0], puntos[0]));
      mapa.fitBounds(limites, { padding: 80, duration: 0 });
    }

    // Escape cierra la ficha abierta
    var fichas = [];
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') fichas.forEach(function (f) { if (f.isOpen()) f.remove(); });
    });

    LUGARES.forEach(function (lugar) {
      var boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'marcador';
      boton.setAttribute('aria-label', lugar.titulo + ': ver ficha');
      boton.setAttribute('aria-expanded', 'false');
      var simbolo = document.createElement('img');
      simbolo.src = 'favicon.svg';
      simbolo.width = 30;
      simbolo.height = 41;
      simbolo.alt = '';
      boton.appendChild(simbolo);

      var ficha = new ml.Popup({ offset: 56, maxWidth: '260px', closeButton: true, focusAfterOpen: false })
        .setDOMContent(crearFicha(lugar));
      ficha.on('open', function () { boton.classList.add('is-activo'); boton.setAttribute('aria-expanded', 'true'); });
      ficha.on('close', function () { boton.classList.remove('is-activo'); boton.setAttribute('aria-expanded', 'false'); });

      fichas.push(ficha);
      new ml.Marker({ element: boton, anchor: 'bottom' }).setLngLat([lugar.lng, lugar.lat]).addTo(mapa);
      boton.addEventListener('click', function (e) {
        e.stopPropagation();
        if (ficha.isOpen()) ficha.remove();
        else ficha.setLngLat([lugar.lng, lugar.lat]).addTo(mapa);
      });
    });
  };

  if (mapaEl) {
    var arrancar = function () {
      Promise.all([
        cargarLibreria(),
        fetch(ESTILO).then(function (r) { if (!r.ok) throw new Error('estilo'); return r.json(); })
      ]).then(function (res) { iniciarMapa(res[1]); })
        .catch(function () { mapaEl.classList.add('is-sin-mapa'); });
    };
    if ('IntersectionObserver' in window) {
      var vigia = new IntersectionObserver(function (entradas) {
        if (entradas.some(function (en) { return en.isIntersecting; })) { vigia.disconnect(); arrancar(); }
      }, { rootMargin: '800px 0px' });
      vigia.observe(mapaEl);
    } else {
      arrancar();
    }
  }
})();
