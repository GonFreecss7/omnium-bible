# Omnium Bible

**Abrir la app: https://gonfreecss7.github.io/omnium-bible/**

La Biblia completa en un solo scroll, de Génesis a Apocalipsis. App web instalable, sin servidor ni cuentas: todo queda en el dispositivo y funciona sin conexión.

- Búsqueda por cita (`Juan 3:16`) o por palabras, con sugerencias por coincidencia.
- Viaje animado hasta el versículo: la duración y la velocidad dependen de la distancia.
- Comparación de dos versiones, resaltados, notas y 10 perfiles de color editables.

## Instalar en el celular

- **iPhone (Safari):** abrir el enlace → Compartir → *Agregar a pantalla de inicio*.
- **Android (Chrome):** abrir el enlace → menú ⋮ → *Instalar app*.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | Toda la app: estilos, texto en pantalla, viaje, búsqueda y colores |
| `store.js` | Guardado en el dispositivo (IndexedDB) y copia de seguridad |
| `sw.js` | Funcionamiento sin conexión y actualizaciones |
| `txt/<versión>-<1..7>.json` | Textos públicos. Cada fila es `[libro, capítulo, [versículos]]` |
| `icons/`, `fonts/`, `manifest.webmanifest` | Logo, tipografías y datos de instalación |

Para probarla: `python -m http.server` en esta carpeta. `build.sh` solo junta los archivos en `_site/` y marca la versión.

## Publicar

Igual que Omnium Climb: cada `push` a `main` publica en GitHub Pages (`.github/workflows/deploy.yml`), en https://gonfreecss7.github.io/omnium-bible/. El repositorio tiene que ser público y, una sola vez, en **Settings → Pages → Source** hay que elegir **GitHub Actions**.

La app instalada se actualiza sola al volver a abrirla. `vercel.json` es opcional: solo sirve si algún día se publica en Vercel.

## Versiones en línea (YouVersion)

La NBLA y otras versiones con licencia llegan por la [API de YouVersion](https://developers.youversion.com). Cada persona pega su App Key en **Aa → Conectar NBLA y otras versiones**; queda en su dispositivo y no va en el repositorio ni en la copia de datos.

Lectura sin conexión:

- **NBLA (The Lockman Foundation):** su licencia permite la descarga al dispositivo. La app guarda cada capítulo que se lee y, de a poco, el resto del libro abierto. No baja la Biblia entera de una vez: la [guía de YouVersion](https://developers.youversion.com/guides/caching) pide no hacerlo y permite 200 consultas por hora.
- **Otras editoriales:** solo hasta el vencimiento que indica la API (`Cache-Control`).
- Ese texto no va en la copia de datos y se borra al desconectar.

La búsqueda por palabras usa una versión cargada en el dispositivo.

## ESV (Crossway)

Llega por la [API de Crossway](https://api.esv.org), con una clave aparte que se pega en el mismo panel. Es solo para uso no comercial. La app cumple sus límites así:

- Pide un capítulo a la vez y nunca más de medio libro por consulta; hasta 55 consultas por minuto.
- Guarda en el dispositivo los últimos capítulos leídos, como máximo 500 versículos y medio libro (`keepE`).
- Muestra a la vez como máximo 500 versículos y medio libro: los versículos lejos de la vista conservan su alto, sin texto (`shade`).
- Cada capítulo lleva el aviso de derechos y un enlace a esv.org. El texto no se usa con ningún sistema de IA.

## Datos personales y versiones con derechos

Los resaltados, las notas, los colores y las versiones propias (por ejemplo, RVR60) viven solo en el dispositivo. Se pasan a otro con **Aa → Guardar copia / Cargar copia**.

**Nunca subir a este repositorio textos con derechos de autor ni copias personales.** Las carpetas `privado/` y `traducciones/`, y los archivos `*datos*.json` y `*copia*.json` están excluidos en `.gitignore`.

## Textos y licencias

- King James Version: dominio público.
- Alegreya y Alegreya Sans: SIL Open Font License 1.1 (`fonts/OFL.txt`).
