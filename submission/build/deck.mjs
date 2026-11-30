// Builds submission/TellMeAgain_Deck.pptx from the screenshots. Usage: node deck.mjs
import pptxgen from 'pptxgenjs';

const P = { paper: 'F4ECDB', card: 'FFFAF0', ink: '2A2622', ink2: '5B4F3F', blue: '25466B', blue2: '1B3350', rust: 'A8502F', rule: 'D8CBB0' };
const SERIF = 'Georgia', MONO = 'Courier New';
const S = (n) => `../screenshots/${n}.png`;

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 in
pres.title = 'Tell Me Again';
pres.author = 'Aayush Shah';

function base(slide, kicker, dark = false) {
  slide.background = { color: dark ? P.blue2 : P.paper };
  if (kicker) slide.addText(kicker.toUpperCase(), { x: 0.6, y: 0.35, w: 12, h: 0.4, fontFace: MONO, fontSize: 13, bold: true, color: P.rust, charSpacing: 3 });
  slide.addText('Tell Me Again', { x: 10.6, y: 7.0, w: 2.5, h: 0.3, fontFace: SERIF, fontSize: 10, italic: true, color: dark ? 'D9CFBB' : P.ink2, align: 'right' });
}
const title = (slide, text, opts = {}) => slide.addText(text, { x: 0.6, y: 0.75, w: 12, h: 1.2, fontFace: SERIF, fontSize: 38, bold: true, color: P.ink, valign: 'top', ...opts });
const shot = (slide, name, x, y, w, h) => {
  slide.addShape(pres.ShapeType.rect, { x: x - 0.04, y: y - 0.04, w: w + 0.08, h: h + 0.08, fill: { color: P.ink }, line: { color: P.ink } });
  slide.addImage({ path: S(name), x, y, w, h });
};

// 1. Title
let s = pres.addSlide(); base(s);
s.addText([{ text: 'Tell Me ', options: { color: P.ink } }, { text: 'Again', options: { color: P.rust, italic: true } }], { x: 0.8, y: 2.1, w: 7, h: 1.4, fontFace: SERIF, fontSize: 66, bold: true });
s.addText('Interview someone you love.\nKeep their stories in their own voice.', { x: 0.8, y: 3.5, w: 6.6, h: 1.2, fontFace: SERIF, fontSize: 22, color: P.ink2 });
s.addText('Aayush Shah · CSC Winter Sparkathon 2026\naayush10shah-tech.github.io/tell-me-again', { x: 0.8, y: 5.3, w: 7, h: 0.8, fontFace: MONO, fontSize: 13, color: P.blue });
shot(s, '09-keepsake', 7.7, 1.4, 5.0, 3.125);
s.addNotes('Hi, I\'m Aayush. This is Tell Me Again, an app that helps you interview someone you love, like a grandparent, and keeps their stories in their own voice.');

// 2. The question you never asked
s = pres.addSlide(); base(s, 'The problem');
title(s, 'Many families never record the answers.');
['Where did you grow up?', 'How did you two meet?', 'What were you afraid of?'].forEach((q, i) => {
  s.addShape(pres.ShapeType.rect, { x: 0.9 + i * 4.1, y: 2.5 + (i % 2) * 0.5, w: 3.7, h: 1.9, fill: { color: P.card }, line: { color: P.rule }, rotate: [-3, 2, -1.5][i] });
  s.addShape(pres.ShapeType.rect, { x: 0.9 + i * 4.1, y: 2.5 + (i % 2) * 0.5, w: 3.7, h: 0.09, fill: { color: P.rust }, line: { color: P.rust }, rotate: [-3, 2, -1.5][i] });
  s.addText(q, { x: 1.1 + i * 4.1, y: 2.8 + (i % 2) * 0.5, w: 3.3, h: 1.3, fontFace: SERIF, fontSize: 24, bold: true, color: P.ink, rotate: [-3, 2, -1.5][i] });
});
s.addText('And one day, it\'s too late to ask.', { x: 0.6, y: 5.6, w: 12, h: 0.7, fontFace: SERIF, fontSize: 26, italic: true, color: P.rust, align: 'center' });
s.addNotes('Everyone has questions they never got to ask a grandparent. Many families never record the answers, and one day it is too late.');

