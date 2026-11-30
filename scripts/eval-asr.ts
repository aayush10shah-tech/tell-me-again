// Word errors of the app's speech-to-text on the four demo answers (synthetic speech), and a check that
// the real transcripts still lead the engine to the next demo question.
// Usage: npx vite-node scripts/eval-asr.ts <folder with t1..t4.wav, 16 kHz mono>
import { pipeline, env } from '@huggingface/transformers';
import { readFileSync } from 'node:fs';
import { transcribeAll } from '../src/ai/tail';
import { DEMO_PROFILE, DEMO_TURNS } from '../src/engine/demo';
import { addCoverage, entitiesIn, suggestNext, themeScores, tidyTranscript, type EngineState } from '../src/engine/engine';

const dir = process.argv[process.argv.length - 1];
env.allowRemoteModels = false;
env.localModelPath = 'public/models/';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const asr: any = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-tiny.en', { dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' } as any });
const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8' });
const embed = async (t: string[]) => (await embedder(t, { pooling: 'mean', normalize: true })).tolist() as number[][];
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);

let E = 0, N = 0;
const state: EngineState = { profile: DEMO_PROFILE, turns: [], coverage: {}, usedEntities: [] };
for (let i = 0; i < 4; i++) {
  const b = readFileSync(`${dir}/t${i + 1}.wav`), k = b.indexOf('data') + 8, n = Math.floor((b.length - k) / 2);
  const a = new Float32Array(n);
  for (let j = 0; j < n; j++) a[j] = b.readInt16LE(k + j * 2) / 32768;
  const text = tidyTranscript((await transcribeAll(asr, a)).text);
  const x = words(DEMO_TURNS[i].script), y = words(text);
  const d = Array.from({ length: x.length + 1 }, (_, p) => [p, ...Array<number>(y.length).fill(0)]);
  for (let q = 0; q <= y.length; q++) d[0][q] = q;
  for (let p = 1; p <= x.length; p++) for (let q = 1; q <= y.length; q++) d[p][q] = Math.min(d[p - 1][q] + 1, d[p][q - 1] + 1, d[p - 1][q - 1] + (x[p - 1] === y[q - 1] ? 0 : 1));
  E += d[x.length][y.length]; N += x.length;
  console.log(`#${i + 1} ${(n / 16000).toFixed(1)}s, word errors ${d[x.length][y.length]}/${x.length}: ${text}`);
  const prev = state.turns[i - 1]?.transcript || DEMO_PROFILE.hometown || '';
  state.turns.push({ id: String(i), question: DEMO_TURNS[i].question, themeId: DEMO_TURNS[i].themeId, transcript: text, chunks: [], durationSec: n / 16000 });
  state.lastScores = await themeScores(text, embed);
  state.coverage = addCoverage(state.coverage, state.lastScores, DEMO_TURNS[i].themeId, y.length);
  state.usedEntities!.push(...entitiesIn(DEMO_TURNS[i].question, prev));
  if (i < 3) console.log('   next demo question suggested:', suggestNext(state).some((s) => s.text === DEMO_TURNS[i + 1].question));
}
console.log(`total word errors ${E}/${N}`);
