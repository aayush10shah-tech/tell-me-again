// The follow-up engine. Given what was just said, it finds the people, places, years and
// feelings in the answer, works out which life themes the answer touched, and proposes the
// next three questions, each with the reason it was chosen.
import nlp from 'compromise';
import { THEMES, THEME_BY_ID, type Theme } from './themes';
import { eventsFor } from './decades';

export type Embedder = (texts: string[]) => Promise<number[][]>;

export interface Profile {
  name: string; // what the interviewer calls them, e.g. "Grandpa Teo"
  relation: string; // e.g. "grandfather"
  birthDecade?: number; // e.g. 1940
  hometown?: string;
  interviewer?: string;
}

export interface Chunk { text: string; start: number; end: number }

export interface Turn {
  id: string;
  question: string;
  themeId?: string;
  transcript: string;
  chunks: Chunk[];
  durationSec: number;
  audioType?: string;
}

export interface Entities { people: string[]; kin: string[]; places: string[]; years: string[]; feelings: string[] }

export interface Suggestion {
  text: string;
  reason: string;
  kind: 'follow' | 'theme' | 'lived' | 'deeper';
  themeId?: string;
  gentle?: boolean;
}

export type Coverage = Record<string, number>;

const KIN = ['mother', 'father', 'mom', 'mum', 'dad', 'brother', 'sister', 'grandmother', 'grandfather', 'grandma', 'grandpa', 'uncle', 'aunt', 'husband', 'wife', 'son', 'daughter', 'cousin', 'teacher', 'boss', 'best friend', 'neighbour', 'neighbor'];
const FEELINGS = ['scared', 'afraid', 'proud', 'happy', 'sad', 'lonely', 'angry', 'nervous', 'excited', 'homesick', 'ashamed', 'grateful', 'free', 'lost', 'brave', 'embarrassed'];
const NOT_PLACES = new Set(['I', 'The', 'A', 'My', 'We', 'He', 'She', 'They', 'It', 'And', 'But', 'So', 'Then', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'English', 'God', 'Christmas', 'Easter']);

