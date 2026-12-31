# AeRForU Website

Sitio web de **AeRForU** y **AeRForU-AI**, extensiones para [Acepta el Reto](https://aceptaelreto.com).

Web publicada: [aerforu-web.netlify.app](https://aerforu-web.netlify.app/) · Extensiones: [Jaimepas77/AeRForU](https://github.com/Jaimepas77/AeRForU) y [JuanP-G/AeRForU-AI](https://github.com/JuanP-G/AeRForU-AI)

## Tecnología

HTML, CSS y JavaScript estáticos, sin paso de compilación ni dependencias.

- Tipografías Source Sans 3 y Source Serif 4 alojadas en `assets/fonts` (licencia OFL).
- Iconos en SVG incrustado (estilo Lucide, licencia ISC).
- Tema claro y oscuro con preferencia guardada en `localStorage`.

## Estructura

```
index.html            Portada
aerforu-ai/           Página de AeRForU-AI
dificultad-problemas-acepta-el-reto/  Lista de problemas con su nivel (la rellena tools/dificultad.mjs)
guia/, privacidad/    Guía y política de privacidad
assets/css/styles.css Estilos, tokens de color en :root
assets/js/main.js     Tema, animaciones de entrada, pestañas, visor, vídeo
assets/fonts/         Fuentes woff2 (latin)
assets/images/        Logo, iconos, imágenes sociales y capturas (showcase/)
_headers              Cabeceras y CSP para Netlify
robots.txt, sitemap.xml, llms.txt
```

## Actualizar la lista de dificultad

```bash
node tools/dificultad.mjs
```

Descarga los niveles de AeRForU-AI y los datos públicos de Acepta el Reto, y rellena la tabla. Después hay que subir el cambio.

## Desarrollo local

```bash
python -m http.server 8123
```

Abre `http://localhost:8123`.

## Despliegue

Netlify sirve la raíz del repositorio tal cual. La política CSP está en `_headers`; si se añade un recurso externo (fuentes, scripts, iframes), hay que permitir su origen allí.
