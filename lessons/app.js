'use strict';
/* Kids lessons app — Stage 0 (70) + Stage 1 (40) + Stage 2 (100) = 210 lessons. Japanese UI.
   Progress is written to localStorage under PROGRESS_KEY and read by parent.html.
   Legacy prototype records (numeric keys 1-5) are migrated to 's0-N' keys on load. */
const $ = (sel, el) => (el || document).querySelector(sel);
const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));

function slugify(w) { const ov = window.SLUG_OVERRIDES || {}; if (ov[String(w)]) return ov[String(w)]; if (ov[String(w).toLowerCase()]) return ov[String(w).toLowerCase()]; return String(w).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
function wordAudio(w) { return 'audio/word-' + slugify(w) + '.mp3'; }
function wordImage(w) { return 'images/' + slugify(w) + '.jpg'; }

function loadProgress() {
  let p;
  try { p = JSON.parse(localStorage.getItem(window.PROGRESS_KEY)) || { lessons: {} }; }
  catch (e) { p = { lessons: {} }; }
  if (!p.lessons) p.lessons = {};
  // migrate legacy prototype keys ("1".."5") -> "s0-1".."s0-5"
  Object.keys(p.lessons).forEach(k => {
    if (/^\d+$/.test(k)) { p.lessons['s0-' + k] = p.lessons[k]; delete p.lessons[k]; }
  });
  return p;
}
function saveProgress(p) {
  try { localStorage.setItem(window.PROGRESS_KEY, JSON.stringify(p)); } catch (e) { /* storage unavailable */ }
}
let currentAudio = null;
function stopAudio() {
  if (currentAudio) { try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {} currentAudio = null; }
}
function play(src) {
  stopAudio();
  const a = new Audio(src);
  if (window.EikenRate) EikenRate.applyTo(a);
  currentAudio = a;
  a.addEventListener('ended', () => { if (currentAudio === a) currentAudio = null; });
  const p = a.play(); if (p && p.catch) p.catch(() => {});
  return a;
}
function shuffleDeterministic(arr, seed) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = (seed * (i + 7)) % (i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function globalIndex(L) { return window.LESSONS.indexOf(L); }
function isDone(prog, L) { return !!((prog.lessons[L.key] || {}).done); }
function isUnlocked(prog, L) {
  // Unlocking is sequential WITHIN a stage only (user decision 2026-12-03):
  // the first lesson of every stage is always open; stages never block each other.
  const sl = stageLessons(L.stage);
  const i = sl.indexOf(L);
  return i <= 0 || isDone(prog, sl[i - 1]);
}
function stageLessons(stage) { return window.LESSONS.filter(L => L.stage === stage); }
function stageComplete(prog, stage) { return stageLessons(stage).every(L => isDone(prog, L)); }

/* ---------- Home ---------- */
let homeStage = null; // currently displayed stage tab
function defaultHomeStage(prog) {
  for (const m of window.STAGE_META) if (!stageComplete(prog, m.stage)) return m.stage;
  return window.STAGE_META[window.STAGE_META.length - 1].stage;
}
function renderHome() {
  const prog = loadProgress();
  const home = $('#home'), runner = $('#runner');
  home.style.display = ''; runner.style.display = 'none';
  if (homeStage === null) homeStage = defaultHomeStage(prog);
  // stage tabs
  const tabs = $('#stage-tabs'); tabs.innerHTML = '';
  window.STAGE_META.forEach(m => {
    // All stage tabs are always open (user decision 2026-12-03): learners may
    // start any grade without finishing the previous stage.
    const doneN = stageLessons(m.stage).filter(L => isDone(prog, L)).length;
    const b = document.createElement('button');
    b.className = 'stage-tab' + (m.stage === homeStage ? ' active' : '');
    b.innerHTML = m.sub + '<span class="st-sub">' + m.nameJp + '</span>' +
      '<span class="st-prog">' + doneN + ' / ' + stageLessons(m.stage).length + ' クリア</span>';
    b.addEventListener('click', () => { homeStage = m.stage; renderHome(); });
    tabs.appendChild(b);
  });
  const meta = window.STAGE_META[homeStage];
  const sLessons = stageLessons(homeStage);
  const doneCount = sLessons.filter(L => isDone(prog, L)).length;
  $('#home-progress').textContent = meta.sub + '（' + meta.nameJp + '）： クリアした レッスン ' + doneCount + ' / ' + sLessons.length +
    '　｜　全部で ' + window.LESSONS.filter(L => isDone(prog, L)).length + ' / ' + window.LESSONS.length;
  // week groups
  const list = $('#lesson-list'); list.innerHTML = '';
  const weeks = {};
  sLessons.forEach(L => { (weeks[L.week] = weeks[L.week] || []).push(L); });
  Object.keys(weeks).sort((a, b) => a - b).forEach(wk => {
    const h = document.createElement('div'); h.className = 'week-head';
    h.textContent = '第' + wk + '週（レッスン' + weeks[wk][0].num + '〜' + weeks[wk][weeks[wk].length - 1].num + '）';
    list.appendChild(h);
    weeks[wk].forEach(L => {
      const rec = prog.lessons[L.key];
      const unlocked = isUnlocked(prog, L);
      const card = document.createElement('div');
      card.className = 'lesson-card' + (rec && rec.done ? ' done' : '') + (!unlocked ? ' locked' : '');
      const stars = rec && rec.done ? '★'.repeat(rec.stars || 0) + '☆'.repeat(5 - (rec.stars || 0)) : '';
      card.innerHTML = '<div class="lc-day">' + L.dayJp + '</div>' +
        '<div class="lc-title">レッスン' + L.num + '：' + L.topicJp + '</div>' +
        '<div class="lc-sub">' + L.topicEn + ' ／ <ruby>単語<rt>たんご</rt></ruby> ' + L.words.length + '個</div>' +
        '<div class="lc-stars">' + (rec && rec.done ? stars + ' クリア！' : (!unlocked ? '🔒 <ruby>前<rt>まえ</rt></ruby>のレッスンを<ruby>終<rt>お</rt></ruby>わらせよう' : '<ruby>始<rt>はじ</rt></ruby>めよう！')) + '</div>';
      if (unlocked) card.addEventListener('click', () => startLesson(L.key));
      list.appendChild(card);
    });
  });
}

/* ---------- Lesson runner ---------- */
let cur = null; // {lesson, part, scores:{p1..p5:{c,t}}, startedAt, timerInt, speakingSelf, partsDone}

function goHome() {
  stopAudio();
  if (cur && cur.timerInt) clearInterval(cur.timerInt);
  cur = null;
  renderHome();
  window.scrollTo(0, 0);
}
function startLesson(key) {
  const L = window.LESSONS.find(x => x.key === key);
  cur = { lesson: L, part: 0, scores: { p1: { c: 0, t: 0 }, p2: { c: 0, t: 0 }, p3: { c: 0, t: 0 }, p4: { c: 0, t: 0 }, p5: { c: 0, t: 0 } },
          startedAt: Date.now(), speakingSelf: null, partsDone: [false, false, false, false, false] };
  homeStage = L.stage;
  $('#home').style.display = 'none';
  const runner = $('#runner'); runner.style.display = '';
  $('#lesson-title').textContent = window.STAGE_META[L.stage].nameJp + ' レッスン' + L.num + '：' + L.topicJp;
  clearInterval(cur.timerInt);
  cur.timerInt = setInterval(updateTimer, 1000);
  renderPart();
}
function updateTimer() {
  if (!cur) return;
  const s = Math.floor((Date.now() - cur.startedAt) / 1000);
  const el = $('#timer'); if (el) el.textContent = '⏱ ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') +
    '（目安 ' + window.STAGE_META[cur.lesson.stage].minutes[cur.part] + '分）';
}
function partHeader() {
  const meta = window.STAGE_META[cur.lesson.stage];
  const names = (meta && meta.partNames) || ['① ウォームアップ', '② 単語と音', '③ リスニング', '④ リーディングと文型', '⑤ スピーキングと チェック'];
  return '<div class="part-head"><div class="part-name">' + names[cur.part] + '</div>' +
    '<div class="part-dots">' +
    [0, 1, 2, 3, 4].map(i => '<span class="dot' + (i < cur.part || cur.partsDone[i] ? ' on' : '') + (i === cur.part ? ' now' : '') + '"></span>').join('') + '</div>' +
    '<div id="timer" class="timer"></div></div>';
}
function nextButton(label) {
  return '<div class="nav-row"><button class="part-back-btn" id="back-btn" type="button">◀ ' + rubyWrap('戻る') + '</button>' +
    '<button class="big-btn next-btn" id="next-btn">' + rubyWrap(label || '次へ ▶') + '</button></div>' +
    '<div class="gate-hint" id="gate-hint"></div>';
}
/* Part gate: every scored activity in the part registers with gateAdd() and
   reports completion with gateDone(). Next stays locked until all are done. */
function gateAdd() { if (cur && cur.gate) { cur.gate.total++; refreshGate(); } }
function gateDone() { if (cur && cur.gate) { cur.gate.done++; refreshGate(); } }
function gateLeft() { return cur && cur.gate ? cur.gate.total - cur.gate.done : 0; }
function refreshGate() {
  const btn = document.getElementById('next-btn'); if (!btn || !cur) return;
  const hint = document.getElementById('gate-hint');
  const left = gateLeft();
  if (left > 0) {
    btn.disabled = true; btn.classList.add('gated');
    if (hint) hint.textContent = cur.lesson.stage <= 2
      ? 'あと ' + left + 'こ！ ぜんぶ せいかいすると、つぎへ いけるよ'
      : 'あと ' + left + 'つ！ 全部 正しく 答えると 次へ 進めるよ';
  } else {
    btn.disabled = false; btn.classList.remove('gated');
    if (hint) hint.textContent = cur.gate && cur.gate.total > 0 ? '全部 出来た！ 次へ 行こう 🎉' : '';
  }
}
function goBack() {
  stopAudio();
  if (cur.part === 0) { goHome(); return; }
  cur.part--;
  cur.partsDone[cur.part] = false;
  cur.scores['p' + (cur.part + 1)] = { c: 0, t: 0 };
  renderPart();
}
function bindNext(fn) {
  $('#next-btn').addEventListener('click', () => { if (gateLeft() > 0) { refreshGate(); return; } cur.partsDone[cur.part] = true; fn ? fn() : advance(); });
  const backBtn = $('#back-btn');
  if (backBtn) backBtn.addEventListener('click', goBack);
}
function advance() {
  if (cur.part < 4) { cur.part++; renderPart(); }
  else finishLesson();
}
function renderPart() {
  stopAudio();
  updateTimer();
  cur.gate = { total: 0, done: 0 };
  const body = $('#part-body');
  body.innerHTML = partHeader();
  [renderWarmup, renderVocab, renderListening, renderReading, renderSpeaking][cur.part](body);
  refreshGate();
  window.scrollTo(0, 0);
}

/* Auto-graded MCQ: the first click scores (c/t). A wrong pick is disabled and
   the learner retries until the correct one is chosen — the part gate opens
   only when every question in the part has been answered correctly. */
function mcq(container, opts) {
  const wrap = document.createElement('div'); wrap.className = 'mcq';
  let answered = false, locked = false;
  gateAdd();
  // Shuffle option order on every render (user request 2026-12-14): entering
  // or redoing a lesson gives a fresh order, so the correct answer is not
  // memorised by position. Order stays fixed while answering this question.
  const order = opts.options.map((op, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = order[i]; order[i] = order[j]; order[j] = t;
  }
  order.forEach(i => {
    const op = opts.options[i];
    const b = document.createElement('button'); b.className = 'opt-btn';
    if (op.img) { const im = document.createElement('img'); im.src = op.img; im.alt = op.label || ''; b.appendChild(im); }
    if (op.label) { const sp = document.createElement('span'); sp.textContent = op.label; b.appendChild(sp); }
    b.addEventListener('click', () => {
      if (locked || b.disabled) return;
      const sc = cur.scores[opts.scoreKey];
      if (!answered) { answered = true; sc.t++; if (i === opts.answer) sc.c++; }
      if (i === opts.answer) {
        locked = true;
        b.classList.add('correct');
        Array.from(wrap.children).forEach(x => x.disabled = true);
        gateDone();
        if (opts.onDone) opts.onDone(true);
      } else {
        b.classList.add('wrong'); b.disabled = true;
      }
    });
    wrap.appendChild(b);
  });
  container.appendChild(wrap);
  return wrap;
}
function playBtn(src, label) {
  const b = document.createElement('button'); b.className = 'play-btn'; b.textContent = label || '🔊 聞く';
  b.addEventListener('click', () => play(src));
  return b;
}
const RUBY_MAP = [['思い出そう', 'おもいだそう'], ['新しい', 'あたらしい'], ['並び替え', 'ならびかえ'], ['終わり', 'おわり'], ['挨拶', 'あいさつ'], ['単語', 'たんご'], ['問題', 'もんだい'], ['本物', 'ほんもの'], ['試験', 'しけん'], ['練習', 'れんしゅう'], ['文型', 'ぶんけい'], ['楽しい', 'たのしい'], ['真似', 'まね'], ['言葉', 'ことば'], ['聞いて', 'きいて'], ['選ぼう', 'えらぼう'], ['読んで', 'よんで'], ['答えよう', 'こたえよう'], ['作ろう', 'つくろう'], ['星', 'ほし'], ['見る', 'みる'], ['音', 'おと'], ['絵', 'え'], ['前', 'まえ'], ['次', 'つぎ'], ['戻る', 'もどる']];
function rubyWrap(s) {
  if (!(typeof cur !== 'undefined' && cur && cur.lesson && cur.lesson.stage <= 2)) return s;
  RUBY_MAP.forEach(function (pair) { s = s.split(pair[0]).join('<ruby>' + pair[0] + '<rt>' + pair[1] + '</rt></ruby>'); });
  return s;
}
function sectionTitle(t) { const d = document.createElement('div'); d.className = 'sec-title'; d.innerHTML = rubyWrap(t); return d; }

/* Part 1 — Warm-up / spaced review (+1 / +3 / +7 / +14 lessons back) */
function renderWarmup(body) {
  const L = cur.lesson;
  if (L.warmup && L.warmup.type === 'hello') {
    body.appendChild(sectionTitle('挨拶を聞こう！'));
    const p = document.createElement('p'); p.className = 'lead'; p.textContent = '先生の挨拶を聞いて、答えを選ぼう。'; body.appendChild(p);
    body.appendChild(playBtn(L.warmup.audio, '🔊 あいさつを きく'));
    const q = document.createElement('div'); q.className = 'q-text'; q.textContent = L.warmup.question.q; body.appendChild(q);
    mcq(body, { options: L.warmup.question.options.map(o => ({ label: o })), answer: L.warmup.question.answer, scoreKey: 'p1' });
  } else {
    body.appendChild(sectionTitle('思い出そう！（前のレッスンの単語）'));
    const gidx = globalIndex(L);
    const prev = window.LESSONS.slice(0, gidx);
    const picks = [];
    [1, 3, 7, 14].forEach(d => {
      const src = prev[prev.length - d];
      if (src) picks.push(src.words[(gidx + d) % src.words.length].w);
    });
    if (picks.length < 2) { // very early lessons: fall back to any previous words
      const pool = []; prev.forEach(pl => pl.words.forEach(w => pool.push(w.w)));
      for (let i = 0; i < 4 && pool.length; i++) { const w = pool[(gidx * 2 + i * 3) % pool.length]; if (!picks.includes(w)) picks.push(w); }
    }
    const allPrevWords = []; prev.forEach(pl => pl.words.forEach(w => allPrevWords.push(w.w)));
    picks.slice(0, 4).forEach((w, qi) => {
      const q = document.createElement('div'); q.className = 'q-block';
      q.appendChild(playBtn(wordAudio(w), '🔊 聞く'));
      const others = allPrevWords.filter(x => x !== w);
      const d1 = others[(gidx + qi * 5 + 1) % others.length], d2 = others[(gidx + qi * 7 + 3) % others.length];
      const choices = shuffleDeterministic([w, d1, d2 === d1 ? others[(gidx + 11) % others.length] : d2], gidx * 10 + qi);
      mcq(q, { options: choices.map(c => ({ img: wordImage(c), label: c })), answer: choices.indexOf(w), scoreKey: 'p1' });
      body.appendChild(q);
    });
  }
  body.insertAdjacentHTML('beforeend', nextButton());
  bindNext();
}

/* Part 2 — Vocabulary & phonics (phonics block only when the lesson has one) */
function renderVocab(body) {
  const L = cur.lesson;
  body.appendChild(sectionTitle('新しい単語（' + L.words.length + '個）'));
  const grid = document.createElement('div'); grid.className = 'word-grid';
  L.words.forEach(wd => {
    const card = document.createElement('button'); card.className = 'word-card';
    card.innerHTML = '<img src="' + wordImage(wd.w) + '" alt="' + wd.w + '"><span class="w-word">' + wd.w + '</span>' + (wd.jp ? '<span class="w-jp" style="font-size:14px;color:#2b6cb0;text-align:center;line-height:1.5;">' + wd.jp + '</span>' : '') + '<span class="w-ex">' + wd.ex + '</span><span class="w-play">🔊</span>';
    card.addEventListener('click', () => play(wordAudio(wd.w)));
    grid.appendChild(card);
  });
  body.appendChild(grid);
  if (L.phonics && L.letters && L.letters.length) {
    body.appendChild(sectionTitle('音の練習： ' + L.letters.join(' ・ ')));
    const ph = document.createElement('div'); ph.className = 'phonics';
    ph.innerHTML = L.letters.map((ch, i) => '<div class="letter"><div class="letter-big">' + ch + '</div><div class="letter-ex">' + (L.phonics.examples[i] || '') + '</div></div>').join('');
    body.appendChild(ph);
    body.appendChild(playBtn(L.phonics.audio, '🔊 おとを きく'));
  }
  body.appendChild(sectionTitle('クイズ： 聞いて、絵を選ぼう'));
  const quizWords = L.quizWords && L.quizWords.length ? L.quizWords : L.words.slice(0, 3).map(w => w.w);
  quizWords.forEach(w => {
    const q = document.createElement('div'); q.className = 'q-block';
    q.appendChild(playBtn(wordAudio(w), '🔊 聞く'));
    mcq(q, { options: quizWords.map(c => ({ img: wordImage(c), label: c })), answer: quizWords.indexOf(w), scoreKey: 'p2' });
    body.appendChild(q);
  });
  renderMatchGame(body);
  body.insertAdjacentHTML('beforeend', nextButton());
  bindNext();
}

/* Drag & drop matching game at the end of Part 2.
   Stages 0-2: drag the picture onto its word. Stages 3-8: drag the word onto its Japanese meaning.
   Pointer Events drag (mouse + touch) with a tap-to-select fallback. Practice only: no score is recorded. */
function renderMatchGame(body) {
  const L = cur.lesson;
  const picMode = L.stage <= 2;
  const pool = L.words.filter(wd => picMode || wd.jp);
  if (pool.length < 3) return;
  let picks = pool;
  if (pool.length > 8) { // cap at 8 pairs, evenly spaced through the lesson's words
    picks = [];
    const step = pool.length / 8;
    for (let i = 0; i < 8; i++) picks.push(pool[Math.floor(i * step)]);
  }
  const seed = globalIndex(L) * 31 + 7;
  body.appendChild(sectionTitle(picMode ? 'ゲーム： 絵を ことばに あわせよう' : 'ゲーム： 単語と 意味を あわせよう'));
  const hint = document.createElement('div'); hint.className = 'dd-hint';
  hint.textContent = picMode
    ? '絵を ドラッグして、合う ことばの 上に 置こう。タップしてから、置く場所を タップしても いいよ。'
    : '単語をドラッグして、合う意味の上に置こう。タップして選んでから、置く場所をタップしてもよい。';
  body.appendChild(hint);
  const counter = document.createElement('div'); counter.className = 'dd-counter';
  body.appendChild(counter);
  const slots = document.createElement('div'); slots.className = 'dd-slots';
  const slotList = [];
  picks.forEach(wd => {
    const s = document.createElement('div'); s.className = 'dd-slot'; s.dataset.word = wd.w;
    const lab = document.createElement('div'); lab.className = 'dd-slot-label';
    lab.textContent = picMode ? wd.w : wd.jp;
    s.appendChild(lab);
    const box = document.createElement('div'); box.className = 'dd-slot-box';
    box.textContent = picMode ? 'ここに 絵を 置く' : 'ここに 単語を 置く';
    s.appendChild(box);
    slots.appendChild(s); slotList.push(s);
  });
  body.appendChild(slots);
  const tray = document.createElement('div'); tray.className = 'dd-tray';
  body.appendChild(tray);
  const finish = document.createElement('div'); finish.className = 'dd-finish';
  body.appendChild(finish);
  gateAdd();
  let done = 0, selected = null;
  function updateCounter() { counter.textContent = 'できた： ' + done + ' / ' + picks.length; }
  updateCounter();
  function attempt(tile, slot) {
    if (!tile || !slot || tile.classList.contains('dd-done') || slot.classList.contains('dd-ok')) return;
    if (tile.dataset.word === slot.dataset.word) {
      slot.classList.add('dd-ok');
      const box = slot.querySelector('.dd-slot-box');
      box.textContent = ''; box.appendChild(tile);
      tile.classList.add('dd-done'); tile.classList.remove('dd-selected');
      if (selected === tile) selected = null;
      done++; updateCounter();
      play(wordAudio(tile.dataset.word));
      if (done === picks.length) { finish.textContent = '🎉 ぜんぶ できた！ すごい！'; gateDone(); }
    } else {
      tile.classList.add('dd-shake'); slot.classList.add('dd-shake');
      setTimeout(() => { tile.classList.remove('dd-shake'); slot.classList.remove('dd-shake'); }, 450);
    }
  }
  slotList.forEach(s => s.addEventListener('click', () => { if (selected) attempt(selected, s); }));
  shuffleDeterministic(picks.slice(), seed).forEach(wd => {
    const t = document.createElement('div'); t.className = 'dd-tile'; t.dataset.word = wd.w;
    if (picMode) {
      const im = document.createElement('img'); im.src = wordImage(wd.w); im.alt = ''; im.draggable = false;
      t.appendChild(im);
    } else {
      t.textContent = wd.w; t.classList.add('dd-tile-text');
    }
    t.addEventListener('dragstart', e => e.preventDefault());
    let drag = null;
    t.addEventListener('pointerdown', e => {
      if (t.classList.contains('dd-done')) return;
      drag = { x: e.clientX, y: e.clientY, moved: false };
      try { if (e.pointerId !== undefined && t.setPointerCapture) t.setPointerCapture(e.pointerId); } catch (err) {}
    });
    t.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.sqrt(dx * dx + dy * dy) > 8) { drag.moved = true; t.classList.add('dd-dragging'); }
      if (drag.moved) t.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    });
    t.addEventListener('pointerup', e => {
      if (!drag) return;
      const wasDrag = drag.moved; drag = null;
      t.classList.remove('dd-dragging'); t.style.transform = '';
      if (wasDrag) {
        t.style.visibility = 'hidden';
        const el = document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null;
        t.style.visibility = '';
        const slot = el && el.closest ? el.closest('.dd-slot') : null;
        if (slot) attempt(t, slot);
      } else if (!t.classList.contains('dd-done')) {
        if (selected === t) { t.classList.remove('dd-selected'); selected = null; }
        else { if (selected) selected.classList.remove('dd-selected'); selected = t; t.classList.add('dd-selected'); }
      }
    });
    t.addEventListener('pointercancel', () => { drag = null; t.classList.remove('dd-dragging'); t.style.transform = ''; });
    tray.appendChild(t);
  });
}