// 3. Why it matters
s = pres.addSlide(); base(s, 'Why it matters');
s.addText('1 in 2', { x: 0.6, y: 1.0, w: 6, h: 1.8, fontFace: SERIF, fontSize: 110, bold: true, color: P.blue });
s.addText('U.S. adults report measurable loneliness.', { x: 0.6, y: 2.9, w: 6.2, h: 0.8, fontFace: SERIF, fontSize: 24, color: P.ink });
s.addText('U.S. Surgeon General, "Our Epidemic of Loneliness and Isolation" (2023)', { x: 0.6, y: 3.7, w: 6.2, h: 0.5, fontFace: MONO, fontSize: 11, color: P.ink2 });
s.addText([
  { text: 'Teens and grandparents are often one phone call apart, and still don\'t really talk.', options: { breakLine: true } },
  { text: ' ', options: { breakLine: true } },
  { text: 'Not because they don\'t want to. Because it\'s hard to know what to ask next.', options: { italic: true, color: P.rust } },
], { x: 7.3, y: 1.5, w: 5.4, h: 3, fontFace: SERIF, fontSize: 24, color: P.ink, valign: 'top' });
s.addNotes('The Surgeon General calls loneliness an epidemic. Teens and grandparents are often one call apart and still don\'t really talk, because it is hard to know what to ask next.');

// 4. How it works
s = pres.addSlide(); base(s, 'How it works');
title(s, 'Prepare → consent → talk → keepsake');
[['A1', 'Prepare', 'Who are you talking to, roughly when were they born? Starter questions about their world.'], ['A2', 'Consent', 'A card you read aloud: they agree to be recorded and can skip anything.'], ['A3', 'Talk', 'Record each answer. On-device AI transcribes it and suggests the next question, with a reason.'], ['B1', 'Keep', 'One .html file: their voice, chapters, quotes. Offline. Click a line to hear it.']].forEach(([k, h, t], i) => {
  const y = 2.0 + i * 1.2;
  s.addText(k, { x: 0.8, y, w: 0.9, h: 0.9, fontFace: MONO, fontSize: 22, bold: true, color: P.rust });
  s.addText([{ text: h + '  ', options: { bold: true, color: P.ink } }, { text: t, options: { color: P.ink2 } }], { x: 1.7, y, w: 5.6, h: 1.0, fontFace: SERIF, fontSize: 17, valign: 'top' });
});
shot(s, '13-mobile-home', 8.4, 1.7, 2.1, 4.55);
shot(s, '14-mobile-interview', 10.75, 1.7, 2.1, 4.55);
s.addNotes('Four steps. Prepare, read the consent card, talk, and download the keepsake. It works on a phone, because the teen holds the phone during the interview.');

// 5. Follow-up engine
s = pres.addSlide(); base(s, 'The follow-up engine');
title(s, 'Every suggestion says why.');
shot(s, '07-suggestions', 0.6, 1.8, 7.6, 4.75);
s.addText([
  { text: '"he mentioned arriving in Fall River"', options: { breakLine: true, color: P.blue } },
  { text: '→ What surprised you most when you first arrived?', options: { breakLine: true } },
  { text: ' ', options: { breakLine: true } },
  { text: '"he mentioned Antonio"', options: { breakLine: true, color: P.blue } },
  { text: '→ What was Antonio like?', options: { breakLine: true } },
  { text: ' ', options: { breakLine: true } },
  { text: '"he was about 19 in 1964"', options: { breakLine: true, color: P.blue } },
  { text: '→ What music were young people going crazy for?', options: {} },
], { x: 8.6, y: 1.9, w: 4.4, h: 4.6, fontFace: SERIF, fontSize: 16, color: P.ink, valign: 'top' });
s.addNotes('After each answer it suggests three questions: follow-ups built from names, places, years and feelings he just said, plus one that opens a part of his life we have not covered. Every suggestion shows its reason, so the person asking stays in control.');

// 6. How the AI works
s = pres.addSlide(); base(s, 'How the AI works, all on the device');
title(s, 'Speech → meaning → the next question');
[['Whisper tiny.en', 'speech → text + timestamps\n~23 s of audio in ~3 s'], ['Entities', 'people, family, places\n(left vs. arrived), years, feelings'], ['MiniLM embeddings', 'each sentence vs. 12 life themes\n+ keyword score'], ['Follow-up engine', '2 follow-ups + 1 uncovered theme\n108 questions, 13 lived-history']].forEach(([h, t], i) => {
  const x = 0.6 + i * 3.15;
  s.addShape(pres.ShapeType.roundRect, { x, y: 2.4, w: 2.85, h: 2.4, fill: { color: i === 3 ? P.blue : P.card }, line: { color: P.ink, width: 1.5 }, rectRadius: 0.08 });
  s.addText(h, { x: x + 0.15, y: 2.55, w: 2.55, h: 0.6, fontFace: SERIF, fontSize: 19, bold: true, color: i === 3 ? P.card : P.ink });
  s.addText(t, { x: x + 0.15, y: 3.2, w: 2.55, h: 1.4, fontFace: MONO, fontSize: 12, color: i === 3 ? 'E9DFC8' : P.ink2, valign: 'top' });
  if (i < 3) s.addText('→', { x: x + 2.83, y: 3.2, w: 0.35, h: 0.6, fontFace: SERIF, fontSize: 24, color: P.rust });
});
s.addText('Transformers.js + ONNX Runtime WebAssembly in a Web Worker · models self-hosted · no API, no cost', { x: 0.6, y: 5.4, w: 12, h: 0.5, fontFace: MONO, fontSize: 13, color: P.blue, align: 'center' });
s.addNotes('Whisper turns speech into text on the device. The engine finds entities and uses a sentence-embedding model to see which of 12 life themes the answer touched. Then it builds follow-ups and picks one uncovered theme. No API and no cost.');

