# Q&A prep: likely judge questions

**What is the AI actually doing?**
There are two models, both running in the browser. Whisper tiny.en turns speech into text with timestamps. all-MiniLM-L6-v2 turns each sentence into a vector, which I compare with anchor sentences for 12 life themes to see what the story is about. On top of that is my own follow-up engine. It extracts names, family members, places, years and feelings, builds follow-up questions from them, and picks one question from the uncovered theme closest to the current story.

**Why not use ChatGPT or another API to write the questions?**
Three reasons. First, privacy: an interview with a grandparent is personal, and with an API the audio or transcript would leave the device. Second, cost: free means anyone can use it. Third, control: template follow-ups built from what was actually said are predictable, and every one shows its reason, so it never invents something the person didn't say.

**How do you know nothing is uploaded?**
The site ships a Content-Security-Policy with `default-src 'self'` and no outside `connect-src`. The browser itself refuses any request to another server. The models and the WebAssembly runtime are served from the same site. You can open DevTools during an interview and watch the network tab: nothing goes to another site.

**How accurate is the transcription?**
Whisper tiny.en is the smallest English model, chosen so it loads fast on a phone. In the demo it gets almost every word, but it wrote "quite" instead of "quiet" once. That's why the keepsake screen lets you fix the transcript before downloading. Names and unusual places are the most common mistakes.

**How fast is it?**
About 23 seconds of speech is transcribed in about 2.4 seconds on a laptop, on one CPU thread. The first visit downloads about 90 MB of model files. After that they're cached and the app works offline.

**What about sensitive topics like grief or war?**
Hard-times questions are only suggested when that theme is still uncovered, and they are labeled "ask gently, it is fine to skip". The consent card, read aloud at the start, says they can skip any question and stop at any time.

**Is the grandfather in the demo real?**
No. Grandpa Teo is fictional. I wrote his answers and voiced them with Piper, an open-source text-to-speech model. No real person's data is in the app, the demo or the video.

**How does this fit the theme?**
It connects generations and turns a conversation into something the whole family can share and keep. The app is designed to get people talking face to face, not to replace that.

**What did you build vs. use?**
I used open-source models and libraries (credited in the README). I built the app, the follow-up engine and its rules, the 108-question bank and the decade prompts, the quilt, the keepsake generator, the privacy setup, the tests, and the video and deck pipelines. I used an AI coding assistant during development and disclosed it.

**What would you do next?**
More languages first, since many grandparents prefer their first language. Then photos per chapter, family quilts with many interviews, and partnerships with school history classes and senior centers.

### Numbers to remember
- 12 themes, 108 questions, 13 lived-history prompts
- 23 s of speech in about 2.4 s
- about 90 MB of models on the first visit, then offline
- 14 automated tests
- $0, no account, nothing uploaded