/* Part 3 — Listening (1 real exam item + 1 lesson drill) */
function renderListening(body) {
  const L = cur.lesson, ex = L.exam;
  body.appendChild(sectionTitle('本物の問題で練習！'));
  const src = document.createElement('div'); src.className = 'source-label';
  src.textContent = '出典： ' + ex.source.label + '（本物の試験の問題です）';
  body.appendChild(src);
  if (ex.image) { const im = document.createElement('img'); im.className = 'exam-img'; im.src = ex.image; im.alt = 'しけんの え'; body.appendChild(im); }
  const au = document.createElement('audio'); au.controls = true; au.src = ex.audio; au.className = 'exam-audio'; if (window.EikenRate) EikenRate.applyTo(au); body.appendChild(au);
  if (ex.audioTts) { const tn = document.createElement('div'); tn.className = 'src-label'; tn.textContent = '※ この音声は、本物の試験問題のスクリプトを練習用に読み上げたTTS音声です（本番の音声ではありません）。'; body.appendChild(tn); }
  const q = document.createElement('div'); q.className = 'q-text'; q.textContent = 'きいて、こたえを えらぼう。'; body.appendChild(q);
  mcq(body, { options: ex.options.map(o => ({ label: o })), answer: ex.answer, scoreKey: 'p3' });
  if (L.exam2) { // Stages 3-5: a second real exam item instead of a lesson drill
    const ex2 = L.exam2;
    body.appendChild(sectionTitle('もう一つ： 本物の問題'));
    const src2 = document.createElement('div'); src2.className = 'source-label';
    src2.textContent = '出典： ' + ex2.source.label + '（本物の試験の問題です）';
    body.appendChild(src2);
    if (ex2.image) { const im2 = document.createElement('img'); im2.className = 'exam-img'; im2.src = ex2.image; im2.alt = 'しけんの え'; body.appendChild(im2); }
    const au2 = document.createElement('audio'); au2.controls = true; au2.src = ex2.audio; au2.className = 'exam-audio'; if (window.EikenRate) EikenRate.applyTo(au2); body.appendChild(au2);
    const q2 = document.createElement('div'); q2.className = 'q-text'; q2.textContent = 'きいて、こたえを えらぼう。'; body.appendChild(q2);
    mcq(body, { options: ex2.options.map(o => ({ label: o })), answer: ex2.answer, scoreKey: 'p3' });
    body.insertAdjacentHTML('beforeend', nextButton());
    bindNext();
    return;
  }
  body.appendChild(sectionTitle('もう一つ： 聞いて、絵を選ぼう'));
  const dq = document.createElement('div'); dq.className = 'q-block';
  dq.appendChild(playBtn(L.drill.audio, '🔊 聞く'));
  mcq(dq, { options: L.drill.choices.map(c => ({ img: wordImage(c), label: c })), answer: L.drill.choices.indexOf(L.drill.answer), scoreKey: 'p3' });
  body.appendChild(dq);
  const note = document.createElement('div'); note.className = 'source-label sub'; note.textContent = '※ この もんだいは レッスン用に つくった れんしゅうです'; body.appendChild(note);
  body.insertAdjacentHTML('beforeend', nextButton());
  bindNext();
}

