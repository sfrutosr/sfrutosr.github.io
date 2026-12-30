#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const RSS_URL = 'https://blog.sergiofrutos.es/index.xml';
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const INDEX_PATH = path.join(ROOT_DIR, 'index.html');
const PRO_PATH = path.join(ROOT_DIR, 'pro', 'index.html');

const MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function decodeXmlEntities(str) {
  if (!str) return '';
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function stripHtmlText(raw) {
  if (!raw) return '';
  const decoded = decodeXmlEntities(raw);
  return decoded
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safePostUrl(rawUrl) {
  try {
    const url = new URL((rawUrl || '').trim(), 'https://blog.sergiofrutos.es/');
    if (url.protocol === 'https:' && url.hostname === 'blog.sergiofrutos.es') {
      return url.href;
    }
  } catch {
    // URL inválida
  }
  return 'https://blog.sergiofrutos.es/';
}

function formatSpanishDate(rawDate) {
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric'
  }).formatToParts(parsed);
  const day = parts.find((p) => p.type === 'day')?.value;
  const monthIdx = Number(parts.find((p) => p.type === 'month')?.value) - 1;
  const year = parts.find((p) => p.type === 'year')?.value;
  if (!day || Number.isNaN(monthIdx) || !MONTHS_ES[monthIdx] || !year) return '';
  return `${day} ${MONTHS_ES[monthIdx]} ${year}`;
}

function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(re);
  return match ? match[1].trim() : '';
}

function parseRssItems(xmlText, limit = 3) {
  const itemMatches = xmlText.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  const items = [];
  for (const block of itemMatches) {
    if (items.length >= limit) break;
    const title = stripHtmlText(extractTag(block, 'title'));
    if (!title) continue;
    const link = safePostUrl(decodeXmlEntities(extractTag(block, 'link')));
    const rawPubDate = decodeXmlEntities(extractTag(block, 'pubDate')).trim();
    const pubDate = formatSpanishDate(rawPubDate);
    const summary = stripHtmlText(extractTag(block, 'description'));
    items.push({ title, link, rawPubDate, pubDate, summary });
  }
  return items;
}

function replaceBlock(content, startMarker, endMarker, innerHtml) {
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`No se encontraron los marcadores ${startMarker} ... ${endMarker}`);
  }
  const before = content.slice(0, startIdx + startMarker.length);
  const after = content.slice(endIdx);
  return `${before}\n${innerHtml}\n${after}`;
}

function buildIndexLatestHtml(firstPost) {
  const dateHtml = firstPost.pubDate
    ? `            <time class="featured-latest-date" id="blogFeaturedDate">${escapeHtml(firstPost.pubDate)}</time>`
    : `            <time class="featured-latest-date" id="blogFeaturedDate" hidden></time>`;
  return [
    '          <div class="featured-latest" id="blogFeaturedLatest">',
    '            <span class="featured-latest-tag">ÚLTIMO</span>',
    `            <span class="featured-latest-title" id="blogFeaturedTitle">${escapeHtml(firstPost.title)}</span>`,
    dateHtml,
    '          </div>',
    '          '
  ].join('\n').replace(/\n          $/, '');
}

function buildIndexPostsHtml(posts) {
  const cards = posts.map((post) => {
    const lines = [
      `          <a class="blog-card" href="${escapeHtml(post.link)}" target="_blank" rel="noopener noreferrer">`
    ];
    if (post.pubDate) {
      lines.push(`            <time class="blog-date">${escapeHtml(post.pubDate)}</time>`);
    }
    lines.push(`            <h3 class="blog-title">${escapeHtml(post.title)}</h3>`);
    if (post.summary) {
      lines.push(`            <p class="blog-summary">${escapeHtml(post.summary)}</p>`);
    }
    lines.push('          </a>');
    return lines.join('\n');
  });

  return [
    '        <div class="blog-grid">',
    ...cards,
    '        </div>',
    '        '
  ].join('\n').replace(/\n        $/, '');
}

function buildProPostsHtml(posts) {
  const cards = posts.map((post) => {
    const lines = [
      `          <a class="blog-card" href="${escapeHtml(post.link)}" target="_blank" rel="noopener noreferrer">`,
      '            <div class="blog-card-body">'
    ];
    if (post.pubDate) {
      lines.push(`              <time class="blog-date" data-pubdate="${escapeHtml(post.rawPubDate)}">${escapeHtml(post.pubDate)}</time>`);
    }
    lines.push(`              <h3 class="blog-title">${escapeHtml(post.title)}</h3>`);
    if (post.summary) {
      lines.push(`              <p class="blog-summary">${escapeHtml(post.summary)}</p>`);
    }
    lines.push(
      '            </div>',
      '            <span class="blog-read-more"><span data-i18n="blog_read_more">Leer artículo</span> <span aria-hidden="true">→</span></span>',
      '          </a>'
    );
    return lines.join('\n');
  });

  return [
    '        <div class="blog-grid">',
    ...cards,
    '        </div>',
    '        '
  ].join('\n').replace(/\n        $/, '');
}

function updateFile(filePath, updater) {
  const original = fs.readFileSync(filePath, 'utf8');
  const updated = updater(original);
  if (updated !== original) {
    fs.writeFileSync(filePath, updated, 'utf8');
    return true;
  }
  return false;
}

async function main() {
  const res = await fetch(RSS_URL, {
    headers: { 'User-Agent': 'sergiofrutos.es-rss-sync/1.0' }
  });
  if (!res.ok) {
    throw new Error(`Error al descargar ${RSS_URL}: HTTP ${res.status}`);
  }
  const xmlText = await res.text();
  const posts = parseRssItems(xmlText, 3);
  if (posts.length === 0) {
    throw new Error('No se encontraron artículos en el feed RSS.');
  }

  const indexChanged = updateFile(INDEX_PATH, (html) => {
    let out = replaceBlock(
      html,
      '<!-- BLOG-LATEST:START -->',
      '          <!-- BLOG-LATEST:END -->',
      buildIndexLatestHtml(posts[0])
    );
    out = replaceBlock(
      out,
      '<!-- BLOG-POSTS:START -->',
      '        <!-- BLOG-POSTS:END -->',
      buildIndexPostsHtml(posts)
    );
    return out;
  });

  const proChanged = updateFile(PRO_PATH, (html) =>
    replaceBlock(
      html,
      '<!-- BLOG-POSTS:START -->',
      '        <!-- BLOG-POSTS:END -->',
      buildProPostsHtml(posts)
    )
  );

  console.log(`Artículos obtenidos (${posts.length}):`);
  posts.forEach((p, idx) => console.log(`  ${idx + 1}. [${p.pubDate}] ${p.title}`));
  console.log(`Cambios -> index.html: ${indexChanged ? 'sí' : 'no'}, pro/index.html: ${proChanged ? 'sí' : 'no'}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
