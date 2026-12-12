#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const DATA_PATH = path.resolve(process.cwd(), 'now', 'data.json');
const SUMMARY_FILE = process.env.SUMMARY_FILE || '';

const SPANISH_MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre'
];

// Mapa de encabezados generados por .github/ISSUE_TEMPLATE/update-now.yml
const HEADING_MAP = new Map([
  ['que bloque quieres actualizar?', 'section'],
  ['titulo / nombre', 'title'],
  ['autor / plataforma / presentador', 'subtitle'],
  ['nota, tematica o descripcion breve', 'note'],
  ['enlace opcional (url)', 'url'],
  ['mes y ano de actualizacion (opcional)', 'updated']
]);

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿¡]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function getCurrentSpanishMonthYear(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: 'numeric'
  }).formatToParts(date);

  const monthNum = Number(parts.find((p) => p.type === 'month').value);
  const yearNum = Number(parts.find((p) => p.type === 'year').value);
  return `${SPANISH_MONTHS[monthNum - 1]} ${yearNum}`;
}

function cleanFieldValue(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed || trimmed === '_No response_') {
    return '';
  }
  return trimmed;
}

function sanitizeUrl(rawUrl) {
  const trimmed = cleanFieldValue(rawUrl);
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) {
    return trimmed;
  }
  // Si el usuario escribe un dominio sin esquema desde el móvil (ej. papafriki.es)
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  throw new Error(`La URL proporcionada no es válida: "${trimmed}". Usa https://... o una ruta interna que empiece por /.`);
}

function parseIssueFormBody(body) {
  const fields = {
    section: '',
    title: '',
    subtitle: '',
    note: '',
    url: '',
    updated: ''
  };

  const normalizedBody = String(body || '').replace(/\r\n/g, '\n');
  const lines = normalizedBody.split('\n');

  let currentKey = null;
  let buffer = [];

  function flush() {
    if (currentKey) {
      fields[currentKey] = cleanFieldValue(buffer.join('\n'));
    }
    buffer = [];
  }

  for (const line of lines) {
    const headingMatch = /^###\s+(.+?)\s*$/.exec(line);
    if (headingMatch) {
      flush();
      const normHeading = normalizeText(headingMatch[1]);
      currentKey = HEADING_MAP.get(normHeading) || null;
      continue;
    }
    if (currentKey) {
      buffer.push(line);
    }
  }
  flush();

  return fields;
}

function requireNonEmpty(value, fieldLabel, actionName) {
  if (!value) {
    throw new Error(`Falta rellenar el campo **${fieldLabel}** para la acción «${actionName}».`);
  }
}