// 7. The quilt
s = pres.addSlide(); base(s, 'The quilt');
title(s, 'Twelve parts of a life, filling in as you talk.');
shot(s, '08-quilt-chapters', 0.6, 1.9, 7.2, 4.5);
s.addText('Childhood · Family · Home · Journeys · School · Work · Love · Fun · Hard times · Traditions · History · Wisdom\n\nA patch fills with fabric as its topic comes up, so you can see what you haven\'t asked yet. Hard-times questions are labeled "ask gently".', { x: 8.2, y: 2.0, w: 4.6, h: 4.2, fontFace: SERIF, fontSize: 17, color: P.ink, valign: 'top' });
s.addNotes('The quilt shows coverage. It makes the interview feel like making something together, and it becomes the cover of the keepsake.');

// 8. Keepsake
s = pres.addSlide(); base(s, 'The keepsake');
title(s, 'One file. Their voice. Forever.');
shot(s, '11-keepsake-file', 0.6, 1.9, 7.2, 4.5);
s.addText('• Opens in any browser, even offline\n• Click a sentence → hear them say it\n• Chapters, pull quotes, quilt cover\n• Fix transcription mistakes first\n• Prints as a booklet', { x: 8.2, y: 2.0, w: 4.6, h: 4.0, fontFace: SERIF, fontSize: 19, color: P.ink, valign: 'top', paraSpaceAfter: 8 });
s.addNotes('At the end you download one HTML file with their voice and the transcript. It will still open in twenty years, with no app and no account. Click any sentence and you hear them say it.');

// 9. Privacy
s = pres.addSlide(); base(s, 'Private by design', true);
s.addText('Nothing leaves the device.', { x: 0.6, y: 0.75, w: 12, h: 1, fontFace: SERIF, fontSize: 38, bold: true, color: P.card });
s.addText("default-src 'self';\nscript-src 'self' 'wasm-unsafe-eval';\nconnect-src 'self' blob: data:;\nmedia-src 'self' blob: data:;\nobject-src 'none'; form-action 'none'", { x: 0.6, y: 2.0, w: 6.6, h: 3.2, fontFace: MONO, fontSize: 16, color: 'FBF4E4', fill: { color: '101D2E' }, valign: 'top', margin: 18 });
s.addText('• The browser blocks requests to any other server\n• Models + runtime served from the same site\n• Saved only in this browser, one-click delete\n• No account, no analytics, no cost\n• Demo grandfather is fictional', { x: 7.6, y: 2.0, w: 5.2, h: 3.4, fontFace: SERIF, fontSize: 19, color: 'E9DFC8', valign: 'top', paraSpaceAfter: 8 });
s.addNotes('Privacy is enforced by the browser, not just promised. The security policy blocks any request to another server, the models are self-hosted, and you can delete everything with one button.');

// 10. Next + thanks
s = pres.addSlide(); base(s, "What's next");
title(s, 'Ask them now. Keep their voice forever.');
s.addText('• More languages: many grandparents prefer their first language\n• Photos in chapters; a family quilt across many interviews\n• "Tell Me Again Week" with history classes and senior centers', { x: 0.6, y: 2.0, w: 7.4, h: 2.6, fontFace: SERIF, fontSize: 20, color: P.ink, valign: 'top', paraSpaceAfter: 10 });
s.addText('Try it:\naayush10shah-tech.github.io/tell-me-again\n\nCode (MIT):\ngithub.com/aayush10shah-tech/tell-me-again', { x: 8.3, y: 2.0, w: 4.6, h: 2.6, fontFace: MONO, fontSize: 14, color: P.blue, valign: 'top' });
s.addText('Thank you!', { x: 0.6, y: 5.5, w: 12, h: 0.8, fontFace: SERIF, fontSize: 32, italic: true, color: P.rust });
s.addNotes('Next: more languages, photos and family quilts, and running Tell Me Again weeks with schools and senior centers. Thank you, and I am happy to take questions.');

await pres.writeFile({ fileName: '../TellMeAgain_Deck.pptx' });
console.log('deck written');
