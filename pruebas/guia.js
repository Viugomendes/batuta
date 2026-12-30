// Cada botón que nombra la guía tiene que existir en la app con ese mismo texto. Uso: node pruebas/guia.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const guia = fs.readFileSync(path.join(R, 'guia.js'), 'utf8'), resto = ['index.html', ...fs.readdirSync(R).filter(f => f.endsWith('.js') && f !== 'guia.js')].map(f => fs.readFileSync(path.join(R, f), 'utf8')).join('\n');
const nombres = new Set([...guia.split('const temas')[0].matchAll(/<b>([^<]+)<\/b>/g)].map(m => m[1])), faltan = [...nombres].filter(n => !['>', "'", '`', '"', '}', ' '].some(c => resto.includes(c+n)));
console.log(faltan.length ? 'Faltan en la app: '+faltan.join(', ') : `Bien: ${nombres.size} botones comprobados`); process.exitCode = faltan.length ? 1 : 0;
