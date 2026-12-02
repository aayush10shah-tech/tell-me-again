# Tell Me Again

**Interview someone you love. Keep their stories in their own voice.**

Tell Me Again helps a teenager interview a grandparent or older relative. While they talk, it listens on the device, writes down what was said and suggests a good next question, with the reason it chose it. At the end you get a keepsake: one `.html` file holding their voice, a transcript you can click to replay, and a quilt of the parts of their life you covered. Everything runs in the browser. No account, no server, no cost, and nothing is uploaded.

**Live app:** https://aayush10shah-tech.github.io/tell-me-again/ · **Demo interview (no mic needed):** https://aayush10shah-tech.github.io/tell-me-again/#demo

Made in November 2026 by a high-school student, as a hackathon project about technology that helps people connect and share meaningful experiences.

## How it works

1. **Prepare.** You enter what you call them, how they're related to you, their birth decade and where they grew up. That's used only to pick starter questions, including prompts about world events they lived through at about the right age.
2. **Consent.** A card to read aloud. They agree to be recorded and know they can skip anything.
3. **Talk.** Record each answer. Whisper transcribes it on the device, and the follow-up engine reads the transcript:
   - **Entities.** People, family members ("my father"), places, years and feelings, found with `compromise` plus rules. Places are also tagged as departures or arrivals ("left Lisbon", "came to Fall River").
   - **Themes.** Each sentence is embedded with all-MiniLM-L6-v2 and compared with anchor sentences for 12 life themes (childhood, family, home, journeys, school, work, love, fun, hard times, traditions, history, wisdom). The result is blended with a keyword score.
   - **Suggestions.** Up to two follow-ups built from what was just said ("What surprised you most when you first arrived in Fall River?"), plus one question that opens the uncovered theme closest to the current story. Every suggestion shows its reason. Hard-times questions are marked "ask gently".
4. **The quilt.** Each theme is a patch that fills in with fabric as it is covered, so you can see what you haven't asked yet.
5. **Keepsake.** Fix any transcription mistakes, then download one self-contained HTML file. It has the audio embedded, chapters, pull quotes and click-a-sentence-to-hear-it. It works offline in any browser and prints as a booklet.

## Privacy, enforced by the browser

- Both models are served from this site, and so is the ONNX Runtime WebAssembly (`scripts/fetch-models.mjs`, `scripts/copy-ort.mjs`). Nothing loads from a CDN.
- The production build ships a Content-Security-Policy (`src/policy.ts`) with `default-src 'self'` and no outside `connect-src`, so the page cannot send a recording anywhere.
- The interview is saved only in this browser's IndexedDB (`src/storage.ts`). "Delete everything" removes it.

## Numbers

| What | Result |
|---|---|
| Speech-to-text speed (Whisper tiny.en, q8, WebAssembly, one thread, laptop) | about 23 s of speech in 2.4–3.2 s (one laptop) |
| First-visit download (both models + runtime) | about 90 MB, cached after that |
| Question bank | 108 hand-written questions across 12 themes, plus 13 lived-history prompts |
| Speech-to-text errors on the four demo answers (synthetic speech, `scripts/eval-asr.ts`) | 11 of 234 words |
| Automated tests | 18 (`npm test`), including a check that the demo interview follows the engine's own suggestions |

## Run it

```bash
npm install
npm run models    # downloads the two models into public/models (about 65 MB)
npm run dev       # or: npm run build && npm run preview
npm test
```

## Credits and AI disclosure

- **Models:** OpenAI Whisper tiny.en (MIT), ONNX export by onnx-community. sentence-transformers all-MiniLM-L6-v2 (Apache-2.0), ONNX export by Xenova. Both run with Transformers.js (Apache-2.0) and ONNX Runtime Web (MIT).
- **Libraries:** React, Vite, compromise (MIT), Literata and Courier Prime fonts (OFL).
- **Demo voice:** "Grandpa Teo" is fictional. His answers were written for this project and voiced with Piper TTS (GPL-3.0) using en_US-norman-medium, a voice trained on public-domain LibriVox recordings.
- **AI tools used to build it:** Claude Code (Anthropic) proposed the idea and wrote most of the code, question bank, documents, deck and video pipeline. Aayush Shah set the goals, approved the plan and directed the work.
- **Pre-existing work:** build configuration and LICENSE were adapted from PathLight, an earlier project by the same author.

MIT licensed.
