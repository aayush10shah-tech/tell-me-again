Title: Tell Me Again
Tagline: Interview a grandparent with on-device AI: Whisper transcribes, MiniLM spots themes, and it suggests the next question, with its reason.
Built with: react, typescript, vite, vitest, transformers.js, onnx-runtime, whisper, sentence-transformers, compromise, indexeddb, github-pages, remotion, piper-tts, claude-code
Links: https://aayush10shah-tech.github.io/tell-me-again/ , https://github.com/aayush10shah-tech/tell-me-again
Video: https://youtu.be/-KVLP-O_alI
---
**Tracks:** ConstructEd 2026: App/Software Development · Support and Empower. GenHacks: AI, Agentic Systems, Cybersecurity, and Dev Tools.

## The educational problem

Oral history is one of the most direct ways to learn history: a student interviews someone who lived through it and turns the conversation into a primary source. Many history and English classes assign family-history or oral-history interviews for this reason. The hard part is the interview itself. Students usually read down a list of prepared questions and move on, and they miss the follow-up about a name or a place the person just mentioned. That follow-up is where the real story is. Listening well and asking a good next question is a skill that is rarely taught directly, and the recording is often never transcribed, so the student has little to quote or cite afterward.

## Inspiration

Many families never record their grandparents' stories, and once a grandparent is gone it is too late to ask. Teens and grandparents are often one phone call apart and still don't really talk, because it is hard to know what to ask next. A tool that suggests the next question, and says why, could make that conversation easier and teach the skill at the same time.

## The solution

Tell Me Again is a free web app that coaches a student through a real interview.

1. **Prepare.** The student enters what they call the person, their birth decade and where they grew up. This picks starter questions, including events the person lived through at the right age ("Do you remember the Moon landing in 1969?").
2. **Consent.** A card the student reads aloud, so the person agrees to be recorded and knows any question can be skipped. Interview ethics are part of the flow, not an afterthought.
3. **Talk.** Each answer is recorded and transcribed by **Whisper** on the student's own device. A follow-up engine reads the answer and suggests three next questions, **each with its reason**, for example *"Follow-up: he mentioned arriving in Fall River."* The student sees why a follow-up is a good question, which is the skill being taught.
4. **The quilt.** Twelve parts of a life (childhood, family, home, journeys, school, work, love, fun, hard times, traditions, history, wisdom) fill in as topics come up, so the student can see what hasn't been asked yet. Hard-times questions are marked "ask gently".
5. **The keepsake.** The student fixes any transcription mistakes and downloads one HTML file with the person's voice, an editable transcript, chapters, pull quotes and the quilt. Click a sentence to hear it. It works offline and prints as a booklet, so the interview becomes a source the student can quote in a history essay.

A built-in demo with a fictional grandfather, "Grandpa Teo", lets a teacher or judge try every step without a microphone.

## How I made it

- **App:** React + TypeScript + Vite, a static site on GitHub Pages. A service worker keeps the app and models on the device after the first visit, so it works offline.
- **Speech-to-text:** Whisper tiny.en (8-bit ONNX) in a Web Worker, through Transformers.js and ONNX Runtime WebAssembly.
- **Understanding each answer:** people, places, years and feelings are found with `compromise` (an NLP library) plus hand-written rules that tell a place someone *left* apart from a place they *arrived in*. Each sentence is also embedded with **all-MiniLM-L6-v2** and compared with anchor sentences for the 12 themes, blended with a keyword score.
- **Choosing questions:** up to two follow-ups built from what was just said, plus one question from the uncovered theme closest to the current story. The bank has 108 hand-written questions and 13 "history you lived" prompts tied to birth decade.
- **Privacy:** both models and the WebAssembly runtime are served from the site itself, and a Content-Security-Policy (`default-src 'self'`) blocks the page from contacting any other server. Interviews are saved only in the browser (IndexedDB), with a one-click delete. There is no account and no cost.

## Evaluation

- **Automated tests:** 18 Vitest tests pass (re-run Dec 17, 2026). One checks that every question in the demo interview is one the engine actually suggests.
- **Transcription:** Whisper's timestamp mode silently dropped the last sentence of some answers, so the app now detects speech after the last timestamp and transcribes it again. On the four demo answers (synthetic speech), the final transcripts have 11 word errors in 234 words, about 5%, counting spelling differences such as harbor/harbour. About 23 seconds of speech took roughly 2 to 3 seconds to transcribe on one laptop.
- **Not yet measured with real students.** A planned classroom check: in an oral-history assignment, compare how many follow-up questions (questions about something the person just said) students ask with and without the suggestions, and ask teachers to rate the finished write-ups.

## Challenges

- **Keeping the AI private.** Running Whisper in the browser meant self-hosting the model and the WebAssembly runtime under a strict security policy. The library loaded a different runtime build than expected, and fonts inlined by the bundler broke the policy, so both had to be tracked down.
- **Asking the right follow-up.** A follow-up only makes sense if the engine knows whether a place is one the person left or one they arrived in, so hand-written rules separate the two, and every suggestion shows its reason.
- **Sensitive topics.** Some memories are painful, so hard-times questions are labeled and the consent card says any question can be skipped.

## Limits

- English only for now (Whisper tiny.en). Many grandparents are most comfortable in their first language.
- The transcription numbers come from synthetic speech; real voices, accents and background noise will do worse.
- Theme detection is a heuristic, not a trained classifier.

## Future plans

- More languages, since multilingual Whisper models can also run in the browser.
- A class mode for history teachers: a shared starter-question set for a unit and an export of the transcript and quotes for the student's write-up.
- Partner with school history classes and senior centers for a "Tell Me Again Week".

## Links

- Live app: https://aayush10shah-tech.github.io/tell-me-again/ (demo interview: https://aayush10shah-tech.github.io/tell-me-again/#demo)
- Code: https://github.com/aayush10shah-tech/tell-me-again
- Demo video: https://youtu.be/-KVLP-O_alI

**Also entered in SLAY HACKS, Arbiter Hacks V1, GenHacks and the Teens in AI Global Challenge 2027 (all on Devpost).** It was first made on Nov 29, 2026 for the CSC Winter Sparkathon 2026 and was not submitted there. ConstructEd welcomes projects made before the submission period. The build configuration and LICENSE file were adapted from PathLight, an earlier project by the same author. Grandpa Teo is fictional.

## AI statement

This project was made by Aayush Shah with the assistance of Claude Code. Claude was used to propose the idea, write the code and test features, and draft the write-up, slides and demo video.

AI inside the app: Whisper tiny.en for speech-to-text and all-MiniLM-L6-v2 for sentence embeddings, both running on the user's device. No AI API or paid service is used. The video narration and Grandpa Teo's voice are synthetic speech made with Piper TTS, using voices trained on public-domain recordings; the music and sound effects are synthesized by code.
