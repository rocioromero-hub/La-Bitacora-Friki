/*!
 * search.js - Buscador global de lo registrado (Bitacora Friki).
 * Script clasico en IIFE estricto, sin dependencias y sin eventos inline.
 * Lee customTapes de las tres claves de localStorage y abre la ficha elegida.
 */
(() => {
  'use strict';

  const SECTION_DEFS = Object.freeze([
    Object.freeze({
      id: 'blockbuster',
      label: 'El Blockbuster',
      tag: 'CINE',
      tagClass: 'search-modal__tag--cine',
      page: 'blockbuster.html',
      storageKey: 'bitacoraFriki.vhs.v1'
    }),
    Object.freeze({
      id: 'disquera',
      label: 'La Disquera',
      tag: 'MÚSICA',
      tagClass: 'search-modal__tag--musica',
      page: 'disquera.html',
      storageKey: 'bitacoraFriki.disquera.v1'
    }),
    Object.freeze({
      id: 'libroteca',
      label: 'La Libroteca',
      tag: 'LIBROS',
      tagClass: 'search-modal__tag--libros',
      page: 'libroteca.html',
      storageKey: 'bitacoraFriki.libroteca.v1'
    })
  ]);

  const TEXT = Object.freeze({
    emptyAll: 'Todavía no hay nada registrado. Cuando añadas una cinta, un libro o un disco aparecerá aquí.',
    emptyQuery: (query) => `Sin resultados para «${query}». Prueba con otra palabra.`,
    allOne: '1 cosa registrada en la bitácora.',
    allMany: (count) => `${count} cosas registradas en la bitácora.`,
    oneResult: '1 resultado.',
    manyResults: (count) => `${count} resultados.`
  });

  const els = {};
  let lastFocusedElement = null;

  const byId = (id) => document.getElementById(id);

  const isPlainObject = (value) => Boolean(value)
    && typeof value === 'object'
    && !Array.isArray(value);

  const normalizeText = (value) => String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  const cleanQuery = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();

  const currentPageName = () => {
    const parts = (window.location.pathname || '').split('/');
    const name = parts[parts.length - 1];
    return name || 'index.html';
  };

  /* ------------------------------------------------------------------ */
  /* Lectura de lo registrado                                            */
  /* ------------------------------------------------------------------ */

  const readTapes = (storageKey) => {
    let raw = null;

    try {
      raw = window.localStorage.getItem(storageKey);
    } catch (error) {
      return [];
    }

    if (!raw) {
      return [];
    }

    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      console.warn('search.js: estado ignorado por JSON no válido.');
      return [];
    }

    if (!isPlainObject(parsed) || !Array.isArray(parsed.customTapes)) {
      return [];
    }

    return parsed.customTapes.filter((tape) => isPlainObject(tape)
      && typeof tape.id === 'string'
      && tape.id.trim() !== ''
      && typeof tape.title === 'string'
      && tape.title.trim() !== '');
  };

  const buildItem = (section, order, tape) => {
    const id = tape.id.trim();
    const title = tape.title.trim();
    const metaParts = [
      section.label,
      tape.director,
      tape.year,
      tape.distributor,
      tape.format,
      tape.tapeId
    ]
      .map((value) => (typeof value === 'string' ? value.trim() : ''))
      .filter(Boolean);

    const haystack = normalizeText([
      title,
      section.label,
      tape.director,
      tape.year,
      tape.distributor,
      tape.format,
      tape.synopsis,
      tape.review,
      tape.tapeId,
      tape.link
    ]
      .filter((value) => typeof value === 'string')
      .join(' '));

    return {
      id,
      title,
      page: section.page,
      section: section.label,
      sectionId: section.id,
      tag: section.tag,
      tagClass: section.tagClass,
      href: `${section.page}#ficha=${encodeURIComponent(id)}`,
      meta: metaParts.join(' · '),
      titleKey: normalizeText(title),
      haystack,
      order
    };
  };

  const collectItems = () => {
    const items = [];

    SECTION_DEFS.forEach((section, sectionIndex) => {
      readTapes(section.storageKey).forEach((tape, tapeIndex) => {
        items.push(buildItem(section, sectionIndex * 100000 + tapeIndex, tape));
      });
    });

    return items;
  };

  const searchItems = (query, items) => {
    const source = items || collectItems();
    const terms = normalizeText(query).split(' ').filter(Boolean);
    const queryKey = terms.join(' ');
    const scored = [];

    source.forEach((item) => {
      if (!terms.every((term) => item.haystack.indexOf(term) !== -1)) {
        return;
      }

      let rank = 3;
      if (queryKey && item.titleKey.indexOf(queryKey) === 0) {
        rank = 0;
      } else if (queryKey && item.titleKey.indexOf(queryKey) !== -1) {
        rank = 1;
      } else if (terms.length > 0 && terms.every((term) => item.titleKey.indexOf(term) !== -1)) {
        rank = 2;
      }

      scored.push({ item, rank });
    });

    scored.sort((left, right) => left.rank - right.rank
      || left.item.order - right.item.order
      || left.item.title.localeCompare(right.item.title, 'es', { sensitivity: 'base' }));

    return scored.map((entry) => entry.item);
  };

  const toPublic = (item) => Object.freeze({
    id: item.id,
    title: item.title,
    page: item.page,
    section: item.section,
    tag: item.tag,
    href: item.href,
    meta: item.meta
  });

  /* ------------------------------------------------------------------ */
  /* Pintado de resultados                                               */
  /* ------------------------------------------------------------------ */

  const renderResults = (rawQuery) => {
    if (!els.results || !els.status || !els.empty) {
      return;
    }

    const query = cleanQuery(rawQuery);
    const items = collectItems();
    const matches = searchItems(query, items);

    els.results.textContent = '';
    els.results.hidden = matches.length === 0;

    if (matches.length === 0) {
      els.empty.hidden = false;
      els.status.textContent = '';
      els.empty.textContent = items.length === 0
        ? TEXT.emptyAll
        : TEXT.emptyQuery(query);
      return;
    }

    els.empty.hidden = true;

    if (query === '') {
      els.status.textContent = matches.length === 1
        ? TEXT.allOne
        : TEXT.allMany(matches.length);
    } else {
      els.status.textContent = matches.length === 1
        ? TEXT.oneResult
        : TEXT.manyResults(matches.length);
    }

    const fragment = document.createDocumentFragment();

    matches.forEach((item) => {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'search-modal__result';
      link.href = item.href;
      link.dataset.searchOpen = item.id;
      link.dataset.searchPage = item.page;

      const tag = document.createElement('span');
      tag.className = `search-modal__tag ${item.tagClass}`;
      tag.textContent = item.tag;

      const body = document.createElement('span');
      body.className = 'search-modal__result-body';

      const title = document.createElement('span');
      title.className = 'search-modal__result-title';
      title.textContent = item.title;

      const meta = document.createElement('span');
      meta.className = 'search-modal__result-meta';
      meta.textContent = item.meta;

      body.append(title, meta);

      const openLabel = document.createElement('span');
      openLabel.className = 'search-modal__result-open';
      openLabel.textContent = 'ABRIR ›';
      openLabel.setAttribute('aria-hidden', 'true');

      link.append(tag, body, openLabel);
      li.append(link);
      fragment.appendChild(li);
    });

    els.results.appendChild(fragment);
  };

  /* ------------------------------------------------------------------ */
  /* Apertura y cierre del diálogo                                       */
  /* ------------------------------------------------------------------ */

  const openSearch = (focusOrigin = null) => {
    if (!els.dialog) {
      return false;
    }

    if (!els.dialog.open) {
      if (focusOrigin instanceof HTMLElement) {
        lastFocusedElement = focusOrigin;
      } else {
        lastFocusedElement = document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      }
    }

    if (els.input) {
      els.input.value = '';
    }

    renderResults('');

    if (typeof els.dialog.showModal === 'function') {
      if (!els.dialog.open) {
        try {
          els.dialog.showModal();
        } catch (error) {
          console.warn('search.js: showModal no está disponible.', error);
          els.dialog.setAttribute('open', '');
        }
      }
    } else {
      els.dialog.setAttribute('open', '');
    }

    if (els.input) {
      els.input.focus();
    }

    return true;
  };

  const closeSearch = ({ restoreFocus = true } = {}) => {
    if (!els.dialog) {
      return false;
    }

    const previousFocus = lastFocusedElement;
    lastFocusedElement = null;

    if (els.dialog.open && typeof els.dialog.close === 'function') {
      try {
        els.dialog.close();
      } catch (error) {
        els.dialog.removeAttribute('open');
      }
    } else {
      els.dialog.removeAttribute('open');
    }

    if (restoreFocus && previousFocus instanceof HTMLElement && document.contains(previousFocus)) {
      previousFocus.focus({ preventScroll: true });
    }

    return true;
  };

  /* ------------------------------------------------------------------ */
  /* Eventos                                                             */
  /* ------------------------------------------------------------------ */

  const handleInput = () => {
    renderResults(els.input ? els.input.value : '');
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    handleInput();
  };

  const handleResultClick = (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const link = event.target.closest('.search-modal__result');
    if (!link) {
      return;
    }

    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    const page = link.dataset.searchPage || '';
    const id = link.dataset.searchOpen || '';

    if (page !== currentPageName()) {
      closeSearch({ restoreFocus: false });
      return;
    }

    const targetHash = `#ficha=${encodeURIComponent(id)}`;
    if (window.location.hash === targetHash) {
      event.preventDefault();
      closeSearch({ restoreFocus: false });
      document.dispatchEvent(new CustomEvent('bitacora:abrir-ficha', { detail: { id } }));
      return;
    }

    closeSearch({ restoreFocus: false });
  };

  const handleDialogCancel = (event) => {
    event.preventDefault();
    closeSearch();
  };

  const handleDialogClick = (event) => {
    if (event.target === els.dialog) {
      closeSearch();
    }
  };

  const handleKeydown = (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) {
      return;
    }

    if (String(event.key || '').toLowerCase() !== 'k') {
      return;
    }

    event.preventDefault();
    openSearch();
  };

  const handleStorage = () => {
    if (els.dialog && els.dialog.open) {
      handleInput();
    }
  };

  const bindEvents = () => {
    document.querySelectorAll('.search-button').forEach((button) => {
      button.addEventListener('click', () => openSearch(button));
    });

    if (els.closeBtn) {
      els.closeBtn.addEventListener('click', () => closeSearch());
    }

    if (els.form) {
      els.form.addEventListener('submit', handleFormSubmit);
    }

    if (els.input) {
      els.input.addEventListener('input', handleInput);
      els.input.addEventListener('search', handleInput);
    }

    if (els.results) {
      els.results.addEventListener('click', handleResultClick);
    }

    if (els.dialog) {
      els.dialog.addEventListener('cancel', handleDialogCancel);
      els.dialog.addEventListener('click', handleDialogClick);
    }

    window.addEventListener('keydown', handleKeydown);
    window.addEventListener('storage', handleStorage);
    document.addEventListener('bitacora:datos-actualizados', handleStorage);
    window.addEventListener('hashchange', () => {
      if (els.dialog && els.dialog.open) {
        closeSearch({ restoreFocus: false });
      }
    });
  };

  const collectElements = () => {
    els.dialog = byId('searchModal');
    els.form = byId('searchForm');
    els.input = byId('searchInput');
    els.closeBtn = byId('searchCloseBtn');
    els.results = byId('searchResults');
    els.status = byId('searchStatus');
    els.empty = byId('searchEmpty');
  };

  const init = () => {
    collectElements();

    if (!els.dialog || !els.form || !els.input || !els.results || !els.status || !els.empty) {
      console.warn('search.js: falta la estructura del buscador #searchModal.');
      return;
    }

    bindEvents();
  };

  const api = Object.freeze({
    normalize: normalizeText,
    readRegistered: () => collectItems().map(toPublic),
    search: (query) => searchItems(query).map(toPublic),
    open: openSearch,
    close: closeSearch
  });

  window.BitacoraFrikiSearch = api;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
