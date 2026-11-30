import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { C, SERIF, MONO, Fonts, Paper, Type, IndexCard, BrowserFrame, Caption, Quilt, ReelIcon, Chip, useSpring } from './kit';
import D from './durations.json';
import N from '../narration.json';
// Moments in the recorded clips (seconds of video). The screencast drifts from the script's own
// clock while Whisper keeps the CPU busy, so these were read off the frames themselves.
const V = { answer1Playing: 4.7, answer1Done: 32.4, keepsakeOpen: 109.5, fileOpen: 1.3, fileClick: 4.6 };
import M from '../public/clips/marks.json';

export const FPS = 30;
const text = (id: string) => (N as { id: string; text: string }[]).find((n) => n.id === id)!.text;
const sec = (s: number) => Math.round(s * FPS);

// Scene lengths (seconds), driven by the narration lengths.
const SCENES = [
  ['hook', D.hook + 2.0],
  ['problem', D.problem + 1.6],
  ['intro', D.intro + 2.2],
  ['prepare', D.prepare + 1.8],
  ['record', 11.5],
  ['engine', D.engine + 1.6],
  ['quilt', D.quilt + 1.6],
  ['keepsake', D.keepsake + 1.2 + D['teo-kind'] + 1.2],
  ['privacy', D.privacy + 1.6],
  ['close', D.close + 3.4],
] as const;
export const START: Record<string, number> = {};
let acc = 0;
for (const [id, s] of SCENES) { START[id] = acc; acc += sec(s); }
export const TOTAL = acc;
const NARR_AT: Record<string, number> = { hook: 0.6, problem: 0.5, intro: 1.2, prepare: 0.6, record: 0.4, engine: 0.6, quilt: 0.6, keepsake: 0.4, privacy: 0.6, close: 1.0 };

// Frames where the narrator (or Teo) is speaking, to duck the music under them.
const SPEECH: [number, number][] = [
  ...Object.entries(NARR_AT).map(([id, at]) => [START[id] + sec(at), START[id] + sec(at + (D as Record<string, number>)[id])] as [number, number]),
  [START.record + sec(2.4), START.record + sec(11.3)],
  [START.keepsake + sec(D.keepsake + 1.2), START.keepsake + sec(D.keepsake + 1.2 + D['teo-kind'])],
];

const Music: React.FC = () => (
  <Audio src={staticFile('audio/music.wav')} volume={(f) => {
    const talking = SPEECH.some(([a, b]) => f >= a - 8 && f <= b + 8);
    const fadeOut = interpolate(f, [TOTAL - sec(3.5), TOTAL], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (talking ? 0.11 : 0.3) * fadeOut;
  }} />
);

const Sfx: React.FC<{ at: number; name: string; vol?: number }> = ({ at, name, vol = 0.5 }) => (
  <Sequence from={at} durationInFrames={sec(1.2)}><Audio src={staticFile(`audio/sfx-${name}.wav`)} volume={vol} /></Sequence>
);

/** A screen clip in a browser frame, with optional slow push-in toward a focus point. */
const Clip: React.FC<{ file: string; from: number; zoom?: [number, number, number, number, number]; scale?: number; y?: number; rate?: number; still?: boolean; image?: string }> = ({ file, from, zoom, scale = 0.94, y = 0, rate = 1, still, image }) => {
  const f = useCurrentFrame();
  const sp = useSpring(0, { damping: 16, mass: 0.9 });
  const enter = still ? 1 : sp;
  const video = image ? null : <OffthreadVideo src={staticFile(`clips/${file}.webm`)} startFrom={Math.max(0, sec(from))} playbackRate={rate} muted style={{ width: 1440, height: 900 }} />;
  // zoom: [startFrame, endFrame, scale, focusX, focusY] in clip pixels
  const z = zoom ? interpolate(f, [zoom[0], zoom[1]], [1, zoom[2]], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) }) : 1;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 70 }}>
      <div style={{ transform: `translateY(${(1 - enter) * 80 + y}px) scale(${scale * (0.96 + enter * 0.04)})`, opacity: enter }}>
        <BrowserFrame>
          <div style={{ width: 1440, height: 900, transform: `scale(${z})`, transformOrigin: zoom ? `${zoom[3]}px ${zoom[4]}px` : 'center' }}>
            {image ? <Img src={staticFile(`frames/${image}.png`)} style={{ width: 1440, height: 900 }} /> : video}
          </div>
        </BrowserFrame>
      </div>
    </AbsoluteFill>
  );
};

