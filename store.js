// Guardado en este dispositivo (IndexedDB). index.html lo usa con la misma forma que la base de datos
// de la versión en Claude: colección → documento → get, set y delete.
//   m/<GEN-1-1>        resaltado y nota de un versículo      m/tema   colores
//   v/<versión>        ficha de una versión propia           t/<versión>/<sección>   su texto
//   y/<versión>/<n>    capítulo de una versión en línea (no va en la copia de seguridad)
{
  const NAME = 'omnium-bible', FORMAT = 'omnium-bible', chan = 'BroadcastChannel' in self ? new BroadcastChannel(NAME) : null;
  let open = null;
  const db = () => open ||= new Promise((ok, no) => {
    const r = indexedDB.open(NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('docs');
    r.onsuccess = () => { const d = r.result; d.onclose = () => open = null; d.onversionchange = () => { d.close(); open = null }; ok(d) };
    r.onerror = () => { open = null; no(r.error) };
  });
  // iOS puede cortar la conexión cuando la app queda en segundo plano: se reabre y se intenta una vez más
  async function tx(mode, f, again = true) {
    try {
      const d = await db();
      return await new Promise((ok, no) => {
        const t = d.transaction('docs', mode), r = f(t.objectStore('docs'));
        t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error);
      });
    } catch (e) { open = null; if (again && e?.name !== 'QuotaExceededError') return tx(mode, f, false); throw e }
  }
  const range = p => IDBKeyRange.bound(p, p + '\uffff');
  const get = k => tx('readonly', s => s.get(k));
  async function all(p) {
    const keys = await tx('readonly', s => s.getAllKeys(range(p))), vals = await tx('readonly', s => s.getAll(range(p)));
    return keys.map((k, i) => [k.slice(p.length), vals[i]]);
  }
  const snap = (id, d) => ({ id, exists: d !== undefined, data: () => d, metadata: { fromCache: false } });
  const subs = [];
  const fire = async () => { const a = (await all('m/')).map(([k, d]) => snap(k, d)); for (const f of subs) f({ docs: a, metadata: { fromCache: false } }) };
  if (chan) chan.onmessage = () => fire().catch(() => {});
  const write = async f => { await tx('readwrite', f); chan?.postMessage(1); await fire() };

  const lib = { collection: v => v === 'versions'
    ? { get: async () => ({ docs: (await all('v/')).map(([k, d]) => snap(k, d)), metadata: { fromCache: false } }) }
    : { doc: i => ({ get: async () => snap(i, await get('t/' + v + '/' + i)) }) } };
  const root = {
    doc: k => k === 'lib' ? lib : { get: async () => snap(k, await get('m/' + k)), set: d => write(s => s.put(d, 'm/' + k)), delete: () => write(s => s.delete('m/' + k)) },
    onSnapshot: (f, bad) => { subs.push(f); fire().catch(e => bad?.(e)) },
  };
  self.claude = { use: async n => n === 'user' ? { id: async () => 'local' } : n === 'db' ? (await db(), { collection: () => root }) : null };

  /* ---------- capítulos de versiones en línea ---------- */
  self.guardados = {
    todos: async v => (await all('y/' + v + '/')).map(([k, x]) => [+k, x]),
    poner: (v, k, x) => tx('readwrite', s => s.put(x, 'y/' + v + '/' + k)),
    quitar: (v, k) => tx('readwrite', s => s.delete(k !== undefined ? 'y/' + v + '/' + k : range('y/' + (v ? v + '/' : '')))),
  };

  /* ---------- copia de seguridad ---------- */
  const isMark = k => /^[1-3A-Z]{3}-\d{1,3}-\d{1,3}$/.test(k), isObj = x => x && typeof x === 'object' && !Array.isArray(x),
    plain = (x, n) => String(x).replace(/[<>&"']/g, '').slice(0, n);   // los nombres de versión se muestran en la página
  self.copia = {
    async crear() {
      const o = { format: FORMAT, version: 1, creada: new Date().toISOString(), marcas: {}, tema: null, versiones: {} };
      for (const [k, d] of await all('m/')) if (k === 'tema') o.tema = d; else o.marcas[k] = d;
      for (const [v, ficha] of await all('v/')) o.versiones[v] = { ficha, texto: Object.fromEntries(await all('t/' + v + '/')) };
      return o;
    },
    // suma la copia a lo que ya hay; si un versículo está en ambos lados, queda el más reciente
    async cargar(raw) {
      let o; try { o = JSON.parse(raw) } catch { throw Error('formato') }
      if (!isObj(o) || o.format !== FORMAT || !(o.version >= 1)) throw Error('formato');
      if (o.version > 1) throw Error('nueva');
      const puts = [], now = Object.fromEntries(await all('m/')), out = { marcas: 0, versiones: [] };
      for (const [k, m] of Object.entries(isObj(o.marcas) ? o.marcas : {})) {
        if (!isMark(k) || !isObj(m)) continue;
        const d = { c: m.c >= 1 && m.c <= 4 ? m.c | 0 : 0, n: typeof m.n === 'string' ? m.n.slice(0, 8000) : '', t: +m.t || 0 };
        if ((d.c || d.n) && !(now[k]?.t > d.t)) { puts.push(['m/' + k, d]); out.marcas++ }
      }
      if (isObj(o.tema) && !(now.tema?.t > (+o.tema.t || 0))) puts.push(['m/tema', o.tema]);
      for (const [v, x] of Object.entries(isObj(o.versiones) ? o.versiones : {})) {
        const f = x?.ficha;
        if (!/^[a-z0-9]{2,20}$/.test(v) || !isObj(f) || !isObj(x.texto) || !Array.isArray(f.parts) || f.parts.length !== 7) continue;
        const need = f.parts.flatMap((n, p) => Array.from({ length: n }, (_, i) => p + 1 + '-' + (i + 1)));
        if (!need.every(i => isObj(x.texto[i]?.c))) throw Error('incompleta');
        for (const i of need) puts.push(['t/' + v + '/' + i, { c: x.texto[i].c }]);
        const ok = { s: plain(f.s || v, 12), t: plain(f.t || v, 60), l: f.l === 'en' ? 'en' : 'es', parts: f.parts.map(Number), by: plain(f.by || '', 300) };
        puts.push(['v/' + v, ok]); out.versiones.push([v, ok.t, ok]);
      }
      await tx('readwrite', s => { for (const [k, d] of puts) s.put(d, k) });
      return out;
    },
  };
}