/* Part 4 — Reading & pattern */
function renderReading(body) {
  const L = cur.lesson, R = L.reading;
  body.appendChild(sectionTitle('文型： ' + L.pattern));
  const pat = document.createElement('div'); pat.className = 'pattern-banner'; pat.textContent = L.pattern; body.appendChild(pat);
  body.appendChild(playBtn(L.patternAudio, '🔊 ぶんけいを きく'));
  if (R.source && R.source.type === 'exam-real' && R.source.labels) {
    const sl = document.createElement('div'); sl.className = 'source-label';
    sl.textContent = '出典： ' + R.source.labels.join(' ／ ') + '（本物の試験の問題です）';
    body.appendChild(sl);
  }
  if (R.text) {
    body.appendChild(sectionTitle('読んでみよう'));
    const rd = document.createElement('div'); rd.className = 'reading-text'; rd.textContent = R.text; body.appendChild(rd);
    if (R.audio) body.appendChild(playBtn(R.audio, '🔊 よむのを きく'));
  } else if (R.questions && R.questions.length) {
    body.appendChild(sectionTitle('問題に答えよう'));
  }
  R.questions.forEach(qq => {
    const q = document.createElement('div'); q.className = 'q-block';
    const t = document.createElement('div'); t.className = 'q-text'; t.textContent = qq.q; q.appendChild(t);
    mcq(q, { options: qq.options.map(o => ({ label: o })), answer: qq.answer, scoreKey: 'p4' });
    body.appendChild(q);
  });
  if (R.ordering && R.ordering.answer && R.ordering.answer.length > 1) {
    body.appendChild(sectionTitle('並び替え： 言葉を並べて文を作ろう'));
    const ord = document.createElement('div'); ord.className = 'ordering';
    const placed = document.createElement('div'); placed.className = 'placed';
    const bank = document.createElement('div'); bank.className = 'bank';
    let progress = 0, mistakes = 0, doneOrd = false;
    const sc = cur.scores.p4; sc.t++;
    gateAdd();
    R.ordering.tokens.forEach(tok => {
      const b = document.createElement('button'); b.className = 'tok-btn'; b.textContent = tok;
      b.addEventListener('click', () => {
        if (doneOrd || b.disabled) return;
        if (tok === R.ordering.answer[progress]) {
          b.disabled = true; b.classList.add('used');
          const s = document.createElement('span'); s.className = 'placed-tok'; s.textContent = tok; placed.appendChild(s);
          progress++;
          if (progress === R.ordering.answer.length) { doneOrd = true; if (mistakes === 0) sc.c++; placed.classList.add('complete'); gateDone(); }
        } else { mistakes++; b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 300); }
      });
      bank.appendChild(b);
    });
    ord.appendChild(placed); ord.appendChild(bank); body.appendChild(ord);
  }
  body.insertAdjacentHTML('beforeend', nextButton());
  bindNext();
}

