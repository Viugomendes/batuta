// node pruebas/instalar.js — qué pasos de instalación salen en cada navegador
const fs = require('fs'), path = require('path'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '../instalar.js'), 'utf8'), caso = new Function(src.slice(src.indexOf('function caso'), src.indexOf('const svg'))+'return caso')();
const W = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 ', IP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ', M = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15', A = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) ';
for (const [ua, sale, toques] of [
  [W+'Safari/537.36', 'ordenador'], [W+'Safari/537.36 Edg/146.0.0.0', 'ordenador'], [W+'batuta/1.0.0 Electron/40.0.0 Safari/537.36', 'app'],
  ['Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0', 'firefox'], ['Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0', 'no'],
  [IP+'Version/26.0 Mobile/15E148 Safari/604.1', 'iphone', 5], [IP+'CriOS/146.0.0.0 Mobile/15E148 Safari/604.1', 'ios-otro', 5], [IP+'Mobile/15E148 Instagram 400.0', 'dentro-ios', 5], [IP+'Mobile/15E148 musical_ly_40 BytedanceWebview', 'dentro-ios', 5], [IP+'Mobile/15E148', 'dentro-ios', 5],
  [M, 'ipad', 5], [M, 'mac', 0], [A+'Chrome/146.0.0.0 Mobile Safari/537.36', 'android', 5], [A+'SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36', 'samsung', 5],
  ['Mozilla/5.0 (Android 16; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0', 'android', 5], ['Mozilla/5.0 (Linux; Android 16; Pixel 9; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/146.0.0.0 Mobile Safari/537.36', 'dentro', 5]
]) assert.equal(caso(ua, toques), sale, ua);
console.log('Instalación: todo bien');
