# Generates narration with Piper (offline neural TTS) and writes durations for the Remotion timeline.
import json, subprocess, sys, wave, os
V = sys.argv[1]
VOICES = {"narrator": (f"{V}/en_US-ljspeech-high.onnx", "1.04"), "teo": (f"{V}/en_US-norman-medium.onnx", "1.15")}
out = {}
for line in json.load(open("narration.json", encoding="utf-8")):
    model, ls = VOICES[line["voice"]]
    wav = f"public/audio/{line['id']}.wav"
    subprocess.run([sys.executable, "-m", "piper", "-m", model, "--length-scale", ls, "--sentence-silence", "0.35", "-f", wav], input=line["text"].encode("utf-8"), check=True, capture_output=True)
    with wave.open(wav) as w: out[line["id"]] = round(w.getnframes() / w.getframerate(), 2)
json.dump(out, open("src/durations.json", "w"), indent=1)
print(out)