function applyUpdate(data, fields) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('now/data.json no contiene un objeto raíz válido.');
  }

  const nextUpdated = fields.updated || getCurrentSpanishMonthYear();
  data.updated = nextUpdated;

  const section = fields.section;
  if (!section) {
    throw new Error('No se detectó el campo «¿Qué bloque quieres actualizar?» en el cuerpo del issue.');
  }

  const details = [];

  switch (section) {
    case 'Solo fecha de actualización': {
      details.push(`Fecha actualizada a **${nextUpdated}**.`);
      break;
    }

    case 'Nuevo libro actual (mueve el actual a Anterior)': {
      requireNonEmpty(fields.title, 'Título / Nombre', section);
      if (!data.reading || typeof data.reading !== 'object') {
        data.reading = { previous: null, current: null, next: [] };
      }

      const prevCurrent = data.reading.current;
      if (prevCurrent && prevCurrent.title) {
        data.reading.previous = {
          title: prevCurrent.title,
          author: prevCurrent.author || '',
          note: prevCurrent.note || ''
        };
        details.push(`Movido a **Anterior**: *${prevCurrent.title}*${prevCurrent.author ? ` (${prevCurrent.author})` : ''}.`);
      }

      // Si el nuevo libro estaba en "Próximos en cola", se elimina automáticamente
      let inheritedAuthor = '';
      if (Array.isArray(data.reading.next)) {
        const targetNorm = normalizeText(fields.title);
        const beforeLen = data.reading.next.length;
        data.reading.next = data.reading.next.filter((book) => {
          const isMatch = book && normalizeText(book.title) === targetNorm;
          if (isMatch && book.author && !inheritedAuthor) {
            inheritedAuthor = book.author;
          }
          return !isMatch;
        });
        if (data.reading.next.length < beforeLen) {
          details.push(`Eliminado automáticamente de **Próximos en cola**.`);
        }
      }

      const newAuthor = fields.subtitle || inheritedAuthor;
      data.reading.current = {
        title: fields.title,
        author: newAuthor,
        note: fields.note || ''
      };
      details.unshift(`Nuevo libro **Leyendo ahora**: *${fields.title}*${newAuthor ? ` — ${newAuthor}` : ''}.`);
      break;
    }

    case 'Añadir libro a Próximos en cola': {
      requireNonEmpty(fields.title, 'Título / Nombre', section);
      if (!data.reading || typeof data.reading !== 'object') {
        data.reading = { previous: null, current: null, next: [] };
      }
      if (!Array.isArray(data.reading.next)) {
        data.reading.next = [];
      }

      const targetNorm = normalizeText(fields.title);
      const existingIdx = data.reading.next.findIndex((b) => b && normalizeText(b.title) === targetNorm);
      const newBook = {
        title: fields.title,
        author: fields.subtitle || '',
        tag: 'En cola'
      };

      if (existingIdx >= 0) {
        data.reading.next[existingIdx] = newBook;
        details.push(`Actualizado en **Próximos en cola**: *${newBook.title}*${newBook.author ? ` — ${newBook.author}` : ''}.`);
      } else {
        data.reading.next.push(newBook);
        details.push(`Añadido a **Próximos en cola**: *${newBook.title}*${newBook.author ? ` — ${newBook.author}` : ''}.`);
      }
      break;
    }

    case 'Añadir serie o película (Viendo)': {
      requireNonEmpty(fields.title, 'Título / Nombre', section);
      if (!Array.isArray(data.watching)) {
        data.watching = [];
      }

      const targetNorm = normalizeText(fields.title);
      data.watching = data.watching.filter((w) => !w || normalizeText(w.title) !== targetNorm);

      const entry = {
        title: fields.title,
        platform: fields.subtitle || '',
        status: 'En curso',
        note: fields.note || ''
      };
      data.watching.unshift(entry);
      details.push(`Añadido al principio de **Viendo**: *${entry.title}*${entry.platform ? ` (${entry.platform})` : ''}.`);
      break;
    }

    case 'Eliminar serie o película terminada': {
      requireNonEmpty(fields.title, 'Título / Nombre', section);
      if (!Array.isArray(data.watching) || data.watching.length === 0) {
        throw new Error('La lista `watching` está vacía; no hay ninguna serie o película que eliminar.');
      }

      const targetNorm = normalizeText(fields.title);
      const removed = [];

      // Primero coincidencia exacta; si no existe, coincidencia parcial insensible a acentos/mayúsculas
      const hasExact = data.watching.some((w) => w && normalizeText(w.title) === targetNorm);
      data.watching = data.watching.filter((w) => {
        if (!w || !w.title) return false;
        const itemNorm = normalizeText(w.title);
        const matches = hasExact ? itemNorm === targetNorm : itemNorm.includes(targetNorm);
        if (matches) {
          removed.push(w.title);
          return false;
        }
        return true;
      });

      if (removed.length === 0) {
        const currentList = data.watching.map((w) => `«${w.title}»`).join(', ');
        throw new Error(`No se encontró ninguna coincidencia para «${fields.title}» en \`watching\`. Títulos actuales: ${currentList}.`);
      }

      details.push(`Eliminado de **Viendo**: ${removed.map((t) => `*${t}*`).join(', ')}.`);
      break;
    }

    case 'Añadir podcast': {
      requireNonEmpty(fields.title, 'Título / Nombre', section);
      if (!Array.isArray(data.podcasts)) {
        data.podcasts = [];
      }

      const cleanUrl = sanitizeUrl(fields.url);
      const targetNorm = normalizeText(fields.title);
      const existingIdx = data.podcasts.findIndex((p) => p && normalizeText(p.name) === targetNorm);

      const podcastEntry = {
        name: fields.title,
        host: fields.subtitle || '',
        topic: fields.note || '',
        url: cleanUrl
      };

      if (existingIdx >= 0) {
        data.podcasts[existingIdx] = podcastEntry;
        details.push(`Actualizado en **Podcasts**: *${podcastEntry.name}*${podcastEntry.host ? ` (${podcastEntry.host})` : ''}.`);
      } else {
        data.podcasts.push(podcastEntry);
        details.push(`Añadido a **Podcasts**: *${podcastEntry.name}*${podcastEntry.host ? ` (${podcastEntry.host})` : ''}.`);
      }
      break;
    }

    case 'Actualizar foco de Running / Madrid 2027': {
      const nextFocus = fields.note || fields.title;
      requireNonEmpty(nextFocus, 'Nota, temática o descripción breve', section);
      if (!data.running || typeof data.running !== 'object') {
        data.running = {
          goal: 'Zurich Rock ’n’ Roll Running Series Madrid 2027',
          date: '2027-04-25',
          focus: '',
          paceLink: '/pace/'
        };
      }
      data.running.focus = nextFocus;
      details.push(`Actualizado el foco de **Running**: «${nextFocus}».`);
      break;
    }

    case 'Añadir proyecto activo': {
      requireNonEmpty(fields.title, 'Título / Nombre', section);
      if (!Array.isArray(data.projects)) {
        data.projects = [];
      }

      const cleanUrl = sanitizeUrl(fields.url);
      const targetNorm = normalizeText(fields.title);
      const existingIdx = data.projects.findIndex((p) => p && normalizeText(p.name) === targetNorm);

      const projectEntry = {
        name: fields.title,
        desc: fields.note || '',
        url: cleanUrl,
        status: 'Activo'
      };

      if (existingIdx >= 0) {
        data.projects[existingIdx] = projectEntry;
        details.push(`Actualizado en **Proyectos**: *${projectEntry.name}*.`);
      } else {
        data.projects.push(projectEntry);
        details.push(`Añadido a **Proyectos**: *${projectEntry.name}*.`);
      }
      break;
    }

    default:
      throw new Error(`Opción de bloque no reconocida: «${section}».`);
  }

  if (section !== 'Solo fecha de actualización') {
    details.push(`Fecha de actualización en \`now/data.json\`: **${nextUpdated}**.`);
  }

  return details;
}

