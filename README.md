# sfrutosr.github.io

Sitio web personal y perfil profesional de **Sergio Frutos**, construido como páginas estáticas puras sin dependencias externas y alojado en GitHub Pages.

## Enlaces principales

- **Web personal:** [sfrutosr.github.io](https://sfrutosr.github.io/)
- **Perfil profesional:** [sfrutosr.github.io/pro](https://sfrutosr.github.io/pro/)
- **Estrategia Maratón Madrid 2027:** [sfrutosr.github.io/pace](https://sfrutosr.github.io/pace/)
- **Diagnóstico del sistema:** [sfrutosr.github.io/sys](https://sfrutosr.github.io/sys/)
- **Resumen estructurado para IA:** [llms.txt](https://sfrutosr.github.io/llms.txt)

## Características técnicas

- **Cero dependencias:** HTML5, CSS3 y Vanilla JS puro, sin frameworks, compiladores ni recursos cargados desde terceros.
- **Privacidad y seguridad:** 0 cookies, 0 rastreadores, `Content-Security-Policy` restrictiva (`default-src 'none'`, `img-src 'self' data:`), `Referrer-Policy: strict-origin-when-cross-origin`, enlaces externos con `noopener noreferrer` e imágenes limpias de metadatos EXIF/XMP.
- **Tema sincronizado:** modo oscuro y claro compartidos entre páginas mediante `localStorage`.
- **Navegación por teclado:**
  - `1`–`6`: acceso directo a perfiles sociales (en portada).
  - `T`: alternar modo oscuro / claro.
  - `Cmd + K` / `Ctrl + K`: paleta de comandos flotante con búsqueda instantánea y acciones rápidas.
- **Herramientas y detalles client-side:**
  - `/pace/`: motor interactivo de estrategia y ritmos para la Zurich Rock ’n’ Roll Running Series Madrid 2027 (altimetría SVG nativa, ritmos GAP, parciales, nutrición y simulador de El Muro).
  - `/sys/`: panel de telemetría y diagnóstico en vivo del navegador (hardware, pantalla, red y auditoría local de privacidad).
  - En portada: telemetría pasiva de rendimiento (`PerformanceNavigationTiming`), cuenta atrás dinámica del objetivo deportivo y citas estoicas rotativas con fallback estático sin JavaScript.

## Estructura principal

```text
.
├── index.html          # Web personal
├── avatar.jpeg         # Avatar principal (sin metadatos EXIF)
├── dieticia-logo.png   # Logo local de web amiga
├── llms.txt            # Especificación llmstxt.org
├── pro/
│   ├── index.html      # Perfil profesional orientado a LinkedIn
│   └── avatar-pro.jpg  # Avatar profesional (sin metadatos EXIF)
├── pace/
│   └── index.html      # Ingeniería y estrategia Maratón Madrid 2027
├── sys/
│   └── index.html      # Panel de telemetría y diagnóstico local
└── uses/
    └── index.html      # Qué uso (noindex, nofollow)
```

## Despliegue

Publicación directa desde la rama `main` mediante **GitHub Pages** con HTTPS forzado y sin proceso de *build*.
