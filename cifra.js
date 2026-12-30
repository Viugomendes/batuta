// Entiende lo que se pega o se comparte: una página entera, solo la cifra, un enlace… Funciones puras, se prueban aparte.
const Cifra = (() => {
const norma = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const mayus = s => s.replace(/(^|\s)\p{L}/gu, x => x.toUpperCase());

// El enlace de Cifra Club ya lleva artista y canción: cifraclub.com.br/artista/cancion/
const NO = /^(assine|mais|explorar|novidades|videos|afinador|metronomo|dicionario-de-acordes|cadastro|enviar|pedir-videoaula|ajuda|store|company|support|listas?|repertorios?|favoritos|aprenda|academy|blog|mais-acessadas|top|estilos|letra|musico|contrib|playlists|cifras|artistas|busca|videoaulas|app|p|usuario)$/;
function deEnlace(txt) {
  for (const [, x] of String(txt || '').matchAll(/(?:^|[^\w./-])((?:https?:\/\/)?(?:[\w-]+\.)*cifraclub\.com(?:\.br)?\/[^\s"'<>«»“”)]*)/gi)) {
    let u; try { u = new URL(/^https?:/i.test(x) ? x : 'https://'+x); } catch { continue; } if (!/(^|\.)cifraclub\.com(\.br)?$/.test(u.hostname)) continue;
    let p; try { p = u.pathname.split('/').filter(Boolean).map(decodeURIComponent); } catch { continue; } if (p[0]?.startsWith('@') || p.some(x => x.toLowerCase() === 'repertorio') || p.length < 2 || NO.test(p[0]) || /\.html?$/.test(p[1])) continue;
    const t = p[1].replace(/-/g, ' ').trim(), a = p[0].replace(/-/g, ' ').trim(); if (t && a) return { title:t[0].toUpperCase()+t.slice(1), artista:mayus(a), enlace:`https://www.cifraclub.com.br/${p[0]}/${p[1]}/`, aprox:1 }; // aprox: sin tildes, se corrige con el catálogo
  } return null;
}
function deListaEnlace(txt) {
  for (const [, x] of String(txt || '').matchAll(/(?:^|[^\w./-])((?:https?:\/\/)?(?:www\.)?cifraclub\.com(?:\.br)?\/[^\s"'<>«»“”)]*)/gi)) {
    let u; try { u = new URL(/^https?:/i.test(x) ? x : 'https://'+x); } catch { continue; }
    if (!/^(?:www\.)?cifraclub\.com(?:\.br)?$/.test(u.hostname)) continue;
    let p; try { p = u.pathname.split('/').filter(Boolean).map(decodeURIComponent); } catch { continue; }
    let ruta;
    if (p[0].startsWith('@') && p[1]?.toLowerCase() === 'repertorio' && /^\d+/.test(p[2] || '')) ruta = [p[0], 'repertorio', p[2].match(/^\d+/)[0]];
    else if (p[0].toLowerCase() === 'musico' && /^\d+$/.test(p[1] || '') && p[2]?.toLowerCase() === 'repertorio' && /^\d+/.test(p[3] || '')) ruta = [p[0], p[1], p[2], p[3].match(/^\d+/)[0]];
    else continue;
    return `https://www.cifraclub.com.br/${ruta.join('/')}/`;
  }
  return null;
}
// Trae la cifra completa de un enlace de Cifra Club a través del servidor intermedio (CONFIG.scraper)
async function desdeEnlace(enlace) {
  let t;
  try {
    const api = typeof CONFIG === 'object' && CONFIG && CONFIG.scraper, u = deEnlace(enlace || '');
    if (!api || !u) return null;
    const c = new AbortController(); t = setTimeout(() => c.abort(), 30000);
    const r = await fetch(api + '?url=' + encodeURIComponent(u.enlace), { signal:c.signal });
    if (!r.ok) return null;
    const d = await r.json();
    if (!d || !d.texto) return null;
    return { title:d.title || u.title, artista:d.artist || u.artista, tono:d.tom && d.tom !== 'Original' ? d.tom : '', texto:d.texto, enlace:u.enlace };
  } catch { return null; } finally { if (t !== undefined) clearTimeout(t); }
}
// Título de la pestaña: «Canción - Artista - Cifra Club»
function deTitulo(txt) {
  for (const l of String(txt || '').split('\n')) { const m = l.trim().replace(/^["“«]|["”»]$/g, '').match(/^(.+?)\s+[-–|]\s+Cifra ?Club\b/i); if (!m) continue; const p = m[1].split(/\s+-\s+/), a = p.length > 1 ? p.pop() : ''; return { title:p.join(' - ').trim(), artista:a.replace(/\s*\([^)]*\)$/, '').trim() }; } return null;
}

const SALTO = /^(pular para o conte[úu]do|saltar al contenido|ir al contenido|skip to (main )?content)$/i, TOM = /^\s*(?:tom|tono|tonalidade?|key)\s*:\s*(\S+)?/i, FIN = /^(composi[çc](?:[ãa]o|i[óo]n)( de)?\s*:|todos (os )?artistas$|colabora[çc][ãa]o e revis[ãa]o|essa informa[çc][ãa]o est[áa] errada)/i;
const RUIDO = /cifra ?club|gr[áa]tis|android|\bios\b|^\(?cifra verificada\)?$|exibi[çc]|visualiza|publicidade|publicidad|an[úu]ncio|^(cifra|letra|tablatura|partitura|favoritar|compartilhar|imprimir|baixar|v[íi]deo ?aula|principal|simplificada)s?$|^\W*$|^[\d.,]+ ?(k|mil|mi)?$/i;
const CAMPO = /^\s*\{?\s*(t[íi]tulo|title|can[cç][ií][óo]n|m[úu]sica|song|t|artista|artist|int[ée]rprete|subtitle|st)\s*:\s*([^}]+?)\s*\}?\s*$/i;
// Deja solo la cifra y saca de la cabecera título, artista y tono
function lee(t) {
  const crudo = String(t || '').replace(/[\u200b-\u200d\u2060\ufeff]/g, '').replace(/\u00a0/g, ' ').replace(/\r/g, ''), url = deEnlace(crudo), pest = deTitulo(crudo); let title = '', artista = '', tono = '';
  // Al compartir una selección, Chrome la entrecomilla y pone el enlace detrás
  let L = crudo.replace(/https?:\/\/\S+/g, '').replace(/^\s*["“]([\s\S]*)["”]\s*$/, '$1').split('\n').map(l => l.trimEnd());
  const a = L.findLastIndex((l, i) => SALTO.test(l.trim()) && i < 200), z = L.findIndex((l, i) => i > a && FIN.test(l.trim())); if (z > 0) L = L.slice(0, z); if (a >= 0) L = L.slice(a+1);
  const k = L.findIndex(l => TOM.test(l)), cab = (k >= 0 && k < 40 ? L.slice(0, k) : a >= 0 ? L.slice(0, 40) : []).map((l, i) => [l.trim(), i]).filter(([l]) => l && !RUIDO.test(l));
  if (k >= 0 && k < 40) { // el título y el artista van justo encima del tono; lo de antes son avisos de la página
    const n = cab.length; if (n && (a >= 0 || n < 5) && cab.every(([l]) => l.length < 120 && !/^\[.*\]$/.test(l))) { title = cab[Math.max(0, n-2)][0]; if (n > 1) artista = cab[n-1][0]; L = L.slice(k); } else if (a >= 0 || !n) L = L.slice(k);
    const i = L.findIndex(l => TOM.test(l)); tono = L[i].match(TOM)[1] || ''; if (tono && !/capo|forma/i.test(L.join('\n'))) L.splice(i, 1); // con cejilla se deja escrito, que hace falta para entender la hoja
  } else if (cab.length > 1) { title = cab[0][0]; artista = cab[1][0]; L = L.slice(cab[1][1]+1); }
  L = L.filter((l, i) => { const m = i < 12 && l.match(CAMPO); if (!m) return true; if (/^(artista|artist|int|subtitle|st)/i.test(m[1])) artista ||= m[2]; else title ||= m[2]; return false; });
  if (pest) { L = L.filter(l => !/[-–|]\s+Cifra ?Club\b/i.test(l)); title ||= pest.title; artista ||= pest.artista; } let aprox = 0; if (url && !title) { title = url.title; aprox = 1; } if (url && !artista) { artista = url.artista; aprox = 1; }
  return { title, artista, tono, ...(url && { enlace:url.enlace }), ...(aprox && { aprox }), texto:L.join('\n').replace(/^\s*\n/, '').replace(/^\n+/, '').replace(/\n{4,}/g, '\n\n').trimEnd() };
}
// Lo que manda «Compartir»: el título, el texto y el enlace pueden venir en cualquiera de los tres huecos
function compartido({ titulo = '', texto = '', enlace = '' }) {
  const m = lee(texto), p = deTitulo(titulo), u = deEnlace([enlace, texto, titulo].join('\n')); if (m.aprox || !m.title) { if (p) { m.title = p.title; m.artista = p.artista || m.artista; delete m.aprox; } else if (u) Object.assign(m, u); } if (u) m.enlace = u.enlace; return m;
}
// Página de una lista: cada canción es un enlace. El texto de alrededor solo sirve para recuperar tildes y mayúsculas
function lista(enlaces) { // [{ href, textos:[…] }]
  const m = new Map(), junta = s => norma(s).replace(/ /g, '');
  for (const { href, textos = [] } of enlaces) { const u = deEnlace(href); if (!u) continue; const v = m.get(u.enlace) || { ...u, t:0, a:0 }; m.set(u.enlace, v);
    for (const x of textos.flatMap(t => [t, ...String(t).split(/\s+[-–|•·]\s+/)]).map(t => t.trim())) { if (!v.t && junta(x) === junta(u.title)) { v.title = x; v.t = 1; } if (!v.a && junta(x) === junta(u.artista)) { v.artista = x; v.a = 1; } } }
  return [...m.values()].map(({ t, a, aprox, ...x }) => x);
}
// Sin enlaces: una canción por línea, «Título - Artista», o direcciones sueltas
function listaTexto(t) {
  const L = String(t || '').split('\n').map(l => l.trim()).filter(Boolean), u = lista(L.map(l => ({ href:l, textos:[] }))); if (u.length) return u;
  return L.map(l => l.replace(/^\d+\s*[.)-]\s*/, '').match(/^(.{1,120}?)\s+[-–]\s+(.{1,120})$/)).filter(m => m && !/cifra ?club/i.test(m[0])).map(m => ({ title:m[1].trim(), artista:m[2].trim() }));
}
return { lista, listaTexto, lee, deEnlace, deListaEnlace, desdeEnlace, deTitulo, compartido, norma };
})();
if (typeof module === 'object') module.exports = Cifra;
