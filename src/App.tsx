import { useEffect, useMemo, useRef, useState } from 'react';
import { addCoverage, chapterTitle, entitiesIn, possessive, pullQuotes, suggestNext, themeScores, tidyTranscript, type Profile, type Suggestion, type Turn } from './engine/engine';
import { DEMO_PROFILE, DEMO_TURNS } from './engine/demo';
import { THEME_BY_ID, THEMES, QUESTION_COUNT } from './engine/themes';
import { quiltSvg } from './engine/quilt';
import { buildKeepsake } from './engine/keepsake';
import { embed, onStatus, startModels, transcribe, type ModelStatus } from './ai/client';
import { deleteEverything, loadAudio, loadSession, saveAudio, saveSession, type Session } from './storage';
import { Reel } from './components/Reel';
import { CSP } from './policy';

type Screen = 'home' | 'prepare' | 'consent' | 'interview' | 'keepsake';
const uid = () => Math.random().toString(36).slice(2, 10);
const base = import.meta.env.BASE_URL;

function newSession(profile: Profile, demo: boolean): Session {
  return { id: uid(), profile, turns: [], coverage: {}, usedEntities: [], demo, createdAt: new Date().toISOString().slice(0, 10) };
}

function Quilt({ coverage, small }: { coverage: Session['coverage']; small?: boolean }) {
  const svg = useMemo(() => quiltSvg(coverage, { idPrefix: small ? 'qs' : 'q', title: 'Topics covered so far' }), [coverage, small]);
  return <div className={`quilt${small ? ' small' : ''}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}

function useModels() {
  const [s, setS] = useState<ModelStatus>({ embed: 0, asr: 0, ready: false });
  useEffect(() => onStatus(setS), []);
  return s;
}

function ModelBar({ s }: { s: ModelStatus }) {
  if (s.ready) return <p className="model ok">Speech model ready · running on this device</p>;
  if (s.error) return <p className="model err">The speech model could not start here ({s.error}). You can still type answers.</p>;
  const pct = Math.round(((s.embed + s.asr * 2) / 3) * 100);
  return <p className="model">Loading the on-device speech model, about 90 MB the first time and instant after that… <span className="bar"><span style={{ width: `${pct}%` }} /></span> {pct}%</p>;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [session, setSession] = useState<Session | null>(null);
  const [saved, setSaved] = useState<Session | null>(null);
  const audio = useRef(new Map<string, Blob>());
  const models = useModels();

  useEffect(() => { loadSession().then((s) => { if (s && s.turns.length) setSaved(s); }); }, []);
  useEffect(() => { if (session) void saveSession(session); }, [session]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [screen]);
  useEffect(() => {
    if (location.hash === '#demo') startDemo();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function startDemo() {
    startModels();
    audio.current.clear();
    setSession(newSession(DEMO_PROFILE, true));
    setScreen('interview');
  }

  async function resume(s: Session) {
    for (const t of s.turns) { const b = await loadAudio(t.id); if (b) audio.current.set(t.id, b); }
    startModels();
    setSession(s);
    setScreen('interview');
  }

  async function wipe() {
    if (!confirm('Delete the saved interview and its recordings from this browser? This cannot be undone.')) return;
    await deleteEverything();
    audio.current.clear();
    setSaved(null); setSession(null); setScreen('home');
  }

  return (
    <div className="app">
      <header className="masthead">
        <button className="wordmark" onClick={() => setScreen('home')} aria-label="Tell Me Again, home">Tell Me <em>Again</em></button>
        <span className="tag">{session?.demo ? 'Demo · fictional interview' : 'Nothing leaves this device'}</span>
      </header>
      <main>
        {screen === 'home' && <Home saved={saved} onStart={() => { startModels(); setScreen('prepare'); }} onDemo={startDemo} onResume={() => saved && resume(saved)} onWipe={wipe} />}
        {screen === 'prepare' && <Prepare models={models} onDone={(p) => { audio.current.clear(); setSession(newSession(p, false)); setScreen('consent'); }} />}
        {screen === 'consent' && session && <Consent profile={session.profile} onYes={() => setScreen('interview')} onNo={() => setScreen('home')} />}
        {screen === 'interview' && session && <Interview session={session} setSession={setSession} audio={audio.current} models={models} onFinish={() => setScreen('keepsake')} />}
        {screen === 'keepsake' && session && <Keepsake session={session} setSession={setSession} audio={audio.current} onBack={() => setScreen('interview')} onWipe={wipe} />}
      </main>
      <footer className="foot">
        <span>Tell Me Again · free and open source · your recordings stay in this browser</span>
      </footer>
    </div>
  );
}

function Home({ saved, onStart, onDemo, onResume, onWipe }: { saved: Session | null; onStart: () => void; onDemo: () => void; onResume: () => void; onWipe: () => void }) {
  return (
    <div className="home">
      <section className="intro">
        <p className="kicker">For grandkids, nieces, nephews and anyone with a question they never asked</p>
        <h1>Interview someone you love. Keep their stories in their own voice.</h1>
        <p className="lede">You hold the phone and ask. They talk. While they speak, Tell Me Again listens on your device. It writes down what they say and suggests a good next question. When you're done you get a keepsake: their voice, the words and a quilt of the life you covered, in one file you can share with the whole family.</p>
        <div className="actions">
          <button className="primary" onClick={onStart}>Start an interview</button>
          <button className="ghost" onClick={onDemo}>Watch a demo interview <small>(no mic needed)</small></button>
        </div>
        {saved && (
          <p className="saved">You have a saved interview with <strong>{saved.profile.name}</strong> ({saved.turns.length} answers). <button className="link" onClick={onResume}>Continue it</button> · <button className="link" onClick={onWipe}>Delete it</button></p>
        )}
      </section>

      <section className="jcard" aria-labelledby="tracks">
        <h2 id="tracks">How it works</h2>
        <ol className="tracks">
          <li><span className="side">A1</span><span><b>Prepare.</b> Who are you talking to, and roughly when were they born? You get starter questions about the world they grew up in.</span><span className="dur">2 min</span></li>
          <li><span className="side">A2</span><span><b>Ask for consent.</b> A card to read aloud, so they agree to be recorded and know they can skip anything.</span><span className="dur">30 s</span></li>
          <li><span className="side">A3</span><span><b>Talk.</b> Record each answer. Speech recognition turns it into text on your device. Then the app suggests three follow-ups and shows why: <i>"because he mentioned Lisbon"</i>.</span><span className="dur">as long as you like</span></li>
          <li><span className="side">B1</span><span><b>Keep it.</b> One .html file with their voice and a transcript you can click to replay. Opens offline, prints as a booklet.</span><span className="dur">1 click</span></li>
        </ol>
        <Quilt coverage={{ childhood: 1, home: 1, journeys: 0.9, family: 0.6, love: 0.85, work: 0.3, wisdom: 0.5 }} small />
        <p className="caption">The quilt: {THEMES.length} parts of a life, from {THEMES[0].label.toLowerCase()} to {THEMES[THEMES.length - 1].label.toLowerCase()}. A patch fills in as each one comes up, so you can see what you haven't asked about yet. There are {QUESTION_COUNT} hand-written questions behind it.</p>
      </section>

      <section className="privacy" aria-labelledby="priv">
        <h2 id="priv">What happens to the recording</h2>
        <ul>
          <li><b>It stays on this device.</b> Speech recognition (Whisper) and the question engine run inside your browser. Both models are downloaded from this site once, then cached.</li>
          <li><b>No account, no server, no analytics.</b> The interview is saved only in this browser's storage, and one button deletes it.</li>
          <li><b>The browser enforces it.</b> This page ships with a security policy that blocks it from contacting any other website:</li>
        </ul>
        <pre className="csp">{CSP.split('; ').join(';\n')}</pre>
      </section>
    </div>
  );
}

const DECADES = [1930, 1940, 1950, 1960, 1970, 1980];

function Prepare({ models, onDone }: { models: ModelStatus; onDone: (p: Profile) => void }) {
  const [p, setP] = useState<Profile>({ name: '', relation: 'grandmother', birthDecade: 1950, hometown: '', interviewer: '' });
  const ok = p.name.trim().length > 0;
  return (
    <form className="card prepare" onSubmit={(e) => { e.preventDefault(); if (ok) onDone({ ...p, name: p.name.trim(), hometown: p.hometown?.trim() }); }}>
      <p className="kicker">A1 · Prepare</p>
      <h1>Who are you talking to?</h1>
      <p className="note">This stays on your device. It is only used to choose good questions.</p>
      <label>What do you call them?<input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} placeholder="e.g. Nani, Grandpa Joe, Aunt Rosa" required /></label>
      <label>They are your…
        <select value={p.relation} onChange={(e) => setP({ ...p, relation: e.target.value })}>
          {['grandmother', 'grandfather', 'grandparent', 'great-grandparent', 'aunt', 'uncle', 'parent', 'neighbour', 'family friend', 'mentor'].map((r) => <option key={r}>{r}</option>)}
        </select>
      </label>
      <label>Roughly when were they born?
        <select value={p.birthDecade} onChange={(e) => setP({ ...p, birthDecade: Number(e.target.value) || undefined })}>
          {DECADES.map((d) => <option key={d} value={d}>the {d}s</option>)}
          <option value="">not sure</option>
        </select>
      </label>
      <label>Where did they grow up? <span className="opt">(optional)</span><input value={p.hometown} onChange={(e) => setP({ ...p, hometown: e.target.value })} placeholder="a town, city or country" /></label>
      <label>Your first name <span className="opt">(optional, printed on the keepsake)</span><input value={p.interviewer} onChange={(e) => setP({ ...p, interviewer: e.target.value })} /></label>
      <div className="tips">
        <b>Before you start</b>
        <ul><li>Sit somewhere quiet, close together, with the phone between you.</li><li>Ask one question at a time, then let the silence sit. The best stories come after a pause.</li><li>Plan for 20 to 40 minutes. You can stop and continue another day.</li></ul>
      </div>
      <ModelBar s={models} />
      <button className="primary" disabled={!ok}>Next: ask for consent</button>
    </form>
  );
}

function Consent({ profile, onYes, onNo }: { profile: Profile; onYes: () => void; onNo: () => void }) {
  return (
    <div className="card consent">
      <p className="kicker">A2 · Read this aloud</p>
      <blockquote>
        “{profile.name}, I'd love to record us talking, so our family can keep your stories. It stays on my phone unless we decide to share it. You can skip any question, and we can stop whenever you want. Is that okay with you?”
      </blockquote>
      <div className="actions">
        <button className="primary" onClick={onYes}>They said yes, let's begin</button>
        <button className="ghost" onClick={onNo}>Not today</button>
      </div>
    </div>
  );
}

type Phase = 'idle' | 'recording' | 'thinking';

function Interview({ session, setSession, audio, models, onFinish }: { session: Session; setSession: (s: Session) => void; audio: Map<string, Blob>; models: ModelStatus; onFinish: () => void }) {
  const { profile, turns, demo } = session;
  const suggestions = useMemo(() => suggestNext({ ...session }), [session]);
  const demoNext = demo ? DEMO_TURNS[turns.length] : undefined;
  const [current, setCurrent] = useState<Suggestion | null>(null);
  const [own, setOwn] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [typed, setTyped] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const rec = useRef<MediaRecorder | null>(null);
  const parts = useRef<Blob[]>([]);
  const started = useRef(0);
  const player = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (demo && demoNext) {
      const match = suggestions.find((s) => s.text === demoNext.question);
      setCurrent(match || { text: demoNext.question, reason: 'next in the demo', kind: 'theme', themeId: demoNext.themeId });
    } else setCurrent(null);
  }, [turns.length]); // eslint-disable-line react-hooks/exhaustive-deps

  async function finishAnswer(blob: Blob, fallbackText?: string) {
    if (!current) return;
    setPhase('thinking');
    const id = uid();
    let text = '', chunks: Turn['chunks'] = [], durationSec = (performance.now() - started.current) / 1000;
    try {
      const r = await transcribe(blob);
      text = tidyTranscript(r.text); chunks = r.chunks; durationSec = r.durationSec;
      setNote(`Transcribed ${durationSec.toFixed(0)} s of audio in ${(r.ms / 1000).toFixed(1)} s, on this device.`);
    } catch {
      text = fallbackText || '';
      setNote(fallbackText ? 'The speech model is not available here, so the demo used its written script.' : '');
    }
    if (!text) { setTyped(''); audio.set('pending', blob); setPhase('idle'); return; }
    await commit(id, text, chunks, durationSec, blob);
  }

  async function commit(id: string, text: string, chunks: Turn['chunks'], durationSec: number, blob?: Blob) {
    if (!current) return;
    const themeId = current.themeId;
    const turn: Turn = { id, question: current.text, themeId, transcript: text, chunks, durationSec, audioType: blob?.type };
    if (blob) { audio.set(id, blob); void saveAudio(id, blob); }
    let scores: Record<string, number>;
    try { scores = await themeScores(text, models.ready ? embed : undefined); } catch { scores = await themeScores(text); }
    const prevTranscript = turns[turns.length - 1]?.transcript || profile.hometown || '';
    setSession({
      ...session,
      turns: [...turns, turn],
      lastScores: scores,
      coverage: addCoverage(session.coverage, scores, themeId, text.split(/\s+/).length),
      usedEntities: [...session.usedEntities, ...entitiesIn(current.text, prevTranscript)],
    });
    setOwn(''); setTyped(null); setPhase('idle');
  }

  async function record() {
    if (demo && demoNext) return playDemo();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const ctx = new AudioContext();
      const an = ctx.createAnalyser(); an.fftSize = 128;
      ctx.createMediaStreamSource(stream).connect(an);
      setAnalyser(an);
      parts.current = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (e) => e.data.size && parts.current.push(e.data);
      mr.onstop = () => { stream.getTracks().forEach((t) => t.stop()); void ctx.close(); void finishAnswer(new Blob(parts.current, { type: mr.mimeType })); };
      rec.current = mr;
      started.current = performance.now();
      mr.start(1000);
      setPhase('recording');
    } catch {
      setNote('The microphone is blocked or missing. You can type the answer instead.');
      setTyped('');
    }
  }

  function stop() { rec.current?.state === 'recording' && rec.current.stop(); }

  async function playDemo() {
    const d = demoNext!;
    const url = base + d.audio;
    const blob = await (await fetch(url)).blob();
    const el = new Audio(URL.createObjectURL(blob));
    player.current = el;
    const ctx = new AudioContext();
    const an = ctx.createAnalyser(); an.fftSize = 128;
    const src = ctx.createMediaElementSource(el);
    src.connect(an); an.connect(ctx.destination);
    setAnalyser(an);
    started.current = performance.now();
    setPhase('recording');
    el.onended = () => { void ctx.close(); void finishAnswer(blob, d.script); };
    await el.play();
  }

  const chosen = (s: Suggestion) => { if (phase === 'idle') { setCurrent(s); setNote(''); } };
  const demoDone = demo && !demoNext;

  return (
    <div className="interview">
      <section className="stage">
        <p className="kicker">A3 · Talking with {profile.name}{demo && ' (a fictional demo)'}</p>
        {current ? (
          <div className="index-card" aria-live="polite">
            <span className="card-label">Ask now</span>
            <p className="question">{current.text}</p>
            <p className="why">{current.gentle ? 'This one can touch painful memories. Ask gently, and it is fine to skip it. ' : ''}Suggested because {current.reason}.</p>
          </div>
        ) : demoDone ? (
          <div className="index-card done"><span className="card-label">That's the demo</span><p className="question">Four answers, four chapters. Now see the keepsake.</p></div>
        ) : (
          <div className="index-card empty"><span className="card-label">Pick a question</span><p className="question">Choose one below, or write your own.</p></div>
        )}

        <Reel analyser={analyser} running={phase === 'recording'} label={phase === 'recording' ? (demo ? `${profile.name} is answering…` : 'Recording') : phase === 'thinking' ? 'Listening back…' : `${turns.length} answer${turns.length === 1 ? '' : 's'} kept`} />

        <div className="controls">
          {phase === 'recording' && !demo && <button className="stop" onClick={stop}>Stop. They're done answering</button>}
          {phase === 'idle' && current && typed === null && <button className="rec" onClick={record}>{demo ? `▶ Play ${profile.name}'s answer` : '● Record their answer'}</button>}
          {phase === 'thinking' && <p className="thinking">Writing down what was said, then picking the next questions…</p>}
          {(turns.length > 0 || demoDone) && phase === 'idle' && <button className={demoDone ? 'primary' : 'ghost'} onClick={onFinish}>Finish and make the keepsake</button>}
        </div>
        {typed !== null && (
          <form className="typed" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) { const b = audio.get('pending'); audio.delete('pending'); void commit(uid(), typed.trim(), [], 0, b); } }}>
            <label>What did they say? <textarea value={typed} onChange={(e) => setTyped(e.target.value)} rows={4} placeholder="Type the main points of their answer" /></label>
            <button className="primary">Save this answer</button>
          </form>
        )}
        {note && <p className="note">{note}</p>}
        {!models.ready && <ModelBar s={models} />}

        {!demoDone && phase === 'idle' && (
          <div className="next">
            <h2>{turns.length ? 'Ask next' : 'Start with'}</h2>
            <ul className="suggestions">
              {suggestions.map((s) => (
                <li key={s.text}>
                  <button className={`suggestion${current?.text === s.text ? ' on' : ''}${demo && demoNext && s.text !== demoNext.question ? ' muted' : ''}`} onClick={() => chosen(s)} disabled={demo && demoNext && s.text !== demoNext.question}>
                    <span className="q">{s.text}</span>
                    <span className={`reason ${s.kind}`}>{s.kind === 'follow' ? 'Follow-up' : s.kind === 'lived' ? 'They lived it' : s.kind === 'deeper' ? 'Go deeper' : 'New topic'} · {s.reason}</span>
                  </button>
                </li>
              ))}
            </ul>
            {!demo && (
              <form className="own" onSubmit={(e) => { e.preventDefault(); if (own.trim()) chosen({ text: own.trim(), reason: 'you wrote it', kind: 'theme' }); }}>
                <input value={own} onChange={(e) => setOwn(e.target.value)} placeholder="Or ask your own question" aria-label="Your own question" />
                <button className="ghost">Use it</button>
              </form>
            )}
          </div>
        )}
      </section>

      <aside className="side">
        <h2>The quilt so far</h2>
        <Quilt coverage={session.coverage} />
        <h2>Chapters</h2>
        {turns.length === 0 && <p className="note">Each answer becomes a chapter here.</p>}
        <ol className="chapters">
          {turns.map((t, i) => (
            <li key={t.id}>
              <span className="num">{i + 1}</span>
              <div><b>{chapterTitle(t)}</b><p className="q">{t.question}</p><p className="a">{t.transcript}</p></div>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}

function blobToDataUri(b: Blob): Promise<string> {
  return new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(String(r.result)); r.readAsDataURL(b); });
}

