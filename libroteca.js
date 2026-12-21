/*!
 * libroteca.js — Pop-up único de ficha y registro de libros (Bitácora Friki).
 * Script clásico en IIFE estricto, sin dependencias y sin eventos inline.
 * Portadas locales de assets/covers/libroteca/ y URLs https:// opcionales.
 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Constantes                                                          */
  /* ------------------------------------------------------------------ */

  const STORAGE_KEY = 'bitacoraFriki.libroteca.v1';
  const SECTION_ID = 'libroteca';
  const STORAGE_VERSION = 1;
  const COVER_DEBOUNCE_MS = 400;
  const LABEL_MAX_LENGTH = 28;
  const HALF_STAR_THRESHOLD = 0.25;
  const TAPES_PER_ROW = 7;
  const MIN_TEXT_LENGTH = 2;
  const MAX_TEXT_LENGTH = 80;
  const MIN_YEAR = 1888;
  const MIN_DURATION = 1;
  const MAX_DURATION = 9999;
  const MIN_SCORE = 1;
  const MAX_SCORE = 5;
  const MIN_SYNOPSIS = 10;
  const MAX_SYNOPSIS = 320;
  const MIN_REVIEW = 10;
  const MAX_REVIEW = 240;

  const TEXT = Object.freeze({
    barDetail: 'LIBROTECA // FICHA GUESTBOOK - ARCHIVO LIBROS & PAPEL',
    barRegister: 'LIBROTECA // ALTA DE LIBRO - ARCHIVO LIBROS & PAPEL',
    headingDetailFallback: 'FICHA DE LIBRO',
    headingRegister: 'REGISTRAR LIBRO',
    tapeIdRegister: '[ LIBRO #NUEVO ]',
    tapeIdFallback: '[ LIBRO #— ]',
    coverPlaceholder: 'PORTADA NO DISPONIBLE',
    emptySynopsis: 'Sin sinopsis registrada.',
    emptyReview: 'Sin nota de guestbook.',
    emptyValue: '—',
    linkAdd: 'AÑADIR LINK',
    linkEdit: 'EDITAR LINK',
    externalLink: 'VER ENLACE EXTERNO ↗',
    linkSaved: 'Enlace guardado.',
    linkRemoved: 'Enlace eliminado.',
    linkInvalid: 'Usa una URL https:// válida.',
    coverInvalid: 'Usa una URL https:// válida de imagen.',
    saveError: 'No se pudo guardar en este navegador.'
  });

  // Los títulos de la estantería legacy coinciden directamente con las carátulas.
  const LEGACY_ALIASES = Object.freeze({});

  /* ------------------------------------------------------------------ */
  /* Estado del módulo                                                   */
  /* ------------------------------------------------------------------ */

  const els = {};
  let legacyIndex = new Map();
  let fieldRules = [];
  let state = createEmptyState();
  let currentRecord = null;
  let lastFocusedElement = null;
  let coverRequestId = 0;
  let coverPreviewTimer = 0;

  /* ------------------------------------------------------------------ */
  /* Utilidades                                                          */
  /* ------------------------------------------------------------------ */

  const byId = (id) => document.getElementById(id);

  const normalizeTitle = (value) => String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  const isPlainObject = (value) => Boolean(value)
    && typeof value === 'object'
    && !Array.isArray(value);

  const isHttpsUrl = (value) => {
    if (typeof value !== 'string' || value.trim() === '') {
      return false;
    }

    try {
      return new URL(value.trim()).protocol === 'https:';
    } catch (error) {
      return false;
    }
  };

  // Las portadas locales se resuelven de forma relativa dentro del proyecto.
  const LOCAL_COVER_PATTERN = /^assets\/covers\/libroteca\/[a-z0-9-]+\.svg$/;

  const isLocalCover = (value) => typeof value === 'string'
    && LOCAL_COVER_PATTERN.test(value.trim());

  const isCoverSource = (value) => isHttpsUrl(value) || isLocalCover(value);

  const toCssUrl = (url) => `url("${url.replace(/"/g, '%22')}")`;

  const formatScore = (score) => `${score.toFixed(1)} / 5.0`;

  // Los libros nuevos guardan las páginas en crudo ("412"); en la ficha se muestran
  // como en la vista previa ("412 PÁG"). Los valores legacy ("412 PÁG") se dejan tal cual.
  const formatDuration = (value) => {
    const text = String(value ?? '').trim();
    if (text === '') {
      return TEXT.emptyValue;
    }

    return /^\d+$/.test(text) ? `${text} PÁG` : text;
  };

  const truncateLabel = (title) => {
    const text = String(title ?? '').trim();
    if (text.length <= LABEL_MAX_LENGTH) {
      return text;
    }

    return `${text.slice(0, LABEL_MAX_LENGTH - 1).trimEnd()}…`;
  };

  // El script inline de carátulas marca las portadas caídas añadiendo este sufijo
  // al aria-label; lo retiramos para seguir cruzando el título con la estantería legacy.
  const UNAVAILABLE_LABEL_SUFFIX = /\s+—\s+carátula no disponible\s*$/i;

  const cleanCardLabel = (value) => String(value ?? '').replace(UNAVAILABLE_LABEL_SUFFIX, '').trim();

  const readInlineCover = (card) => {
    if (!(card instanceof HTMLElement)) {
      return '';
    }

    const raw = card.style.getPropertyValue('--cover').trim();
    const match = raw.match(/url\(\s*(['"]?)(.*?)\1\s*\)/i);
    const candidate = match ? match[2].trim() : '';

    return isCoverSource(candidate) ? candidate : '';
  };

  const resolveOfficialCover = (title) => {
    const api = window.BitacoraFrikiCovers;
    if (!api || typeof api.resolveCoverUrl !== 'function') {
      return '';
    }

    try {
      const url = api.resolveCoverUrl(title);
      return isCoverSource(url) ? url.trim() : '';
    } catch (error) {
      console.warn('libroteca.js: no se pudo resolver la carátula oficial.', error);
      return '';
    }
  };

  /* ------------------------------------------------------------------ */
  /* Persistencia                                                        */
  /* ------------------------------------------------------------------ */

  function createEmptyState() {
    return {
      version: STORAGE_VERSION,
      customTapes: [],
      links: {},
      nextCustomNumber: 1
    };
  }

  const normalizeStoredTape = (tape) => {
    if (!isPlainObject(tape) || typeof tape.id !== 'string' || typeof tape.title !== 'string') {
      return null;
    }

    const score = Number.parseFloat(tape.score);

    return {
      id: tape.id,
      tapeId: typeof tape.tapeId === 'string' ? tape.tapeId : '',
      title: tape.title,
      director: typeof tape.director === 'string' ? tape.director : '',
      year: typeof tape.year === 'string' ? tape.year : '',
      distributor: typeof tape.distributor === 'string' ? tape.distributor : '',
      duration: typeof tape.duration === 'string' ? tape.duration : '',
      format: typeof tape.format === 'string' ? tape.format : '',
      score: Number.isFinite(score) ? score : 0,
      synopsis: typeof tape.synopsis === 'string' ? tape.synopsis : '',
      review: typeof tape.review === 'string' ? tape.review : '',
      coverUrl: isCoverSource(tape.coverUrl) ? tape.coverUrl.trim() : '',
      link: isHttpsUrl(tape.link) ? tape.link : '',
      createdAt: typeof tape.createdAt === 'string' ? tape.createdAt : '',
      updatedAt: typeof tape.updatedAt === 'string' ? tape.updatedAt : ''
    };
  };

  const sanitizeLinks = (value) => {
    const result = {};
    if (!isPlainObject(value)) {
      return result;
    }

    Object.entries(value).forEach(([key, url]) => {
      if (isHttpsUrl(url)) {
        result[key] = url;
      }
    });

    return result;
  };

  const buildStateFromData = (rawTapes, rawLinks, storedNextNumber) => {
    const customTapes = (Array.isArray(rawTapes) ? rawTapes : []).map(normalizeStoredTape).filter(Boolean);
    const highestId = customTapes.reduce((highest, tape) => {
      const match = /^custom-(\d+)$/.exec(tape.id);
      return match ? Math.max(highest, Number(match[1])) : highest;
    }, 0);

    const storedNext = Number.isInteger(storedNextNumber) && storedNextNumber > 0
      ? storedNextNumber
      : 1;

    return {
      version: STORAGE_VERSION,
      customTapes,
      links: sanitizeLinks(rawLinks),
      nextCustomNumber: Math.max(storedNext, highestId + 1, customTapes.length + 1)
    };
  };

  const readStoredState = () => {
    let raw = null;

    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      console.warn('libroteca.js: no se pudo leer localStorage.', error);
      return createEmptyState();
    }

    if (!raw) {
      return createEmptyState();
    }

    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      console.warn('libroteca.js: el estado guardado no es JSON válido.', error);
      return createEmptyState();
    }

    if (!isPlainObject(parsed) || !Array.isArray(parsed.customTapes)) {
      console.warn('libroteca.js: el estado guardado no tiene la forma esperada.');
      return createEmptyState();
    }

    if (parsed.links !== undefined && !isPlainObject(parsed.links)) {
      console.warn('libroteca.js: los enlaces guardados no tienen la forma esperada.');
      return createEmptyState();
    }

    return buildStateFromData(parsed.customTapes, parsed.links, parsed.nextCustomNumber);
  };

  const saveState = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      console.error('libroteca.js: no se pudo guardar el estado.', error);
      setModalStatus(TEXT.saveError);
      return false;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Índice legacy (#woodenCabinetLegacy)                                */
  /* ------------------------------------------------------------------ */

  const buildLegacyIndex = () => {
    const index = new Map();
    const legacyShelf = byId('woodenCabinetLegacy');
    if (!legacyShelf) {
      console.warn('libroteca.js: no se encontró la estantería legacy.');
      return index;
    }

    legacyShelf.querySelectorAll('.vhs-box-3d').forEach((box) => {
      const title = (box.dataset.title || '').trim();
      if (!title) {
        return;
      }

      const directorParts = (box.dataset.director || '').split('·');
      const score = Number.parseFloat(box.dataset.score);

      index.set(normalizeTitle(title), {
        title,
        director: (directorParts[0] || '').trim(),
        year: (directorParts[1] || '').trim(),
        distributor: (box.dataset.distributor || '').trim(),
        duration: (box.dataset.duration || '').trim(),
        format: (box.dataset.format || '').trim(),
        tapeId: (box.dataset.tapeId || '').trim(),
        score: Number.isFinite(score) ? score : 0,
        synopsis: (box.dataset.synopsis || '').trim(),
        review: (box.dataset.review || '').trim()
      });
    });

    return index;
  };

  const findLegacyRecord = (title) => {
    const baseKey = normalizeTitle(title);
    if (!baseKey) {
      return null;
    }

    const alias = LEGACY_ALIASES[baseKey];
    const lookupKey = alias ? normalizeTitle(alias) : baseKey;

    return legacyIndex.get(lookupKey) || null;
  };

  const createFallbackRecord = (title) => ({
    title: String(title ?? '').trim(),
    director: '',
    year: '',
    distributor: '',
    duration: '',
    format: '',
    tapeId: '',
    score: 0,
    synopsis: '',
    review: ''
  });

  const resolveRecordForCard = (card) => {
    const customId = card.dataset.customTape || '';
    if (customId) {
      const tape = state.customTapes.find((item) => item.id === customId);
      if (tape) {
        return {
          ...tape,
          key: tape.id,
          isCustom: true,
          coverUrl: isCoverSource(tape.coverUrl) ? tape.coverUrl.trim() : ''
        };
      }
    }

    const label = cleanCardLabel(card.getAttribute('aria-label') || card.dataset.label || '');
    const legacy = findLegacyRecord(label);
    const inlineCover = readInlineCover(card);
    const base = legacy || createFallbackRecord(label);
    // Si el script de carátulas ya descartó la portada remota (sin carátula oficial
    // o fallo de red), la ficha usa la portada local que conserva la tarjeta.
    const remoteFailed = card.dataset.coverStatus === 'local';
    const officialCover = remoteFailed ? '' : resolveOfficialCover(label);

    return {
      ...base,
      key: normalizeTitle(base.title) || normalizeTitle(label),
      isCustom: false,
      coverUrl: officialCover || inlineCover
    };
  };

  /* ------------------------------------------------------------------ */
  /* Pintado de la estantería (cintas propias)                           */
  /* ------------------------------------------------------------------ */

  const createTapeCard = (tape) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'vhs-cover-card';
    card.dataset.customTape = tape.id;
    card.setAttribute('aria-label', tape.title);
    card.dataset.label = truncateLabel(tape.title);
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-controls', 'vhsModal');

    if (isCoverSource(tape.coverUrl)) {
      card.style.setProperty('--cover', toCssUrl(tape.coverUrl));
    } else {
      card.dataset.coverStatus = 'unavailable';
    }

    return card;
  };

  const renderCustomTapes = () => {
    if (!els.cabinet) {
      return;
    }

    els.cabinet.querySelectorAll('[data-custom-row]').forEach((row) => row.remove());
    els.cabinet.querySelectorAll('[data-custom-shelf]').forEach((shelf) => shelf.remove());

    const hasCustomTapes = state.customTapes.length > 0;
    els.cabinet.querySelectorAll('.vhs-shelf-row:not([data-custom-row])').forEach((row) => {
      row.hidden = hasCustomTapes;
    });
    els.cabinet.querySelectorAll('.wood-tier-shelf:not([data-custom-shelf])').forEach((shelf) => {
      shelf.hidden = hasCustomTapes;
    });
    const emptyState = els.cabinet.querySelector('.vhs-empty-shelf');
    if (emptyState) {
      emptyState.hidden = hasCustomTapes;
    }

    if (!hasCustomTapes) {
      els.cabinet.classList.remove('vhs-cabinet--scroll');
      return;
    }

    for (let start = 0; start < state.customTapes.length; start += TAPES_PER_ROW) {
      const row = document.createElement('div');
      row.className = 'vhs-shelf-row wood-shelf-depth-chamber';
      row.dataset.customRow = 'true';

      const shelf = document.createElement('div');
      shelf.className = 'w-full wood-tier-shelf';
      shelf.dataset.customShelf = 'true';

      state.customTapes
        .slice(start, start + TAPES_PER_ROW)
        .forEach((tape) => row.append(createTapeCard(tape)));

      els.cabinet.append(row, shelf);
    }

    els.cabinet.classList.add('vhs-cabinet--scroll');
    els.cabinet.scrollTop = els.cabinet.scrollHeight;
  };

  /* ------------------------------------------------------------------ */
  /* Regiones de estado                                                  */
  /* ------------------------------------------------------------------ */

  const setModalStatus = (message) => {
    if (!els.modalStatus) {
      return;
    }

    els.modalStatus.textContent = '';
    if (message) {
      els.modalStatus.textContent = message;
    }
  };

  const clearModalStatus = () => setModalStatus('');

  const setAppStatus = (message) => {
    if (!els.appStatus) {
      return;
    }

    els.appStatus.textContent = '';
    if (message) {
      els.appStatus.textContent = message;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Sincronización con la base de datos compartida (db.js)              */
  /* ------------------------------------------------------------------ */

  const handleSyncError = (error) => {
    if (error && error.dbCode === 'not-configured') {
      return;
    }

    const detail = error && error.message ? error.message : 'error';
    console.warn(`libroteca.js: no se pudo sincronizar con la base de datos compartida (${detail}).`);
  };

  const remapSyncedTape = (oldId, saved) => {
    if (!saved || typeof saved.id !== 'string' || saved.id === oldId) {
      return;
    }

    const tape = state.customTapes.find((item) => item.id === oldId);
    if (!tape) {
      return;
    }

    tape.id = saved.id;
    tape.tapeId = typeof saved.tapeId === 'string' ? saved.tapeId : tape.tapeId;

    if (Object.prototype.hasOwnProperty.call(state.links, oldId)) {
      state.links[saved.id] = state.links[oldId];
      delete state.links[oldId];
    }

    const match = /^custom-(\d+)$/.exec(saved.id);
    if (match) {
      state.nextCustomNumber = Math.max(state.nextCustomNumber, Number(match[1]) + 1);
    }

    saveState();
    renderCustomTapes();
  };

  const syncNewTape = (tape) => {
    const database = window.BitacoraDB;
    if (!database || typeof database.addEntry !== 'function') {
      return;
    }

    const match = /^custom-(\d+)$/.exec(tape.id);
    const preferredSeq = match ? Number(match[1]) : undefined;

    database.addEntry(SECTION_ID, () => ({ ...tape }), preferredSeq)
      .then((saved) => {
        remapSyncedTape(tape.id, saved);
        if (saved && saved.id !== tape.id) {
          setAppStatus(`«${tape.title}» registrado en la estantería. LIBRO ${saved.tapeId}.`);
        }
      })
      .catch(handleSyncError);
  };

  const syncSavedLink = (record, url) => {
    const database = window.BitacoraDB;
    if (!database || !record) {
      return;
    }

    if (record.isCustom) {
      const tape = state.customTapes.find((item) => item.id === record.id);
      if (tape && typeof database.updateEntry === 'function') {
        database.updateEntry(SECTION_ID, { ...tape }).catch(handleSyncError);
      }
      return;
    }

    if (typeof database.setLink === 'function') {
      database.setLink(SECTION_ID, record.key, url).catch(handleSyncError);
    }
  };

  const handleRemoteData = (event) => {
    if (!(event instanceof CustomEvent) || !event.detail || event.detail.section !== SECTION_ID) {
      return;
    }

    state = readStoredState();

    if (!els.cabinet) {
      return;
    }

    const scrollTop = els.cabinet.scrollTop;
    renderCustomTapes();
    els.cabinet.scrollTop = scrollTop;
  };

  /* ------------------------------------------------------------------ */
  /* Estrellas y portada                                                 */
  /* ------------------------------------------------------------------ */

  const starElements = () => Array.from(document.querySelectorAll('[data-vhs-star]'));

  const applyStars = (rawScore) => {
    const score = Number.isFinite(rawScore) ? Math.min(MAX_SCORE, Math.max(0, rawScore)) : 0;
    const wholeStars = Math.floor(score);
    const fraction = score - wholeStars;
    const hasHalfStar = fraction >= HALF_STAR_THRESHOLD;

    starElements().forEach((star, index) => {
      let starState = 'empty';

      if (index < wholeStars) {
        starState = 'full';
      } else if (index === wholeStars && hasHalfStar) {
        starState = 'half';
      }

      star.dataset.state = starState;
    });

    if (els.stars) {
      els.stars.setAttribute('aria-label', `Valoración: ${score.toFixed(1)} de 5`);
    }

    if (els.score) {
      els.score.textContent = formatScore(score);
    }
  };

  const showCoverPlaceholder = () => {
    coverRequestId += 1;

    if (els.cover) {
      els.cover.hidden = true;
      els.cover.removeAttribute('src');
    }

    if (els.coverPlaceholder) {
      els.coverPlaceholder.textContent = TEXT.coverPlaceholder;
      els.coverPlaceholder.hidden = false;
    }
  };

  const applyCover = (url) => {
    if (!els.cover || !els.coverPlaceholder) {
      return;
    }

    coverRequestId += 1;
    const requestId = coverRequestId;
    const safeUrl = isCoverSource(url) ? url.trim() : '';

    if (safeUrl === '') {
      showCoverPlaceholder();
      return;
    }

    els.cover.hidden = true;
    els.coverPlaceholder.hidden = false;

    const loader = new Image();
    loader.decoding = 'async';
    loader.onload = () => {
      if (requestId !== coverRequestId) {
        return;
      }

      els.cover.src = safeUrl;
      els.cover.hidden = false;
      els.coverPlaceholder.hidden = true;
    };
    loader.onerror = () => {
      if (requestId !== coverRequestId) {
        return;
      }

      showCoverPlaceholder();
    };
    loader.src = safeUrl;
  };

  const abortCoverPreview = () => {
    window.clearTimeout(coverPreviewTimer);
    coverPreviewTimer = 0;
  };

  const scheduleCoverPreview = () => {
    abortCoverPreview();
    coverPreviewTimer = window.setTimeout(() => {
      coverPreviewTimer = 0;
      const url = els.coverUrlField ? els.coverUrlField.value.trim() : '';
      if (url === '' || !isCoverSource(url)) {
        showCoverPlaceholder();
        return;
      }

      applyCover(url);
    }, COVER_DEBOUNCE_MS);
  };

  /* ------------------------------------------------------------------ */
  /* Panel de enlace y colección                                         */
  /* ------------------------------------------------------------------ */

  const setLinkPanel = (isOpen) => {
    if (els.linkBtn) {
      els.linkBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }

    if (els.linkPanel) {
      els.linkPanel.hidden = !isOpen;
    }
  };

  const isLinkPanelOpen = () => Boolean(els.linkBtn)
    && els.linkBtn.getAttribute('aria-expanded') === 'true';

  const readLinkFor = (record) => {
    if (!record) {
      return '';
    }

    const stored = record.key ? state.links[record.key] : '';
    if (isHttpsUrl(stored)) {
      return stored;
    }

    return isHttpsUrl(record.link) ? record.link : '';
  };

  const syncLinkButtonLabel = (record) => {
    if (!els.linkBtnLabel) {
      return;
    }

    els.linkBtnLabel.textContent = readLinkFor(record) ? TEXT.linkEdit : TEXT.linkAdd;
  };

  const syncExternalLink = (record) => {
    if (!els.externalLink) {
      return;
    }

    const url = readLinkFor(record);
    if (url) {
      els.externalLink.href = url;
      els.externalLink.textContent = TEXT.externalLink;
      els.externalLink.hidden = false;
      return;
    }

    els.externalLink.hidden = true;
    els.externalLink.removeAttribute('href');
  };

  const clearLinkError = () => {
    if (!els.linkField || !els.linkError) {
      return;
    }

    els.linkField.removeAttribute('aria-invalid');
    els.linkError.textContent = '';
    els.linkError.hidden = true;
  };

  const showLinkError = () => {
    if (!els.linkField || !els.linkError) {
      return;
    }

    els.linkField.setAttribute('aria-invalid', 'true');
    els.linkError.textContent = TEXT.linkInvalid;
    els.linkError.hidden = false;
  };

  const handleLinkToggle = () => {
    if (isLinkPanelOpen()) {
      setLinkPanel(false);
      return;
    }

    setLinkPanel(true);

    if (els.linkField) {
      els.linkField.focus();
      els.linkField.select();
    }
  };

  const handleLinkSave = () => {
    if (!els.linkField) {
      return;
    }

    const value = els.linkField.value.trim();

    if (value !== '' && !isHttpsUrl(value)) {
      showLinkError();
      els.linkField.focus();
      return;
    }

    clearLinkError();

    if (els.dialog.dataset.vhsMode !== 'detail' || !currentRecord) {
      setLinkPanel(false);
      if (els.linkBtn) {
        els.linkBtn.focus();
      }
      return;
    }

    const key = currentRecord.key;
    if (!key) {
      setLinkPanel(false);
      return;
    }

    const previousLink = state.links[key];
    const previousTapeLink = currentRecord.link;

    if (value === '') {
      delete state.links[key];
    } else {
      state.links[key] = value;
    }

    if (currentRecord.isCustom) {
      currentRecord.link = value;
      const tape = state.customTapes.find((item) => item.id === currentRecord.id);
      if (tape) {
        tape.link = value;
        tape.updatedAt = new Date().toISOString();
      }
    }

    if (!saveState()) {
      if (previousLink === undefined) {
        delete state.links[key];
      } else {
        state.links[key] = previousLink;
      }

      if (currentRecord.isCustom) {
        currentRecord.link = previousTapeLink || '';
        const tape = state.customTapes.find((item) => item.id === currentRecord.id);
        if (tape) {
          tape.link = previousTapeLink || '';
        }
      }

      return;
    }

    syncExternalLink(currentRecord);
    syncLinkButtonLabel(currentRecord);
    setLinkPanel(false);
    setModalStatus(value === '' ? TEXT.linkRemoved : TEXT.linkSaved);
    syncSavedLink(currentRecord, value);

    if (els.linkBtn) {
      els.linkBtn.focus();
    }
  };

  const handleLinkCancel = () => {
    clearLinkError();

    if (els.linkField) {
      const restored = els.dialog.dataset.vhsMode === 'detail'
        ? readLinkFor(currentRecord)
        : '';
      els.linkField.value = restored;
    }

    setLinkPanel(false);

    if (els.linkBtn) {
      els.linkBtn.focus();
    }
  };

  /* ------------------------------------------------------------------ */
  /* Formulario: lectura, validación y vista previa                      */
  /* ------------------------------------------------------------------ */

  const clampScore = (value) => {
    if (!Number.isFinite(value)) {
      return MAX_SCORE;
    }

    return Math.min(MAX_SCORE, Math.max(MIN_SCORE, value));
  };

  const readFormValues = () => ({
    title: els.titleField ? els.titleField.value : '',
    director: els.directorField ? els.directorField.value.trim() : '',
    year: els.yearField ? els.yearField.value.trim() : '',
    distributor: els.distributorField ? els.distributorField.value.trim() : '',
    duration: els.durationField ? els.durationField.value.trim() : '',
    format: els.formatField ? els.formatField.value : '',
    score: clampScore(Number.parseFloat(els.scoreField ? els.scoreField.value : '')),
    synopsis: els.synopsisField ? els.synopsisField.value : '',
    review: els.reviewField ? els.reviewField.value : '',
    coverUrl: els.coverUrlField ? els.coverUrlField.value.trim() : '',
    link: els.linkField ? els.linkField.value.trim() : ''
  });

  const buildFieldRules = () => {
    const yearMax = Number.parseInt(els.yearField ? els.yearField.max : '', 10) || 2026;
    const formatValues = els.formatField
      ? Array.from(els.formatField.options).map((option) => option.value)
      : [];

    return [
      {
        name: 'title',
        input: els.titleField,
        error: byId('vhsFormTitleError'),
        message: 'Escribe un título de entre 2 y 80 caracteres.',
        isValid: (value) => {
          const text = value.trim();
          return text.length >= MIN_TEXT_LENGTH && text.length <= MAX_TEXT_LENGTH;
        }
      },
      {
        name: 'director',
        input: els.directorField,
        error: byId('vhsFormDirectorError'),
        message: 'Indica el autor o la autora.',
        isValid: (value) => {
          const text = value.trim();
          return text.length >= MIN_TEXT_LENGTH && text.length <= MAX_TEXT_LENGTH;
        }
      },
      {
        name: 'year',
        input: els.yearField,
        error: byId('vhsFormYearError'),
        message: `Introduce un año entre ${MIN_YEAR} y ${yearMax}.`,
        isValid: (value) => {
          const text = value.trim();
          if (!/^\d{4}$/.test(text)) {
            return false;
          }

          const year = Number(text);
          return year >= MIN_YEAR && year <= yearMax;
        }
      },
      {
        name: 'distributor',
        input: els.distributorField,
        error: byId('vhsFormDistributorError'),
        message: 'Indica la editorial.',
        isValid: (value) => {
          const text = value.trim();
          return text.length >= MIN_TEXT_LENGTH && text.length <= MAX_TEXT_LENGTH;
        }
      },
      {
        name: 'duration',
        input: els.durationField,
        error: byId('vhsFormDurationError'),
        message: `El número de páginas debe estar entre ${MIN_DURATION} y ${MAX_DURATION}.`,
        isValid: (value) => {
          const text = value.trim();
          if (!/^\d+$/.test(text)) {
            return false;
          }

          const duration = Number(text);
          return duration >= MIN_DURATION && duration <= MAX_DURATION;
        }
      },
      {
        name: 'format',
        input: els.formatField,
        error: byId('vhsFormFormatError'),
        message: 'Elige un formato.',
        isValid: (value) => formatValues.includes(value)
      },
      {
        name: 'score',
        input: els.scoreField,
        error: byId('vhsFormScoreError'),
        message: 'La valoración debe estar entre 1.0 y 5.0.',
        isValid: (value) => {
          const score = Number.parseFloat(value);
          return Number.isFinite(score) && score >= MIN_SCORE && score <= MAX_SCORE;
        }
      },
      {
        name: 'synopsis',
        input: els.synopsisField,
        error: byId('vhsFormSynopsisError'),
        message: `Añade al menos ${MIN_SYNOPSIS} caracteres de sinopsis.`,
        isValid: (value) => {
          const text = value.trim();
          return text.length >= MIN_SYNOPSIS && text.length <= MAX_SYNOPSIS;
        }
      },
      {
        name: 'review',
        input: els.reviewField,
        error: byId('vhsFormReviewError'),
        message: `Añade al menos ${MIN_REVIEW} caracteres de reseña.`,
        isValid: (value) => {
          const text = value.trim();
          return text.length >= MIN_REVIEW && text.length <= MAX_REVIEW;
        }
      },
      {
        name: 'coverUrl',
        input: els.coverUrlField,
        error: byId('vhsFormCoverUrlError'),
        message: TEXT.coverInvalid,
        isValid: (value) => value.trim() === '' || isCoverSource(value)
      },
      {
        name: 'link',
        input: els.linkField,
        error: els.linkError,
        message: TEXT.linkInvalid,
        isValid: (value) => value.trim() === '' || isHttpsUrl(value)
      }
    ];
  };

  const validateRule = (rule) => {
    if (!rule.input || !rule.error) {
      return null;
    }

    if (rule.isValid(rule.input.value)) {
      rule.input.removeAttribute('aria-invalid');
      rule.error.textContent = '';
      rule.error.hidden = true;
      return null;
    }

    rule.input.setAttribute('aria-invalid', 'true');
    rule.error.textContent = rule.message;
    rule.error.hidden = false;
    return rule;
  };

  const clearFormErrors = () => {
    fieldRules.forEach((rule) => {
      if (!rule.input || !rule.error) {
        return;
      }

      rule.input.removeAttribute('aria-invalid');
      rule.error.textContent = '';
      rule.error.hidden = true;
    });

    if (els.summary) {
      els.summary.textContent = '';
      els.summary.hidden = true;
    }
  };

  const hasVisibleErrors = () => fieldRules.some((rule) => (
    rule.input && rule.input.getAttribute('aria-invalid') === 'true'
  ));

  const updateRegisterPreview = () => {
    if (!els.dialog || els.dialog.dataset.vhsMode !== 'register') {
      return;
    }

    const values = readFormValues();
    const empty = TEXT.emptyValue;

    if (els.meta) {
      els.meta.textContent = [
        values.director || empty,
        values.year || empty,
        values.distributor || empty
      ].join(' · ');
    }

    if (els.tapeId) {
      els.tapeId.textContent = TEXT.tapeIdRegister;
    }

    if (els.formatDisplay) {
      els.formatDisplay.textContent = values.format || empty;
    }

    if (els.distributorDisplay) {
      els.distributorDisplay.textContent = values.distributor || empty;
    }

    if (els.durationDisplay) {
      els.durationDisplay.textContent = values.duration ? `${values.duration} PÁG` : empty;
    }

    if (els.scoreOutput) {
      els.scoreOutput.textContent = formatScore(values.score);
    }

    if (els.cover) {
      els.cover.alt = values.title.trim() ? `Portada de ${values.title.trim()}` : '';
    }

    applyStars(values.score);
  };

  const buildTapeFromForm = (values, number) => ({
    id: `custom-${number}`,
    tapeId: `#L-${String(number).padStart(3, '0')}`,
    title: values.title.trim(),
    director: values.director,
    year: values.year,
    distributor: values.distributor,
    duration: values.duration,
    format: values.format,
    score: values.score,
    synopsis: values.synopsis.trim(),
    review: values.review.trim(),
    coverUrl: values.coverUrl,
    link: values.link,
    createdAt: new Date().toISOString()
  });

  const handleRegisterSubmit = (event) => {
    event.preventDefault();

    // El campo #vhsLinkInput pertenece al formulario por atributo form=, así que
    // Enter desde la ficha puede disparar el submit con el formulario oculto.
    if (els.dialog.dataset.vhsMode !== 'register') {
      return;
    }

    const failures = fieldRules.map(validateRule).filter(Boolean);

    if (failures.length > 0) {
      if (els.summary) {
        els.summary.textContent = `Revisa ${failures.length} ${failures.length === 1 ? 'campo' : 'campos'}…`;
        els.summary.hidden = false;
      }

      const firstFailure = failures[0];
      if (firstFailure.name === 'link') {
        setLinkPanel(true);
      }

      firstFailure.input.focus();
      firstFailure.input.scrollIntoView({ block: 'center' });
      return;
    }

    if (els.summary) {
      els.summary.textContent = '';
      els.summary.hidden = true;
    }

    const number = state.nextCustomNumber;
    const tape = buildTapeFromForm(readFormValues(), number);
    tape.updatedAt = new Date().toISOString();

    state.customTapes.push(tape);
    state.nextCustomNumber = number + 1;

    if (!saveState()) {
      state.customTapes.pop();
      state.nextCustomNumber = number;
      return;
    }

    renderCustomTapes();
    syncNewTape(tape);

    const newCard = els.cabinet
      ? els.cabinet.querySelector(`[data-custom-tape="${tape.id}"]`)
      : null;

    closeDialog({ focusTarget: newCard });
    setAppStatus(`«${tape.title}» registrado en la estantería. LIBRO ${tape.tapeId}.`);
  };

  /* ------------------------------------------------------------------ */
  /* Modos del diálogo                                                   */
  /* ------------------------------------------------------------------ */

  const populateDetail = (record) => {
    currentRecord = record;
    els.dialog.dataset.vhsMode = 'detail';

    if (els.barTitle) {
      els.barTitle.textContent = TEXT.barDetail;
    }

    if (els.heading) {
      els.heading.textContent = record.title
        ? record.title.toUpperCase()
        : TEXT.headingDetailFallback;
    }

    if (els.meta) {
      els.meta.textContent = [
        record.director || TEXT.emptyValue,
        record.year || TEXT.emptyValue,
        record.distributor || TEXT.emptyValue
      ].join(' · ');
    }

    if (els.tapeId) {
      els.tapeId.textContent = record.tapeId
        ? `[ LIBRO ${record.tapeId} ]`
        : TEXT.tapeIdFallback;
    }

    if (els.formatDisplay) {
      els.formatDisplay.textContent = record.format || TEXT.emptyValue;
    }

    if (els.distributorDisplay) {
      els.distributorDisplay.textContent = record.distributor || TEXT.emptyValue;
    }

    if (els.durationDisplay) {
      els.durationDisplay.textContent = formatDuration(record.duration);
    }

    applyStars(record.score);

    if (els.detail) {
      els.detail.hidden = false;
    }

    if (els.form) {
      els.form.hidden = true;
    }

    if (els.synopsis) {
      els.synopsis.textContent = record.synopsis || TEXT.emptySynopsis;
    }

    if (els.review) {
      els.review.textContent = record.review || TEXT.emptyReview;
    }

    syncLinkButtonLabel(record);
    syncExternalLink(record);
    setLinkPanel(false);
    clearLinkError();

    if (els.linkField) {
      els.linkField.value = readLinkFor(record);
    }

    if (els.cover) {
      els.cover.alt = record.title ? `Portada de ${record.title}` : '';
    }

    applyCover(record.coverUrl);
  };

  const populateRegister = () => {
    currentRecord = null;
    els.dialog.dataset.vhsMode = 'register';

    if (els.barTitle) {
      els.barTitle.textContent = TEXT.barRegister;
    }

    if (els.heading) {
      els.heading.textContent = TEXT.headingRegister;
    }

    if (els.form) {
      els.form.reset();
      els.form.hidden = false;
    }

    if (els.detail) {
      els.detail.hidden = true;
    }

    clearFormErrors();
    clearLinkError();
    clearModalStatus();
    setLinkPanel(false);

    if (els.linkField) {
      els.linkField.value = '';
    }

    if (els.linkBtnLabel) {
      els.linkBtnLabel.textContent = TEXT.linkAdd;
    }

    if (els.externalLink) {
      els.externalLink.hidden = true;
      els.externalLink.removeAttribute('href');
    }

    showCoverPlaceholder();
    updateRegisterPreview();
  };

  const openDialog = (mode, record) => {
    if (!els.dialog) {
      return;
    }

    if (!els.dialog.open) {
      lastFocusedElement = document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    }

    abortCoverPreview();
    clearModalStatus();

    if (mode === 'register') {
      populateRegister();
    } else {
      populateDetail(record || createFallbackRecord(''));
    }

    if (typeof els.dialog.showModal === 'function') {
      if (!els.dialog.open) {
        try {
          els.dialog.showModal();
        } catch (error) {
          console.warn('libroteca.js: showModal no está disponible.', error);
          els.dialog.setAttribute('open', '');
        }
      }
    } else {
      els.dialog.setAttribute('open', '');
    }

    const focusTarget = mode === 'register' ? els.titleField : els.closeBtn;
    if (focusTarget) {
      focusTarget.focus();
    }
  };

  const resetModalState = () => {
    if (!els.dialog) {
      return;
    }

    els.dialog.dataset.vhsMode = 'detail';
    currentRecord = null;

    setLinkPanel(false);
    clearFormErrors();
    clearLinkError();
    clearModalStatus();

    if (els.form) {
      els.form.hidden = true;
    }

    if (els.detail) {
      els.detail.hidden = false;
    }

    if (els.linkField) {
      els.linkField.value = '';
    }

    if (els.linkBtnLabel) {
      els.linkBtnLabel.textContent = TEXT.linkAdd;
    }

    if (els.externalLink) {
      els.externalLink.hidden = true;
      els.externalLink.removeAttribute('href');
    }

    showCoverPlaceholder();
  };

  const closeDialog = ({ focusTarget = null } = {}) => {
    if (!els.dialog) {
      return;
    }

    abortCoverPreview();

    const previousFocus = lastFocusedElement;
    lastFocusedElement = null;

    if (els.dialog.open && typeof els.dialog.close === 'function') {
      els.dialog.close();
    } else {
      els.dialog.removeAttribute('open');
    }

    resetModalState();

    const target = focusTarget || previousFocus;
    if (target instanceof HTMLElement && document.contains(target)) {
      target.focus({ preventScroll: true });
    }
  };

  /* ------------------------------------------------------------------ */
  /* Eventos                                                             */
  /* ------------------------------------------------------------------ */

  const parseHashCardId = () => {
    const match = window.location.hash.match(/^#ficha=(.+)$/);
    if (!match) {
      return '';
    }

    try {
      return decodeURIComponent(match[1]);
    } catch (error) {
      return '';
    }
  };

  const openCardById = (requestedId) => {
    const id = String(requestedId ?? '').trim();
    if (!id || !els.cabinet) {
      return false;
    }

    const cards = Array.from(els.cabinet.querySelectorAll('[data-custom-tape]'));
    const card = cards.find((item) => item.dataset.customTape === id);
    if (!card) {
      return false;
    }

    card.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    openDialog('detail', resolveRecordForCard(card));
    return true;
  };

  const openCardFromHash = () => {
    const id = parseHashCardId();
    if (id) {
      openCardById(id);
    }
  };

  const handleOpenCardRequest = (event) => {
    if (event instanceof CustomEvent && event.detail && typeof event.detail.id === 'string') {
      openCardById(event.detail.id);
    }
  };
  const handleCabinetClick = (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const card = event.target.closest('.vhs-cover-card');
    if (!card || !els.cabinet || !els.cabinet.contains(card)) {
      return;
    }

    openDialog('detail', resolveRecordForCard(card));
  };

  const handleDialogCancel = (event) => {
    event.preventDefault();
    closeDialog();
  };

  const handleDialogClick = (event) => {
    if (event.target === els.dialog) {
      closeDialog();
    }
  };

  const handleFormCancel = () => {
    if (els.form) {
      els.form.reset();
    }

    clearFormErrors();
    abortCoverPreview();
    closeDialog();
  };

  const bindFieldListeners = () => {
    fieldRules.forEach((rule) => {
      if (!rule.input) {
        return;
      }

      rule.input.addEventListener('input', () => {
        if (rule.input.hasAttribute('aria-invalid')) {
          validateRule(rule);

          if (!hasVisibleErrors() && els.summary) {
            els.summary.textContent = '';
            els.summary.hidden = true;
          }
        }

        if (els.dialog.dataset.vhsMode !== 'register') {
          return;
        }

        if (rule.name === 'coverUrl') {
          scheduleCoverPreview();
          return;
        }

        updateRegisterPreview();
      });
    });

    if (els.formatField) {
      els.formatField.addEventListener('change', () => {
        if (els.dialog.dataset.vhsMode === 'register') {
          updateRegisterPreview();
        }
      });
    }
  };

  const bindEvents = () => {
    if (els.registerBtn) {
      els.registerBtn.addEventListener('click', () => openDialog('register'));
    }

    if (els.cabinet) {
      els.cabinet.addEventListener('click', handleCabinetClick);
    }

    if (els.closeBtn) {
      els.closeBtn.addEventListener('click', () => closeDialog());
    }

    if (els.formCancel) {
      els.formCancel.addEventListener('click', handleFormCancel);
    }

    if (els.form) {
      els.form.addEventListener('submit', handleRegisterSubmit);
    }

    if (els.linkBtn) {
      els.linkBtn.addEventListener('click', handleLinkToggle);
    }

    if (els.linkSaveBtn) {
      els.linkSaveBtn.addEventListener('click', handleLinkSave);
    }

    if (els.linkCancelBtn) {
      els.linkCancelBtn.addEventListener('click', handleLinkCancel);
    }

    if (els.dialog) {
      els.dialog.addEventListener('cancel', handleDialogCancel);
      els.dialog.addEventListener('click', handleDialogClick);
    }

    window.addEventListener('hashchange', openCardFromHash);
    document.addEventListener('bitacora:abrir-ficha', handleOpenCardRequest);
    document.addEventListener('bitacora:datos-actualizados', handleRemoteData);
    bindFieldListeners();
  };

  /* ------------------------------------------------------------------ */
  /* Inicialización                                                      */
  /* ------------------------------------------------------------------ */

  const collectElements = () => {
    els.dialog = byId('vhsModal');
    els.cabinet = byId('woodenCabinet');
    els.registerBtn = byId('registerTapeBtn');
    els.closeBtn = byId('vhsModalCloseBtn');
    els.barTitle = byId('vhsModalBarTitle');
    els.heading = byId('vhsModalHeading');
    els.meta = byId('vhsModalMeta');
    els.tapeId = byId('vhsModalTapeId');
    els.formatDisplay = byId('vhsModalFormat');
    els.cover = byId('vhsModalCover');
    els.coverPlaceholder = byId('vhsModalCoverPlaceholder');
    els.distributorDisplay = byId('vhsModalDistributor');
    els.durationDisplay = byId('vhsModalDuration');
    els.stars = byId('vhsModalStars');
    els.score = byId('vhsModalScore');
    els.detail = byId('vhsModalDetail');
    els.synopsis = byId('vhsModalSynopsis');
    els.review = byId('vhsModalReview');
    els.externalLink = byId('vhsModalExternalLink');
    els.linkBtn = byId('vhsModalLinkBtn');
    els.linkBtnLabel = els.linkBtn ? els.linkBtn.querySelector('.vhs-modal__action-label') : null;
    els.linkPanel = byId('vhsLinkPanel');
    els.linkField = byId('vhsLinkInput');
    els.linkError = byId('vhsLinkError');
    els.linkSaveBtn = byId('vhsLinkSaveBtn');
    els.linkCancelBtn = byId('vhsLinkCancelBtn');
    els.form = byId('vhsRegisterForm');
    els.summary = byId('vhsFormSummary');
    els.formCancel = byId('vhsFormCancel');
    els.scoreOutput = byId('vhsFormScoreOutput');
    els.titleField = byId('vhsFormTitle');
    els.directorField = byId('vhsFormDirector');
    els.yearField = byId('vhsFormYear');
    els.distributorField = byId('vhsFormDistributor');
    els.durationField = byId('vhsFormDuration');
    els.formatField = byId('vhsFormFormat');
    els.scoreField = byId('vhsFormScore');
    els.synopsisField = byId('vhsFormSynopsis');
    els.reviewField = byId('vhsFormReview');
    els.coverUrlField = byId('vhsFormCoverUrl');
    els.modalStatus = byId('vhsModalStatus');
    els.appStatus = byId('vhsAppStatus');
  };

  const init = () => {
    collectElements();

    if (!els.dialog) {
      console.error('libroteca.js: no se encontró el diálogo #vhsModal.');
      return;
    }

    if (!els.cabinet || !els.form) {
      console.error('libroteca.js: faltan la estantería o el formulario de registro.');
      return;
    }

    legacyIndex = buildLegacyIndex();
    state = readStoredState();
    fieldRules = buildFieldRules();

    bindEvents();
    renderCustomTapes();
    resetModalState();
    openCardFromHash();
  };

  if (document.readyState === 'complete') {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  }
})();
