/* Bootcamp Real Estate · interacción de la página */
(function () {
  'use strict';

  /* ---------- Carrusel con arrastre ----------
     [data-carrusel]: lista con scroll horizontal (dedo, trackpad o rueda con
     mayúsculas). Con ratón también se arrastra; tras arrastrar no se abre el enlace. */
  document.querySelectorAll('[data-carrusel]').forEach(function (pista) {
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
})();