function readIssueBody() {
  if (typeof process.env.ISSUE_BODY === 'string') {
    return process.env.ISSUE_BODY;
  }
  const eventPath = process.env.GITHUB_EVENT_PATH;
  if (!eventPath || !fs.existsSync(eventPath)) {
    throw new Error('No se encontró GITHUB_EVENT_PATH ni ISSUE_BODY.');
  }
  const event = JSON.parse(fs.readFileSync(eventPath, 'utf8'));
  return (event.issue && event.issue.body) || '';
}

function main() {
  const issueBody = readIssueBody();
  const fields = parseIssueFormBody(issueBody);

  const rawJson = fs.readFileSync(DATA_PATH, 'utf8');
  const data = JSON.parse(rawJson);

  const details = applyUpdate(data, fields);

  // Validar serialización estricta antes de escribir en disco
  const serialized = `${JSON.stringify(data, null, 2)}\n`;
  JSON.parse(serialized);
  fs.writeFileSync(DATA_PATH, serialized, 'utf8');

  const summaryMarkdown = [
    '✅ **`now/data.json` actualizado correctamente.**',
    '',
    ...details.map((line) => `- ${line}`),
    '',
    'La página pública [sfrutosr.github.io/now/](https://sfrutosr.github.io/now/) reflejará el cambio tras el despliegue de GitHub Pages.'
  ].join('\n');

  if (SUMMARY_FILE) {
    fs.writeFileSync(SUMMARY_FILE, summaryMarkdown, 'utf8');
  }
  console.log(summaryMarkdown);
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    const errMessage = err && err.message ? err.message : String(err);
    const failMarkdown = [
      '⚠️ **No se pudo actualizar `now/data.json`.**',
      '',
      `> ${errMessage}`,
      '',
      'No se ha realizado ningún commit. Revisa los campos del formulario o abre un nuevo issue.'
    ].join('\n');
    if (SUMMARY_FILE) {
      fs.writeFileSync(SUMMARY_FILE, failMarkdown, 'utf8');
    }
    console.error(errMessage);
    process.exit(1);
  }
}

module.exports = { parseIssueFormBody, applyUpdate, getCurrentSpanishMonthYear, normalizeText };
