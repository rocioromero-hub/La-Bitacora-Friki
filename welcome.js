/*!
 * welcome.js - Aviso de bienvenida de la página de inicio (Bitácora Friki).
 * Script clásico en IIFE estricto, sin dependencias y sin eventos inline.
 * Se muestra en cada visita a index.html: no guarda estado entre visitas.
 */
(() => {
  'use strict';

  const els = {
    dialog: null,
    acceptBtn: null,
    closeBtn: null
  };

  const isOpen = () => Boolean(els.dialog && (els.dialog.open || els.dialog.hasAttribute('open')));

  const openWelcome = () => {
    if (!els.dialog || isOpen()) {
      return;
    }

    if (typeof els.dialog.showModal === 'function') {
      els.dialog.showModal();
    } else {
      els.dialog.setAttribute('open', '');
    }

    if (els.acceptBtn) {
      els.acceptBtn.focus();
    }
  };

  const closeWelcome = () => {
    if (!els.dialog || !isOpen()) {
      return;
    }

    if (typeof els.dialog.close === 'function') {
      els.dialog.close();
    } else {
      els.dialog.removeAttribute('open');
    }
  };

  const handleCancel = (event) => {
    event.preventDefault();
    closeWelcome();
  };

  const handleDialogClick = (event) => {
    if (event.target === els.dialog) {
      closeWelcome();
    }
  };

  const handlePageShow = (event) => {
    if (event.persisted) {
      openWelcome();
    }
  };

  const bindEvents = () => {
    if (els.acceptBtn) {
      els.acceptBtn.addEventListener('click', closeWelcome);
    }

    if (els.closeBtn) {
      els.closeBtn.addEventListener('click', closeWelcome);
    }

    els.dialog.addEventListener('cancel', handleCancel);
    els.dialog.addEventListener('click', handleDialogClick);
    window.addEventListener('pageshow', handlePageShow);
  };

  const collectElements = () => {
    els.dialog = document.getElementById('welcomeModal');
    els.acceptBtn = document.getElementById('welcomeAcceptBtn');
    els.closeBtn = document.getElementById('welcomeCloseBtn');
  };

  const init = () => {
    collectElements();

    if (!els.dialog) {
      console.warn('welcome.js: falta la estructura del aviso #welcomeModal.');
      return;
    }

    bindEvents();
    openWelcome();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