const uniq = (xs: string[]) => [...new Set(xs.map((x) => x.trim()).filter(Boolean))];
const clean = (s: string) => s.replace(/[.,;:!?"]+$/g, '').replace(/^(the|a)\s+/i, '').trim();

/** Removes Whisper's non-speech markers and tidies spacing. */
export function tidyTranscript(text: string): string {
  return text.replace(/\[[^\]]*\]|\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().replace(/^["“]+|["”]+$/g, '');
}

export function splitSentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+(?=[A-Z"'])/).map((s) => s.trim()).filter((s) => s.length > 1);
}

export function extractEntities(text: string): Entities {
  const doc = nlp(text);
  const people = (doc.people().out('array') as string[]).map(clean).filter((p) => p.length > 1 && !/^(i|me|you|he|she|we|they)$/i.test(p) && !KIN.includes(p.toLowerCase()));
  const places = (doc.places().out('array') as string[]).map(clean);
  for (const m of text.matchAll(/\b(?:in|to|from|near|called|left|visit|visited)\s+([A-Z][\p{L}'’-]+(?:\s+[A-Z][\p{L}'’-]+)?)/gu)) {
    const p = clean(m[1]);
    if (!NOT_PLACES.has(p.split(' ')[0]) && !people.includes(p)) places.push(p);
  }
  const kin: string[] = [];
  for (const m of text.toLowerCase().matchAll(/\bmy\s+(best friend|[a-z]+)\b/g)) if (KIN.includes(m[1])) kin.push(m[1]);
  const years = uniq([...text.matchAll(/\b(19[0-9]{2}|20[0-2][0-9])\b/g)].map((m) => m[1]));
  const lower = text.toLowerCase();
  const feelings = FEELINGS.filter((f) => new RegExp(`\\b${f}\\b`).test(lower));
  return { people: uniq(people), kin: uniq(kin), places: uniq(places).filter((p) => !people.includes(p)), years, feelings };
}

function keywordScore(theme: Theme, text: string): number {
  const lower = text.toLowerCase();
  let hits = 0;
  for (const k of theme.keywords) {
    const re = new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(s|es|ed)?\\b`, 'g');
    hits += (lower.match(re) || []).length;
  }
  return Math.min(1, hits / 3);
}

const cos = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);

let anchorCache: number[][][] | null = null;

/** Returns a 0–1 relevance per theme for this answer. Uses embeddings when an embedder is given. */
export async function themeScores(text: string, embed?: Embedder): Promise<Record<string, number>> {
  const kw = Object.fromEntries(THEMES.map((t) => [t.id, keywordScore(t, text)]));
  if (!embed || text.split(/\s+/).length < 4) return kw;
  if (!anchorCache) {
    const flat = await embed(THEMES.flatMap((t) => t.anchors));
    let i = 0;
    anchorCache = THEMES.map((t) => t.anchors.map(() => flat[i++]));
  }
  const sentences = splitSentences(text).slice(0, 16);
  const sv = await embed(sentences.length ? sentences : [text]);
  const out: Record<string, number> = {};
  THEMES.forEach((t, ti) => {
    let best = 0;
    for (const s of sv) for (const a of anchorCache![ti]) best = Math.max(best, cos(s, a));
    const emb = Math.max(0, Math.min(1, (best - 0.25) / 0.3));
    out[t.id] = 0.65 * emb + 0.35 * kw[t.id];
  });
  return out;
}

/** Adds one answer's theme relevance to the running coverage (each theme fills from 0 to 1). */
export function addCoverage(coverage: Coverage, scores: Record<string, number>, askedTheme?: string, words = 0): Coverage {
  const next = { ...coverage };
  for (const [id, s] of Object.entries(scores)) if (s >= 0.35) next[id] = Math.min(1, (next[id] || 0) + s * 0.6);
  if (askedTheme && words >= 15) next[askedTheme] = Math.min(1, Math.max(next[askedTheme] || 0, 0.5) + 0.1);
  return next;
}

export interface EngineState {
  profile: Profile;
  turns: Turn[];
  coverage: Coverage;
  lastScores?: Record<string, number>;
  usedEntities?: string[];
}

const pronoun = (p: Profile) => (/(mother|grandmother|grandma|nani|dadi|aunt|mom|mum|abuela|nonna|avó)/i.test(p.relation + ' ' + p.name) ? 'she' : /(father|grandfather|grandpa|nana|dada|uncle|dad|abuelo|nonno|avô)/i.test(p.relation + ' ' + p.name) ? 'he' : 'they');

/** "his", "her" or "their", from the relationship (used for the keepsake title). */
export function possessive(p: Profile): string {
  const pr = pronoun(p);
  return pr === 'he' ? 'his' : pr === 'she' ? 'her' : 'their';
}

/** The first questions, before anything has been said. */
export function starterQuestions(profile: Profile): Suggestion[] {
  const out: Suggestion[] = [];
  const town = profile.hometown?.trim();
  out.push(town
    ? { text: `What was ${town} like when you were growing up?`, reason: `${profile.name} grew up in ${town}`, kind: 'theme', themeId: 'home' }
    : { text: THEME_BY_ID.home.questions[0], reason: 'a gentle way to begin', kind: 'theme', themeId: 'home' });
  out.push({ text: THEME_BY_ID.childhood.questions[0], reason: 'a gentle way to begin', kind: 'theme', themeId: 'childhood' });
  const ev = eventsFor(profile.birthDecade)[0];
  if (ev) out.push({ text: ev.prompt, reason: `${profile.name} was about ${ev.year - (profile.birthDecade! + 5)} in ${ev.year}`, kind: 'lived', themeId: 'history' });
  else out.push({ text: THEME_BY_ID.family.questions[0], reason: 'a gentle way to begin', kind: 'theme', themeId: 'family' });
  return out;
}

/** Proposes the next three questions after the latest answer. */
export function suggestNext(state: EngineState): Suggestion[] {
  const last = state.turns[state.turns.length - 1];
  if (!last) return starterQuestions(state.profile);
  const asked = new Set(state.turns.map((t) => t.question.toLowerCase()));
  const used = new Set((state.usedEntities || []).map((e) => e.toLowerCase()));
  const they = pronoun(state.profile);
  const said = they === 'they' ? 'they mentioned' : `${they} mentioned`;
  const ent = extractEntities(last.transcript);
  const follows: Suggestion[] = [];
  const add = (s: Suggestion) => { if (!asked.has(s.text.toLowerCase()) && !follows.some((f) => f.text === s.text)) follows.push(s); };
  const journeying = (state.lastScores?.journeys || 0) >= 0.35;

  const t = last.transcript;
  for (const place of ent.places.filter((p) => !used.has(p.toLowerCase()))) {
    const esc = place.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const origin = new RegExp(`\\b(left|from|leave|leaving)\\s+(the\\s+)?${esc}`).test(t);
    const dest = new RegExp(`\\b(to|arrived in|came to|moved to|reached)\\s+(a\\s+\\w+\\s+called\\s+)?${esc}`).test(t);
    if (journeying && dest) add({ text: `What surprised you most when you first arrived in ${place}?`, reason: `${said} arriving in "${place}"`, kind: 'follow', themeId: 'journeys' });
    else if (journeying && origin) add({ text: `Why did you leave ${place}, and how did it feel?`, reason: `${said} leaving "${place}"`, kind: 'follow', themeId: 'journeys' });
    else if (!/^(america|europe|africa|asia)$/i.test(place)) add({ text: `What did ${place} look, sound and smell like back then?`, reason: `${said} "${place}"`, kind: 'follow', themeId: 'home' });
  }
  for (const person of ent.people.filter((p) => !used.has(p.toLowerCase()))) {
    add({ text: `What was ${person} like? Tell me a story about ${person}.`, reason: `${said} "${person}"`, kind: 'follow', themeId: 'family' });
  }
  for (const k of ent.kin.filter((p) => !used.has(p))) {
    const pr = /^(mother|mom|mum|sister|grandmother|grandma|aunt|wife|daughter)$/.test(k) ? 'she' : /^(father|dad|brother|grandfather|grandpa|uncle|husband|son)$/.test(k) ? 'he' : 'they';
    add({ text: `What was your ${k} like? What did ${pr} teach you?`, reason: `${said} "my ${k}"`, kind: 'follow', themeId: 'family' });
  }
  for (const f of ent.feelings.filter((p) => !used.has(p))) {
    add({ text: `You mentioned feeling ${f}. What made you feel that way?`, reason: `${said} feeling "${f}"`, kind: 'follow' });
  }
  for (const y of ent.years.filter((p) => !used.has(p))) {
    add({ text: `How old were you in ${y}, and what was an ordinary day like?`, reason: `${said} the year ${y}`, kind: 'follow', themeId: 'history' });
  }

  const out = follows.slice(0, 2);
  const words = last.transcript.split(/\s+/).filter(Boolean).length;
  if (out.length < 2 && words > 0 && words < 25) out.push({ text: 'Can you tell me more about that?', reason: 'the answer was short', kind: 'deeper' });

  // One question that opens a theme not yet covered, the one closest to what was just said.
  const scores = state.lastScores || {};
  const open = THEMES.filter((t) => (state.coverage[t.id] || 0) < 0.5)
    .sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0) || (state.coverage[a.id] || 0) - (state.coverage[b.id] || 0));
  const lived = eventsFor(state.profile.birthDecade).find((e) => !asked.has(e.prompt.toLowerCase()));
  if (lived && (state.coverage.history || 0) < 0.5 && state.turns.length % 3 === 2) {
    out.push({ text: lived.prompt, reason: `${state.profile.name} was about ${lived.year - (state.profile.birthDecade! + 5)} in ${lived.year}`, kind: 'lived', themeId: 'history' });
  }
  for (const t of open) {
    if (out.length >= 3) break;
    const q = t.questions.find((x) => !asked.has(x.toLowerCase()) && !out.some((o) => o.text === x));
    if (q) out.push({ text: q, reason: `not covered yet: ${t.label.toLowerCase()}`, kind: 'theme', themeId: t.id, gentle: t.gentle });
  }
  return out.slice(0, 3);
}

/** Entities that a chosen follow-up used, so the same name is not suggested again. */
export function entitiesIn(question: string, transcript: string): string[] {
  const e = extractEntities(transcript);
  return [...e.places, ...e.people, ...e.kin, ...e.feelings, ...e.years].filter((x) => question.toLowerCase().includes(x.toLowerCase()));
}

const QUOTE_WORDS = /\b(never forget|always|never|learned|lesson|proud|love|loved|the best|happiest|hardest|remember|smell|sound|wish|believe|everything|heart|home)\b/gi;

/** Picks the most quotable sentences: vivid, first-person, a sensible length. */
export function pullQuotes(turns: Turn[], n = 3): { text: string; turnId: string }[] {
  const scored: { text: string; turnId: string; score: number }[] = [];
  for (const t of turns) for (const s of splitSentences(t.transcript)) {
    const w = s.split(/\s+/).length;
    if (w < 7 || w > 40) continue;
    let score = (s.match(QUOTE_WORDS) || []).length * 2 + (/\b(I|we|my|our)\b/.test(s) ? 1 : 0) + (w >= 10 && w <= 28 ? 1 : 0);
    if (/\?$/.test(s)) score -= 3;
    scored.push({ text: s, turnId: t.id, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, n).filter((q) => q.score > 1).map(({ text, turnId }) => ({ text, turnId }));
}

/** A short chapter title for a turn, e.g. "Home & place · Nazaré". */
export function chapterTitle(turn: Turn): string {
  const theme = turn.themeId ? THEME_BY_ID[turn.themeId]?.label : undefined;
  const e = extractEntities(turn.transcript);
  const tag = turn.themeId === 'family' || turn.themeId === 'love' ? e.people[0] || e.places[0]
    : turn.themeId === 'journeys' ? e.places[e.places.length - 1] || e.people[0]
    : e.places[0] || e.people[0] || e.years[0];
  return [theme || 'Story', tag].filter(Boolean).join(' · ');
}
