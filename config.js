// acoustid: clave gratuita de acoustid.org (Register application) para reconocer archivos de audio. Solo uso no comercial.
// getsong: clave gratuita de getsongbpm.com/api para traer tono y tempo por título (opcional; será visible).
// Datos de tu proyecto de Supabase. Vacíos: la app funciona igual, pero sin cuentas.
// La clave publicable (sb_publishable_…) puede ser pública. La secreta (sb_secret_…) NUNCA va aquí.
// scraper: servidor que trae la cifra completa desde un enlace de Cifra Club (opcional; vacío = desactivado).
// scraperLista: servidor que trae una lista desde su enlace (opcional; vacío = desactivado).
const CONFIG = { url: '', clave: '', getsong: '', acoustid: '', scraper: 'https://batuta-scraper.vercel.app/api/scrape', scraperLista: 'https://batuta-scraper.vercel.app/api/lista' };