const Narr: React.FC<{ id: string }> = ({ id }) => (
  <Sequence from={sec(NARR_AT[id])}>
    <Audio src={staticFile(`audio/${id}.wav`)} volume={1} />
    <Caption text={text(id)} start={0} dur={(D as Record<string, number>)[id]} />
  </Sequence>
);

const Big: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ font: `600 84px/1.12 ${SERIF}`, color: C.ink, letterSpacing: -1, ...style }}>{children}</div>
);

// ---------- Scenes ----------

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const qs = [['Where did you grow up?', 3.2, 150, 170, -3], ['How did you two meet?', 4.7, 760, 300, 2.5], ['What were you afraid of?', 6.2, 330, 470, -1.5]] as const;
  const exit = sec(8.6);
  const late = useSpring(sec(11.3));
  return (
    <Paper>
      <div style={{ position: 'absolute', left: 150, top: 70, font: `700 26px ${MONO}`, color: C.rust, letterSpacing: 3, opacity: interpolate(f, [0, 20], [0, 1]) }}>
        <Type text="QUESTIONS WE NEVER ASKED" start={6} cps={22} />
      </div>
      {qs.map(([q, t, x, y, r]) => (
        <IndexCard key={q} delay={sec(t)} x={x} y={y} rot={r} exit={exit} label="ask">
          <div style={{ font: `600 54px/1.25 ${SERIF}`, color: C.ink }}><Type text={q} start={sec(t) + 6} cps={24} caret={false} /></div>
        </IndexCard>
      ))}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: interpolate(f, [exit + 10, exit + 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
        <Big style={{ textAlign: 'center' }}>Most families never<br />record the answers.</Big>
        <div style={{ marginTop: 30, font: `italic 400 52px ${SERIF}`, color: C.rust, opacity: late, transform: `translateY(${(1 - late) * 20}px)` }}>And one day, it's too late to ask.</div>
      </AbsoluteFill>
      {qs.map(([q, t]) => <Sfx key={q} at={sec(t)} name="click" vol={0.35} />)}
      <Sfx at={exit - 4} name="whoosh" vol={0.4} />
      <Narr id="hook" />
    </Paper>
  );
};

const Problem: React.FC = () => {
  const f = useCurrentFrame();
  const n = useSpring(sec(0.8));
  const line = interpolate(f, [sec(7.5), sec(10.5)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const ask = useSpring(sec(13.2));
  return (
    <Paper>
      <div style={{ position: 'absolute', left: 150, top: 150, opacity: interpolate(f, [sec(6.5), sec(7.2)], [1, 0.12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
        <div style={{ font: `600 240px/1 ${SERIF}`, color: C.blue, transform: `scale(${0.7 + n * 0.3})`, transformOrigin: 'left bottom', opacity: n }}>1 in 2</div>
        <div style={{ font: `400 46px/1.3 ${SERIF}`, color: C.ink, marginTop: 10, maxWidth: 1100 }}>U.S. adults report measurable loneliness.</div>
        <div style={{ font: `20px ${MONO}`, color: C.ink2, marginTop: 14, letterSpacing: 1 }}>SOURCE: U.S. SURGEON GENERAL, “OUR EPIDEMIC OF LONELINESS AND ISOLATION” (2023)</div>
      </div>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[[520, 700, 'teen'], [1400, 700, 'grandparent']].map(([x, y, l]) => (
          <g key={l as string} opacity={interpolate(f, [sec(7), sec(7.6)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
            <circle cx={x as number} cy={y as number} r={46} fill={l === 'teen' ? C.rust : C.blue} />
            <text x={x as number} y={(y as number) + 100} textAnchor="middle" fontFamily="Courier Prime" fontSize={30} fontWeight={700} fill={C.ink}>{(l as string).toUpperCase()}</text>
          </g>
        ))}
        <line x1={575} y1={700} x2={575 + (1345 - 575) * line * 0.62} y2={700} stroke={C.ink} strokeWidth={5} strokeDasharray="14 12" />
        {line > 0.98 && <text x={1060} y={690} fontFamily="Literata" fontSize={60} fill={C.rust} opacity={ask}>?</text>}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 830, textAlign: 'center', font: `italic 600 54px ${SERIF}`, color: C.ink, opacity: ask, transform: `translateY(${(1 - ask) * 20}px)` }}>It's hard to know what to ask next.</div>
      <Narr id="problem" />
    </Paper>
  );
};

const Intro: React.FC = () => {
  const s = useSpring(4);
  const fills = [1, 1, 1, 0.9, 0.5, 0.7, 1, 0.6, 0.4, 0.85, 0.6, 1];
  const delays = fills.map((_, i) => sec(1.6) + i * 5);
  return (
    <Paper>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 90, paddingBottom: 80 }}>
        <div style={{ opacity: s, transform: `translateX(${(1 - s) * -60}px)` }}>
          <div style={{ display: 'flex', gap: 18, marginBottom: 26 }}><ReelIcon size={86} /><ReelIcon size={86} /></div>
          <div style={{ font: `600 120px/1 ${SERIF}`, color: C.ink }}>Tell Me <span style={{ fontStyle: 'italic', color: C.rust }}>Again</span></div>
          <div style={{ font: `400 38px/1.4 ${SERIF}`, color: C.ink2, marginTop: 24, maxWidth: 760 }}>Interview someone you love.<br />Keep their stories in their own voice.</div>
        </div>
        <Quilt fills={fills} delays={delays} width={640} id="intro" />
      </AbsoluteFill>
      {delays.filter((_, i) => i % 3 === 0).map((d) => <Sfx key={d} at={d} name="stitch" vol={0.22} />)}
      <Narr id="intro" />
    </Paper>
  );
};

const Prepare: React.FC = () => (
  <Paper>
    <Clip file="home" from={M.home.loaded - 0.2} />
    <Chip at={sec(M.home.prepare - M.home.loaded + 0.4)} x={110} y={120}>A1 · PREPARE</Chip>
    <Chip at={sec(M.home.consent - M.home.loaded + 0.4)} x={110} y={190} tone="blue">A2 · CONSENT, READ ALOUD</Chip>
    <Narr id="prepare" />
  </Paper>
);

const Record: React.FC = () => (
  <Paper>
    <Clip file="interview" from={V.answer1Playing} zoom={[sec(1.5), sec(4), 1.35, 400, 250]} />
    <Sfx at={sec(0.5)} name="tape" vol={0.5} />
    <Sequence from={sec(2.4)}><Audio src={staticFile('audio/teo-1.mp3')} volume={(f) => interpolate(f, [0, 6, sec(8.4), sec(8.9)], [0, 1, 1, 0], { extrapolateRight: 'clamp' })} /></Sequence>
    <Chip at={sec(2.6)} x={110} y={120} tone="ink">GRANDPA TEO (FICTIONAL) IS ANSWERING</Chip>
    <Sequence from={sec(2.4)}><Caption text="Lisbon was loud and beautiful. We lived near the harbour, and every morning the boats came in and the women sold sardines from big baskets." start={0} dur={8.6} /></Sequence>
    <Narr id="record" />
  </Paper>
);

const Engine: React.FC = () => (
  <Paper>
    <Sequence durationInFrames={sec(3.7)}><Clip file="interview" from={V.answer1Done - 3.6} /></Sequence>
    <Sequence from={sec(3.7)} durationInFrames={sec(14.8)}><Clip file="interview" from={0} image="eng1" still zoom={[0, sec(2.5), 1.3, 500, 700]} /></Sequence>
    <Sequence from={sec(18.5)}><Clip file="interview" from={0} image="eng2" still zoom={[0, 1, 1.3, 500, 700]} /></Sequence>
    <Chip at={sec(1.0)} x={1250} y={110} tone="blue">WHISPER · ON DEVICE</Chip>
    <Chip at={sec(2.2)} x={1250} y={180} tone="ink">23 s OF SPEECH → TEXT IN ~2 s</Chip>
    <Chip at={sec(8.0)} x={1250} y={280}>people · places · years · feelings</Chip>
    <Chip at={sec(16.6)} x={1250} y={350}>“my father” → follow-up</Chip>
    <Chip at={sec(19.6)} x={1250} y={420} tone="blue">“arrived in Fall River” → follow-up</Chip>
    <Narr id="engine" />
  </Paper>
);

const QuiltScene: React.FC = () => {
  const fills = [0.2, 1, 1, 1, 0, 0.6, 0.9, 0, 0.45, 0.1, 0.3, 0.55];
  const delays = fills.map((_, i) => sec(1.2) + ((i * 7) % 12) * 6);
  return (
    <Paper>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 90 }}>
        <div style={{ font: `700 26px ${MONO}`, color: C.rust, letterSpacing: 3, marginBottom: 20 }}>12 PARTS OF A LIFE · 108 QUESTIONS</div>
        <Quilt fills={fills} delays={delays} width={980} id="qs" />
      </AbsoluteFill>
      {delays.filter((_, i) => fills[i] > 0.8).map((d) => <Sfx key={d} at={d} name="stitch" vol={0.3} />)}
      <Narr id="quilt" />
    </Paper>
  );
};

const Keepsake: React.FC = () => {
  const split = sec(6.2);
  const teoAt = sec(D.keepsake + 1.2);
  return (
    <Paper>
      <Sequence durationInFrames={split}><Clip file="interview" from={V.keepsakeOpen - 0.2} /></Sequence>
      <Sequence durationInFrames={split}><Chip at={sec(3.6)} x={110} y={120}>FIX ONE WORD: “QUITE” → “QUIET”</Chip></Sequence>
      <Sequence from={split} durationInFrames={sec(3.3)}><Clip file="keepsake-file" from={V.fileOpen} /></Sequence>
      <Sequence from={split + sec(3.3)} durationInFrames={teoAt - split - sec(3.3)}><Clip file="keepsake-file" from={0} image="file-pre" still zoom={[0, sec(2.5), 1.3, 720, 520]} /></Sequence>
      <Sequence from={teoAt} durationInFrames={sec(4.8)}><Clip file="keepsake-file" from={V.fileClick} still zoom={[0, 1, 1.3, 720, 520]} /></Sequence>
      <Sequence from={teoAt + sec(4.8)}><Clip file="keepsake-file" from={0} image="file-end" still zoom={[0, 1, 1.3, 720, 520]} /></Sequence>
      <Sequence from={split}><Chip at={sec(1)} x={110} y={120} tone="blue">ONE .HTML FILE · WORKS OFFLINE</Chip></Sequence>
      <Sequence from={teoAt - sec(0.4)}><Chip at={0} x={110} y={190}>CLICK A LINE → HEAR IT</Chip></Sequence>
      <Sequence from={teoAt}>
        <Audio src={staticFile('audio/teo-kind.wav')} />
        <Caption text="If you remember one thing from me, remember her kindness. Be kind first, and the rest will come." start={0} dur={D['teo-kind']} />
      </Sequence>
      <Narr id="keepsake" />
    </Paper>
  );
};

const CSP_LINES = ["default-src 'self'", "script-src 'self' 'wasm-unsafe-eval'", "connect-src 'self' blob: data:", "media-src 'self' blob: data:", "object-src 'none'", "form-action 'none'"];
const Privacy: React.FC = () => {
  const f = useCurrentFrame();
  const blocked = useSpring(sec(5.4));
  return (
    <Paper dark>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 80, paddingBottom: 100 }}>
        <div style={{ background: '#101d2e', borderRadius: 14, padding: '34px 40px', width: 860, boxShadow: '0 30px 60px -30px #000' }}>
          <div style={{ font: `700 22px ${MONO}`, color: '#e9c98f', letterSpacing: 2, marginBottom: 16 }}>CONTENT-SECURITY-POLICY</div>
          {CSP_LINES.map((l, i) => (
            <div key={l} style={{ font: `30px/1.7 ${MONO}`, color: i === 0 || i === 2 ? '#fbf4e4' : '#9fb3c8', background: (i === 0 || i === 2) && f > sec(3 + i * 0.4) ? 'rgba(233,201,143,.14)' : 'transparent' }}>
              <Type text={l + ';'} start={sec(0.8) + i * 10} cps={40} caret={false} />
            </div>
          ))}
        </div>
        <div style={{ width: 560, color: C.card }}>
          {['Your recording', 'Your words'].map((t, i) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 20, margin: '26px 0', font: `600 40px ${SERIF}` }}>
              {t}<span style={{ font: `30px ${MONO}`, color: '#9fb3c8' }}>→</span>
              <span style={{ font: `700 30px ${MONO}`, padding: '8px 14px', borderRadius: 6, background: C.rust, transform: `scale(${blocked})`, display: 'inline-block', opacity: blocked }}>BLOCKED</span>
            </div>
          ))}
          <div style={{ font: `400 32px/1.4 ${SERIF}`, color: '#d9cfbb', marginTop: 34, opacity: blocked }}>No account. No server. No analytics.</div>
        </div>
      </AbsoluteFill>
      <Sfx at={sec(5.4)} name="tape" vol={0.45} />
      <Narr id="privacy" />
    </Paper>
  );
};

