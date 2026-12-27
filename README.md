# Batuta

App web para músicos, en español, con Quiro, un murciélago que es todo oídos.

- **Oído:** 44 lecciones de grados, intervalos, acordes, función, progresiones, tonalidades y afinación, con racha y repaso espaciado.
- **Canciones:** saca los acordes de un audio, del micrófono o de un texto, y los muestra sobre la letra. Busca la ficha de la canción, organiza listas y separa voz, batería, bajo y resto para silenciar lo que quieras.
- **Tocar:** 31 ejercicios de piano y guitarra con metrónomo, tablatura y teclado.
- **Afinador:** guitarra, bajo y ukelele, con varias afinaciones, y modo cromático.

Funciona sin cuenta y sin conexión. El audio se analiza en el dispositivo y no se sube a ningún sitio.

## Cómo está hecha

HTML, CSS y JavaScript sin framework ni paso de compilación.

| Archivo | Qué hace |
|---|---|
| `dsp.js` | Pulso, tonalidad, altura y detector de acordes sencillo |
| `sep/acordes.js`, `sep/chordnet.js` | Acordes con red neuronal |
| `sep/motor.js`, `pistas.js` | Separación en pistas |
| `sonido.js`, `sonidos/` | Piano, guitarra y guardado local |
| `canciones.js`, `lector.js`, `posturas.js` | Canciones, cifras y posturas |
| `repertorio.js` | Búsqueda, ficha, capturas y compartir |
| `partitura.js` | Partituras |
| `oido.js`, `tocar.js`, `afinador.js` | Los otros tres apartados |
| `quiro.js` | Mascota en pixel art e iconos |
| `nube.js`, `config.js` | Copia de seguridad y sincronización opcional |

## Probarla en tu ordenador

    python -m http.server 8000

Y abre http://localhost:8000

Pruebas del motor (con Node): `node pruebas/acordes.js` y `node pruebas/afinador.js`.

## Activar las cuentas (opcional)

1. Crea un proyecto en [Supabase](https://supabase.com).
2. En **SQL Editor**, pega `supabase/esquema.sql` y pulsa **Run**.
3. En **Authentication > Sign In / Providers > GitHub**, copia la *callback URL*.
4. En GitHub, crea una [OAuth App](https://github.com/settings/developers) con esa *callback URL*. Copia su Client ID y su Client Secret en Supabase y activa GitHub.
5. En **Authentication > URL Configuration**, pon la dirección de tu página en *Site URL* y en *Redirect URLs*.
6. En `config.js`, pon la URL del proyecto y la clave **publicable** (`sb_publishable_…`).

La clave secreta (`sb_secret_…`) y el Client Secret no van nunca en este repositorio.

Cada persona solo puede leer y cambiar sus filas (Row Level Security).

## Servicios opcionales

En `config.js` puedes poner claves gratuitas, que serán visibles para cualquiera:

- `getsong`: tono y tempo por título, de https://getsongbpm.com/api. Exigen un enlace a su web, que la app ya muestra.
- `acoustid`: reconocer archivos de audio, de https://acoustid.org. Solo para uso no comercial, y cada persona necesita además su propia clave.

## Límites conocidos

- Los acordes se equivocan, sobre todo en las séptimas y novenas. En 18 canciones generadas acierta el 93 % en mayor o menor, y el 72 % exacto. Con grabaciones comerciales no está medido.
- El pulso falla en ritmos con swing.
- La app no lee otras webs: la persona copia, captura o comparte lo que quiere guardar.
- La primera vez, analizar una canción descarga unos 17 MB, y separar pistas, otros 40 MB. En móviles modestos puede faltar memoria.
- El micrófono y la instalación dependen del navegador.

## Créditos

- Acordes: [ChordNet](https://github.com/music-x-lab/ISMIR2019-Large-Vocabulary-Chord-Recognition), de Music X Lab (MIT), un modelo convertido a ONNX.
- Pistas: [Spleeter](https://github.com/deezer/spleeter), de Deezer (MIT), convertido a ONNX. Los ejecuta ONNX Runtime Web (MIT).
- Partituras: alphaTab (MPL-2.0) y la tipografía Bravura (OFL).
- Posturas: derivadas en parte de [chords-db](https://github.com/tombatossals/chords-db) (MIT, © 2016 David Rubert).
- Sonidos: Salamander Grand Piano y tonejs-instruments (CC BY 3.0). Detalles en `sonidos/CREDITOS.txt`.
- PDF.js (Apache-2.0), Chromaprint de @unimusic (MIT), cliente de Supabase (MIT).
- Tipografías Fredoka y Figtree (OFL).