function Keepsake({ session, setSession, audio, onBack, onWipe }: { session: Session; setSession: (s: Session) => void; audio: Map<string, Blob>; onBack: () => void; onWipe: () => void }) {
  const { profile, turns } = session;
  const quotes = pullQuotes(turns);
  const [busy, setBusy] = useState(false);
  const [urls] = useState(() => Object.fromEntries(turns.map((t) => [t.id, audio.get(t.id) ? URL.createObjectURL(audio.get(t.id)!) : ''])));
  const covered = THEMES.filter((t) => (session.coverage[t.id] || 0) >= 0.8).map((t) => t.label);

  async function download() {
    setBusy(true);
    const data: Record<string, string> = {};
    for (const t of turns) { const b = audio.get(t.id); if (b) data[t.id] = await blobToDataUri(b); }
    const html = buildKeepsake({ profile, turns, coverage: session.coverage, audio: data, date: new Date(session.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = `${profile.name.replace(/[^\p{L}\p{N}]+/gu, '-')}-in-${possessive(profile)}-own-words.html`;
    a.click();
    setBusy(false);
  }

  const edit = (id: string, transcript: string) => setSession({ ...session, turns: turns.map((t) => (t.id === id ? { ...t, transcript } : t)) });

  return (
    <div className="keepsake">
      <div className="toolbar no-print">
        <button className="ghost" onClick={onBack}>← Back to the interview</button>
        <button className="primary" onClick={download} disabled={busy}>{busy ? 'Packing…' : 'Download the keepsake (.html)'}</button>
        <button className="ghost" onClick={() => window.print()}>Print as a booklet</button>
        <button className="link danger" onClick={onWipe}>Delete everything</button>
      </div>
      <article className="book">
        <header className="cover">
          <p className="kicker">{new Date(session.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}{profile.interviewer ? ` · recorded by ${profile.interviewer}` : ''}</p>
          <h1>{profile.name}, in {possessive(profile)} own words</h1>
          <Quilt coverage={session.coverage} />
          <p className="note">{turns.length} chapters · {Math.round(turns.reduce((s, t) => s + t.durationSec, 0) / 60) || '<1'} min of voice{covered.length ? ` · covered: ${covered.join(', ').toLowerCase()}` : ''}</p>
        </header>
        {quotes.length > 0 && <ul className="pull">{quotes.map((q) => <li key={q.text}>“{q.text}”</li>)}</ul>}
        {turns.map((t, i) => (
          <section className="chapter" key={t.id}>
            <p className="kicker">Chapter {i + 1} · {chapterTitle(t)}{t.themeId && THEME_BY_ID[t.themeId] ? '' : ''}</p>
            <h2>{t.question}</h2>
            {urls[t.id] && <audio controls src={urls[t.id]} className="no-print" />}
            <textarea className="edit no-print" value={t.transcript} onChange={(e) => edit(t.id, e.target.value)} aria-label={`Transcript of chapter ${i + 1}, editable`} rows={Math.max(3, Math.ceil(t.transcript.length / 70))} />
            <p className="print-only">{t.transcript}</p>
          </section>
        ))}
        <p className="note no-print">Machine transcripts make mistakes with names and places. Fix them above before you download; the keepsake uses your edits.</p>
      </article>
    </div>
  );
}