const Close: React.FC = () => {
  const s = useSpring(6);
  const u = useSpring(sec(2.2));
  return (
    <Paper>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 60 }}>
        <div style={{ display: 'flex', gap: 18, marginBottom: 20, opacity: s }}><ReelIcon size={70} speed={3} /><ReelIcon size={70} speed={3} /></div>
        <div style={{ font: `600 140px/1 ${SERIF}`, color: C.ink, opacity: s, transform: `scale(${0.9 + s * 0.1})` }}>Tell Me <span style={{ fontStyle: 'italic', color: C.rust }}>Again</span></div>
        <div style={{ font: `italic 400 46px ${SERIF}`, color: C.ink2, marginTop: 26, opacity: s }}>Ask them now. Keep their voice forever.</div>
        <div style={{ marginTop: 54, font: `700 32px ${MONO}`, color: C.blue, opacity: u, transform: `translateY(${(1 - u) * 16}px)` }}>aayush10shah-tech.github.io/tell-me-again</div>
        <div style={{ marginTop: 14, font: `22px ${MONO}`, color: C.ink2, opacity: u, letterSpacing: 2 }}>FREE · OPEN SOURCE · CSC WINTER SPARKATHON 2026</div>
      </AbsoluteFill>
      <Narr id="close" />
    </Paper>
  );
};

const MAP: Record<string, React.FC> = { hook: Hook, problem: Problem, intro: Intro, prepare: Prepare, record: Record, engine: Engine, quilt: QuiltScene, keepsake: Keepsake, privacy: Privacy, close: Close };

/** Short cross-fade + slide between scenes. */
const Transition: React.FC<{ children: React.ReactNode; len: number }> = ({ children, len }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 10, len - 8, len], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const TellMeAgain: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Fonts />
      <Music />
      {SCENES.map(([id, s], i) => {
        const Comp = MAP[id];
        const len = sec(s);
        return (
          <Sequence key={id} from={START[id]} durationInFrames={len}>
            <Transition len={len}><Comp /></Transition>
            {i > 0 && <Sfx at={0} name="whoosh" vol={0.18} />}
          </Sequence>
        );
      })}
      <div style={{ display: 'none' }}>{durationInFrames}</div>
    </AbsoluteFill>
  );
};
