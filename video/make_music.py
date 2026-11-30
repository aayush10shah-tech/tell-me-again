# Writes an original, royalty-free music bed and sound effects for the video, from code.
# Music: a warm electric-piano chord loop with a soft pad, a felt-piano melody and tape hiss.
import numpy as np, wave, sys

SR = 44100
rng = np.random.default_rng(7)

def write(path, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    x = x / max(1e-9, np.abs(x).max()) * 0.89
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def epiano(m, dur, vel=1.0):
    t = np.arange(int(dur * SR)) / SR
    f = hz(m)
    env = np.exp(-t * 1.6) * (1 - np.exp(-t * 300))
    tone = np.sin(2*np.pi*f*t) + 0.35*np.sin(2*np.pi*2*f*t)*np.exp(-t*3) + 0.12*np.sin(2*np.pi*3.01*f*t)*np.exp(-t*6)
    trem = 1 + 0.08*np.sin(2*np.pi*4.5*t)
    return tone * env * trem * vel

def pad(m, dur):
    t = np.arange(int(dur * SR)) / SR
    f = hz(m)
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2).clip(0)
    x = sum(np.sin(2*np.pi*f*d*t + p) for d, p in [(1, 0), (1.004, 1.1), (0.996, 2.3), (2.002, .4)])
    return x * env * 0.06

def reverb(x, decay=0.45):
    out = x.copy()
    for d, g in [(0.031, .5), (0.047, .42), (0.071, .35), (0.113, .28), (0.157, .22), (0.233, .16)]:
        n = int(d * SR); y = np.zeros_like(x); y[n:] = x[:-n] * g * decay * 2
        out += y
    return out

def music(total):
    beat = 60 / 72  # 72 bpm
    bar = beat * 4
    # F maj7, A min7, D min9, Bb maj7(#11)  — warm, a little nostalgic
    prog = [[53, 57, 60, 64], [57, 60, 64, 67], [50, 57, 60, 64, 65], [46, 57, 62, 65, 69]]
    bass = [41, 45, 38, 46]
    melody = [[72, None, 69, 67], [69, None, 64, None], [65, 67, 69, None], [69, 67, 65, 64]]
    n = int(total * SR) + SR * 4
    L = np.zeros(n); R = np.zeros(n)
    nbars = int(total / bar) + 1
    for b in range(nbars):
        t0 = b * bar
        ch = prog[b % 4]
        for i, m in enumerate(ch):
            s = int((t0 + i * 0.03) * SR); x = epiano(m, bar + 1.5, 0.5)
            e = min(n, s + len(x)); pan = 0.35 + 0.3 * (i / len(ch))
            L[s:e] += x[:e-s] * (1 - pan); R[s:e] += x[:e-s] * pan
        s = int(t0 * SR); x = epiano(bass[b % 4] - 12 + 12, bar, 0.7) * 0.8
        e = min(n, s + len(x)); L[s:e] += x[:e-s]; R[s:e] += x[:e-s]
        for m in ch[:3]:
            x = pad(m + 12, bar + 1.2); s = int(t0 * SR); e = min(n, s + len(x))
            L[s:e] += x[:e-s]; R[s:e] += x[:e-s]
        if b >= 4 and (b // 8) % 2 == 0 or b >= 20:  # melody comes and goes
            for k, m in enumerate(melody[b % 4]):
                if m is None: continue
                s = int((t0 + k * beat) * SR); x = epiano(m + 12, beat * 2, 0.28)
                e = min(n, s + len(x)); L[s:e] += x[:e-s] * 0.7; R[s:e] += x[:e-s] * 0.5
    L = reverb(L); R = reverb(R)
    hiss = rng.normal(0, 0.004, n)
    L += hiss; R += hiss
    t = np.arange(n) / SR
    fade = np.minimum(1, t / 2.5) * np.clip((total - t) / 4, 0, 1)
    return np.stack([L * fade, R * fade], 1)[: int(total * SR)]

def noise_burst(dur, lo, hi, env_k):
    t = np.arange(int(dur * SR)) / SR
    x = rng.normal(0, 1, len(t))
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x)) * np.exp(-t * env_k)

def whoosh():
    dur = 0.9; t = np.arange(int(dur * SR)) / SR
    x = rng.normal(0, 1, len(t)); out = np.zeros_like(x); y = 0.0
    cut = 0.02 + 0.25 * np.sin(np.pi * t / dur) ** 2  # sweeping one-pole lowpass
    for i in range(len(x)): y += cut[i] * (x[i] - y); out[i] = y
    return out * np.sin(np.pi * t / dur) ** 2

def click():
    return noise_burst(0.05, 1500, 6000, 120) + 0.6 * np.sin(2*np.pi*180*np.arange(int(0.05*SR))/SR) * np.exp(-np.arange(int(0.05*SR))/SR*90)

def stitch():
    t = np.arange(int(0.18 * SR)) / SR
    return np.sin(2*np.pi*(880 + 500*t)*t) * np.exp(-t * 28) * 0.6 + np.sin(2*np.pi*1320*t) * np.exp(-t*40) * 0.25

def tape():
    t = np.arange(int(0.35 * SR)) / SR
    return noise_burst(0.35, 60, 900, 14) * 0.8 + np.sin(2*np.pi*70*t) * np.exp(-t * 18)

if __name__ == '__main__':
    total = float(sys.argv[1]) if len(sys.argv) > 1 else 180
    write('public/audio/music.wav', music(total))
    write('public/audio/sfx-whoosh.wav', whoosh())
    write('public/audio/sfx-click.wav', click())
    write('public/audio/sfx-stitch.wav', stitch())
    write('public/audio/sfx-tape.wav', tape())
    print('ok')
