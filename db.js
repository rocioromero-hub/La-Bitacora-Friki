/*!
 * db.js — Capa de datos compartida de Bitácora Friki.
 *
 * Guarda las entradas y los enlaces de El Blockbuster, La Disquera y La
 * Libroteca en una base de datos remota para que se vean en cualquier
 * dispositivo y navegador. Los datos se leen y escriben en localStorage de
 * forma síncrona (caché y funcionamiento sin conexión) y se sincronizan en
 * segundo plano con el proveedor configurado en `config.js`:
 *
 *   - Supabase (recomendado para GitHub Pages): API REST con la clave anónima.
 *   - Servidor propio `server.js`: API `/api/...` en el mismo dominio o en
 *     `apiBase`.
 *   - Modo local: si no hay proveedor, todo sigue funcionando como antes.
 *
 * Debe cargarse ANTES que blockbuster.js, disquera.js, libroteca.js,
 * cinemania.js y search.js. Expone la API congelada `window.BitacoraDB`.
 */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Configuración                                                       */
  /* ------------------------------------------------------------------ */

  const SECTION_DEFS = Object.freeze({
    blockbuster: Object.freeze({ cacheKey: 'bitacoraFriki.vhs.v1', prefix: 'C' }),
    disquera: Object.freeze({ cacheKey: 'bitacoraFriki.disquera.v1', prefix: 'D' }),
    libroteca: Object.freeze({ cacheKey: 'bitacoraFriki.libroteca.v1', prefix: 'L' })
  });
  const SECTION_NAMES = Object.freeze(Object.keys(SECTION_DEFS));

  const REQUEST_TIMEOUT_MS = 12000;
  const PROBE_TIMEOUT_MS = 2500;
  const MAX_ADD_ATTEMPTS = 5;
  const MAX_DATA_BYTES = 8000;
  const MAX_LINK_KEY_LENGTH = 200;
  const MAX_URL_LENGTH = 500;
  const REFRESH_INTERVAL_MS = 120000;
  const CUSTOM_ID_PATTERN = /^custom-(\d+)$/;

  const CONFIG = window.BITACORA_DB_CONFIG && typeof window.BITACORA_DB_CONFIG === 'object'
    ? window.BITACORA_DB_CONFIG
    : {};

  const cleanBaseUrl = (value) => (typeof value === 'string' ? value.trim().replace(/\/+$/, '') : '');
  const SUPABASE_URL = cleanBaseUrl(CONFIG.supabaseUrl);
  const SUPABASE_KEY = typeof CONFIG.supabaseKey === 'string' ? CONFIG.supabaseKey.trim() : '';
  const API_BASE = cleanBaseUrl(CONFIG.apiBase);
  const PROVIDER_PREFERENCE = ['auto', 'supabase', 'server', 'local'].includes(CONFIG.provider)
    ? CONFIG.provider
    : 'auto';

  const TEXT = Object.freeze({
    local: 'MODO LOCAL · SOLO EN ESTE NAVEGADOR',
    syncing: 'SINCRONIZANDO…',
    synced: 'BASE DE DATOS COMPARTIDA · SINCRONIZADO',
    error: 'SIN CONEXIÓN · SE GUARDA EN ESTE NAVEGADOR',
    denied: 'SUPABASE SIN PERMISOS · EJECUTA schema.sql'
  });

  const BADGE_TITLE = Object.freeze({
    local: 'Los registros solo se guardan en este navegador. Añade la URL y la clave de Supabase en config.js para compartirlos entre dispositivos.',
    syncing: 'Comprobando la base de datos compartida…',
    synced: 'Los registros se guardan en la base de datos compartida y se ven en cualquier dispositivo.',
    error: 'No se pudo contactar con la base de datos compartida. Los cambios siguen guardados en este navegador y se subirán al recuperar la conexión. Si acabas de activar Supabase, vuelve a ejecutar supabase/schema.sql en su SQL Editor.',
    denied: 'Supabase rechazó la petición: faltan permisos en las tablas o aún no se ha ejecutado supabase/schema.sql. Ábrelo en Supabase → SQL Editor → Run y recarga la página.'
  });

  /* ------------------------------------------------------------------ */
  /* Utilidades                                                          */
  /* ------------------------------------------------------------------ */

  const isPlainObject = (value) => Boolean(value)
    && typeof value === 'object'
    && !Array.isArray(value);

  const isHttps = (value) => typeof value === 'string'
    && value.length <= MAX_URL_LENGTH
    && /^https:\/\//i.test(value);

  const normalizeTitle = (value) => String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  const fingerprint = (tape) => [
    normalizeTitle(tape && tape.title),
    normalizeTitle(tape && tape.director),
    normalizeTitle(tape && tape.year)
  ].join('|');

  const seqFromId = (id) => {
    const match = CUSTOM_ID_PATTERN.exec(String(id ?? ''));
    return match ? Number(match[1]) : null;
  };

  const padSeq = (seq) => String(seq).padStart(3, '0');

  const isLocalHost = () => {
    try {
      return ['localhost', '127.0.0.1', '::1', '[::1]'].includes(window.location.hostname);
    } catch (error) {
      return false;
    }
  };

  const nowIso = () => new Date().toISOString();

  const makeError = (code, status, detail) => {
    const error = new Error(`BitacoraDB: ${code}${status ? ` (HTTP ${status})` : ''}`);
    error.dbCode = code;
    error.status = status;
    error.detail = detail;
    return error;
  };

  const errorText = (error) => {
    if (!error) {
      return 'error desconocido';
    }
    if (error.dbCode === 'timeout') {
      return 'tiempo de espera agotado';
    }
    const denied = error.dbCode === 'http' && (error.status === 401 || error.status === 403);
    if (denied) {
      return 'permiso denegado por la base de datos; vuelve a ejecutar supabase/schema.sql en Supabase';
    }
    if (error.dbCode === 'network') {
      return 'sin conexión';
    }
    return String(error.message || error);
  };

  // 401/403 (sin GRANT o RLS) y 404 (tabla inexistente) indican que falta
  // ejecutar supabase/schema.sql; se muestra un aviso específico en el badge.
  const isSetupError = (error) => Boolean(error)
    && error.dbCode === 'http'
    && [401, 403, 404].includes(error.status);

  const failureState = (error) => (isSetupError(error) ? 'denied' : 'error');

  const emptyState = () => ({
    version: 1,
    customTapes: [],
    links: {},
    nextCustomNumber: 1
  });

  const toStateShape = (customTapes, links) => {
    const tapes = Array.isArray(customTapes) ? customTapes : [];
    const highest = tapes.reduce((max, tape) => {
      const seq = seqFromId(tape && tape.id);
      return seq === null ? max : Math.max(max, seq);
    }, 0);

    return {
      version: 1,
      customTapes: tapes,
      links: isPlainObject(links) ? links : {},
      nextCustomNumber: Math.max(highest + 1, tapes.length + 1)
    };
  };

  const TAPE_FIELDS = Object.freeze([
    'tapeId', 'title', 'director', 'year', 'distributor', 'duration',
    'format', 'score', 'synopsis', 'review', 'coverUrl', 'link',
    'createdAt', 'updatedAt'
  ]);

  const pickTapeFields = (tape) => {
    const clean = {};
    if (!isPlainObject(tape)) {
      return clean;
    }

    TAPE_FIELDS.forEach((field) => {
      if (tape[field] !== undefined) {
        clean[field] = tape[field];
      }
    });

    return clean;
  };

  const isValidTapeData = (data) => isPlainObject(data)
    && typeof data.title === 'string'
    && data.title.trim().length >= 1
    && data.title.length <= 200
    && JSON.stringify(data).length < MAX_DATA_BYTES;

  /* ------------------------------------------------------------------ */
  /* Estado y eventos                                                    */
  /* ------------------------------------------------------------------ */

  const status = {
    mode: 'local',
    state: PROVIDER_PREFERENCE === 'local' ? 'local' : 'syncing',
    lastSync: '',
    error: ''
  };

  let mode = 'local';
  let modePromise = null;

  const emit = (name, detail) => {
    if (typeof document === 'undefined' || typeof CustomEvent !== 'function') {
      return;
    }

    document.dispatchEvent(new CustomEvent(name, { detail }));
  };

  const renderBadge = () => {
    if (typeof document === 'undefined') {
      return;
    }

    const badge = document.getElementById('syncBadge');
    if (!badge) {
      return;
    }

    const state = Object.prototype.hasOwnProperty.call(TEXT, status.state) ? status.state : 'local';
    badge.dataset.syncState = state;
    badge.dataset.syncMode = status.mode;
    badge.textContent = TEXT[state];
    badge.title = BADGE_TITLE[state];
  };

  const setStatus = (patch) => {
    Object.assign(status, patch);
    renderBadge();
    emit('bitacora:db-status', { ...status });
  };

  /* ------------------------------------------------------------------ */
  /* Peticiones HTTP                                                     */
  /* ------------------------------------------------------------------ */

  const fetchWithTimeout = async (url, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
      return await window.fetch(url, { ...options, signal: controller.signal });
    } catch (error) {
      throw makeError(error && error.name === 'AbortError' ? 'timeout' : 'network', 0, error);
    } finally {
      window.clearTimeout(timer);
    }
  };

  const requestJson = async (url, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) => {
    const response = await fetchWithTimeout(url, options, timeoutMs);
    let raw = '';

    try {
      raw = await response.text();
    } catch (error) {
      raw = '';
    }

    if (!response.ok) {
      let detail = null;
      try {
        detail = raw ? JSON.parse(raw) : null;
      } catch (error) {
        detail = null;
      }

      const duplicate = response.status === 409
        || (detail && (detail.code === '23505' || detail.code === 'conflict'));
      throw makeError(duplicate ? 'conflict' : 'http', response.status, detail);
    }

    if (response.status === 204 || raw === '') {
      return null;
    }

    try {
      return JSON.parse(raw);
    } catch (error) {
      throw makeError('bad-response', response.status, error);
    }
  };

  /* ------------------------------------------------------------------ */
  /* Proveedor Supabase (API REST/PostgREST)                             */
  /* ------------------------------------------------------------------ */

  const supabaseHeaders = (extra = {}) => ({
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    Accept: 'application/json',
    ...extra
  });

  const supabaseUrl = (path) => `${SUPABASE_URL}/rest/v1/${path}`;

  const normalizeRemoteTapes = (rows, section) => {
    if (!Array.isArray(rows)) {
      return [];
    }

    const meta = SECTION_DEFS[section];
    const tapes = [];

    rows.forEach((row) => {
      if (!isPlainObject(row) || !Number.isInteger(row.seq) || row.seq < 1 || !isPlainObject(row.data)) {
        return;
      }
      if (typeof row.data.title !== 'string' || row.data.title.trim() === '') {
        return;
      }

      tapes.push({
        ...row.data,
        id: `custom-${row.seq}`,
        tapeId: typeof row.data.tapeId === 'string' && row.data.tapeId !== ''
          ? row.data.tapeId
          : `#${meta ? meta.prefix : 'X'}-${padSeq(row.seq)}`
      });
    });

    return tapes.sort((left, right) => seqFromId(left.id) - seqFromId(right.id));
  };

  const normalizeRemoteLinks = (rows) => {
    const links = {};
    if (!Array.isArray(rows)) {
      return links;
    }

    rows.forEach((row) => {
      if (isPlainObject(row) && typeof row.link_key === 'string' && row.link_key !== '' && isHttps(row.url)) {
        links[row.link_key] = row.url;
      }
    });

    return links;
  };

  const supabaseProvider = Object.freeze({
    list: async (section) => {
      const sectionFilter = encodeURIComponent(section);
      const [entryRows, linkRows] = await Promise.all([
        requestJson(
          supabaseUrl(`entries?section=eq.${sectionFilter}&select=seq,data&order=seq.asc`),
          { headers: supabaseHeaders() }
        ),
        requestJson(
          supabaseUrl(`links?section=eq.${sectionFilter}&select=link_key,url`),
          { headers: supabaseHeaders() }
        )
      ]);

      return {
        customTapes: normalizeRemoteTapes(entryRows, section),
        links: normalizeRemoteLinks(linkRows)
      };
    },

    listAll: async () => {
      const [entryRows, linkRows] = await Promise.all([
        requestJson(supabaseUrl('entries?select=section,seq,data&order=seq.asc'), { headers: supabaseHeaders() }),
        requestJson(supabaseUrl('links?select=section,link_key,url'), { headers: supabaseHeaders() })
      ]);

      const sections = {};
      SECTION_NAMES.forEach((name) => {
        sections[name] = { customTapes: [], links: {} };
      });

      (Array.isArray(entryRows) ? entryRows : []).forEach((row) => {
        if (!isPlainObject(row) || !SECTION_DEFS[row.section] || !Number.isInteger(row.seq) || !isPlainObject(row.data)) {
          return;
        }
        const normalized = normalizeRemoteTapes([row], row.section);
        normalized.forEach((tape) => sections[row.section].customTapes.push(tape));
      });

      (Array.isArray(linkRows) ? linkRows : []).forEach((row) => {
        if (isPlainObject(row) && SECTION_DEFS[row.section] && typeof row.link_key === 'string' && isHttps(row.url)) {
          sections[row.section].links[row.link_key] = row.url;
        }
      });

      return sections;
    },

    nextSeq: async (section) => {
      const rows = await requestJson(
        supabaseUrl(`entries?section=eq.${encodeURIComponent(section)}&select=seq&order=seq.desc&limit=1`),
        { headers: supabaseHeaders() }
      );
      const highest = Array.isArray(rows) && rows[0] && Number.isInteger(rows[0].seq) ? rows[0].seq : 0;
      return highest + 1;
    },

    insert: async (section, seq, data) => {
      await requestJson(supabaseUrl('entries'), {
        method: 'POST',
        headers: supabaseHeaders({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
        body: JSON.stringify({ section, seq, data })
      });
    },

    update: async (section, seq, data) => {
      await requestJson(
        supabaseUrl(`entries?section=eq.${encodeURIComponent(section)}&seq=eq.${seq}`),
        {
          method: 'PATCH',
          headers: supabaseHeaders({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
          body: JSON.stringify({ data, updated_at: nowIso() })
        }
      );
    },

    setLink: async (section, key, url) => {
      if (url === '') {
        await requestJson(
          supabaseUrl(`links?section=eq.${encodeURIComponent(section)}&link_key=eq.${encodeURIComponent(key)}`),
          { method: 'DELETE', headers: supabaseHeaders({ Prefer: 'return=minimal' }) }
        );
        return;
      }

      await requestJson(supabaseUrl('links?on_conflict=section,link_key'), {
        method: 'POST',
        headers: supabaseHeaders({
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal'
        }),
        body: JSON.stringify({ section, link_key: key, url, updated_at: nowIso() })
      });
    },

    bulkLinks: async (section, rows) => {
      if (!Array.isArray(rows) || rows.length === 0) {
        return;
      }

      const payload = rows.map(([key, url]) => ({
        section,
        link_key: key,
        url,
        updated_at: nowIso()
      }));

      await requestJson(supabaseUrl('links?on_conflict=section,link_key'), {
        method: 'POST',
        headers: supabaseHeaders({
          'Content-Type': 'application/json',
          // Solo añade enlaces que falten: nunca pisa uno más reciente de otro dispositivo.
          Prefer: 'resolution=ignore-duplicates,return=minimal'
        }),
        body: JSON.stringify(payload)
      });
    }
  });

  /* ------------------------------------------------------------------ */
  /* Proveedor servidor propio (server.js: API /api/...)                 */
  /* ------------------------------------------------------------------ */

  const serverProvider = Object.freeze({
    list: async (section) => {
      const result = await requestJson(`${API_BASE}/api/${section}`);
      return {
        customTapes: normalizeRemoteTapes(
          (result && Array.isArray(result.customTapes) ? result.customTapes : [])
            .map((tape) => ({ seq: seqFromId(tape && tape.id), data: tape })),
          section
        ),
        links: normalizeRemoteLinks(
          Object.entries(result && isPlainObject(result.links) ? result.links : {})
            .map(([linkKey, url]) => ({ link_key: linkKey, url }))
        )
      };
    },

    listAll: async () => {
      const result = await requestJson(`${API_BASE}/api/all`);
      const remoteSections = result && isPlainObject(result.sections) ? result.sections : {};
      const sections = {};
      SECTION_NAMES.forEach((name) => {
        const remote = remoteSections[name];
        sections[name] = {
          customTapes: normalizeRemoteTapes(
            (remote && Array.isArray(remote.customTapes) ? remote.customTapes : [])
              .map((tape) => ({ seq: seqFromId(tape && tape.id), data: tape })),
            name
          ),
          links: normalizeRemoteLinks(
            Object.entries(remote && isPlainObject(remote.links) ? remote.links : {})
              .map(([linkKey, url]) => ({ link_key: linkKey, url }))
          )
        };
      });
      return sections;
    },

    nextSeq: async (section) => {
      const result = await requestJson(`${API_BASE}/api/${section}/next`);
      return result && Number.isInteger(result.next) ? result.next : 1;
    },

    insert: async (section, seq, data) => {
      await requestJson(`${API_BASE}/api/${section}/entries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seq, data })
      });
    },

    update: async (section, seq, data) => {
      await requestJson(`${API_BASE}/api/${section}/entries/${seq}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data })
      });
    },

    setLink: async (section, key, url) => {
      await requestJson(`${API_BASE}/api/${section}/links`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, url })
      });
    },

    bulkLinks: async (section, rows) => {
      if (!Array.isArray(rows) || rows.length === 0) {
        return;
      }

      await requestJson(`${API_BASE}/api/${section}/links/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ links: rows.map(([key, url]) => ({ key, url })) })
      });
    }
  });

  /* ------------------------------------------------------------------ */
  /* Resolución del proveedor                                            */
  /* ------------------------------------------------------------------ */

  const probeServerApi = async () => {
    try {
      const result = await requestJson(`${API_BASE}/api/all`, {}, PROBE_TIMEOUT_MS);
      return Boolean(result && isPlainObject(result.sections));
    } catch (error) {
      return false;
    }
  };

  const resolveMode = () => {
    if (!modePromise) {
      modePromise = (async () => {
        if (PROVIDER_PREFERENCE === 'local') {
          return 'local';
        }
        if (PROVIDER_PREFERENCE === 'supabase') {
          return SUPABASE_URL && SUPABASE_KEY ? 'supabase' : 'local';
        }
        if (PROVIDER_PREFERENCE === 'server') {
          return 'server';
        }
        if (SUPABASE_URL && SUPABASE_KEY) {
          return 'supabase';
        }
        if (isLocalHost() && await probeServerApi()) {
          return 'server';
        }
        return 'local';
      })().then((resolved) => {
        mode = resolved;
        if (resolved === 'local') {
          setStatus({ mode: 'local', state: 'local', error: '' });
        } else {
          setStatus({ mode: resolved });
        }
        return resolved;
      });
    }

    return modePromise;
  };

  const providerFor = (resolvedMode) => {
    if (resolvedMode === 'supabase') {
      return supabaseProvider;
    }
    if (resolvedMode === 'server') {
      return serverProvider;
    }
    return null;
  };

  /* ------------------------------------------------------------------ */
  /* Caché local                                                         */
  /* ------------------------------------------------------------------ */

  // Claves auxiliares (no forman parte del esquema de la caché de cada
  // sección): cola de enlaces sin subir y marca de migración inicial.
  const DB_AUX_PREFIX = 'bitacoraFriki.db.v1.';
  const pendingLinksKey = (section) => `${DB_AUX_PREFIX}${section}.pendingLinks`;
  const migratedKey = (section) => `${DB_AUX_PREFIX}${section}.migrated`;

  const readPendingLinks = (section) => {
    try {
      const raw = window.localStorage.getItem(pendingLinksKey(section));
      const parsed = raw ? JSON.parse(raw) : null;
      return isPlainObject(parsed) ? parsed : {};
    } catch (error) {
      return {};
    }
  };

  const writePendingLinks = (section, pending) => {
    try {
      if (!isPlainObject(pending) || Object.keys(pending).length === 0) {
        window.localStorage.removeItem(pendingLinksKey(section));
      } else {
        window.localStorage.setItem(pendingLinksKey(section), JSON.stringify(pending));
      }
    } catch (error) {
      console.warn('db.js: no se pudo guardar la cola de enlaces pendientes.', error);
    }
  };

  const rememberPendingLink = (section, key, url) => {
    const pending = readPendingLinks(section);
    pending[key] = url;
    writePendingLinks(section, pending);
  };

  const forgetPendingLink = (section, key, expectedUrl) => {
    const pending = readPendingLinks(section);
    if (!Object.prototype.hasOwnProperty.call(pending, key)) {
      return;
    }
    if (expectedUrl !== undefined && pending[key] !== expectedUrl) {
      return;
    }
    delete pending[key];
    writePendingLinks(section, pending);
  };

  const hasMigratedLinks = (section) => {
    try {
      return window.localStorage.getItem(migratedKey(section)) === '1';
    } catch (error) {
      return false;
    }
  };

  const markMigratedLinks = (section) => {
    try {
      window.localStorage.setItem(migratedKey(section), '1');
    } catch (error) {
      // Sin almacenamiento disponible: se volverá a intentar en la próxima sincronización.
    }
  };

  const flushPendingLinks = async (section, provider) => {
    const pending = readPendingLinks(section);

    for (const [key, url] of Object.entries(pending)) {
      if (typeof url !== 'string') {
        forgetPendingLink(section, key, url);
        continue;
      }

      try {
        await provider.setLink(section, key, url);
      } catch (error) {
        if (error && (error.dbCode === 'bad-link' || error.dbCode === 'bad-section')) {
          forgetPendingLink(section, key, url);
          continue;
        }
        throw error;
      }
      forgetPendingLink(section, key, url);
    }
  };

  const readCache = (section) => {
    if (!SECTION_DEFS[section]) {
      return null;
    }

    try {
      const raw = window.localStorage.getItem(SECTION_DEFS[section].cacheKey);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  };

  const writeCache = (section, state) => {
    if (!SECTION_DEFS[section] || !isPlainObject(state)) {
      return false;
    }

    try {
      window.localStorage.setItem(SECTION_DEFS[section].cacheKey, JSON.stringify(state));
      return true;
    } catch (error) {
      console.warn('db.js: no se pudo actualizar la copia local.', error);
      return false;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Operaciones remotas                                                 */
  /* ------------------------------------------------------------------ */

  const addEntryNow = async (section, buildTape, preferredSeq) => {
    const resolved = await resolveMode();
    const provider = providerFor(resolved);
    const meta = SECTION_DEFS[section];

    if (!provider) {
      throw makeError('not-configured', 0, resolved);
    }
    if (!meta) {
      throw makeError('bad-section', 0, section);
    }
    if (typeof buildTape !== 'function') {
      throw makeError('bad-entry', 0, null);
    }

    setStatus({ state: 'syncing', error: '' });
    let seq = Number.isInteger(preferredSeq) && preferredSeq > 0
      ? preferredSeq
      : await provider.nextSeq(section);

    for (let attempt = 0; attempt < MAX_ADD_ATTEMPTS; attempt += 1) {
      const built = buildTape(seq);
      const data = {
        ...pickTapeFields(built),
        id: `custom-${seq}`,
        tapeId: `#${meta.prefix}-${padSeq(seq)}`
      };

      if (!isValidTapeData(data)) {
        throw makeError('bad-entry', 0, data);
      }

      try {
        await provider.insert(section, seq, data);
        setStatus({ state: 'synced', lastSync: nowIso(), error: '' });
        return data;
      } catch (error) {
        if (error && error.dbCode === 'conflict') {
          seq = await provider.nextSeq(section);
          continue;
        }
        setStatus({ state: failureState(error), error: errorText(error) });
        throw error;
      }
    }

    const conflictError = makeError('conflict', 409, null);
    setStatus({ state: 'error', error: errorText(conflictError) });
    throw conflictError;
  };

  const updateEntryNow = async (section, tape) => {
    const resolved = await resolveMode();
    const provider = providerFor(resolved);
    const seq = seqFromId(tape && tape.id);

    if (!provider) {
      throw makeError('not-configured', 0, resolved);
    }
    if (!SECTION_DEFS[section] || seq === null) {
      throw makeError('bad-entry', 0, tape);
    }

    const data = pickTapeFields(tape);
    if (!isValidTapeData(data)) {
      throw makeError('bad-entry', 0, data);
    }

    setStatus({ state: 'syncing', error: '' });
    try {
      await provider.update(section, seq, data);
      setStatus({ state: 'synced', lastSync: nowIso(), error: '' });
    } catch (error) {
      setStatus({ state: failureState(error), error: errorText(error) });
      throw error;
    }
  };

  const setLinkNow = async (section, key, url) => {
    const resolved = await resolveMode();
    const provider = providerFor(resolved);

    if (!provider) {
      throw makeError('not-configured', 0, resolved);
    }
    if (!SECTION_DEFS[section] || typeof key !== 'string' || key === '' || key.length > MAX_LINK_KEY_LENGTH) {
      throw makeError('bad-link', 0, key);
    }

    const cleanUrl = typeof url === 'string' ? url.trim() : '';
    if (cleanUrl !== '' && !isHttps(cleanUrl)) {
      throw makeError('bad-link', 0, cleanUrl);
    }

    setStatus({ state: 'syncing', error: '' });
    try {
      await provider.setLink(section, key, cleanUrl);
      forgetPendingLink(section, key);
      setStatus({ state: 'synced', lastSync: nowIso(), error: '' });
    } catch (error) {
      // Si falla la red, el cambio queda en cola y se reintenta en la próxima
      // sincronización (en lugar de perderse al refrescar la caché).
      if (error && error.dbCode !== 'bad-link' && error.dbCode !== 'bad-section') {
        rememberPendingLink(section, key, cleanUrl);
      }
      setStatus({ state: failureState(error), error: errorText(error) });
      throw error;
    }
  };

  const loadNow = async (section) => {
    const resolved = await resolveMode();
    const provider = providerFor(resolved);

    if (!SECTION_DEFS[section]) {
      throw makeError('bad-section', 0, section);
    }
    if (!provider) {
      throw makeError('not-configured', 0, resolved);
    }

    const remote = await provider.list(section);
    return { customTapes: remote.customTapes, links: remote.links };
  };

  const syncSectionNow = async (section) => {
    const meta = SECTION_DEFS[section];
    if (!meta) {
      throw makeError('bad-section', 0, section);
    }

    const resolved = await resolveMode();
    const provider = providerFor(resolved);
    const cached = readCache(section);

    if (!provider) {
      setStatus({ mode: 'local', state: 'local', error: '' });
      return isPlainObject(cached) ? cached : emptyState();
    }

    setStatus({ state: 'syncing', error: '' });

    try {
      // 0. Reintenta los enlaces que quedaron sin subir (p. ej. sin conexión).
      await flushPendingLinks(section, provider);

      const initial = await provider.list(section);
      const localState = isPlainObject(cached) ? cached : emptyState();
      const localTapes = Array.isArray(localState.customTapes) ? localState.customTapes : [];
      const localLinks = isPlainObject(localState.links) ? localState.links : {};

      const remoteById = new Map(initial.customTapes.map((tape) => [tape.id, tape]));
      const remotePrints = new Map(initial.customTapes.map((tape) => [fingerprint(tape), tape]));

      // 1. Sube las fichas locales que aún no están en la nube o que son más recientes.
      for (const tape of localTapes) {
        if (!isPlainObject(tape) || typeof tape.title !== 'string' || tape.title.trim() === '') {
          continue;
        }

        const print = fingerprint(tape);
        const sameId = remoteById.get(tape.id);

        if (sameId && fingerprint(sameId) === print) {
          if (String(tape.updatedAt || '') > String(sameId.updatedAt || '')) {
            const updated = {
              ...pickTapeFields(tape),
              id: sameId.id,
              tapeId: sameId.tapeId || tape.tapeId
            };
            if (isValidTapeData(updated)) {
              await provider.update(section, seqFromId(sameId.id), pickTapeFields(updated));
            }
          }
          continue;
        }

        if (remotePrints.has(print)) {
          continue;
        }

        const saved = await addEntryNow(section, () => pickTapeFields(tape), seqFromId(tape.id) || undefined);
        remoteById.set(saved.id, saved);
        remotePrints.set(print, saved);
      }

      // 2. Solo en la primera sincronización: sube los enlaces locales de
      //    fichas de catálogo que falten en la nube (migración del modo local).
      //    Después, la nube manda: si un enlace desaparece de la nube es que
      //    se quitó desde otro dispositivo y no debe resucitar.
      const missingLinks = hasMigratedLinks(section)
        ? []
        : Object.entries(localLinks).filter(([key, url]) => (
          !CUSTOM_ID_PATTERN.test(key)
          && key.length > 0
          && key.length <= MAX_LINK_KEY_LENGTH
          && !(key in initial.links)
          && isHttps(url)
        ));

      if (missingLinks.length > 0) {
        await provider.bulkLinks(section, missingLinks);
      }

      // 3. La nube es la fuente de verdad: refresca la caché local.
      const fresh = await provider.list(section);
      const state = toStateShape(fresh.customTapes, fresh.links);
      writeCache(section, state);
      markMigratedLinks(section);
      setStatus({ state: 'synced', lastSync: nowIso(), error: '' });
      emit('bitacora:datos-actualizados', { section });
      return state;
    } catch (error) {
      setStatus({ state: failureState(error), error: errorText(error) });
      throw error;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Cola de escritura: evita altas o sincronizaciones simultáneas       */
  /* ------------------------------------------------------------------ */

  let queue = Promise.resolve();

  const enqueue = (task) => {
    const run = queue.then(task, task);
    queue = run.then(() => undefined, () => undefined);
    return run;
  };

  const addEntry = (section, buildTape, preferredSeq) => enqueue(
    () => addEntryNow(section, buildTape, preferredSeq)
  );

  const updateEntry = (section, tape) => enqueue(() => updateEntryNow(section, tape));

  const setLink = (section, key, url) => enqueue(() => setLinkNow(section, key, url));

  const load = (section) => enqueue(() => loadNow(section));

  const syncSection = (section) => enqueue(() => syncSectionNow(section));

  const syncAll = () => enqueue(async () => {
    const resolved = await resolveMode();
    if (!providerFor(resolved)) {
      setStatus({ mode: 'local', state: 'local', error: '' });
      return {};
    }

    const result = {};
    for (const section of SECTION_NAMES) {
      try {
        result[section] = await syncSectionNow(section);
      } catch (error) {
        const cached = readCache(section);
        result[section] = isPlainObject(cached) ? cached : emptyState();
      }
    }
    return result;
  });

  /* ------------------------------------------------------------------ */
  /* Sincronización automática                                           */
  /* ------------------------------------------------------------------ */

  const watched = new Set();
  let watchBound = false;

  const refreshWatched = () => {
    if (typeof document !== 'undefined' && document.hidden) {
      return;
    }
    if (watched.size === 0) {
      return;
    }

    if (watched.size === 1) {
      const [section] = watched;
      syncSection(section).catch(() => {});
      return;
    }

    syncAll().catch(() => {});
  };

  const bindWatchEvents = () => {
    if (watchBound || typeof window === 'undefined') {
      return;
    }

    watchBound = true;
    window.addEventListener('focus', refreshWatched);
    window.addEventListener('online', refreshWatched);
    document.addEventListener('visibilitychange', refreshWatched);
    window.setInterval(refreshWatched, REFRESH_INTERVAL_MS);
  };

  const watchSection = (section) => {
    if (!SECTION_DEFS[section] || watched.has(section)) {
      return;
    }

    watched.add(section);
    bindWatchEvents();
    syncSection(section).catch(() => {});
  };

  const watchAll = () => {
    SECTION_NAMES.forEach((section) => watched.add(section));
    bindWatchEvents();
    syncAll().catch(() => {});
  };

  const autoStart = () => {
    renderBadge();

    const requested = document.body ? document.body.dataset.syncSection || '' : '';
    if (requested && SECTION_DEFS[requested]) {
      watchSection(requested);
    } else {
      watchAll();
    }
  };

  /* ------------------------------------------------------------------ */
  /* API pública                                                         */
  /* ------------------------------------------------------------------ */

  window.BitacoraDB = Object.freeze({
    isConfigured: () => mode === 'supabase' || mode === 'server',
    getMode: () => mode,
    getStatus: () => ({ ...status }),
    resolveMode,
    load,
    addEntry,
    updateEntry,
    setLink,
    syncSection,
    syncAll,
    migrateLocal: (section) => syncSection(section),
    watchSection,
    watchAll,
    writeCache,
    readCache,
    normalizeTitle
  });

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', autoStart, { once: true });
    } else {
      autoStart();
    }
  }
})();
