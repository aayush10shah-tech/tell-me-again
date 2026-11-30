import { describe, it, expect } from 'vitest';
import { extractEntities, suggestNext, starterQuestions, themeScores, addCoverage, pullQuotes, chapterTitle, tidyTranscript, entitiesIn, type EngineState, type Turn } from '../src/engine/engine';
import { eventsFor } from '../src/engine/decades';
import { THEMES, QUESTION_COUNT } from '../src/engine/themes';
import { DEMO_PROFILE, DEMO_TURNS } from '../src/engine/demo';
import { buildKeepsake } from '../src/engine/keepsake';

const turn = (question: string, transcript: string, themeId?: string): Turn => ({ id: Math.random().toString(36).slice(2), question, transcript, themeId, chunks: [], durationSec: 20 });

describe('entities', () => {
  it('finds people, kin, places, years and feelings', () => {
    const e = extractEntities('My father, Antonio, was strong. In 1966 I left Lisbon and came to a city called Fall River. I felt lonely.');
    expect(e.people).toContain('Antonio');
    expect(e.kin).toContain('father');
    expect(e.places).toEqual(expect.arrayContaining(['Lisbon', 'Fall River']));
    expect(e.years).toEqual(['1966']);
    expect(e.feelings).toEqual(['lonely']);
  });
  it('does not treat months or pronouns as places', () => {
    const e = extractEntities('We moved in July and I went to School every day.');
    expect(e.places).not.toContain('July');
  });
});

describe('themes', () => {
  it('has twelve themes with questions', () => {
    expect(THEMES).toHaveLength(12);
    expect(QUESTION_COUNT).toBeGreaterThan(100);
  });
  it('keyword scoring recognises the obvious theme', async () => {
    const s = await themeScores('My first job was in a factory, my boss paid me very little money for each shift.');
    const top = Object.entries(s).sort((a, b) => b[1] - a[1])[0][0];
    expect(top).toBe('work');
  });
  it('coverage grows and caps at 1', () => {
    let c = {};
    for (let i = 0; i < 5; i++) c = addCoverage(c, { work: 1 }, 'work', 40);
    expect((c as Record<string, number>).work).toBe(1);
  });
});

describe('suggestions', () => {
  it('starts from the hometown and a lived event', () => {
    const s = starterQuestions(DEMO_PROFILE);
    expect(s[0].text).toContain('Lisbon');
    expect(s.some((x) => x.kind === 'lived')).toBe(true);
    expect(s).toHaveLength(3);
  });
  it('lived events fit the birth decade', () => {
    expect(eventsFor(1940)[0].year).toBeGreaterThanOrEqual(1955);
    expect(eventsFor(1990).some((e) => e.year === 1957)).toBe(false);
  });
  it('the demo interview follows the engine’s own suggestions', async () => {
    const state: EngineState = { profile: DEMO_PROFILE, turns: [], coverage: {}, usedEntities: [] };
    expect(starterQuestions(DEMO_PROFILE).map((s) => s.text)).toContain(DEMO_TURNS[0].question);
    for (let i = 0; i < DEMO_TURNS.length - 1; i++) {
      const d = DEMO_TURNS[i];
      const t = turn(d.question, d.script, d.themeId);
      state.turns.push(t);
      state.lastScores = await themeScores(d.script);
      state.coverage = addCoverage(state.coverage, state.lastScores, d.themeId, 60);
      state.usedEntities!.push(...entitiesIn(d.question, state.turns[i - 1]?.transcript || DEMO_PROFILE.hometown || ''));
      const next = suggestNext(state).map((s) => s.text);
      expect(next, `after turn ${i + 1}`).toContain(DEMO_TURNS[i + 1].question);
    }
  });
  it('every suggestion carries a reason and never repeats an asked question', async () => {
    const state: EngineState = { profile: DEMO_PROFILE, turns: [turn('What was your first job?', 'I was scared on my first day at the mill in 1962.', 'work')], coverage: {} };
    state.lastScores = await themeScores(state.turns[0].transcript);
    const s = suggestNext(state);
    expect(s.length).toBe(3);
    for (const x of s) { expect(x.reason.length).toBeGreaterThan(3); expect(x.text).not.toBe('What was your first job?'); }
  });
  it('asks for more when an answer is short', () => {
    const s = suggestNext({ profile: DEMO_PROFILE, turns: [turn('What games did you play?', 'Mostly football.')], coverage: {} });
    expect(s.some((x) => x.kind === 'deeper')).toBe(true);
  });
});

describe('keepsake', () => {
  const turns = DEMO_TURNS.map((d) => turn(d.question, d.script, d.themeId));
  it('pulls vivid quotes', () => {
    const q = pullQuotes(turns);
    expect(q.length).toBeGreaterThan(0);
    expect(q.some((x) => /kind/.test(x.text))).toBe(true);
  });
  it('titles chapters by theme and detail', () => {
    expect(chapterTitle(turns[1])).toMatch(/^Family/);
  });
  it('removes Whisper markers', () => {
    expect(tidyTranscript(' [BLANK_AUDIO] Hello (laughs)  there ')).toBe('Hello there');
  });
  it('builds a self-contained, script-safe HTML file', () => {
    const html = buildKeepsake({ profile: DEMO_PROFILE, turns: [...turns, turn('</script><script>alert(1)</script>', 'x')], coverage: { home: 1 }, audio: {}, date: '2026-11-29' });
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('Grandpa Teo');
    expect(html).not.toMatch(/<script>alert/);
    expect(html).not.toMatch(/https?:\/\/(?!www\.w3\.org)/);
  });
});
