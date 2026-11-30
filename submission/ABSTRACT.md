# Tell Me Again: interview someone you love, keep their voice

Most families never record their grandparents' stories, and once a grandparent is gone it is too late to ask. The U.S. Surgeon General's 2023 advisory calls loneliness an epidemic, reported by about half of U.S. adults. Teens and grandparents are often one phone call apart and still don't really talk, because it is hard to know what to ask next.

Tell Me Again is a free web app that helps a teenager interview a grandparent or older relative. It starts with a consent card the teen reads aloud. During the interview, each answer is recorded and transcribed by Whisper, a speech-recognition model that runs entirely on the user's device. A follow-up engine then reads the transcript. It finds the people, places, years and feelings mentioned, and uses sentence embeddings (all-MiniLM-L6-v2) to detect which of 12 life themes the story touched. It suggests three next questions, each with its reason, such as "he mentioned arriving in Fall River". A quilt of the 12 themes fills in as topics are covered, showing what is still unasked.

At the end the family gets a keepsake: one HTML file with the person's voice, an editable transcript, chapters, pull quotes and the quilt. It opens offline in any browser, plays the audio when you click a sentence, and prints as a booklet.

Nothing leaves the device. The models are self-hosted, a Content-Security-Policy blocks all outside requests, and recordings stay in the browser until the user deletes them. There is no account and no cost. A fictional demo interview lets anyone try it without a microphone.
