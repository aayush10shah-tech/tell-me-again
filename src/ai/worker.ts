// Runs both models off the main thread: Whisper tiny.en for speech-to-text and
// all-MiniLM-L6-v2 for sentence embeddings. Model files and the WebAssembly runtime are
// served from this site (see scripts/), so no audio or text is sent anywhere.
import { pipeline, env } from '@huggingface/transformers';

type Msg =
  | { type: 'init'; base: string }
  | { type: 'transcribe'; id: number; audio: Float32Array }
  | { type: 'embed'; id: number; texts: string[] };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let asr: any = null, embedder: any = null;
let ready: Promise<void> | null = null;

function post(m: unknown) { (self as unknown as Worker).postMessage(m); }

async function load(base: string) {
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.localModelPath = base + 'models/';
  env.useBrowserCache = true;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (env.backends.onnx as any).wasm.wasmPaths = base + 'ort/';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (env.backends.onnx as any).wasm.numThreads = 1;
  const progress = (name: string) => (p: { status: string; progress?: number; file?: string }) => {
    if (p.status === 'progress' && p.file?.endsWith('.onnx')) post({ type: 'progress', name, value: (p.progress || 0) / 100 });
  };
  embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8', device: 'wasm', progress_callback: progress('embed') });
  post({ type: 'loaded', name: 'embed' });
  asr = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-tiny.en', {
    dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, device: 'wasm', progress_callback: progress('asr'),
  });
  post({ type: 'loaded', name: 'asr' });
}

self.onmessage = async (e: MessageEvent<Msg>) => {
  const m = e.data;
  try {
    if (m.type === 'init') {
      ready ??= load(m.base);
      await ready;
      post({ type: 'ready' });
    } else if (m.type === 'transcribe') {
      await ready;
      const t0 = performance.now();
      const out = await asr(m.audio, { return_timestamps: true, chunk_length_s: 30, stride_length_s: 5 });
      const chunks = (out.chunks || []).map((c: { text: string; timestamp: [number, number | null] }) => ({ text: c.text.trim(), start: c.timestamp[0] ?? 0, end: c.timestamp[1] ?? c.timestamp[0] ?? 0 }));
      post({ type: 'result', id: m.id, text: out.text, chunks, ms: performance.now() - t0 });
    } else if (m.type === 'embed') {
      await ready;
      const out = await embedder(m.texts, { pooling: 'mean', normalize: true });
      post({ type: 'result', id: m.id, vectors: out.tolist() });
    }
  } catch (err) {
    post({ type: 'error', id: 'id' in m ? m.id : -1, message: String((err as Error)?.message || err) });
  }
};
