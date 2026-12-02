# Tell Me Again: submission kit

This file holds everything for the Devpost submissions. Copy each block into the field it is labeled for. Sections 2 to 9 are the same for every hackathon; section 1 lists what each one asks for.

---

## 1. Quick facts

| Field | Value |
|---|---|
| Project name | Tell Me Again |
| Tagline (under 60 characters) | Interview a grandparent. Keep their voice. |
| Live demo | https://aayush10shah-tech.github.io/tell-me-again/ |
| Demo that opens straight to the fictional interview | https://aayush10shah-tech.github.io/tell-me-again/#demo |
| Source code | https://github.com/aayush10shah-tech/tell-me-again (public) |
| Demo video | `submission/TellMeAgain_Demo.mp4` (2:22, 1080p, with narration, music and sound effects). Upload it to YouTube as Unlisted, with embedding allowed, and paste the link here: ________ |
| Slide deck | `submission/TellMeAgain_Deck.pptx` (10 slides with speaker notes) |
| Example keepsake | `submission/Grandpa-Teo-keepsake-example.html`. Open it in any browser and click a sentence. |
| Team | Aayush Shah (solo) |
| License | MIT |
| When it was made | Nov 29, 2026 (first commit 6:24 pm PST). It was first made for the CSC Winter Sparkathon 2026 but was not submitted there. |

### Where to submit, and what each one asks for

Deadlines checked Nov 30, 2026. Check each page again before submitting.

