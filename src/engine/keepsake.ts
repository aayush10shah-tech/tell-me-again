// Builds the keepsake: one self-contained HTML file with the audio, the transcript and the quilt.
// It needs no internet and no app; any browser can open it. Click a line to hear it.
import type { Coverage, Profile, Turn } from './engine';
import { chapterTitle, possessive, pullQuotes, splitSentences } from './engine';
import { quiltSvg } from './quilt';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface KeepsakeInput {
  profile: Profile;
  turns: Turn[];
  coverage: Coverage;
  audio: Record<string, string>; // turn id -> data: URI
  date: string;
}

/** Start time (seconds) for each sentence. A Whisper segment can hold several sentences, so the time is
 *  interpolated inside the segment by character position. This also copes with edited transcripts. */
export function sentenceTimes(turn: Turn): { text: string; t: number }[] {
  const sentences = splitSentences(turn.transcript);
  const segs = turn.chunks.length ? turn.chunks : [{ text: turn.transcript, start: 0, end: turn.durationSec }];
  const segChars = segs.reduce((n, c) => n + c.text.length + 1, 0) || 1;
  const scale = segChars / (sentences.reduce((n, x) => n + x.length + 1, 0) || 1);
  let pos = 0;
  return sentences.map((text) => {
    let left = pos * scale;
    pos += text.length + 1;
    for (const c of segs) {
      const len = c.text.length + 1;
      if (left < len) return { text, t: c.start + (left / len) * (c.end - c.start) };
      left -= len;
    }
    return { text, t: segs[segs.length - 1].start };
  });
}

export function buildKeepsake({ profile, turns, coverage, audio, date }: KeepsakeInput): string {
  const quotes = pullQuotes(turns);
  const chapters = turns.map((t, i) => {
    const src = audio[t.id];
    const lines = sentenceTimes(t).map((s) => `<span class="line" data-t="${s.t.toFixed(1)}" tabindex="0">${esc(s.text)}</span>`).join(' ');
    return `<section class="chapter" id="c${i + 1}">
<p class="num">Chapter ${i + 1} · ${esc(chapterTitle(t))}</p>
<h2>${esc(t.question)}</h2>
${src ? `<audio controls preload="metadata" src="${src}"></audio>` : ''}
<p class="answer">${lines}</p>
</section>`;
  }).join('\n');
  const who = esc(profile.name);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${who}, in ${possessive(profile)} own words</title>
<style>
:root{--paper:#f7f0e1;--ink:#2a2622;--blue:#25466b;--rust:#a8502f;--rule:#d8cbb0}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:18px/1.65 Literata,Georgia,serif}
main{max-width:680px;margin:0 auto;padding:48px 20px 80px}
.cover{text-align:center;border-bottom:2px solid var(--ink);padding-bottom:28px;margin-bottom:28px}
.cover h1{font-size:clamp(30px,6vw,46px);line-height:1.1;margin:.2em 0}.cover .sub{font-family:'Courier Prime',Courier,monospace;font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:var(--rust)}
.cover svg{width:100%;max-width:420px;margin:22px auto 0;display:block}
.quotes{margin:0 0 32px;padding:0;list-style:none}.quotes li{border-left:3px solid var(--rust);padding:4px 0 4px 16px;margin:14px 0;font-style:italic;font-size:20px}
.toc{font-family:'Courier Prime',Courier,monospace;font-size:14px;columns:2;margin-bottom:28px}.toc a{color:var(--blue)}
.chapter{border-top:1px dashed var(--rule);padding-top:22px;margin-top:26px}
.num{font-family:'Courier Prime',Courier,monospace;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--rust);margin:0}
h2{font-size:22px;line-height:1.3;margin:.3em 0 .6em;color:var(--blue);font-style:italic;font-weight:600}
audio{width:100%;margin:4px 0 10px}
.line{cursor:pointer;border-radius:3px;transition:background .2s}.line:hover,.line:focus{background:#ecdcb8;outline:none}.line.on{background:#e9c98f}
footer{margin-top:48px;font-family:'Courier Prime',Courier,monospace;font-size:13px;color:#6e6455;border-top:2px solid var(--ink);padding-top:14px}
@media print{audio,.hint{display:none}.chapter{break-inside:avoid-page}body{background:#fff}}
</style></head><body><main>
<header class="cover"><p class="sub">${esc(date)} · recorded by ${esc(profile.interviewer || 'family')}</p>
<h1>${who}, in ${possessive(profile)} own words</h1>
${quiltSvg(coverage, { idPrefix: 'k', title: 'The topics this conversation covered' })}
</header>
${quotes.length ? `<ul class="quotes">${quotes.map((q) => `<li>“${esc(q.text)}”</li>`).join('')}</ul>` : ''}
<nav class="toc">${turns.map((t, i) => `<div><a href="#c${i + 1}">${i + 1}. ${esc(chapterTitle(t))}</a></div>`).join('')}</nav>
<p class="hint"><em>Tip: click any sentence to hear it.</em></p>
${chapters}
<footer>Made with Tell Me Again, on one device. Nothing was uploaded. Transcripts were made by a speech-recognition model and may contain mistakes.</footer>
</main>
<script>
document.querySelectorAll('.chapter').forEach(function(c){var a=c.querySelector('audio');if(!a)return;var ls=c.querySelectorAll('.line');
ls.forEach(function(l){function go(){a.currentTime=parseFloat(l.dataset.t);a.play()}l.addEventListener('click',go);l.addEventListener('keydown',function(e){if(e.key==='Enter')go()})});
a.addEventListener('timeupdate',function(){var cur=null;ls.forEach(function(l){if(parseFloat(l.dataset.t)<=a.currentTime+.05)cur=l});ls.forEach(function(l){l.classList.toggle('on',l===cur&&!a.paused)})})});
</script></body></html>`;
}
