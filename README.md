<div align="center">

<a href="https://viugomendes.github.io/batuta/"><img src="docs/cabecera.png" alt="Batuta: saca los acordes de tus canciones, entrena el oído, toca y afina" width="100%"></a>

<br>

<a href="https://viugomendes.github.io/batuta/"><img src="docs/abrir.png" alt="Abrir Batuta" height="58"></a>

**Gratis · Sin anuncios · Sin cuenta · En español**

[Qué hace](#qué-hace) · [Instalarla](#instalarla) · [Privacidad](#privacidad) · [Cómo está hecha](#cómo-está-hecha) · [Límites](#límites-conocidos) · [Créditos](#créditos)

</div>

<br>

<img src="docs/demo.gif" alt="Vídeo corto de Batuta: quita la batería y el bajo de una canción, y enseña los acordes" width="310" align="left" hspace="14">

### Hola, soy Quiro

<img src="docs/quiro-dirige.gif" alt="Quiro, un murciélago lila en pixel art" width="110" align="right">

Soy un murciélago y soy todo oídos.

Batuta es una app web para músicos. Dale una canción y te dice los acordes. Quítale la batería y toca tú encima. Y si quieres sacarlos de oído, te entreno.

**Ordenador y móvil**, desde el navegador.

**Piano, guitarra, bajo y ukelele**.

**Sin conexión**, después de la primera visita.

<br clear="all">

## Qué hace

<img src="docs/canciones.png" alt="Canciones: acordes, letra y pistas separadas" width="100%">

- **Acordes** de un archivo de audio o vídeo, del micrófono o de un texto, colocados sobre la letra.
- **Pistas separadas:** voz, batería, bajo y resto. Silencia la que quieras y toca encima.
- **Cambio de tono y cejilla**, con las posturas de guitarra, ukelele y piano.
- **Modo «Letra»**, sin acordes ni tablaturas, con traducción debajo de cada verso entre español, inglés y portugués.
- **Elige cómo pones cada acorde** en la guitarra, en una canción o en todas.
- **Partituras**, capturas y PDF guardados con cada canción, y **listas** para tus ensayos.

<br>

<img src="docs/oido.png" alt="Oído: lecciones, racha y camino" width="100%">

- **44 lecciones** de grados, intervalos, acordes, progresiones, tonalidades y afinación.
- **Racha, meta diaria y repaso espaciado** de lo que has fallado.
- **Prueba de nivel**, para no empezar por lo que ya sabes, y práctica libre. Las dos están en el botón Más.

<br>

<img src="docs/tocar.png" alt="Tocar: ejercicios de guitarra y piano, y partituras" width="100%">

- **31 ejercicios** de piano y guitarra, con metrónomo.
- **Formas de acordes de guitarra**: unas 3.200, con dedos, trastes y sonido, para 27 tipos de acorde en las doce notas.
- **Sistema CAGED** explicado en cinco pasos, con práctica.
- **Tablatura, mástil, teclado y partitura** que avanzan contigo.
- **Curso de ritmos de guitarra**, con 37 ritmos: rasgueos, punteo con los dedos, bossa nova y flamenco. Cada uno se escucha, se palmea, se toca sin acordes y se toca con acordes. El micrófono te dice si te adelantas, te atrasas o te saltas un golpe, y también vale para el ritmo de tus canciones.

<br>

<img src="docs/afinador.png" alt="Afinador con la cuerda La afinada" width="100%">

- **Guitarra, bajo y ukelele**, con varias afinaciones, y modo **cromático**.
- Toca una cuerda para oírla, o deja que la app la detecte sola.

<br>

**¿Por dónde empiezo?** Pulsa el icono **?** (en el ordenador, **Guía**) y Quiro te explica cada cosa paso a paso.

## Instalarla

No hay que descargar nada de una tienda. Abre **[viugomendes.github.io/batuta](https://viugomendes.github.io/batuta/)**. La primera vez, la propia web te enseña cómo hacerlo en tu navegador, y luego lo tienes en *Ajustes*. En resumen:

| Dónde | Cómo |
|---|---|
| **Android** (Chrome) | Menú ⋮ → *Instalar aplicación* o *Añadir a pantalla de inicio* |
| **iPhone y iPad** (Safari) | Compartir → *Añadir a pantalla de inicio* |
| **Ordenador** (Chrome, Edge o Brave) | Icono de instalar, en la barra de direcciones |

## Privacidad

El audio se analiza y las letras se traducen **en tu dispositivo**: no se suben a ningún sitio. Tus canciones y tu progreso se guardan en tu navegador.

Solo sale algo si lo pides tú: al buscar los datos de una canción se envía lo que escribes en el buscador, al ver un tutorial te conectas a YouTube y, si activas la copia de seguridad, tus datos van a tu cuenta.

## Cómo está hecha

HTML, CSS y JavaScript sin framework ni paso de compilación.

| Archivo | Qué hace |
|---|---|
| `dsp.js` | Pulso, tonalidad, altura y detector de acordes sencillo |
| `sep/acordes.js`, `sep/chordnet.js` | Acordes con red neuronal |
| `sep/motor.js`, `pistas.js` | Separación en pistas y práctica sin una de ellas |
| `instrumentos.js` | Teclado, guitarra y batería virtuales |
| `tutorial.js` | Tutorial de YouTube junto a la canción |
| `sonido.js`, `sonidos/` | Piano, guitarra y guardado local |
| `biblioteca.js` | Tus canciones y tus listas |
| `cifra.js` | Saca título, artista y tono de lo que se pega o se comparte |
| `canciones.js`, `lector.js`, `ritmo.js`, `posturas.js` | La canción abierta y su barra de herramientas, el rasgueo sugerido y las posturas |
| `traducir.js`, `trad/` | Traducción de letras en el propio dispositivo |
| `formas.js`, `mastil.js` | Base de datos de formas de guitarra, su diccionario y el sistema CAGED |
| `repertorio.js` | Búsqueda, ficha, capturas y compartir |
| `partitura.js` | Partituras |
| `oido.js`, `tocar.js`, `afinador.js` | Los otros tres apartados |
| `curso.js`, `lecciones.js` | Curso de ritmos: la pantalla y los datos de cada lección |
| `golpes.js` | Oye cuándo tocas y lo compara con el ritmo |
| `tono.js` | Oye una cuerda y dice cuánto le falta: quita el ruido de fondo, busca el periodo y sigue la nota |
| `quiro.js` | Mascota en pixel art e iconos |
| `guia.js` | Guía de uso, explicada por Quiro |
| `nube.js`, `config.js` | Copia de seguridad y sincronización opcional |

### Probarla en tu ordenador

```bash
git clone https://github.com/Viugomendes/batuta.git
cd batuta
python -m http.server 8000
```

Y abre http://localhost:8000

Pruebas del motor, con Node: `node pruebas/acordes.js` y `node pruebas/afinador.js`. Lo que se pega o se comparte: `node pruebas/cifra.js`. El curso de ritmos: `node pruebas/ritmos.js`. Las formas de acordes: `node pruebas/formas.js`. La traducción de letras: `node pruebas/letra.js`. Que la guía nombre botones que existen: `node pruebas/guia.js`.

<details>
<summary><b>Activar las cuentas (opcional)</b></summary>

<br>

1. Crea un proyecto en [Supabase](https://supabase.com).
2. En **SQL Editor**, pega `supabase/esquema.sql` y pulsa **Run**.
3. En **Authentication > Sign In / Providers > GitHub**, copia la *callback URL*.
4. En GitHub, crea una [OAuth App](https://github.com/settings/developers) con esa *callback URL*. Copia su Client ID y su Client Secret en Supabase y activa GitHub.
5. En **Authentication > URL Configuration**, pon la dirección de tu página en *Site URL* y en *Redirect URLs*.
6. En `config.js`, pon la URL del proyecto y la clave **publicable** (`sb_publishable_…`).

La clave secreta (`sb_secret_…`) y el Client Secret no van nunca en este repositorio.

Cada persona solo puede leer y cambiar sus filas (Row Level Security).

</details>

<details>
<summary><b>Servicios opcionales: tono, tempo y reconocer canciones</b></summary>

<br>

En `config.js` puedes poner claves gratuitas, que serán visibles para cualquiera:

- `getsong`: tono y tempo por título, de https://getsongbpm.com/api. Exigen un enlace a su web, que la app ya muestra.
- `acoustid`: reconocer archivos de audio, de https://acoustid.org. Solo para uso no comercial, y cada persona necesita además su propia clave.

</details>

## Límites conocidos

- Los acordes se equivocan, sobre todo en las séptimas y novenas. En 18 canciones generadas acierta el 93 % en mayor o menor, y el 72 % exacto. Con grabaciones comerciales no está medido.
- El pulso puede salir mal, por ejemplo en ritmos con swing o en canciones rápidas.
- La app no lee otras webs: la persona copia, captura o comparte lo que quiere guardar.
- La primera vez, analizar una canción descarga unos 17 MB, y separar pistas, otros 40 MB. En móviles modestos puede faltar memoria.
- La primera traducción descarga unos 31 MB por idioma, o 56 MB entre español y portugués, que pasa por el inglés. Es automática y puede fallar con juegos de palabras y frases hechas.
- El curso de ritmos corrige cuándo tocas, no la dirección del rasgueo ni el acorde.
- El curso no lo ha revisado un profesor. En flamenco, los compases y los acentos están contrastados con varias fuentes, pero los rasgueos están simplificados y el reparto de los acordes por tiempos es orientativo.
- El micrófono y la instalación dependen del navegador.

## Créditos

- Acordes: [ChordNet](https://github.com/music-x-lab/ISMIR2019-Large-Vocabulary-Chord-Recognition), de Music X Lab (MIT), un modelo convertido a ONNX.
- Pistas: [Spleeter](https://github.com/deezer/spleeter), de Deezer (MIT), convertido a ONNX. Los ejecuta ONNX Runtime Web (MIT).
- Traducción: [Firefox Translations](https://github.com/mozilla/translations), de Mozilla, y [bergamot-translator](https://github.com/browsermt/bergamot-translator) (MPL-2.0).
- Partituras: alphaTab (MPL-2.0) y la tipografía Bravura (OFL).
- Posturas y formas: derivadas en parte de [chords-db](https://github.com/tombatossals/chords-db) (MIT, © 2016 David Rubert).
- Sonidos: Salamander Grand Piano, de Alexander Holm, y tonejs-instruments, de Nicholaus Brosowsky (CC BY 3.0), modificados. Batería: [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums) (CC0). Detalles en `sonidos/CREDITOS.txt`.
- Ritmos: patrones comunes de cada estilo o propios, sin transcribir canciones ni métodos. Consultado para flamenco: [Cante y toque](https://canteytoque.es/compexp.htm), [Studio Flamenco](https://www.studioflamenco.com/tangos-flamencos), [Flamenco Inside](https://flamencoinside.com/rumba-flamenca-guitar/) y [R. Moore, UCSD](https://pages.ucsd.edu/~moore/solbul.pdf). Para bossa nova: [Guitar Social Club](https://guitarsocialclub.com/en/bossa-nova-guitar-rhythm/), [Fachords](https://www.fachords.com/bossa-nova-guitar-chords/) y [Wikipedia](https://en.wikipedia.org/wiki/Bossa_nova).
- PDF.js (Apache-2.0), Chromaprint de @unimusic (MIT), cliente de Supabase (MIT).
- Tipografías Fredoka y Figtree (OFL).

<br>

<div align="center">

<img src="docs/quiro-contento.gif" alt="Quiro, contento" width="140">

**¿A qué canción le quitarías la batería?**

[Abrir Batuta](https://viugomendes.github.io/batuta/)

</div>
