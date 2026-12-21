/*!
 * config.js — Configuración de la base de datos compartida de Bitácora Friki.
 *
 * La web se publica como sitio estático (GitHub Pages), así que la base de
 * datos vive en un servicio externo. El proveedor recomendado es Supabase
 * (plan gratuito): crea un proyecto, ejecuta `supabase/schema.sql` en el
 * editor SQL y copia aquí la URL del proyecto y la clave pública "anon".
 *
 * Proveedores:
 *   'auto'     → Supabase si hay URL y clave; si no, prueba la API de
 *                `server.js` si la web se abre en localhost; si no, modo local.
 *   'supabase' → fuerza Supabase.
 *   'server'   → fuerza la API propia de `server.js` (requiere Node).
 *   'local'    → desactiva la nube: solo guarda en este navegador.
 */
window.BITACORA_DB_CONFIG = Object.freeze({
  provider: 'auto',
  supabaseUrl: 'https://hgytqtcidtethhmrvuao.supabase.co',
  supabaseKey: 'sb_publishable_j8BrsvzDfxYCs6RbPlUY8Q_COYq18JI'
});
