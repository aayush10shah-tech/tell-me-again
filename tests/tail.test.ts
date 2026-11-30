import { describe, it, expect } from 'vitest';
import { sentenceTimes } from '../src/engine/keepsake';
import { joinOverlap, transcribeAll, type Asr } from '../src/ai/tail';

describe('tail recovery', () => {
  it('drops words repeated at the seam', () => {
    expect(joinOverlap('we did not have much', 'have much money')).toBe('we did not have much money');
    expect(joinOverlap('one two', 'three')).toBe('one two three');
  });
  it('re-transcribes speech after the last timestamp', async () => {
    const asr: Asr = async (a, o) => ('return_timestamps' in o
      ? { text: 'Hello there. We did not have much', chunks: [{ text: 'Hello there.', timestamp: [0, 5] }, { text: 'We did not have much', timestamp: [5, 8] }] }
      : { text: a.length === 7 * 16000 ? 'We did not have much money, but we ate together.' : '' });
    const r = await transcribeAll(asr, new Float32Array(12 * 16000));
    expect(r.text).toBe('Hello there. We did not have much money, but we ate together.');
    expect(r.chunks[1].end).toBe(12);
  });
  it('leaves a complete transcript alone', async () => {
    let calls = 0;
    const asr: Asr = async () => { calls++; return { text: 'All of it.', chunks: [{ text: 'All of it.', timestamp: [0, 9.5] }] }; };
    expect((await transcribeAll(asr, new Float32Array(10 * 16000))).text).toBe('All of it.');
    expect(calls).toBe(1);
  });
});

describe('click-to-hear timing', () => {
  it('gives sentences inside one segment different, increasing start times', () => {
    const t = sentenceTimes({ id: 'a', question: '', transcript: 'One two three. Four five six. Seven eight.', durationSec: 12, chunks: [{ text: 'One two three. Four five six.', start: 0, end: 8 }, { text: 'Seven eight.', start: 8, end: 12 }] });
    expect(t[0].t).toBe(0);
    expect(t[1].t).toBeGreaterThan(3);
    expect(t[1].t).toBeLessThan(5);
    expect(t[2].t).toBeCloseTo(8, 0);
  });
});
