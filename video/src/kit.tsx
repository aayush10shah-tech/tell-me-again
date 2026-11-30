// Shared pieces for the video: palette, fonts, paper, typewriter text, index cards, the browser
// frame for screen clips, captions and the animated quilt.
import React from 'react';
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';

export const C = { paper: '#f4ecdb', paper2: '#ebe0c8', card: '#fffaf0', ink: '#2a2622', ink2: '#5b4f3f', blue: '#25466b', blue2: '#1b3350', rust: '#a8502f', rule: '#d8cbb0', ok: '#4d6a5e' };
export const SERIF = 'Literata, Georgia, serif';
export const MONO = '"Courier Prime", "Courier New", monospace';

export const Fonts: React.FC = () => (
  <style>{`
@font-face{font-family:Literata;font-weight:400;src:url(${staticFile('fonts/literata-latin-400-normal.woff2')}) format('woff2')}
@font-face{font-family:Literata;font-weight:400;font-style:italic;src:url(${staticFile('fonts/literata-latin-400-italic.woff2')}) format('woff2')}
@font-face{font-family:Literata;font-weight:600;src:url(${staticFile('fonts/literata-latin-600-normal.woff2')}) format('woff2')}
@font-face{font-family:Literata;font-weight:600;font-style:italic;src:url(${staticFile('fonts/literata-latin-600-italic.woff2')}) format('woff2')}
@font-face{font-family:'Courier Prime';font-weight:400;src:url(${staticFile('fonts/courier-prime-latin-400-normal.woff2')}) format('woff2')}
@font-face{font-family:'Courier Prime';font-weight:700;src:url(${staticFile('fonts/courier-prime-latin-700-normal.woff2')}) format('woff2')}
`}</style>
);

/** Warm paper with a faint fibre texture. */
export const Paper: React.FC<{ dark?: boolean; children?: React.ReactNode }> = ({ dark, children }) => (
  <AbsoluteFill style={{ background: dark ? C.blue2 : C.paper }}>
    <svg width="100%" height="100%" style={{ position: 'absolute', opacity: dark ? 0.12 : 0.35, mixBlendMode: 'multiply' }}>
      <filter id="fibre"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" /><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 0.35 0" /></filter>
      <rect width="100%" height="100%" filter="url(#fibre)" />
    </svg>
    {children}
  </AbsoluteFill>
);

export const useSpring = (delay = 0, config = { damping: 14, mass: 0.7 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config });
};

/** Types text out character by character from `start` frame. */
export const Type: React.FC<{ text: string; start?: number; cps?: number; style?: React.CSSProperties; caret?: boolean }> = ({ text, start = 0, cps = 28, style, caret = true }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const n = Math.max(0, Math.floor(((f - start) / fps) * cps));
  const done = n >= text.length;
  return <span style={style}>{text.slice(0, n)}{caret && f >= start && !done && <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0.2 }}>▍</span>}</span>;
};

/** A lined index card dealt onto the table. */
export const IndexCard: React.FC<{ delay: number; x: number; y: number; rot: number; label?: string; children: React.ReactNode; w?: number; exit?: number }> = ({ delay, x, y, rot, label, children, w = 620, exit }) => {
  const f = useCurrentFrame();
  const s = useSpring(delay);
  const out = exit !== undefined ? interpolate(f, [exit, exit + 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) }) : 0;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: w, padding: '34px 34px 26px', background: `${C.card} repeating-linear-gradient(transparent 0 41px, #e3eaf2 41px 42px)`,
      borderTop: `6px solid ${C.rust}`, borderRadius: 4, boxShadow: '0 3px 0 #d8cbb0, 0 30px 50px -24px rgba(42,38,34,.45)',
      transform: `translate(${(1 - s) * -60 + out * 900}px, ${(1 - s) * 140 - out * 200}px) rotate(${rot + (1 - s) * -8 + out * 25}deg)`, opacity: Math.min(1, s * 1.4) * (1 - out),
    }}>
      {label && <div style={{ position: 'absolute', top: -19, left: 26, background: C.rust, color: C.card, font: `700 20px ${MONO}`, letterSpacing: 2, padding: '4px 12px', textTransform: 'uppercase' }}>{label}</div>}
      {children}
    </div>
  );
};

/** A plain browser window around a screen clip. */
export const BrowserFrame: React.FC<{ children: React.ReactNode; width?: number; style?: React.CSSProperties }> = ({ children, width = 1440, style }) => (
  <div style={{ width, borderRadius: 14, overflow: 'hidden', background: '#fff', boxShadow: '0 40px 80px -30px rgba(27,51,80,.55), 0 0 0 2px rgba(42,38,34,.15)', ...style }}>
    <div style={{ height: 44, background: '#e9e1cf', display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px', borderBottom: '1px solid #d3c7ad' }}>
      {['#d9705a', '#e3b04b', '#7aa36b'].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />)}
      <span style={{ marginLeft: 18, flex: 1, maxWidth: 640, background: C.card, borderRadius: 7, padding: '5px 14px', font: `17px ${MONO}`, color: C.ink2 }}>aayush10shah-tech.github.io/tell-me-again</span>
    </div>
    <div style={{ position: 'relative', overflow: 'hidden' }}>{children}</div>
  </div>
);

/** Burned-in caption, sentence by sentence across a narration line. */
export const Caption: React.FC<{ text: string; start: number; dur: number }> = ({ text, start, dur }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = (f - start) / fps;
  if (t < 0 || t > dur + 0.3) return null;
  const parts = text.split(/(?<=[.!?])(?<!U\.S\.)\s+/);
  const total = parts.reduce((s, p) => s + p.length, 0);
  let acc = 0, cur = parts[parts.length - 1];
  for (const p of parts) { const end = ((acc + p.length) / total) * dur; if (t <= end) { cur = p; break; } acc += p.length; }
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
      <div style={{ maxWidth: 1400, background: 'rgba(27,38,52,.86)', color: '#fbf4e4', font: `500 34px/1.35 ${SERIF}`, padding: '12px 28px', borderRadius: 10, textAlign: 'center' }}>{cur.trim()}</div>
    </div>
  );
};

