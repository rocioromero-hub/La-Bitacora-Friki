# La Bitácora Friki

¡Bienvenido a La Bitácora Friki! Una comunidad donde puedes guardar, reseñar y explorar las opiniones de otras personas con tus mismos gustos, todo en un mismo lugar.

## Base de datos compartida (entre dispositivos)

Los registros y enlaces de El Blockbuster, La Disquera y La Libroteca se guardan en una base de datos compartida para que se vean en cualquier dispositivo y navegador. La web sigue siendo estática (compatible con GitHub Pages): la base de datos vive en **Supabase** (plan gratuito).

### Activarla una sola vez

1. Crea una cuenta gratuita en <https://supabase.com> y un proyecto nuevo.
2. En el proyecto, abre **SQL Editor → New query**, pega el contenido de `supabase/schema.sql` y pulsa **Run**. El script incluye los `GRANT` para el rol `anon`; sin ellos Supabase responde `401 permission denied for table entries`. Si ya lo ejecutaste antes sin esa parte, vuelve a ejecutar el archivo actualizado (es idempotente).
3. Abre **Project Settings → API** y copia **Project URL** y la clave **anon public**.
4. Rellena `config.js` con esos dos datos:

   ```js
   window.BITACORA_DB_CONFIG = Object.freeze({
     provider: 'auto',
     supabaseUrl: 'https://TU-PROYECTO.supabase.co',
     supabaseKey: 'TU-CLAVE-ANON-PUBLICA'
   });
   ```

5. Publica los cambios (commit y push a GitHub Pages).

La etiqueta junto al título de cada estantería indica el estado:

- **BASE DE DATOS COMPARTIDA · SINCRONIZADO**: todo se guarda en la nube y se ve en cualquier dispositivo.
- **SINCRONIZANDO…**: se está comprobando o subiendo algún cambio.
- **SUPABASE SIN PERMISOS · EJECUTA schema.sql**: Supabase rechazó la lectura/escritura (401/403/404); suele faltar ejecutar o volver a ejecutar `supabase/schema.sql` en el SQL Editor.
- **SIN CONEXIÓN · SE GUARDA EN ESTE NAVEGADOR**: los cambios quedan en la copia local y se suben al recuperar la conexión.
- **MODO LOCAL · SOLO EN ESTE NAVEGADOR**: falta configurar `config.js` (o el proveedor está en `local`).

Notas:

- Lo que ya tengas guardado en tu navegador se sube solo la primera vez que se abre cada sección.
- Sin conexión la web sigue funcionando con la copia local de `localStorage` y sincroniza al volver a enfocar la pestaña, recuperar conexión o cada dos minutos.
- La clave `anon` es pública por diseño y las políticas de `supabase/schema.sql` permiten leer y escribir a cualquiera, igual que una bitácora pública. No guardes datos privados.
- El plan gratuito de Supabase es más que suficiente para esta bitácora.

### Alternativa: servidor propio (`server.js`)

Si prefieres tu propio servidor Node 18+ (`node server.js`, datos en `data/db.json`), pon `provider: 'server'` en `config.js` (y `apiBase` si la API está en otro dominio). GitHub Pages no puede ejecutar `server.js`, así que esta opción solo sirve si alojas la web en un servidor con Node.

### Modo local

Con `provider: 'local'` (o sin URL y clave) la web funciona como antes: solo guarda en `localStorage` del navegador actual.

## Archivos

- `config.js` — configuración de la base de datos compartida.
- `db.js` — sincronización con Supabase o con `server.js`.
- `supabase/schema.sql` — tablas y permisos para Supabase.
- `server.js` — servidor opcional propio (requiere Node).
