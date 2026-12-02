# Tell Me Again: demo video script

The finished video is `submission/TellMeAgain_Demo.mp4` (about 2:20, 1920×1080, 30 fps). It has narration, the fictional grandfather's voice, an original music bed that ducks under speech, sound effects (typewriter clicks, whooshes, quilt stitches, tape clunks) and burned-in captions. Everything is generated from code in `video/`:

- `narration.json`: the lines below
- `make_narration.py`: Piper TTS, offline (en_US-ljspeech-high for the narrator, en_US-norman-medium for Grandpa Teo)
- `make_music.py`: synthesizes the music and sound effects with numpy
- `src/Video.tsx`: the Remotion timeline (motion graphics + screen clips recorded by `submission/build/capture.mjs`)
- To rebuild: `python make_narration.py <voices dir>`, `python make_music.py 185`, then `npm run render`

**To use your own voice instead:** record each line below as a WAV named after its id (`hook.wav`, `problem.wav`, …), put the files in `video/public/audio/`, update the seconds in `video/src/durations.json` and re-render. The scenes stretch to fit the audio.

| Scene | On screen | Narration |
|---|---|---|
| Hook | Index cards are dealt onto paper, each typing out a question. Then "Many families never record the answers." | "Everyone has questions they never got to ask a grandparent. Where did you grow up? How did you two meet? What were you afraid of? Many families never record the answers. And one day, it's too late to ask." |
| Problem | "1 in 2" with the Surgeon General source. A teen dot and a grandparent dot, linked by a dashed line that stops at a "?" | "The U.S. Surgeon General calls loneliness an epidemic. About half of American adults report it. Teens and grandparents are often one phone call apart, and still don't really talk. Not because they don't want to. Because it's hard to know what to ask next." |
| Intro | The wordmark, spinning cassette reels, the quilt stitching itself together | "Tell Me Again is a free web app that helps you interview someone you love, and keeps their stories in their own voice." |
| Prepare | Screen: the prepare form being filled in, then the consent card | "Tell it who you're talking to, and roughly when they were born. Then read the consent card out loud, so they agree to be recorded, and know they can skip anything." |
| Record | Screen: Play pressed, reels spinning. Grandpa Teo's voice plays, with captions | "Press record, and they talk." (then Teo: "Lisbon was loud and beautiful…") |
| Engine | Screen: transcript appears, suggestions with reasons. Callout chips for Whisper on device, "my father", "scared" and the uncovered topic | "Whisper, a speech recognition model, writes down the words right on your device. Then the follow-up engine reads the answer. It finds the people, places, years and feelings, and suggests what to ask next, with the reason why. He mentioned his father, so it asks about his father. He said he arrived in Fall River, so it asks what surprised him there." |
| Quilt | A big animated quilt filling patch by patch, with stitch sounds | "Twelve parts of a life become a quilt. Each patch fills in as that part of the story comes up, so you can see what you haven't asked yet." |
| Keepsake | Screen: fixing "pals" to "house". Then the downloaded file opened offline, a line clicked, and Teo's voice: "Be kind first, and the rest will come." | "When you're done, fix any mistakes, and download the keepsake. One file, with their voice, the chapters and the best lines. It opens in any browser, even offline. Click a sentence, and you hear them say it." |
| Privacy | The CSP typing out on a dark code card. "Your recording → BLOCKED" | "And nothing leaves your device. No account. No server. The browser itself blocks the page from contacting anything else." |
| Close | The wordmark, the URL, "Free · open source · runs on your device" | "Tell Me Again. Ask them now. Keep their voice forever." |

**Before uploading:** watch it once with sound. Upload to YouTube as Unlisted. The burned-in captions are already correct.
