// Ozdobniki SVG: kafelki z motywami (kwiat, romb, fala, słońce, łuk, liście, kropki) i ikony kategorii.
export const PALETTE = {
  cream: '#FFF3DF', paper: '#FFFAF0', ink: '#2B1A3D',
  red: '#E5322D', marigold: '#FFB81C', pink: '#FF9DB5', teal: '#0F8B8D', blue: '#2F5FA8', purple: '#6B3A8C', green: '#2E8B57',
};

const TILE_COLORS = [
  { bg: '#E5322D', fg: '#FFD27A' },
  { bg: '#FFB81C', fg: '#E5322D' },
  { bg: '#FF9DB5', fg: '#B3123F' },
  { bg: '#0F8B8D', fg: '#BFF0E8' },
  { bg: '#2F5FA8', fg: '#9FD3F5' },
  { bg: '#6B3A8C', fg: '#F7A6D5' },
  { bg: '#2E8B57', fg: '#D7F2A8' },
  { bg: '#FFF3DF', fg: '#E5322D' },
];

// motywy rysowane w układzie 100×100, kolor przez `c` (kolor motywu) i `b` (kolor tła)
const motifs = {
  flower: (c, b) => {
    let s = '';
    for (let k = 0; k < 8; k++) s += `<ellipse cx="50" cy="29" rx="8" ry="19" fill="${c}" transform="rotate(${k * 45} 50 50)"/>`;
    return s + `<circle cx="50" cy="50" r="11" fill="${b}"/><circle cx="50" cy="50" r="6" fill="${c}"/>`;
  },
  diamond: (c, b) => `
    <polygon points="50,8 92,50 50,92 8,50" fill="none" stroke="${c}" stroke-width="6"/>
    <polygon points="50,24 76,50 50,76 24,50" fill="none" stroke="${c}" stroke-width="5"/>
    <circle cx="50" cy="50" r="7" fill="${c}"/>
    <circle cx="50" cy="8" r="0" fill="${c}"/>`,
  wave: (c) => {
    let s = '';
    const centers = [[0, 20], [50, 20], [100, 20], [25, 45], [75, 45], [0, 70], [50, 70], [100, 70], [25, 95], [75, 95]];
    for (const [x, y] of centers) for (const r of [24, 17, 10]) s += `<path d="M ${x - r} ${y} A ${r} ${r} 0 0 1 ${x + r} ${y}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`;
    return s;
  },
  sun: (c, b) => {
    let s = '';
    for (let k = 0; k < 16; k++) s += `<line x1="50" y1="15" x2="50" y2="27" stroke="${c}" stroke-width="5" stroke-linecap="round" transform="rotate(${k * 22.5} 50 50)"/>`;
    return s + `<circle cx="50" cy="50" r="17" fill="${c}"/><circle cx="50" cy="50" r="8" fill="${b}"/>`;
  },
  arch: (c) => [28, 19, 10].map(r => `<path d="M ${50 - r} 88 V 50 A ${r} ${r} 0 0 1 ${50 + r} 50 V 88" fill="none" stroke="${c}" stroke-width="5.5" stroke-linecap="round"/>`).join('') + `<circle cx="50" cy="88" r="0"/>`,
  leaves: (c) => {
    let s = `<line x1="50" y1="14" x2="50" y2="90" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
    for (const y of [28, 46, 64]) {
      s += `<path d="M50 ${y + 8} C 30 ${y + 6} 22 ${y - 6} 22 ${y - 12} C 38 ${y - 12} 50 ${y - 2} 50 ${y + 8}Z" fill="${c}"/>`;
      s += `<path d="M50 ${y + 8} C 70 ${y + 6} 78 ${y - 6} 78 ${y - 12} C 62 ${y - 12} 50 ${y - 2} 50 ${y + 8}Z" fill="${c}"/>`;
    }
    return s;
  },
  dots: (c, b) => {
    let s = '';
    for (const x of [22, 50, 78]) for (const y of [22, 50, 78]) s += `<circle cx="${x}" cy="${y}" r="${x === 50 && y === 50 ? 9 : 6}" fill="${c}"/>`;
    return s;
  },
};
const MOTIF_ORDER = ['flower', 'diamond', 'wave', 'sun', 'arch', 'leaves', 'dots'];

export function tile(x, y, size, i, mono = false) {
  const col = TILE_COLORS[i % TILE_COLORS.length];
  const name = MOTIF_ORDER[(i * 3 + Math.floor(i / 7)) % MOTIF_ORDER.length];
  const bg = mono ? 'none' : col.bg;
  const fg = mono ? PALETTE.ink : col.fg;
  const back = mono ? '#fff' : col.bg;
  const r = size * 0.07;
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100">
    <rect width="100" height="100" rx="${r / size * 100}" fill="${bg}" ${mono ? `stroke="${PALETTE.ink}" stroke-width="2"` : ''}/>
    ${mono ? '' : ''}${motifs[name](fg, back)}</svg>`;
}

// pasek kafelków: cols × rows kafelków o boku `size`, kafelki oddzielone przerwą `gap`
export function tileBanner(cols, rows, { size = 100, gap = 8, offset = 0, mono = false } = {}) {
  const W = cols * size + (cols - 1) * gap, H = rows * size + (rows - 1) * gap;
  let s = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += tile(c * (size + gap), r * (size + gap), size, offset + r * cols + c + r * 2, mono);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
}

// pojedynczy kafelek jako samodzielny SVG (ikony, ozdobniki)
export function singleTile(i, size = 100, mono = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${tile(0, 0, 100, i, mono)}</svg>`;
}

export const catIcons = {
  bowl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11h18a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8Z"/><path d="M8 4c-1 1.2 1 2 0 3.5M12 3c-1 1.2 1 2 0 3.5M16 4c-1 1.2 1 2 0 3.5"/></svg>',
  pan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="14" r="7"/><path d="M17 11l5-3"/><path d="M7 13c1-2 4-2 6 0"/></svg>',
  plate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><circle cx="12" cy="13" r="4"/><path d="M12 2v3"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19C4 9 10 4 20 4c0 10-5 16-15 15Z"/><path d="M5 19 14 10"/></svg>',
};

export const ui = {
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 21h15"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 3-5.5 6-5.5s6 2 6 5.5"/><path d="M16 5.2a3 3 0 0 1 0 5.6M18 15c2 .6 3 2.3 3 5"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
};
