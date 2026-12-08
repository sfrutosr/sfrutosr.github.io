# sfrutosr.github.io

Sitio web personal y perfil profesional de **Sergio Frutos**, construido como páginas estáticas puras sin dependencias externas y alojado en GitHub Pages.

## Enlaces principales

- **Web personal:** [sfrutosr.github.io](https://sfrutosr.github.io/)
- **Perfil profesional:** [sfrutosr.github.io/pro](https://sfrutosr.github.io/pro/)
- **Resumen estructurado para IA:** [llms.txt](https://sfrutosr.github.io/llms.txt)

## Características técnicas

- **Cero dependencias:** HTML5, CSS3 y Vanilla JS puro, sin frameworks, compiladores ni recursos cargados desde terceros.
- **Privacidad y seguridad:** 0 cookies, 0 rastreadores, `Content-Security-Policy` restrictiva (`default-src 'none'`, `img-src 'self'`), `Referrer-Policy: strict-origin-when-cross-origin`, enlaces externos con `noopener noreferrer` e imágenes limpias de metadatos EXIF/XMP.
- **Tema sincronizado:** modo oscuro y claro compartidos entre páginas mediante `localStorage`.
- **Navegación por teclado:**
  - `1`–`6`: acceso directo a perfiles sociales.
  - `T`: alternar modo oscuro / claro.
  - `Cmd + K` / `Ctrl + K`: paleta de comandos flotante con búsqueda instantánea y acciones rápidas.
- **Detalles client-side:** telemetría pasiva de rendimiento (`PerformanceNavigationTiming`), cuenta atrás dinámica del objetivo deportivo y citas estoicas rotativas con fallback estático sin JavaScript.

## Estructura principal

```text
.
├── index.html          # Web personal
├── avatar.jpeg         # Avatar principal (sin metadatos EXIF)
├── dieticia-logo.png   # Logo local de web amiga
├── llms.txt            # Especificación llmstxt.org
└── pro/
    ├── index.html      # Perfil profesional orientado a LinkedIn
    └── avatar-pro.jpg  # Avatar profesional (sin metadatos EXIF)
```

## Despliegue

Publicación directa desde la rama `main` mediante **GitHub Pages** con HTTPS forzado y sin proceso de *build*.
