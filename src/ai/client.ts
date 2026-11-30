// Main-thread side of the model worker, plus audio decoding to 16 kHz mono for Whisper.
import type { Chunk } from '../engine/engine';

export type ModelStatus = { embed: number; asr: number; ready: boolean; error?: string };

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, { resolve: (v: any) => void; reject: (e: Error) => void }>(); // eslint-disable-line @typescript-eslint/no-explicit-any
let status: ModelStatus = { embed: 0, asr: 0, ready: false };
const listeners = new Set<(s: ModelStatus) => void>();

function set(s: Partial<ModelStatus>) { status = { ...status, ...s }; listeners.forEach((l) => l(status)); }

export function onStatus(fn: (s: ModelStatus) => void) { listeners.add(fn); fn(status); return () => { listeners.delete(fn); }; }

export function startModels() {
  if (worker) return;
  worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (e) => {
    const m = e.data;
    if (m.type === 'progress') set({ [m.name]: Math.min(0.99, m.value) } as Partial<ModelStatus>);
    else if (m.type === 'loaded') set({ [m.name]: 1 } as Partial<ModelStatus>);
    else if (m.type === 'ready') set({ ready: true, embed: 1, asr: 1 });
    else if (m.type === 'result') { pending.get(m.id)?.resolve(m); pending.delete(m.id); }
    else if (m.type === 'error') {
      if (m.id === -1) set({ error: m.message });
      else { pending.get(m.id)?.reject(new Error(m.message)); pending.delete(m.id); }
    }
  };
  worker.onerror = (e) => set({ error: e.message || 'The speech model could not start in this browser.' });
  const base = new URL(import.meta.env.BASE_URL, location.href).href;
  worker.postMessage({ type: 'init', base });
}

function call<T>(msg: object, transfer: Transferable[] = []): Promise<T> {
  startModels();
  const id = nextId++;
  return new Promise<T>((resolve, reject) => { pending.set(id, { resolve, reject }); worker!.postMessage({ ...msg, id }, transfer); });
}

export async function embed(texts: string[]): Promise<number[][]> {
  return (await call<{ vectors: number[][] }>({ type: 'embed', texts })).vectors;
}

export async function transcribe(blob: Blob): Promise<{ text: string; chunks: Chunk[]; ms: number; durationSec: number }> {
  const audio = await to16k(blob);
  const durationSec = audio.length / 16000; // read before the buffer is transferred to the worker
  const r = await call<{ text: string; chunks: Chunk[]; ms: number }>({ type: 'transcribe', audio }, [audio.buffer]);
  return { ...r, durationSec };
}

export async function to16k(blob: Blob): Promise<Float32Array> {
  const buf = await blob.arrayBuffer();
  const ctx = new AudioContext();
  const decoded = await ctx.decodeAudioData(buf);
  void ctx.close();
  const off = new OfflineAudioContext(1, Math.ceil(decoded.duration * 16000), 16000);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const out = await off.startRendering();
  return out.getChannelData(0).slice();
}

export const modelsReady = () => status.ready;
