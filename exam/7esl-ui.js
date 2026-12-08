/* 7ESLモック (出典：7ESL) — Writing / Speaking sections for 7esl sessions.
Reading/Listening are handled by the main exam engine; this module only
appends the self-check Writing and Speaking blocks for sessions whose
source is '7esl'. Reveal buttons are independent of the submit button. */
(function () {
"use strict";
function el(tag, cls, text) {
var e = document.createElement(tag);
if (cls) e.className = cls;
if (text!= null) e.textContent = text;
return e;
}
function words(t) {
var m = t.trim().match(/\S+/g);
return t.trim()? m.length: 0;
}
function curSession() {
try {
var g = document.getElementById('gradeSel').value;
var s = document.getElementById('sessionSel').value;
return (window.DATA_BY_GRADE[g] || {})[s] || null;
} catch (e) { return null;}
}
function revealBtn(label, target) {
var b = document.createElement('button');
b.type = 'button';
b.className = 'sub reveal-btn';
b.textContent = label;
b.addEventListener('click', function () {
var open = target.style.display === 'block';
target.style.display = open? 'none': 'block';
b.textContent = open? label: '閉じる';
});
return b;
}
function buildWriting(d, area) {
if (!d.writing7 ||!d.writing7.length) return;
var h = el('h2', 'sec', 'ライティング（7ESLモック・自己チェック）');
// Insert before the listening heading so paper order stays R → W → L.
var lh = null;
area.querySelectorAll('h2.sec').forEach(function (x) {
if (x.textContent.indexOf('リスニング') >= 0) lh = x;
});
var frag = document.createDocumentFragment();
frag.appendChild(h);
d.writing7.forEach(function (t, ti) {
var card = el('div', 'card');
card.appendChild(el('h3', 'sub', t.title));
if (t.note) card.appendChild(el('p', 'note', t.note));
if (t.prompt) card.appendChild(el('div', 'prompt', t.prompt));
if (t.givenStart) card.appendChild(el('p', 'note', '書き出し（用意されています）: ' + t.givenStart));
var ta = document.createElement('textarea');
ta.placeholder = '英語で書いてください';
var wc = el('div', 'wc', '0 words');
ta.addEventListener('input', function () {
wc.textContent = words(ta.value) + ' words' + (t.range? '（目安 ' + t.range + '）': '');
});
card.appendChild(ta);
card.appendChild(wc);
if (t.givenEnd) card.appendChild(el('p', 'note', '結び（用意されています）: ' + t.givenEnd));
var box = el('div', 'model');
box.appendChild(el('div', 'wt', '満点の解答例'));
box.appendChild(el('div', 'st', t.model || ''));
(t.samples || []).forEach(function (s) {
var sb = el('div', 'sample');
sb.appendChild(el('div', 'ss', s.label + (s.score? ' — ' + s.score: '')));
sb.appendChild(el('div', 'st', s.text || ''));
if (s.subs) sb.appendChild(el('div', 'rr-line', s.subs));
if (s.why) sb.appendChild(el('div', 'rr-line', '解説: ' + s.why));
box.appendChild(sb);
});
card.appendChild(revealBtn('解答例とサンプルを見る', box));
card.appendChild(box);
frag.appendChild(card);
});
if (lh) area.insertBefore(frag, lh); else area.appendChild(frag);
}
function buildSpeaking(d, area) {
var sp = d.speaking7;
if (!sp ||!sp.items ||!sp.items.length) return;
area.appendChild(el('h2', 'sec', 'スピーキング（7ESLモック・自己チェック）'));
var card = el('div', 'card');
if (sp.title) card.appendChild(el('h3', 'sub', sp.title));
if (sp.instructions) card.appendChild(el('p', 'note', sp.instructions));
if (sp.passage) {
card.appendChild(el('h3', 'sub', sp.passageTitle? 'カード: ' + sp.passageTitle: 'カードの文章'));
card.appendChild(el('div', 'prompt', sp.passage));
}
if (sp.picture) card.appendChild(el('p', 'note', '' + sp.picture));
sp.items.forEach(function (it) {
var wrap = el('div', 'spk-item');
wrap.appendChild(el('h3', 'sub', it.label));
wrap.appendChild(el('div', 'stem', it.q || ''));
if (it.audio) {
var au = document.createElement('audio');
au.controls = true;
au.preload = 'none';
au.src = it.audio;
if (window.EikenRate) EikenRate.applyTo(au);
wrap.appendChild(au);
}
var box = el('div', 'model');
box.appendChild(el('div', 'wt', '解答例'));
box.appendChild(el('div', 'st', it.model || ''));
(it.also || []).forEach(function (a) {
box.appendChild(el('div', 'rr-line', 'ほかの答え方: ' + a));
});
wrap.appendChild(revealBtn('解答例を見る', box));
wrap.appendChild(box);
card.appendChild(wrap);
});
area.appendChild(card);
}
function render() {
var d = curSession();
if (!d || d.source!== '7esl') return;
var area = document.getElementById('examArea');
if (!area || area.querySelector('.spk-item') || area.querySelector('[data-esl7]')) return;
var marker = el('div'); marker.setAttribute('data-esl7', '1'); marker.style.display = 'none';
area.appendChild(marker);
buildWriting(d, area);
buildSpeaking(d, area);
}
document.getElementById('gradeSel').addEventListener('change', function () { setTimeout(render, 0);});
document.getElementById('sessionSel').addEventListener('change', function () { setTimeout(render, 0);});
document.getElementById('clearBtn').addEventListener('click', function () { setTimeout(render, 0);});
document.getElementById('sessionCards').addEventListener('click', function () { setTimeout(render, 0);});
render();
})();
