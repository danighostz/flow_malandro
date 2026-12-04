/* =========================================================
   FLOW MALANDRO — Lógica del sitio
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- CONFIGURACIÓN ---------------- */
  const WA_NUMBER = '527445356084';           // WhatsApp destino
  const PRECIOS = {
    'Corte Normal': 120,
    'Corte Desvanecido': 130
  };

  /* ---------------- ELEMENTOS ---------------- */
  const hamburger   = document.getElementById('hamburger');
  const nav         = document.getElementById('nav');
  const modal       = document.getElementById('modal');
  const form        = document.getElementById('formCita');
  const inputNombre = document.getElementById('nombre');
  const selectCorte = document.getElementById('corte');
  const inputDia    = document.getElementById('dia');
  const selectHora  = document.getElementById('hora');
  const anticipoEl  = document.getElementById('anticipo');
  const header      = document.getElementById('header');

  /* Lightbox */
  const lightbox      = document.getElementById('lightbox');
  const lightboxImg   = document.getElementById('lightboxImg');

  /* =========================================================
     FECHA MÍNIMA DEL CALENDARIO (HOY)
     ========================================================= */
  function hoyISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  if (inputDia) {
    inputDia.min = hoyISO();
  }

  /* Formatea una fecha ISO (YYYY-MM-DD) a texto legible en español */
  function formatearFecha(iso) {
    if (!iso) return '';
    const partes = iso.split('-');
    if (partes.length !== 3) return iso;
    const fecha = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
    const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
                   'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    return dias[fecha.getDay()] + ' ' + fecha.getDate() + ' de ' + meses[fecha.getMonth()] + ' de ' + fecha.getFullYear();
  }

  /* =========================================================
     ABRIR EL SELECTOR DE FECHA (DATE PICKER) DE FORMA FIABLE
     ========================================================= */
  function abrirDatePicker() {
    if (!inputDia) return;
    // Método moderno: showPicker() (Chrome/Edge/Opera)
    if (typeof inputDia.showPicker === 'function') {
      try {
        inputDia.showPicker();
        return;
      } catch (err) {
        /* Si falla (ej. por falta de gesto de usuario), hacemos fallback */
      }
    }
    // Fallback: focus + click (iOS/Safari y navegadores antiguos)
    inputDia.focus();
    inputDia.click();
  }

  /* =========================================================
     MENÚ HAMBURGUESA
     ========================================================= */
  function cerrarMenu() {
    if (!nav || !hamburger) return;
    nav.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    if (!modal || !modal.classList.contains('open')) {
      document.body.classList.remove('lock');
    }
  }

  function toggleMenu() {
    if (!nav || !hamburger) return;
    const abierto = nav.classList.toggle('open');
    hamburger.classList.toggle('active', abierto);
    hamburger.setAttribute('aria-expanded', abierto ? 'true' : 'false');

    if (abierto && (!modal || !modal.classList.contains('open'))) {
      document.body.classList.add('lock');
    } else if (!abierto && (!modal || !modal.classList.contains('open'))) {
      document.body.classList.remove('lock');
    }
  }

  if (hamburger) {
    hamburger.addEventListener('click', toggleMenu);
  }

  if (nav) {
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', cerrarMenu);
    });
  }

  /* =========================================================
     MODAL DE AGENDADO
     ========================================================= */
  function abrirModal(cortePreseleccionado) {
    if (!modal) return;

    if (cortePreseleccionado && selectCorte && PRECIOS[cortePreseleccionado]) {
      selectCorte.value = cortePreseleccionado;
    }
    actualizarAnticipo();

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
    cerrarMenu();

    // NO hacemos focus() automático en el nombre: en móvil el teclado
    // tapa el date picker y puede impedir que se abra.
    // Solo hacemos focus en el nombre si NO es un dispositivo táctil.
    const esTactil = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    if (!esTactil && inputNombre) {
      setTimeout(function () {
        inputNombre.focus();
      }, 320);
    }
  }

  function cerrarModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock');
  }

  /* Botones que abren el formulario (en Precios y en Cortes) */
  document.querySelectorAll('.open-modal').forEach(function (btn) {
    btn.addEventListener('click', function () {
      abrirModal(btn.getAttribute('data-corte'));
    });
  });

  /* Cierre del modal: fondo, botón X y tecla ESC */
  if (modal) {
    modal.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', cerrarModal);
    });
  }

  /* =========================================================
     LIGHTBOX (AMPLIAR IMÁGENES DE CORTES)
     ========================================================= */
  function abrirLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || 'Corte ampliado';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
  }

  function cerrarLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.src = '';
    document.body.classList.remove('lock');
  }

  /* Selecciona imágenes ampliables: galería de cortes + servicios */
  const imagenesAmpliables = document.querySelectorAll(
    '.gallery .card__img img, .cards .card__img img'
  );

  imagenesAmpliables.forEach(function (img) {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', function () {
      abrirLightbox(img.getAttribute('src'), img.getAttribute('alt'));
    });
  });

  if (lightbox) {
    lightbox.querySelectorAll('[data-lightbox-close]').forEach(function (el) {
      el.addEventListener('click', cerrarLightbox);
    });
  }

  /* Cierre global con ESC */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (lightbox && lightbox.classList.contains('open')) cerrarLightbox();
      if (modal && modal.classList.contains('open')) cerrarModal();
      if (nav && nav.classList.contains('open')) cerrarMenu();
    }
  });

  /* =========================================================
     CÁLCULO DEL ANTICIPO (50%)
     ========================================================= */
  function actualizarAnticipo() {
    if (!selectCorte || !anticipoEl) return;
    const corte = selectCorte.value;
    const precio = PRECIOS[corte] || 0;
    const anticipo = Math.round(precio / 2);
    anticipoEl.textContent = '$' + anticipo + ' MXN';
  }

  if (selectCorte) {
    selectCorte.addEventListener('change', actualizarAnticipo);
    actualizarAnticipo();
  }

  /* =========================================================
     DATE PICKER: abrir al hacer click/tap en el campo de fecha
     ========================================================= */
  if (inputDia) {
    // Al hacer click en el input (incluye tap en móvil)
    inputDia.addEventListener('click', function () {
      abrirDatePicker();
    });

    // Al enfocar con teclado (Tab) también abrimos el picker
    inputDia.addEventListener('focus', function (e) {
      // Evitar bucle: solo si el foco vino de teclado, no de click
      if (e.detail === 0) {
        abrirDatePicker();
      }
    });

    // Validación: no permitir fechas anteriores a hoy
    inputDia.addEventListener('change', function () {
      if (inputDia.value && inputDia.value < hoyISO()) {
        inputDia.setCustomValidity('La fecha no puede ser anterior a hoy.');
        inputDia.reportValidity();
        inputDia.value = '';
      } else {
        inputDia.setCustomValidity('');
      }
    });

    // También limpiamos el mensaje al escribir
    inputDia.addEventListener('input', function () {
      inputDia.setCustomValidity('');
    });
  }

  /* =========================================================
     BOTONES DE COPIAR (TRANSFERENCIAS)
     ========================================================= */
  function copiarTexto(texto, btn) {
    function feedback(ok) {
      if (!btn) return;
      btn.classList.add(ok ? 'copied' : 'copy-error');
      const label = btn.querySelector('span');
      const original = label ? label.textContent : '';
      if (label) label.textContent = ok ? '¡Copiado!' : 'Error';
      setTimeout(function () {
        btn.classList.remove('copied', 'copy-error');
        if (label) label.textContent = original;
      }, 1500);
    }

    /* Método moderno (requiere HTTPS o localhost) */
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(texto).then(function () {
        feedback(true);
      }).catch(function () {
        feedback(false);
      });
      return;
    }

    /* Fallback para HTTP o navegadores antiguos */
    const textarea = document.createElement('textarea');
    textarea.value = texto;
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(textarea);
    feedback(ok);
  }

  document.querySelectorAll('.btn-copy').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();

      const targetId = btn.getAttribute('data-copy-target');
      const target = targetId ? document.getElementById(targetId) : null;

      let texto = '';
      if (target) {
        texto = (target.textContent || '').trim();
      } else {
        /* Fallback: busca el .transfer-card más cercano */
        const card = btn.closest('.transfer-card');
        const valueEl = card ? card.querySelector('.transfer-card__value') : null;
        if (valueEl) texto = (valueEl.textContent || '').trim();
      }

      if (!texto) return;
      copiarTexto(texto, btn);
    });
  });

  /* =========================================================
     ENVÍO DEL FORMULARIO A WHATSAPP
     ========================================================= */
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const nombre = (inputNombre && inputNombre.value || '').trim();
      const corte  = selectCorte ? selectCorte.value : 'Corte Normal';
      const dia    = inputDia ? inputDia.value : '';
      const hora   = selectHora ? selectHora.value : '';
      const precio = PRECIOS[corte] || 0;
      const anticipo = Math.round(precio / 2);

      /* ---- Validación manual ---- */
      if (!nombre) {
        alert('Por favor escribe tu nombre.');
        if (inputNombre) inputNombre.focus();
        return;
      }
      if (!dia) {
        alert('Por favor selecciona el día de tu cita.');
        if (inputDia) {
          abrirDatePicker();
          inputDia.focus();
        }
        return;
      }
      if (dia < hoyISO()) {
        alert('La fecha de la cita no puede ser anterior a hoy.');
        if (inputDia) {
          inputDia.value = '';
          abrirDatePicker();
          inputDia.focus();
        }
        return;
      }
      if (!hora) {
        alert('Por favor selecciona la hora de tu cita.');
        if (selectHora) selectHora.focus();
        return;
      }

      /* ---- Mensaje de WhatsApp ---- */
      const mensaje =
        '¡Hola Alexis Barber! 👋\n' +
        'Ya transferí el 50% y quiero agendar mi cita en FLOW MALANDRO.\n\n' +
        '👤 Nombre: ' + nombre + '\n' +
        '✂️ Tipo de corte: ' + corte + '\n' +
        '💵 Precio: $' + precio + ' MXN\n' +
        '💳 Anticipo (50%): $' + anticipo + ' MXN\n' +
        '📅 Día de la cita: ' + formatearFecha(dia) + '\n' +
        '⏰ Hora de la cita: ' + hora + '\n' +
        '📍 Sucursal: Colonia La Frontera, Aguacatillo\n\n' +
        '📎 Adjunto mi comprobante de transferencia.\n' +
        'Quedo atento a la confirmación. 🙌';

      const url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(mensaje);

      window.open(url, '_blank', 'noopener');

      setTimeout(function () {
        cerrarModal();
        form.reset();
        if (inputDia) {
          inputDia.min = hoyISO();
          inputDia.value = '';
          inputDia.setCustomValidity('');
        }
        if (selectHora) selectHora.selectedIndex = 0;
        actualizarAnticipo();
      }, 400);
    });
  }

  /* =========================================================
     HEADER CON SOMBRA AL HACER SCROLL (optimizado con rAF)
     ========================================================= */
  if (header) {
    let ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          if (window.scrollY > 30) {
            header.style.boxShadow = '0 8px 40px rgba(0,0,0,.9), 0 0 26px rgba(255,0,51,.22)';
          } else {
            header.style.boxShadow = '0 6px 30px rgba(0,0,0,.7)';
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

})();