export const THEMES = [
  { label: 'Childhood', color: '#d9a441', p: 'dot' }, { label: 'Family', color: '#b5523b', p: 'check' }, { label: 'Home', color: '#6b8f71', p: 'stripe' }, { label: 'Journeys', color: '#3f6c8f', p: 'wave' },
  { label: 'School', color: '#8a6fa8', p: 'plain' }, { label: 'Work', color: '#7d7a4f', p: 'cross' }, { label: 'Love', color: '#c97b84', p: 'dot' }, { label: 'Fun', color: '#e07a3f', p: 'stripe' },
  { label: 'Hard times', color: '#5a5560', p: 'plain' }, { label: 'Traditions', color: '#a8743a', p: 'check' }, { label: 'History', color: '#4d6a5e', p: 'cross' }, { label: 'Wisdom', color: '#2f4a6b', p: 'wave' },
];

const pat = (id: string, kind: string, color: string) => {
  const ink = 'rgba(255,250,240,.55)';
  const body: Record<string, React.ReactNode> = {
    stripe: <><rect width="12" height="12" fill={color} /><rect width="12" height="4" fill={ink} /></>,
    dot: <><rect width="12" height="12" fill={color} /><circle cx="6" cy="6" r="1.8" fill={ink} /></>,
    check: <><rect width="12" height="12" fill={color} /><rect width="6" height="6" fill={ink} /><rect x="6" y="6" width="6" height="6" fill={ink} /></>,
    cross: <><rect width="12" height="12" fill={color} /><path d="M6 2v8M2 6h8" stroke={ink} strokeWidth="1.4" /></>,
    wave: <><rect width="12" height="12" fill={color} /><path d="M0 7q3-4 6 0t6 0" fill="none" stroke={ink} strokeWidth="1.4" /></>,
    plain: <><rect width="12" height="12" fill={color} /><path d="M0 12L12 0" stroke={ink} strokeWidth=".6" /></>,
  };
  return <pattern key={id} id={id} width="12" height="12" patternUnits="userSpaceOnUse">{body[kind]}</pattern>;
};

/** The quilt; `fills[i]` is 0..1 per patch. Patches stitch in with a spring. */
export const Quilt: React.FC<{ fills: number[]; delays?: number[]; width?: number; id?: string }> = ({ fills, delays, width = 760, id = 'v' }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const size = 88, gap = 6, w = 4 * size + 5 * gap, h = 3 * size + 4 * gap;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={width}>
      <defs>{THEMES.map((t, i) => pat(`${id}${i}`, t.p, t.color))}</defs>
      {THEMES.map((t, i) => {
        const x = gap + (i % 4) * (size + gap), y = gap + Math.floor(i / 4) * (size + gap);
        const s = spring({ frame: f - (delays?.[i] ?? 0), fps, config: { damping: 15, mass: 0.8 } });
        const fill = (fills[i] || 0) * s;
        const fh = size * fill;
        const done = fill >= 0.8;
        return (
          <g key={t.label}>
            <rect x={x} y={y} width={size} height={size} rx={3} fill="#efe6d2" stroke="#b9a98a" strokeDasharray="3 3" />
            <rect x={x} y={y + size - fh} width={size} height={fh} rx={3} fill={`url(#${id}${i})`} />
            {done && <rect x={x + 5} y={y + 5} width={size - 10} height={size - 10} rx={2} fill="none" stroke="#fffaf0" strokeWidth={1.6} strokeDasharray="5 4" strokeDashoffset={interpolate(s, [0.8, 1], [40, 0], { extrapolateLeft: 'clamp' })} />}
            <rect x={x + 8} y={y + 8} width={size - 16} height={17} rx={2} fill="#fffaf0" opacity={fill > 0.02 ? 0.94 : 0} />
            <text x={x + size / 2} y={y + 20.5} textAnchor="middle" fontFamily="Courier Prime, monospace" fontSize={11} fontWeight={700} fill="#3a332b">{t.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

/** Spinning cassette reel. */
export const ReelIcon: React.FC<{ size?: number; speed?: number }> = ({ size = 80, speed = 6 }) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} style={{ transform: `rotate(${f * speed}deg)` }}>
      <circle cx="20" cy="20" r="18" fill="#2c4c70" stroke={C.card} strokeWidth="2.2" />
      <path d="M20 4v8M20 28v8M4 20h8M28 20h8" stroke={C.card} strokeWidth="2.2" />
      <circle cx="20" cy="20" r="5" fill="none" stroke={C.card} strokeWidth="2.2" />
    </svg>
  );
};

/** A label chip that pops in, used to call out parts of the screen. */
export const Chip: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; tone?: 'blue' | 'rust' | 'ink' }> = ({ at, x, y, children, tone = 'rust' }) => {
  const s = useSpring(at, { damping: 12, mass: 0.6 });
  const bg = tone === 'blue' ? C.blue : tone === 'ink' ? C.ink : C.rust;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: 'left center', opacity: s, background: bg, color: C.card, font: `700 26px ${MONO}`, padding: '10px 18px', borderRadius: 6, boxShadow: '0 12px 24px -12px rgba(0,0,0,.5)', whiteSpace: 'nowrap' }}>{children}</div>;
};
