/*!
 * cinemania.js - Televisor retro y playlist de enlaces (Bitácora Friki).
 * Script clásico en IIFE estricto, sin dependencias y sin eventos inline.
 * Lee los enlaces guardados en las fichas de El Blockbuster, La Disquera
 * y La Libroteca (localStorage) y los sintoniza en el televisor.
 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Constantes                                                          */
  /* ------------------------------------------------------------------ */

  const POLL_INTERVAL_MS = 2500;
  const OSD_VISIBLE_MS = 4500;
  const ANNOUNCE_DELAY_MS = 40;

  // El orden de las secciones es el de la navegación del sitio.
  // Los títulos son los data-title de las fichas legacy: las claves de
  // localStorage.links son esos mismos títulos normalizados.
  const SECTION_DEFS = Object.freeze([
    Object.freeze({
      id: 'cine',
      label: 'CINE',
      sectionName: 'El Blockbuster',
      storageKey: 'bitacoraFriki.vhs.v1',
      titles: Object.freeze([
        'BLADE RUNNER',
        'ALIEN: EL 8º PASAJERO',
        'THE MATRIX',
        'TERMINATOR 2',
        '2001: ODISEA DEL ESPACIO',
        'AKIRA',
        'REGRESO AL FUTURO',
        'JURASSIC PARK',
        'PULP FICTION',
        'THE THING',
        'GHOSTBUSTERS',
        'FLIGHT SIMULATOR',
        'TWIN PEAKS (PILOT)',
        'EVANGELION'
      ])
    }),
    Object.freeze({
      id: 'musica',
      label: 'MÚSICA',
      sectionName: 'La Disquera',
      storageKey: 'bitacoraFriki.disquera.v1',
      titles: Object.freeze([
        'The Dark Side of the Moon',
        'Thriller',
        'Rumours',
        'Nevermind',
        'OK Computer',
        'Random Access Memories',
        'Purple Rain',
        'Back in Black',
        'The Queen Is Dead',
        'Discovery',
        'Blue',
        'London Calling',
        'Homogenic',
        'Blade Runner (Soundtrack)'
      ])
    }),
    Object.freeze({
      id: 'libros',
      label: 'LIBROS',
      sectionName: 'La Libroteca',
      storageKey: 'bitacoraFriki.libroteca.v1',
      titles: Object.freeze([
        'Dune',
        'Neuromante',
        'Fundación',
        '1984',
        'El hobbit',
        'Fahrenheit 451',
        '¿Sueñan los androides con ovejas eléctricas?',
        'La mano izquierda de la oscuridad',
        'Solaris',
        'Hyperion',
        'La guía del autoestopista galáctico',
        'Snow Crash',
        'El nombre del viento',
        'Frankenstein'
      ])
    })
  ]);

  const TEXT = Object.freeze({
    emptyCount: '0 ENLACES',
    externalLink: 'ABRIR ENLACE EXTERNO ↗',
    nowOff: 'EN ESPERA',
    nowEmpty: 'SIN SINTONIZAR',
    playlistEmptyAnnounce: 'La playlist está vacía. Añade enlaces desde las fichas.',
    playlistUnchanged: 'La playlist no ha cambiado.'
  });

  /* ------------------------------------------------------------------ */
  /* Estado del módulo                                                   */
  /* ------------------------------------------------------------------ */

  const els = {};
  const warnedKeys = new Set();
  const catalogs = new Map();

  let entries = [];
  let currentIndex = -1;
  let powerOn = true;
  let dialAngle = 0;
  let lastSignature = '';
  let hasLoaded = false;
  let initialised = false;
  let pollId = 0;
  let osdTimer = 0;
  let announceTimer = 0;

  /* ------------------------------------------------------------------ */
  /* Utilidades                                                          */
  /* ------------------------------------------------------------------ */

  const byId = (id) => document.getElementById(id);

  const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

  // Mismo normalizador que blockbuster.js, disquera.js y libroteca.js:
  // sin acentos, sin signos y con espacios colapsados.
  const normalizeTitle = (value) => String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  const padChannel = (number) => String(number).padStart(2, '0');

  const humanizeKey = (key) => {
    const text = String(key ?? '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (text === '') {
      return 'ENLACE';
    }

    return text.charAt(0).toUpperCase() + text.slice(1);
  };

  const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

  const parseHttpsUrl = (value) => {
    if (typeof value !== 'string' || value.trim() === '') {
      return null;
    }

    try {
      const url = new URL(value.trim());
      if (url.protocol !== 'https:' || !url.hostname) {
        return null;
      }
      return url;
    } catch (error) {
      return null;
    }
  };

  const displayHost = (url) => url.hostname.toLowerCase().replace(/^www\./, '');

  /* ------------------------------------------------------------------ */
  /* Proveedores embebibles                                              */
  /* ------------------------------------------------------------------ */

  // Devuelve { kind, src, provider } solo para enlaces que se pueden
  // incrustar en un iframe; el resto se ofrece como enlace externo.
  const resolveEmbed = (rawUrl) => {
    const url = rawUrl instanceof URL ? rawUrl : parseHttpsUrl(rawUrl);
    if (!url) {
      return null;
    }

    const host = url.hostname.toLowerCase().replace(/^www\./, '');

    // YouTube (watch, youtu.be, shorts, live, embed)
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com'
      || host === 'youtube-nocookie.com' || host === 'youtu.be') {
      let videoId = '';
      let match = null;

      if (host === 'youtu.be') {
        match = /^\/([A-Za-z0-9_-]{6,20})(?:\/|$)/.exec(url.pathname);
      } else if (url.pathname === '/watch') {
        videoId = url.searchParams.get('v') || '';
      } else {
        match = /^\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{6,20})(?:\/|$)/.exec(url.pathname);
      }

      if (match) {
        videoId = match[1];
      }

      if (/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) {
        return {
          kind: 'youtube',
          provider: 'YouTube',
          src: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`
        };
      }

      return null;
    }

    // Vimeo (vimeo.com/<id>, vimeo.com/video/<id>, player.vimeo.com/video/<id>)
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = /^\/(?:video\/)?(\d{6,12})(?:\/|$)/.exec(url.pathname);
      if (match) {
        return {
          kind: 'vimeo',
          provider: 'Vimeo',
          src: `https://player.vimeo.com/video/${match[1]}?autoplay=1`
        };
      }

      return null;
    }

    // Spotify (track, album, playlist, episode, show, artist)
    if (host === 'open.spotify.com') {
      const match = /^\/(?:intl-[a-z]{2}(?:-[a-z]{2})?\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]{10,40})(?:\/|$)/.exec(url.pathname);
      if (match) {
        return {
          kind: 'spotify',
          provider: 'Spotify',
          src: `https://open.spotify.com/embed/${match[1]}/${match[2]}`
        };
      }

      return null;
    }

    return null;
  };

  /* ------------------------------------------------------------------ */
  /* Lectura de la playlist (localStorage de las tres secciones)         */
  /* ------------------------------------------------------------------ */

  const buildCatalogs = () => {
    SECTION_DEFS.forEach((section) => {
      const catalog = new Map();
      section.titles.forEach((title) => {
        catalog.set(normalizeTitle(title), title);
      });
      catalogs.set(section.id, catalog);
    });
  };

  const readSectionState = (storageKey) => {
    let raw = null;

    try {
      raw = window.localStorage.getItem(storageKey);
    } catch (error) {
      if (!warnedKeys.has(storageKey)) {
        warnedKeys.add(storageKey);
        console.warn(`cinemania.js: no se pudo leer localStorage (${storageKey}).`, error);
      }
      return null;
    }

    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw);
      return isPlainObject(parsed) ? parsed : null;
    } catch (error) {
      if (!warnedKeys.has(storageKey)) {
        warnedKeys.add(storageKey);
        console.warn(`cinemania.js: el estado guardado de ${storageKey} no es JSON válido.`, error);
      }
      return null;
    }
  };

  const createEntry = (section, key, title, url, isCustom) => ({
    uid: `${section.id}:${key}`,
    sectionId: section.id,
    sectionLabel: section.label,
    sectionName: section.sectionName,
    key,
    title,
    url: url.href,
    host: displayHost(url),
    isCustom,
    embed: resolveEmbed(url)
  });

  const readPlaylist = () => {
    const result = [];

    SECTION_DEFS.forEach((section) => {
      const stored = readSectionState(section.storageKey);
      if (!stored) {
        return;
      }

      const links = isPlainObject(stored.links) ? stored.links : {};
      const customTapes = Array.isArray(stored.customTapes) ? stored.customTapes : [];
      const catalog = catalogs.get(section.id) || new Map();
      const customIds = new Set();

      // 1) Enlaces de fichas legacy, en el orden del catálogo de la sección.
      catalog.forEach((title, key) => {
        const url = parseHttpsUrl(hasOwn(links, key) ? links[key] : '');
        if (url) {
          result.push(createEntry(section, key, title, url, false));
        }
      });

      // 2) Enlaces de fichas propias (customTapes[].link o links[id]).
      customTapes.forEach((tape) => {
        if (!isPlainObject(tape) || typeof tape.id !== 'string' || tape.id.trim() === '') {
          return;
        }

        const id = tape.id.trim();
        customIds.add(id);
        const title = typeof tape.title === 'string' && tape.title.trim() !== ''
          ? tape.title.trim()
          : humanizeKey(id);
        const fromLinks = parseHttpsUrl(hasOwn(links, id) ? links[id] : '');
        const fromTape = parseHttpsUrl(tape.link);
        const url = fromLinks || fromTape;

        if (url) {
          result.push(createEntry(section, id, title, url, true));
        }
      });

      // 3) Cualquier otra clave válida en links que no pertenezca al catálogo.
      Object.keys(links).forEach((key) => {
        if (catalog.has(key) || customIds.has(key)) {
          return;
        }

        const url = parseHttpsUrl(links[key]);
        if (url) {
          result.push(createEntry(section, key, humanizeKey(key), url, false));
        }
      });
    });

    return result;
  };

  const signatureOf = (list) => list.map((entry) => `${entry.uid}|${entry.url}`).join('\n');

  /* ------------------------------------------------------------------ */
  /* Interfaz: ventana de playlist                                       */
  /* ------------------------------------------------------------------ */

  const announce = (message) => {
    if (!els.playlistStatus || typeof message !== 'string') {
      return;
    }

    window.clearTimeout(announceTimer);
    els.playlistStatus.textContent = '';
    announceTimer = window.setTimeout(() => {
      if (els.playlistStatus) {
        els.playlistStatus.textContent = message;
      }
    }, ANNOUNCE_DELAY_MS);
  };

  const countLabel = (count) => (count === 1 ? '1 ENLACE' : `${count} ENLACES`);

  const buildPlaylistRow = (entry, index) => {
    const row = document.createElement('li');
    row.className = 'tv-playlist__row';
    row.dataset.section = entry.sectionId;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tv-playlist__item';
    button.dataset.playlistIndex = String(index);
    button.dataset.section = entry.sectionId;
    button.dataset.embed = entry.embed ? 'true' : 'false';
    button.setAttribute(
      'aria-label',
      `Sintonizar ${entry.title} (${entry.sectionName})${entry.embed ? '' : '; se abrirá como enlace externo'}`
    );
    button.addEventListener('click', () => {
      handleSelect(index);
    });

    const number = document.createElement('span');
    number.className = 'tv-playlist__num';
    number.setAttribute('aria-hidden', 'true');
    number.textContent = padChannel(index + 1);

    const info = document.createElement('span');
    info.className = 'tv-playlist__info';

    const tag = document.createElement('span');
    tag.className = 'tv-playlist__section';
    tag.textContent = entry.sectionLabel;

    const title = document.createElement('span');
    title.className = 'tv-playlist__title';
    title.textContent = entry.title;

    const meta = document.createElement('span');
    meta.className = 'tv-playlist__meta';
    meta.textContent = `${entry.host} · ${entry.embed ? 'CANAL TV' : 'ENLACE EXTERNO'}`;

    info.append(tag, title, meta);

    const signal = document.createElement('span');
    signal.className = 'tv-playlist__signal';
    signal.setAttribute('aria-hidden', 'true');
    signal.textContent = '▶';

    button.append(number, info, signal);

    const external = document.createElement('a');
    external.className = 'tv-playlist__external';
    external.href = entry.url;
    external.target = '_blank';
    external.rel = 'noopener noreferrer';
    external.title = 'Abrir enlace en una pestaña nueva';
    external.setAttribute('aria-label', `Abrir «${entry.title}» en una pestaña nueva`);
    external.textContent = '↗';

    row.append(button, external);
    return row;
  };

  const syncSelection = () => {
    if (!els.playlistList) {
      return;
    }

    const buttons = els.playlistList.querySelectorAll('.tv-playlist__item');
    buttons.forEach((button) => {
      const active = Number(button.dataset.playlistIndex) === currentIndex;
      button.classList.toggle('is-active', active);
      if (active) {
        button.setAttribute('aria-current', 'true');
      } else {
        button.removeAttribute('aria-current');
      }
    });
  };

  const renderPlaylist = () => {
    if (!els.playlistList) {
      return;
    }

    els.playlistList.textContent = '';

    entries.forEach((entry, index) => {
      els.playlistList.appendChild(buildPlaylistRow(entry, index));
    });

    els.playlistList.hidden = entries.length === 0;
    if (els.playlistEmpty) {
      els.playlistEmpty.hidden = entries.length > 0;
    }
    if (els.playlistCount) {
      els.playlistCount.textContent = countLabel(entries.length);
    }

    syncSelection();
  };

  /* ------------------------------------------------------------------ */
  /* Televisor: pantalla, OSD y mandos                                   */
  /* ------------------------------------------------------------------ */

  const stopPlayer = () => {
    if (!els.iframe) {
      return;
    }

    if (els.iframe.dataset.embedSrc || els.iframe.hasAttribute('src')) {
      els.iframe.dataset.embedSrc = '';
      els.iframe.src = 'about:blank';
    }
    els.iframe.hidden = true;
  };

  const playEmbed = (embedSrc) => {
    if (!els.iframe) {
      return;
    }

    if (els.iframe.dataset.embedSrc !== embedSrc) {
      els.iframe.dataset.embedSrc = embedSrc;
      els.iframe.src = embedSrc;
    }
    els.iframe.hidden = false;
  };

  const hideOsd = () => {
    window.clearTimeout(osdTimer);
    osdTimer = 0;
    if (els.osd) {
      els.osd.dataset.visible = 'false';
    }
  };

  const showOsd = () => {
    if (!els.osd) {
      return;
    }

    els.osd.dataset.visible = 'true';
    window.clearTimeout(osdTimer);
    osdTimer = window.setTimeout(() => {
      if (els.osd) {
        els.osd.dataset.visible = 'false';
      }
    }, OSD_VISIBLE_MS);
  };

  const setMessage = ({ kicker, title, text, linkUrl, linkText }) => {
    if (!els.message) {
      return;
    }

    if (els.messageKicker) {
      els.messageKicker.textContent = kicker;
    }
    if (els.messageTitle) {
      els.messageTitle.textContent = title;
    }
    if (els.messageText) {
      els.messageText.textContent = text;
    }

    if (els.messageLink) {
      if (linkUrl) {
        els.messageLink.href = linkUrl;
        els.messageLink.textContent = linkText || TEXT.externalLink;
        els.messageLink.hidden = false;
      } else {
        els.messageLink.hidden = true;
        els.messageLink.removeAttribute('href');
      }
    }

    els.message.hidden = false;
  };

  const disableExternalButton = () => {
    if (!els.externalBtn) {
      return;
    }

    els.externalBtn.removeAttribute('href');
    els.externalBtn.setAttribute('aria-disabled', 'true');
    els.externalBtn.setAttribute('tabindex', '-1');
    els.externalBtn.classList.add('is-disabled');
  };

  const enableExternalButton = (url) => {
    if (!els.externalBtn) {
      return;
    }

    els.externalBtn.href = url;
    els.externalBtn.removeAttribute('aria-disabled');
    els.externalBtn.removeAttribute('tabindex');
    els.externalBtn.classList.remove('is-disabled');
  };

  const applyScreen = () => {
    if (!els.retroTv) {
      return;
    }

    els.retroTv.dataset.power = powerOn ? 'on' : 'off';

    // 1) Televisor apagado: cristal oscuro y reproductor detenido.
    if (!powerOn) {
      els.retroTv.dataset.state = 'off';
      stopPlayer();
      hideOsd();
      if (els.message) {
        els.message.hidden = true;
      }
      if (els.playlistNow) {
        const waiting = currentIndex >= 0 && entries[currentIndex] ? ` · ${entries[currentIndex].title}` : '';
        els.playlistNow.textContent = `${TEXT.nowOff}${waiting}`;
      }
      disableExternalButton();
      return;
    }

    // 2) Sin enlaces: estática y aviso en pantalla.
    if (entries.length === 0 || currentIndex < 0 || !entries[currentIndex]) {
      els.retroTv.dataset.state = 'empty';
      stopPlayer();
      hideOsd();
      setMessage({
        kicker: 'CANAL 00',
        title: 'SIN SEÑAL',
        text: 'La playlist está vacía. Añade enlaces desde las fichas de El Blockbuster, La Disquera o La Libroteca y aparecerán aquí.',
        linkUrl: ''
      });
      if (els.playlistNow) {
        els.playlistNow.textContent = TEXT.nowEmpty;
      }
      disableExternalButton();
      return;
    }

    const entry = entries[currentIndex];
    const channel = padChannel(currentIndex + 1);

    if (els.playlistNow) {
      els.playlistNow.textContent = `CH ${channel} · ${entry.title}`;
    }

    // 3) Enlace embebible: iframe a pantalla completa y OSD temporal.
    if (entry.embed) {
      els.retroTv.dataset.state = 'embed';
      if (els.message) {
        els.message.hidden = true;
      }
      playEmbed(entry.embed.src);
      if (els.osdChannel) {
        els.osdChannel.textContent = `CH ${channel}`;
      }
      if (els.osdTitle) {
        els.osdTitle.textContent = `${entry.sectionLabel} · ${entry.title}`;
      }
      showOsd();
      enableExternalButton(entry.url);
      return;
    }

    // 4) Enlace externo: aviso en pantalla con botón para abrirlo aparte.
    els.retroTv.dataset.state = 'external';
    stopPlayer();
    hideOsd();
    setMessage({
      kicker: `CANAL ${channel} · ${entry.sectionLabel} · ENLACE EXTERNO`,
      title: entry.title,
      text: `Este enlace apunta a ${entry.host} y no se puede reproducir dentro del televisor. Ábrelo en una pestaña nueva para verlo.`,
      linkUrl: entry.url,
      linkText: TEXT.externalLink
    });
    enableExternalButton(entry.url);
  };

  const syncPowerUi = () => {
    if (els.powerLed) {
      els.powerLed.dataset.state = powerOn ? 'on' : 'off';
    }
    if (els.powerBtn) {
      els.powerBtn.setAttribute('aria-pressed', powerOn ? 'true' : 'false');
      els.powerBtn.setAttribute('aria-label', powerOn ? 'Apagar el televisor' : 'Encender el televisor');
    }
  };

  const setPower = (on) => {
    powerOn = Boolean(on);
    syncPowerUi();
    applyScreen();
  };

  const rotateDial = (delta) => {
    if (!els.retroTv) {
      return;
    }

    dialAngle += delta;
    els.retroTv.style.setProperty('--dial-angle', `${dialAngle}deg`);
  };

  const handleSelect = (index) => {
    if (!Number.isInteger(index) || index < 0 || index >= entries.length) {
      return;
    }

    const wasOn = powerOn;
    currentIndex = index;

    if (!powerOn) {
      powerOn = true;
      syncPowerUi();
    }

    syncSelection();
    applyScreen();
    rotateDial(15);

    const entry = entries[index];
    const prefix = wasOn ? '' : 'Televisor encendido. ';
    announce(`${prefix}Canal ${index + 1}: ${entry.title}${entry.embed ? '.' : ' (enlace externo).'}`);
  };

  const handleStep = (delta) => {
    if (entries.length === 0) {
      announce(TEXT.playlistEmptyAnnounce);
      return;
    }

    const base = currentIndex >= 0 ? currentIndex : (delta > 0 ? -1 : 0);
    const next = (base + delta + entries.length) % entries.length;
    handleSelect(next);
  };

  const handleRandom = () => {
    if (entries.length === 0) {
      announce(TEXT.playlistEmptyAnnounce);
      return;
    }

    let next = Math.floor(Math.random() * entries.length);
    if (entries.length > 1 && next === currentIndex) {
      next = (currentIndex + 1 + Math.floor(Math.random() * (entries.length - 1))) % entries.length;
    }
    handleSelect(next);
  };

  const handlePower = () => {
    if (powerOn) {
      setPower(false);
      announce('Televisor apagado.');
      return;
    }

    if (entries.length > 0 && (currentIndex < 0 || currentIndex >= entries.length)) {
      currentIndex = 0;
    }

    setPower(true);
    const entry = currentIndex >= 0 ? entries[currentIndex] : null;
    announce(entry
      ? `Televisor encendido. Canal ${currentIndex + 1}: ${entry.title}.`
      : 'Televisor encendido. La playlist está vacía.');
  };

  /* ------------------------------------------------------------------ */
  /* Sincronización de la playlist                                       */
  /* ------------------------------------------------------------------ */

  // Devuelve true si la playlist cambió. Conserva el canal actual si su
  // enlace sigue existiendo para no reiniciar el iframe sin necesidad.
  const refreshPlaylist = (reason) => {
    if (!initialised) {
      return false;
    }

    const previousEntry = currentIndex >= 0 ? entries[currentIndex] || null : null;
    const nextEntries = readPlaylist();
    const nextSignature = signatureOf(nextEntries);

    if (hasLoaded && nextSignature === lastSignature) {
      if (reason === 'manual') {
        announce(TEXT.playlistUnchanged);
      }
      return false;
    }

    const wasLoaded = hasLoaded;
    const previousIndex = currentIndex;

    lastSignature = nextSignature;
    entries = nextEntries;
    hasLoaded = true;

    let nextIndex = -1;
    if (previousEntry) {
      nextIndex = entries.findIndex((entry) => entry.uid === previousEntry.uid && entry.url === previousEntry.url);
      if (nextIndex === -1) {
        nextIndex = entries.findIndex((entry) => entry.uid === previousEntry.uid);
      }
      if (nextIndex === -1) {
        nextIndex = entries.findIndex((entry) => entry.url === previousEntry.url);
      }
    }

    if (nextIndex === -1) {
      if (entries.length === 0) {
        nextIndex = -1;
      } else if (previousIndex >= 0) {
        nextIndex = Math.min(previousIndex, entries.length - 1);
      } else {
        nextIndex = 0;
      }
    }

    currentIndex = nextIndex;

    renderPlaylist();
    applyScreen();

    if (wasLoaded) {
      const changed = entries.length === 1 ? '1 enlace' : `${entries.length} enlaces`;
      announce(`Playlist actualizada: ${changed}.`);
    }

    return true;
  };

  const handleManualRefresh = () => {
    refreshPlaylist('manual');
  };

  const handleStorage = (event) => {
    if (event.key === null || SECTION_DEFS.some((section) => section.storageKey === event.key)) {
      refreshPlaylist('storage');
    }
  };

  const handleFocus = () => {
    refreshPlaylist('focus');
  };

  const handleVisibility = () => {
    if (!document.hidden) {
      refreshPlaylist('visibility');
    }
  };

  const startPolling = () => {
    if (pollId) {
      return;
    }

    pollId = window.setInterval(() => {
      refreshPlaylist('poll');
    }, POLL_INTERVAL_MS);
  };

  const handlePageHide = () => {
    window.clearInterval(pollId);
    pollId = 0;
  };

  // Si el navegador restaura la página desde la caché de retroceso (bfcache),
  // se reanuda el sondeo y se relee la playlist por si cambió mientras tanto.
  const handlePageShow = (event) => {
    if (event.persisted) {
      startPolling();
      refreshPlaylist('pageshow');
    }
  };

  /* ------------------------------------------------------------------ */
  /* API pública congelada (pruebas y reutilización)                     */
  /* ------------------------------------------------------------------ */

  window.BitacoraFrikiTV = Object.freeze({
    readPlaylist: () => readPlaylist().map((entry) => ({
      ...entry,
      embed: entry.embed ? { ...entry.embed } : null
    })),
    resolveEmbed: (url) => {
      const embed = resolveEmbed(url);
      return embed ? { ...embed } : null;
    },
    refresh: () => {
      const changed = refreshPlaylist('api');
      return { changed, count: entries.length };
    }
  });

  /* ------------------------------------------------------------------ */
  /* Inicialización                                                      */
  /* ------------------------------------------------------------------ */

  const cacheElements = () => {
    els.retroTv = byId('retroTv');
    els.screen = byId('tvScreen');
    els.noise = byId('tvNoise');
    els.iframe = byId('tvPlayerFrame');
    els.message = byId('tvScreenMessage');
    els.messageKicker = byId('tvMessageKicker');
    els.messageTitle = byId('tvMessageTitle');
    els.messageText = byId('tvMessageText');
    els.messageLink = byId('tvMessageLink');
    els.osd = byId('tvOsd');
    els.osdChannel = byId('tvOsdChannel');
    els.osdTitle = byId('tvOsdTitle');
    els.powerLed = byId('tvPowerLed');
    els.powerBtn = byId('tvPowerBtn');
    els.prevBtn = byId('tvPrevBtn');
    els.nextBtn = byId('tvNextBtn');
    els.randomBtn = byId('tvRandomBtn');
    els.externalBtn = byId('tvExternalBtn');
    els.playlistWindow = byId('playlistWindow');
    els.playlistList = byId('playlistList');
    els.playlistEmpty = byId('playlistEmpty');
    els.playlistCount = byId('playlistCount');
    els.playlistNow = byId('playlistNow');
    els.playlistStatus = byId('playlistStatus');
    els.refreshBtn = byId('playlistRefreshBtn');
  };

  const bindEvents = () => {
    if (els.powerBtn) {
      els.powerBtn.addEventListener('click', handlePower);
    }
    if (els.prevBtn) {
      els.prevBtn.addEventListener('click', () => {
        handleStep(-1);
      });
    }
    if (els.nextBtn) {
      els.nextBtn.addEventListener('click', () => {
        handleStep(1);
      });
    }
    if (els.randomBtn) {
      els.randomBtn.addEventListener('click', handleRandom);
    }
    if (els.refreshBtn) {
      els.refreshBtn.addEventListener('click', handleManualRefresh);
    }

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    document.addEventListener('bitacora:datos-actualizados', () => refreshPlaylist('db'));
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('pageshow', handlePageShow);
  };

  const init = () => {
    cacheElements();

    if (!els.retroTv || !els.iframe || !els.playlistList || !els.playlistStatus) {
      console.error('cinemania.js: faltan elementos esenciales del televisor o de la playlist.');
      return;
    }

    buildCatalogs();
    initialised = true;
    syncPowerUi();
    bindEvents();
    refreshPlaylist('init');
    startPolling();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
