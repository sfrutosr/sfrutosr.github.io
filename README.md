# sfrutosr.github.io

Sitio web personal, perfil profesional y herramientas estáticas de **Sergio Frutos**, construido en HTML5, CSS3 y Vanilla JS puro sin dependencias externas y alojado en GitHub Pages.

## Mapa de rutas

| Ruta | Descripción |
|---|---|
| [`/`](https://sfrutosr.github.io/) | Web personal: tarjeta digital, perfiles verificados, recomendaciones, proyectos y citas estoicas. |
| [`/pro/`](https://sfrutosr.github.io/pro/) | Perfil profesional orientado a LinkedIn (logística farmacéutica, producción, GMP/GDP y formación). |
| [`/now/`](https://sfrutosr.github.io/now/) | Página dinámica de estado actual (*now page*) alimentada desde `now/data.json`: lecturas, series/cine, podcasts, proyectos y preparación deportiva. |
| [`/pace/`](https://sfrutosr.github.io/pace/) | Calculadora de ritmos y estrategia para la Zurich Rock ’n’ Roll Running Series Madrid 2027 (altimetría SVG, ritmos GAP, parciales, nutrición y simulador de El Muro). |
| [`/sys/`](https://sfrutosr.github.io/sys/) | Panel local de telemetría y diagnóstico en vivo del navegador (hardware, pantalla, red y auditoría de privacidad). |
| [`/uses/`](https://sfrutosr.github.io/uses/) | Inventario de hardware, software, movilidad eléctrica y equipamiento deportivo (`noindex, nofollow`). |
| [`/cryptocom-fiscal-es/`](https://sfrutosr.github.io/cryptocom-fiscal-es/) | Proyecto independiente open source (100 % local en el navegador) para calcular FIFO y casillas del IRPF de Crypto.com en España. |
| [`/llms.txt`](https://sfrutosr.github.io/llms.txt) | Resumen estructurado en Markdown siguiendo la especificación `llmstxt.org`. |

## Características técnicas

- **Cero dependencias:** HTML5, CSS3 y Vanilla JS puro, sin frameworks, compiladores ni recursos cargados desde terceros.
- **Privacidad y seguridad:** 0 cookies, 0 rastreadores, `Content-Security-Policy` restrictiva (`default-src 'none'`, `img-src 'self' data:`), `Referrer-Policy: strict-origin-when-cross-origin`, enlaces externos con `noopener noreferrer` e imágenes limpias de metadatos EXIF/XMP.
- **Tema sincronizado:** modo oscuro y claro compartidos entre páginas mediante `localStorage`, con fondo *mesh gradient* ambiental, grano SVG microscópico y *spotlight hover* en tarjetas.
- **Navegación por teclado:**
  - `1`–`6`: acceso directo a perfiles sociales (en portada).
  - `T`: alternar modo oscuro / claro.
  - `Cmd + K` / `Ctrl + K`: paleta de comandos flotante con búsqueda instantánea y acciones rápidas.
- **Actualización desacoplada de `/now/`:** el contenido de `/now/` (lecturas, series/cine, podcasts, proyectos y objetivo deportivo) está separado de la plantilla HTML en `now/data.json`, de modo que basta editar el JSON para actualizar la página sin tocar código ni estilos.
- **Detalles client-side en portada:** telemetría pasiva de rendimiento (`PerformanceNavigationTiming`), cuenta atrás dinámica hacia Madrid 2027 y citas estoicas rotativas con fallback estático sin JavaScript.

## Estructura principal

```text
.
├── index.html          # Web personal
├── avatar.jpeg         # Avatar principal (sin metadatos EXIF)
├── dieticia-logo.png   # Logo local de web amiga
├── llms.txt            # Especificación llmstxt.org
├── sitemap.xml         # Mapa del sitio para buscadores
├── pro/
│   ├── index.html      # Perfil profesional orientado a LinkedIn
│   └── avatar-pro.jpg  # Avatar profesional (sin metadatos EXIF)
├── now/
│   ├── index.html      # Plantilla de la página /now
│   └── data.json       # Datos desacoplados (lecturas, series, podcasts, proyectos y running)
├── pace/
│   └── index.html      # Calculadora de ritmos y estrategia Maratón Madrid 2027
├── sys/
│   └── index.html      # Panel de telemetría y diagnóstico local
└── uses/
    └── index.html      # Qué uso (noindex, nofollow)
```

## Despliegue

Publicación directa desde la rama `main` mediante **GitHub Pages** con HTTPS forzado y sin proceso de *build*.