/* Part 5 (writing lessons) — real exam Writing prompt + official model answer for self-check.
   The learner writes freely (not auto-graded, exactly like the exam web), then reveals the
   official model answer and self-evaluates. Prompt and model are exam-real (source labelled). */
function renderWriting(body, L) {
  const W = L.writing;
  gateAdd();
  const wstate = { words: 0, self: false, counted: false };
  const wcheck = () => { if (!wstate.counted && wstate.words >= 3 && wstate.self) { wstate.counted = true; gateDone(); } };
  body.appendChild(sectionTitle('ライティング： 本物の試験の問題'));
  const src = document.createElement('div'); src.className = 'source-label';
  src.textContent = '出典： ' + W.source.label + '（本物の試験の問題です）';
  body.appendChild(src);
  const instr = document.createElement('p'); instr.className = 'lead';
  if (W.kind === 'email') {
    const from = document.createElement('div'); from.className = 'reading-text preserve'; from.textContent = W.from; body.appendChild(from);
    instr.textContent = 'このメールに 返事を 書こう（' + W.words + '）。メールの中の 2つの質問に答えること。';
  } else if (W.kind === 'summary') {
    const ps = document.createElement('div'); ps.className = 'reading-text preserve'; ps.textContent = W.passage; body.appendChild(ps);
    instr.textContent = '上の 英文を 読んで、要約を 書こう（' + W.words + '）。自分の言葉でまとめること。';
  } else {
    const q = document.createElement('div'); q.className = 'q-text'; q.textContent = W.topic || W.question; body.appendChild(q);
    if (W.points) { const pt = document.createElement('div'); pt.className = 'source-label'; pt.textContent = 'ポイント： ' + W.points.join(' ／ '); body.appendChild(pt); }
    instr.textContent = W.kind === 'essay'
      ? '賛成か反対かをはっきりさせて、理由と具体例を書こう（' + W.words + '）。'
      : 'あなたの 意見と、理由を 2つ 書こう（' + W.words + '）。';
  }
  body.appendChild(instr);
  const ta = document.createElement('textarea'); ta.className = 'write-area'; ta.rows = 8;
  ta.placeholder = 'ここに英語で書こう…';
  body.appendChild(ta);
  const wc = document.createElement('div'); wc.className = 'word-count'; wc.textContent = '0 語'; body.appendChild(wc);
  ta.addEventListener('input', () => { const n = (ta.value.trim().match(/\S+/g) || []).filter(x => x.length).length; wc.textContent = (ta.value.trim() ? n : 0) + ' 語'; wstate.words = ta.value.trim() ? n : 0; wcheck(); });
  const modelBtn = document.createElement('button'); modelBtn.className = 'model-btn'; modelBtn.textContent = 'モデルアンサーを見る（自己チェック用）';
  body.appendChild(modelBtn);
  const modelWrap = document.createElement('div');
  body.appendChild(modelWrap);
  modelBtn.addEventListener('click', () => {
    if (modelWrap.childNodes.length) return;
    const mt = document.createElement('div'); mt.className = 'sec-title'; mt.textContent = 'モデルアンサー（公式）'; modelWrap.appendChild(mt);
    const md = document.createElement('div'); md.className = 'reading-text preserve'; md.textContent = W.model; modelWrap.appendChild(md);
    const note = document.createElement('div'); note.className = 'source-label'; note.textContent = '出典： ' + W.source.label + ' — 自分の文と比べて、セルフチェックしよう。'; modelWrap.appendChild(note);
    const self = document.createElement('div'); self.className = 'self-check';
    const mk = (label, val) => { const b = document.createElement('button'); b.className = 'self-btn'; b.textContent = label;
      b.addEventListener('click', () => { cur.speakingSelf = val; $$('.self-btn', self).forEach(x => x.classList.remove('picked')); b.classList.add('picked'); wstate.self = true; wcheck(); }); return b; };
    self.appendChild(mk('😄 出来た！', 'done')); self.appendChild(mk('😊 もう少し', 'retry'));
    modelWrap.appendChild(self);
  });
}

