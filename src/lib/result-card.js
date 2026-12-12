import { matchDateLabel, matchPath } from './community.js';

const image = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
function lines(ctx, text, width) {
  const result = [];
  let line = '';
  for (const char of String(text)) {
    if (ctx.measureText(line + char).width > width && line) {
      result.push(line.trim());
      line = '';
    }
    line += char;
  }
  if (line) result.push(line.trim());
  return result;
}
function fit(ctx, text, x, y, width, height, maxSize = 34, align = 'left') {
  let size = maxSize,
    wrapped;
  do {
    ctx.font = `700 ${size}px YcsCard, sans-serif`;
    wrapped = lines(ctx, text, width);
    if (wrapped.length * size * 1.25 <= height) break;
    size--;
  } while (size > 10);
  ctx.textAlign = align;
  wrapped.forEach((line, i) => ctx.fillText(line, x, y + i * size * 1.25));
}

export async function renderResultCard(match, origin) {
  if (!match.result.canDownload) throw new Error('Result is not confirmed');
  const font = new FontFace('YcsCard', 'url(/assets/fonts/DejaVuSans-Bold.ttf)');
  try {
    document.fonts.add(await font.load());
  } catch {
    /* System font remains usable. */
  }
  const logo = await image('/assets/ycs-logo.jpg');
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.fillStyle = '#080f1e';
  ctx.fillRect(0, 0, 1200, 630);
  ctx.fillStyle = '#1654ff';
  ctx.fillRect(0, 0, 14, 630);
  if (logo) ctx.drawImage(logo, 48, 34, 64, 64);
  ctx.fillStyle = '#fff';
  fit(ctx, 'ЯРКИБЕРСЕЗОН', 132, 64, 990, 40, 28);
  ctx.fillStyle = '#a6b6d0';
  fit(ctx, `${match.discipline} · ${match.tournamentTitle} · ${match.roundTitle}`, 48, 136, 1104, 75, 24);
  ctx.fillStyle = '#fff';
  fit(ctx, match.team1 || 'Участник уточняется', 48, 240, 380, 160, 38);
  fit(ctx, match.team2 || 'Участник уточняется', 1152, 240, 380, 160, 38, 'right');
  ctx.textAlign = 'center';
  ctx.font = '700 84px YcsCard, sans-serif';
  ctx.fillText(match.result.score.join(' : '), 600, 308);
  ctx.fillStyle = '#a6b6d0';
  fit(ctx, match.result.label, 600, 355, 310, 55, 20, 'center');
  const mapSummary = match.result.maps
    .map((map) => `${map.name}${map.score ? ' ' + map.score.join(':') : ''}`)
    .join(' · ');
  ctx.fillStyle = '#a6b6d0';
  fit(
    ctx,
    mapSummary || (match.result.technical ? 'Техническое решение' : 'Счёт отдельных карт не опубликован'),
    48,
    405,
    1104,
    40,
    18,
  );
  ctx.fillStyle = '#fff';
  fit(ctx, matchDateLabel(match), 48, 465, 1104, 30, 20);
  ctx.fillStyle = '#3f6eff';
  ctx.fillRect(48, 490, 1104, 2);
  ctx.fillStyle = '#b5c8ef';
  fit(ctx, `${origin.replace(/^https?:\/\//, '')}${matchPath(match)}`, 48, 534, 1104, 75, 19);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG unavailable'))), 'image/png'),
  );
}

export async function downloadResultCard(match, origin) {
  const blob = await renderResultCard(match, origin);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `YCS-${match.tournamentId}-${match.id}.png`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

// Measure every line before sizing the canvas. Long Cyrillic words and nicknames
// without spaces are wrapped by grapheme, with a system font if the web font fails.
export function cardParagraph(ctx, value, maxWidth, fontSize, minSize = 34) {
  const segments =
    typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ru', { granularity: 'grapheme' }) : null;
  const chars = (t) => (segments ? Array.from(segments.segment(t), (s) => s.segment) : Array.from(t));
  const words = value.trim().split(/\s+/u);
  let rows = [],
    size = fontSize;
  while (true) {
    ctx.font = '700 ' + size + 'px YcsCard, Arial, sans-serif';
    rows = [];
    let line = '';
    for (const word of words) {
      const combined = line ? line + ' ' + word : word;
      if (ctx.measureText(combined).width <= maxWidth) {
        line = combined;
        continue;
      }
      if (line) rows.push(line);
      line = '';
      for (const token of chars(word)) {
        if (ctx.measureText(line + token).width > maxWidth && line) {
          rows.push(line);
          line = '';
        }
        line += token;
      }
    }
    if (line) rows.push(line);
    if (rows.length <= 2 || size <= minSize) break;
    size = Math.max(minSize, size - 4);
  }
  return { rows, size, height: Math.ceil(size * 1.28) * rows.length };
}
export async function renderAchievementCard(item) {
  const logo = image('/assets/ycs-logo.jpg');
  try {
    if (typeof FontFace === 'function') {
      const font = new FontFace('YcsCard', 'url(/assets/fonts/DejaVuSans-Bold.ttf)');
      document.fonts.add(await font.load());
    }
  } catch {
    /* Layout below measures the actual fallback. */
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('PNG unavailable');
  const blocks = [
    [item.title.toLocaleUpperCase('ru-RU'), 45, '#ffde87', 20],
    [item.name, 92, '#ffffff', 50],
    [item.condition, 45, '#f1f5ff', 16],
    ...(item.partial ? [['Среди учтённых матчей', 32, '#c4d2ec', 22]] : []),
    [item.discipline + '   /   ' + item.tournament, 36, '#c4d2ec', 30],
  ].map(([label, size, color, space]) => ({
    ...cardParagraph(ctx, label, 1020, size, Math.min(32, size)),
    color,
    space,
  }));
  const height = blocks.reduce((h, b) => h + b.height + b.space, 0);
  canvas.height = Math.max(850, Math.ceil(height + 310));
  if (canvas.height > 16384) throw new Error('Card too large');
  const fill = (c, x, y, w, h) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  fill('#0a1527', 0, 0, 1200, canvas.height);
  fill('#ffde87', 0, 0, 16, canvas.height);
  const mark = await logo;
  if (mark) ctx.drawImage(mark, 90, 64, 140, 68);
  else {
    ctx.fillStyle = '#ffde87';
    ctx.font = '700 54px Arial, sans-serif';
    ctx.fillText('ЯКС', 90, 118);
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#dae5ff';
  ctx.font = '700 30px YcsCard, Arial, sans-serif';
  ctx.fillText('ЯрКиберСезон', 1110, 112);
  fill('#3b4d69', 90, 165, 1020, 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  let top = 200 + (canvas.height - 310 - height) / 2;
  for (const block of blocks) {
    ctx.font = '700 ' + block.size + 'px YcsCard, Arial, sans-serif';
    ctx.fillStyle = block.color;
    for (const row of block.rows) {
      ctx.fillText(row, 90, top);
      top += Math.ceil(block.size * 1.28);
    }
    top += block.space;
  }
  fill('#3b4d69', 90, canvas.height - 112, 1020, 2);
  ctx.fillStyle = '#f1f5ff';
  ctx.font = '700 29px YcsCard, Arial, sans-serif';
  ctx.fillText(
    new Date(item.date).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Europe/Moscow',
    }),
    90,
    canvas.height - 80,
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffde87';
  ctx.fillText('ЯКС   /   ДОСТИЖЕНИЯ', 1110, canvas.height - 80);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG unavailable'))), 'image/png'),
  );
}

export function savePng(blob, filename) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  try {
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(href), 30000);
  }
}
