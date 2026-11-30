// Draws the topic quilt as an SVG string. Used live in the app and as the keepsake cover,
// so both always match. Each patch is one life theme; it fills in with fabric as that theme
// comes up, and gets a stitched border once it is well covered.
import { THEMES } from './themes';
import type { Coverage } from './engine';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function pattern(id: string, kind: string, color: string): string {
  const ink = 'rgba(255,250,240,.55)';
  const body: Record<string, string> = {
    stripe: `<rect width="12" height="12" fill="${color}"/><rect width="12" height="4" fill="${ink}"/>`,
    dot: `<rect width="12" height="12" fill="${color}"/><circle cx="6" cy="6" r="1.8" fill="${ink}"/>`,
    check: `<rect width="12" height="12" fill="${color}"/><rect width="6" height="6" fill="${ink}"/><rect x="6" y="6" width="6" height="6" fill="${ink}"/>`,
    cross: `<rect width="12" height="12" fill="${color}"/><path d="M6 2v8M2 6h8" stroke="${ink}" stroke-width="1.4"/>`,
    wave: `<rect width="12" height="12" fill="${color}"/><path d="M0 7q3-4 6 0t6 0" fill="none" stroke="${ink}" stroke-width="1.4"/>`,
    plain: `<rect width="12" height="12" fill="${color}"/><path d="M0 12L12 0" stroke="${ink}" stroke-width=".6"/>`,
  };
  return `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse">${body[kind]}</pattern>`;
}

export function quiltSvg(coverage: Coverage, opts: { idPrefix?: string; labels?: boolean; title?: string } = {}): string {
  const pre = opts.idPrefix || 'q';
  const cols = 4, size = 88, gap = 6;
  const w = cols * size + (cols + 1) * gap, h = 3 * size + 4 * gap;
  const defs: string[] = [], patches: string[] = [];
  THEMES.forEach((t, i) => {
    const x = gap + (i % cols) * (size + gap), y = gap + Math.floor(i / cols) * (size + gap);
    const fill = Math.max(0, Math.min(1, coverage[t.id] || 0));
    const done = fill >= 0.8;
    defs.push(pattern(`${pre}-${t.id}`, t.pattern, t.color));
    const fabricH = Math.round(size * fill);
    patches.push(`<g class="patch${done ? ' done' : ''}" data-theme="${t.id}">
<title>${esc(t.label)}: ${done ? 'covered' : fill > 0 ? 'started' : 'not yet'}</title>
<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="3" fill="var(--quilt-empty, #efe6d2)" stroke="var(--quilt-line, #b9a98a)" stroke-dasharray="3 3"/>
<rect class="fabric" x="${x}" y="${y + size - fabricH}" width="${size}" height="${fabricH}" rx="3" fill="url(#${pre}-${t.id})"/>
${done ? `<rect x="${x + 5}" y="${y + 5}" width="${size - 10}" height="${size - 10}" rx="2" fill="none" stroke="#fffaf0" stroke-width="1.6" stroke-dasharray="5 4"/>` : ''}
${opts.labels === false ? '' : `<rect x="${x + 8}" y="${y + 8}" width="${size - 16}" height="17" rx="2" fill="#fffaf0" opacity="${fill > 0 ? 0.94 : 0}"/><text x="${x + size / 2}" y="${y + 20.5}" text-anchor="middle" font-family="Courier Prime, Courier, monospace" font-size="11" font-weight="700" fill="#3a332b">${esc(t.label)}</text>`}
</g>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.title || 'Topic quilt')}"><defs>${defs.join('')}</defs>${patches.join('')}</svg>`;
}