/* Part 5 — Speaking + fun check + finish */
function renderSpeaking(body) {
  const L = cur.lesson;
  if (L.writing) { renderWriting(body, L); }
  else {
  body.appendChild(sectionTitle('スピーキング： 真似して言ってみよう'));
  body.appendChild(playBtn(L.dialogue.audio, '🔊 会話を聞く'));
  const dl = document.createElement('div'); dl.className = 'dialogue';
  dl.innerHTML = L.dialogue.lines.map(l => '<div class="dline"><span class="dwho">' + l.who + '</span> ' + l.text + '</div>').join('');
  body.appendChild(dl);
  const self = document.createElement('div'); self.className = 'self-check';
  gateAdd();
  let selfCounted = false;
  const mk = (label, val) => { const b = document.createElement('button'); b.className = 'self-btn'; b.textContent = label;
    b.addEventListener('click', () => { cur.speakingSelf = val; $$('.self-btn', self).forEach(x => x.classList.remove('picked')); b.classList.add('picked'); if (!selfCounted) { selfCounted = true; gateDone(); } }); return b; };
  self.appendChild(mk('😄 出来た！', 'done')); self.appendChild(mk('😊 もう少し', 'retry'));
  body.appendChild(self);
  }
  body.appendChild(sectionTitle('楽しいチェック（3問）'));
  L.funcheck.forEach(fc => {
    const q = document.createElement('div'); q.className = 'q-block';
    if (fc.kind === 'image-word') { const im = document.createElement('img'); im.className = 'fc-img'; im.src = wordImage(fc.image); im.alt = ''; q.appendChild(im); }
    if (fc.kind === 'audio-image' || fc.kind === 'audio-text') q.appendChild(playBtn(fc.audio, '🔊 聞く'));
    if (fc.kind === 'text') { const t = document.createElement('div'); t.className = 'q-text'; t.textContent = fc.q; q.appendChild(t); }
    const isImg = fc.kind === 'audio-image';
    mcq(q, { options: fc.options.map(o => isImg ? { img: wordImage(o), label: o } : { label: o }), answer: fc.answer, scoreKey: 'p5' });
    body.appendChild(q);
  });
  body.insertAdjacentHTML('beforeend', nextButton('終わり！ 星を見る ⭐'));
  bindNext();
}

