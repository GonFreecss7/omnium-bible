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

La NBLA y otras versiones con licencia llegan por la [API de YouVersion](https://developers.youversion.com). Cada persona pega su App Key en **Aa → Conectar NBLA y otras versiones**; queda en su dispositivo y no va en el repositorio ni en la copia de datos. El texto se pide por capítulo, al leerlo, y no se guarda: la licencia no permite descargar la Biblia. Por eso necesita internet, y la búsqueda por palabras usa una versión del dispositivo.

## Datos personales y versiones con derechos

Los resaltados, las notas, los colores y las versiones propias (por ejemplo, RVR60) viven solo en el dispositivo. Se pasan a otro con **Aa → Guardar copia / Cargar copia**.

**Nunca subir a este repositorio textos con derechos de autor ni copias personales.** Las carpetas `privado/` y `traducciones/`, y los archivos `*datos*.json` y `*copia*.json` están excluidos en `.gitignore`.

## Textos y licencias

- King James Version y Reina-Valera 1909: dominio público.
- Versión Biblia Libre: © 2022 Jonathan Gallagher, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), [freebibleversion.org](https://www.freebibleversion.org). Sin sus títulos ni notas al pie.
- Alegreya y Alegreya Sans: SIL Open Font License 1.1 (`fonts/OFL.txt`).