| Hackathon | Deadline (PST) | Pick this | Extra things to do |
|---|---|---|---|
| [STEM2Connect AI Hackathon](https://stem2connect-online-hackathon.devpost.com/) | **Dec 4, 8:59 pm** | Track: **Community Impact** (say so in the description) | Previously built projects are allowed if disclosed: paste the "Previously built" line below. AI-assistant use must be disclosed in the README (done) and in the Devpost description (paste section 6). Under-18 entrants need a parent's permission. Video 6 min or less. One project per team. |
| [Arbiter Hacks V1](https://arbiter-hacks-v1.devpost.com/) | **Dec 20, 9:00 pm** | Track: **General** | Video 2 to 3 min (this one is 2:22). Public repo. One submission per team, one track. |
| [GenHacks](https://genhacks-open.devpost.com/) | **Dec 26, 2:00 pm** | Track: **Open** or **AI** | The project must have started after Nov 1 (it started Nov 29). List the PathLight build config as reused and name the AI tools (section 6). Video 3 min or less, with YouTube embedding on. |
| [Teens in AI Global Challenge 2027](https://teens-in-ai.devpost.com/) | **Feb 15, 2027, 10:45 am** | Track: **AI for Social Good** (or the closest listed social-good track) | Ages 13 to under 18. AI must be central (Whisper and MiniLM are). Video 2 to 5 min, public repo, working demo. Fill in their separate registration form, or you can't win prizes. |

**Previously built (paste where a form asks about existing work):** Tell Me Again was made on Nov 29, 2026, for the CSC Winter Sparkathon, and was not submitted there. It may also be entered in other hackathons whose rules allow that. Its build configuration and LICENSE file were adapted from PathLight, an earlier project by the same author.

If a later rule says a project can only be entered in one hackathon, or must be built during that hackathon, skip that one.

**On every form**
- **AI disclosure:** paste section 6. First edit the bracketed line in it so it says exactly what you did.
- **Pre-existing work:** paste the "Previously built" line above.

---

## 2. One-liners

- **Under 140 characters:** A free app that helps teens interview a grandparent. It suggests what to ask next and keeps their voice, all on your own device.
- **Under 200 characters:** Tell Me Again listens while you interview someone you love. It suggests the next question and explains why, then turns the talk into a one-file keepsake with their voice. Nothing is uploaded.

---

## 3. Elevator pitch

**30 seconds**
Everyone has a question they never got to ask a grandparent. The Surgeon General calls loneliness an epidemic, and about half of American adults report it. Teens and grandparents are often one phone call apart, and still don't really talk, because it's hard to know what to ask next. Tell Me Again fixes that. You press record and they talk. Speech recognition writes down their words on your phone. Then it suggests the next question, with the reason why: "he mentioned Lisbon". When you're done, you get one file with their voice and their stories that the whole family can keep. Nothing ever leaves your device.

**60 seconds:** see `submission/ELEVATOR_PITCH.md`.

---

## 4. Short description / abstract

See `submission/ABSTRACT.md` (about 250 words). Paste it wherever the form asks for a description.

---

## 5. Full project story (Devpost "About the project")

## Inspiration
Many families never record their grandparents' stories, and starting that conversation is hard: after the first few questions it is easy to run out of things to ask. The U.S. Surgeon General's 2023 advisory calls loneliness an epidemic, and reporting on it says about half of U.S. adults experience measurable loneliness. Tell Me Again makes that conversation easier to start and worth keeping.

## What it does
Tell Me Again is a free web app for interviewing someone you love.
1. **Prepare.** You enter what you call them, their birth decade and where they grew up. This is used only to pick starter questions, including ones about events they lived through at the right age ("Do you remember the Moon landing in 1969?").
2. **Consent.** A card you read aloud, so they agree to be recorded and know they can skip anything.
3. **Talk.** You record each answer. **Whisper**, a speech-recognition model, turns it into text on your device. The **follow-up engine** reads the answer and suggests three next questions, each with its reason:
   - *Follow-up: he mentioned arriving in "Fall River".* "What surprised you most when you first arrived in Fall River?"
   - *Follow-up: he mentioned "Antonio".* "What was Antonio like? Tell me a story about Antonio."
   - *They lived it: he was about 19 in 1964.* "What music were young people going crazy for in the mid-1960s?"
4. **The quilt.** Twelve parts of a life (childhood, family, home, journeys, school, work, love, fun, hard times, traditions, history, wisdom) are patches on a quilt. Each fills with fabric as that topic comes up, so you can see what you haven't asked yet.
5. **The keepsake.** Fix any transcription mistakes, then download one `.html` file with their voice, chapters, the best quotes and the quilt as a cover. It opens in any browser, even offline. Click a sentence and you hear them say it. It also prints as a booklet.

There is a built-in demo with a fictional grandfather, "Grandpa Teo", so anyone can try every step without a microphone.

## How we built it
- **App:** React + TypeScript + Vite, a static site on GitHub Pages.
- **Speech-to-text:** Whisper tiny.en (8-bit ONNX), run in a Web Worker with Transformers.js and ONNX Runtime WebAssembly. About 23 seconds of speech took roughly 2 to 3 seconds on one laptop.
- **Understanding the answer:** each answer goes through two steps.
  - **People, places, years and feelings:** found with `compromise` (an NLP library) plus hand-written rules. These tell a place someone *left* apart from a place they *arrived in*, so the follow-up question makes sense.
  - **Themes:** every sentence is embedded with **all-MiniLM-L6-v2**, a sentence-embedding model, and compared with anchor sentences for 12 life themes, then blended with a keyword score.
- **Choosing questions:** up to two follow-ups built from what was just said, plus one question from the uncovered theme closest to the current story. 108 hand-written questions, plus 13 "history you lived" prompts tied to birth decade. Hard-times questions are marked "ask gently".
- **Privacy:** both models and the WebAssembly runtime are served from the site itself. A Content-Security-Policy (`default-src 'self'`) blocks the page from contacting any other server. Interviews are saved only in the browser's IndexedDB, with a one-click delete.
- **Keepsake:** a generator writes one self-contained HTML file, with the audio as data URIs, Whisper's timestamps for click-to-play and a print stylesheet.
- **Testing:** 18 automated tests (Vitest). One checks that every question in the demo interview is one the engine actually suggests.
- **The video** is also built from code: Remotion for the motion graphics, Piper (open-source, offline text-to-speech) for the narration and Teo's voice, and a Python script that synthesizes the music and sound effects.

## Challenges we ran into
- **Making the AI private.** Whisper runs in the browser, so the model and the WebAssembly runtime are self-hosted. The library loads a different runtime build than expected, and fonts inlined by the bundler broke the strict security policy, so both had to be tracked down.
- **Silently lost words.** In testing, Whisper's timestamp mode dropped the last sentence of an answer. The app now detects speech after the last timestamp and transcribes it again. On the four demo answers (synthetic speech) the final transcripts have 11 word errors in 234 words (about 5%), counting spelling differences such as harbor/harbour.
- **Asking the right follow-up.** The engine separates places someone left from places they arrived in, and shows the reason for every suggestion.
- **Sensitive topics.** Hard-times questions are labeled "ask gently", and the consent card says any question can be skipped.

## Accomplishments that we're proud of
- After a first visit, a service worker keeps the app and models on the device, so it works offline.
- The keepsake is a single file that will still open in 20 years: no app, no account, no server.
- Every suggestion explains itself, so the AI helps the conversation without taking it over.

## What we learned
- How to run transformer models in a browser (quantization, Web Workers, WebAssembly) and why model size matters on a phone.
- How sentence embeddings measure meaning, and why keyword rules are still needed for reliability.
- That the best interview question is usually a follow-up about a name or place they just said, not a new topic.
- How to design for consent and privacy from the start, not as an afterthought.

## What's next for Tell Me Again
- More languages. Many grandparents are most comfortable in their first language, and multilingual Whisper models can run in the browser too.
- Add photos to chapters, and let several family members add interviews to the same quilt.
- Partner with school history classes and senior centers for a "Tell Me Again Week".

---

## 6. AI disclosure and credits (paste into the AI-use field)

**AI inside the app:** Whisper tiny.en for speech-to-text and all-MiniLM-L6-v2 for sentence embeddings, both running on the user's device through Transformers.js and ONNX Runtime Web. No AI API or paid service is used.

**AI used to build it:** this project was built mostly by an AI coding assistant, Claude Code (Anthropic). Claude proposed the idea and wrote the code, question bank, tests, documents, deck and video pipeline. Aayush Shah set the goals, approved the plan and idea, and directed the work. [AAYUSH: edit so this matches exactly what you did, including any testing.]

**AI-generated media:** the narration and Grandpa Teo's voice are synthetic speech made with Piper TTS (GPL-3.0), using voices trained on public-domain recordings (LJ Speech and LibriVox). Grandpa Teo is fictional. The music and sound effects are synthesized by code.

**Other resources:** React, Vite, compromise, Transformers.js, ONNX Runtime, Literata and Courier Prime fonts, Remotion, Playwright, pptxgenjs.

**Pre-existing work:** the build configuration (Vite config, TypeScript config, GitHub Actions workflow) and LICENSE file were adapted from PathLight, an earlier project by the same author. The app code, question bank, demo audio and video were made on Nov 29, 2026. The project was first made for the CSC Winter Sparkathon 2026 and was not submitted there.

---

## 7. "Built with" tags

react, typescript, vite, transformers.js, onnx-runtime, webassembly, whisper, sentence-transformers, compromise, indexeddb, web-audio-api, mediarecorder, github-pages, remotion, piper-tts, python

---

## 8. Images (in `submission/screenshots/`, upload in this order)

1. `07-suggestions.png`: the interview, with follow-up questions and their reasons
2. `09-keepsake.png`: the keepsake with its quilt cover
3. `01-home.png`: the home page
4. `06-recording.png`: recording, with the cassette reels spinning
5. `08-quilt-chapters.png`: the quilt and chapters after four answers
6. `11-keepsake-file.png`: the downloaded keepsake opened offline
7. `04-consent.png`: the consent card
8. `13-mobile-home.png` and `14-mobile-interview.png`: phone layout
9. `02-privacy.png`: the browser-enforced privacy policy

---

## 9. Key numbers (for judges and Q&A)

| | |
|---|---|
| Speech-to-text speed | about 23 s of audio in roughly 2–3 s (one laptop, one CPU thread) |
| Models downloaded on the first visit | about 90 MB total, cached after that |
| Questions | 108 hand-written + 13 lived-history prompts, 12 themes |
| Automated tests | 18 passing |
| Data sent to any server | none (enforced by the Content-Security-Policy) |
| Cost to use | $0, no account |

---

## 10. Other files

- `ABSTRACT.md`: the description
- `ELEVATOR_PITCH.md`: one line, 30 s, 60 s
- `VIDEO_SCRIPT.md`: the narration script and scene list, which also works if you want to record your own voice
- `DECK_OUTLINE.md` + `TellMeAgain_Deck.pptx`: the slides with speaker notes
- `QA_PREP.md`: likely judge questions, with answers
- `build/`: scripts that rebuild the screenshots and the deck
