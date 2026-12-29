// Entiende lo que se pega o se comparte: una página entera, solo la cifra, un enlace… Funciones puras, se prueban aparte.
const Cifra = (() => {
const norma = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const mayus = s => s.replace(/(^|\s)\p{L}/gu, x => x.toUpperCase());

// El enlace de Cifra Club ya lleva artista y canción: cifraclub.com.br/artista/cancion/
const NO = /^(aprenda|academy|blog|mais-acessadas|top|estilos|letra|musico|contrib|playlists|cifras|artistas|busca|videoaulas|app|p|usuario)$/;
function deEnlace(txt) {
  for (const [, x] of String(txt || '').matchAll(/(?:^|[^\w./-])((?:https?:\/\/)?(?:[\w-]+\.)*cifraclub\.com(?:\.br)?\/[^\s"'<>«»“”)]*)/gi)) {
    let u; try { u = new URL(/^https?:/i.test(x) ? x : 'https://'+x); } catch { continue; } if (!/(^|\.)cifraclub\.com(\.br)?$/.test(u.hostname)) continue;
    let p; try { p = u.pathname.split('/').filter(Boolean).map(decodeURIComponent); } catch { continue; } if (p.length < 2 || NO.test(p[0]) || /\.html?$/.test(p[1])) continue;
    const t = p[1].replace(/-/g, ' ').trim(), a = p[0].replace(/-/g, ' ').trim(); if (t && a) return { title:t[0].toUpperCase()+t.slice(1), artista:mayus(a), enlace:`https://www.cifraclub.com.br/${p[0]}/${p[1]}/`, aprox:1 }; // aprox: sin tildes, se corrige con el catálogo
  } return null;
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
return { lee, deEnlace, deTitulo, compartido, norma };
})();
if (typeof module === 'object') module.exports = Cifra;