function finishLesson() {
  clearInterval(cur.timerInt);
  cur.partsDone[4] = true;
  const L = cur.lesson;
  const seconds = Math.round((Date.now() - cur.startedAt) / 1000);
  const stars = cur.partsDone.filter(Boolean).length;
  const prog = loadProgress();
  prog.lessons[L.key] = {
    done: true, stage: L.stage, num: L.num, date: new Date().toISOString(), stars: stars, seconds: seconds,
    partScores: cur.scores,
    funCheck: { c: cur.scores.p5.c, t: cur.scores.p5.t },
    speakingSelf: cur.speakingSelf,
    wordsLearned: L.words.map(w => w.w)
  };
  saveProgress(prog);
  const body = $('#part-body');
  const meta = window.STAGE_META[L.stage];
  const names = (meta && meta.partShort) || ['ウォームアップ', '単語', 'リスニング', 'リーディング', 'チェック'];
  body.innerHTML = '<div class="finish"><div class="finish-title">🎉 レッスン' + L.num + ' クリア！</div>' +
    '<div class="finish-stars">' + '★'.repeat(stars) + '☆'.repeat(5 - stars) + '</div>' +
    names.map((n, i) => { const s = cur.scores['p' + (i + 1)]; return '<div class="finish-row">' + n + '： ' + s.c + ' / ' + s.t + ' 正解</div>'; }).join('') +
    '<p class="lead">おうちの人に見せてね！</p>' +
    '<button class="big-btn" id="home-btn">ホームに戻る</button></div>';
  $('#home-btn').addEventListener('click', goHome);
  window.scrollTo(0, 0);
}

document.addEventListener('DOMContentLoaded', () => {
  renderHome();
  const backBtn = $('#back-home-btn');
  if (backBtn) backBtn.addEventListener('click', goHome);
});
