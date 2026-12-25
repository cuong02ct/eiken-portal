'use strict';
/* Kids lessons app — Stage 0 (70) + Stage 1 (40) + Stage 2 (100) = 210 lessons. Japanese UI.
   Progress is written to localStorage under PROGRESS_KEY and read by parent.html.
   Legacy prototype records (numeric keys 1-5) are migrated to 's0-N' keys on load. */
const $ = (sel, el) => (el || document).querySelector(sel);
const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));

function slugify(w) { const ov = window.SLUG_OVERRIDES || {}; if (ov[String(w)]) return ov[String(w)]; if (ov[String(w).toLowerCase()]) return ov[String(w).toLowerCase()]; return String(w).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
function wordAudio(w) { return 'audio/word-' + slugify(w) + '.mp3'; }
function wordImage(w) { return 'images/' + slugify(w) + '.jpg'; }
/* Vocab option: English word + gloss in selected UI language (all paths) */
let _wordObjMap = null;
function wordOpt(c) {
  if (!_wordObjMap) { _wordObjMap = {}; (window.LESSONS || []).forEach(L => L.words.forEach(wd => { if (!_wordObjMap[wd.w]) _wordObjMap[wd.w] = wd; })); }
  const g = window.EikenI18n ? window.EikenI18n.glossFor(_wordObjMap[c] || { w: c }) : '';
  return { img: wordImage(c), label: c, sub: g || '' };
}

function loadProgress() {
  let p;
  try { p = JSON.parse(localStorage.getItem(window.PROGRESS_KEY)) || { lessons: {} }; }
  catch (e) { p = { lessons: {} }; }
  if (!p || typeof p !== 'object' || Array.isArray(p)) p = { lessons: {} };
  if (!p.lessons || typeof p.lessons !== 'object' || Array.isArray(p.lessons)) p.lessons = {};
  Object.keys(p.lessons).forEach(k => {
    const r = p.lessons[k];
    if (!r || typeof r !== 'object' || Array.isArray(r)) { delete p.lessons[k]; return; }
    if (!isFinite(r.stars)) r.stars = 0;
    if (!isFinite(r.seconds)) r.seconds = 0;
    if (!Array.isArray(r.wordsLearned)) r.wordsLearned = [];
  });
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
  document.querySelectorAll('audio').forEach(a => { try { a.pause(); } catch (e) {} });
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
const CAT_POSES = [
  { src: 'assets/poses/pose-jump.png', src2: 'assets/poses/pose-jump2.png' },
  { src: 'assets/poses/pose-wave.png', src2: 'assets/poses/pose-wave2.png' },
  { src: 'assets/poses/pose-dance.png', src2: 'assets/poses/pose-dance2.png' },
  { src: 'assets/poses/pose-star.png', src2: 'assets/poses/pose-star2.png' }
];
const GRADE_POSE = [0, 1, 2, 3, 0, 1, 2, 3, 0];
function catHTML(stage, cls, delay) {
  const pose = CAT_POSES[GRADE_POSE[stage]];
  return '<span class="cat-wrap ' + cls + ' anim-g' + stage + '" style="animation-delay:' + delay + 's">' +
    '<img class="f1" src="' + pose.src + '" alt="" style="animation-delay:' + delay + 's">' +
    '<img class="f2" src="' + pose.src2 + '" alt="" style="animation-delay:' + delay + 's"></span>';
}

/* ---------- Home: menu page + lesson list page (same as APK) ---------- */
let homeStage = null; // currently displayed stage
let homeView = 'menu'; // 'menu' (level select) | 'lessons' (lesson list)
function defaultHomeStage(prog) {
  for (const m of window.STAGE_META) if (!stageComplete(prog, m.stage)) return m.stage;
  return window.STAGE_META[window.STAGE_META.length - 1].stage;
}
function renderHome() {
  const prog = loadProgress();
  const menu = $('#menu'), home = $('#home'), runner = $('#runner');
  runner.style.display = 'none';
  if (homeStage === null) homeStage = defaultHomeStage(prog);
  if (homeView === 'menu') {
    menu.style.display = ''; home.style.display = 'none';
    $('#back-menu-btn').style.display = 'none';
    renderMenu(prog);
  } else {
    menu.style.display = 'none'; home.style.display = '';
    $('#back-menu-btn').style.display = '';
    renderLessonList(prog);
  }
}
function renderMenu(prog) {
  const totalDone = window.LESSONS.filter(L => isDone(prog, L)).length;
  const totalStars = window.LESSONS.reduce((sum, L) => sum + ((prog.lessons[L.key] || {}).stars || 0), 0);
  $('#menu-progress').textContent = t('menuProgress', { done: totalDone, total: window.LESSONS.length, stars: totalStars });
  const tabs = $('#stage-tabs'); tabs.innerHTML = '';
  window.STAGE_META.forEach(m => {
    // All stages are always open (user decision 2026-12-03): learners may
    // start any grade without finishing the previous stage.
    const sAll = stageLessons(m.stage);
    const doneN = sAll.filter(L => isDone(prog, L)).length;
    const starN = sAll.reduce((sum, L) => sum + ((prog.lessons[L.key] || {}).stars || 0), 0);
    const pct = sAll.length ? Math.round(doneN / sAll.length * 100) : 0;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'stage-tab' + (m.stage === homeStage ? ' active' : '');
    b.innerHTML = catHTML(m.stage, 'st-cat', m.stage * 0.2) +
      '<span class="st-grade">' + window.EikenI18n.gradeName(m.stage) + '</span>' +
      '<span class="st-sub">' + t('gradeSub')[m.stage] + '</span>' +
      '<span class="st-prog">' + t('clearCount', { done: doneN, total: sAll.length }) + '</span>' +
      '<span class="st-stars">★ ' + starN + '</span>' +
      '<span class="st-bar"><span class="st-fill" style="display:block;width:' + pct + '%"></span></span>';
    b.addEventListener('click', () => { homeStage = m.stage; homeView = 'lessons'; renderHome(); window.scrollTo(0, 0); });
    tabs.appendChild(b);
  });
}
function renderLessonList(prog) {
  const meta = window.STAGE_META[homeStage];
  const sLessons = stageLessons(homeStage);
  const doneCount = sLessons.filter(L => isDone(prog, L)).length;
  $('#home-progress').textContent = t('homeProgress', { grade: window.EikenI18n.gradeName(homeStage), done: doneCount, total: sLessons.length, allDone: window.LESSONS.filter(L => isDone(prog, L)).length, allTotal: window.LESSONS.length });
  // week groups
  const list = $('#lesson-list'); list.innerHTML = '';
  const weeks = {};
  sLessons.forEach(L => { (weeks[L.week] = weeks[L.week] || []).push(L); });
  Object.keys(weeks).sort((x, y) => x - y).forEach(wk => {
    const h = document.createElement('div'); h.className = 'week-head';
    h.textContent = t('weekHead', { week: wk, from: weeks[wk][0].num, to: weeks[wk][weeks[wk].length - 1].num });
    list.appendChild(h);
    const grid = document.createElement('div'); grid.className = 'week-grid';
    list.appendChild(grid);
    weeks[wk].forEach(L => {
      const rec = prog.lessons[L.key];
      const unlocked = isUnlocked(prog, L);
      const done = !!(rec && rec.done);
      const card = document.createElement('div');
      card.className = 'lesson-card' + (done ? ' done' : '') + (!unlocked ? ' locked' : (!done ? ' next' : ''));
      const starN = Math.min(5, Math.max(0, (rec && rec.stars) || 0));
      const stars = done ? '★'.repeat(starN) + '☆'.repeat(5 - starN) : '';
      card.innerHTML = catHTML(L.stage, 'lc-cat', (L.num % 5) * 0.19) +
        '<div class="lc-body">' +
        '<div class="lc-day">' + window.EikenI18n.weekdayFor(L.dayJp) + '</div>' +
        '<div class="lc-title">' + t('lessonTitle', { num: L.num, topic: window.EikenI18n.topicFor(L) }) + '</div>' +
        '<div class="lc-sub">' + (window.EikenI18n.getLang() === 'ja' ? L.topicEn + ' ／ ' : '') + t('wordsCount', { n: L.words.length }) + '</div>' +
        '<div class="lc-stars">' + (done ? stars + ' <span class="lc-badge">' + t('badgeClear') + '</span>' : (!unlocked ? '<span class="lc-badge">' + t('badgeLocked') + '</span>' : '<span class="lc-badge">' + t('badgeStart') + '</span>')) + '</div>' +
        '</div>';
      if (unlocked) card.addEventListener('click', () => startLesson(L.key));
      grid.appendChild(card);
    });
  });
}

/* ---------- Lesson runner ---------- */
let cur = null; // {lesson, part, scores:{p1..p5:{c,t}}, startedAt, timerInt, speakingSelf, partsDone}

function goHome() {
  stopAudio();
  if (cur && cur.timerInt) clearInterval(cur.timerInt);
  cur = null;
  homeView = 'lessons'; // back to this stage's lesson list
  renderHome();
  window.scrollTo(0, 0);
}
function startLesson(key) {
  const L = window.LESSONS.find(x => x.key === key);
  cur = { lesson: L, part: 0, scores: { p1: { c: 0, t: 0 }, p2: { c: 0, t: 0 }, p3: { c: 0, t: 0 }, p4: { c: 0, t: 0 }, p5: { c: 0, t: 0 } },
          startedAt: Date.now(), speakingSelf: null, redoCount: 0, partMistakes: 0, partsDone: [false, false, false, false, false] };
  homeStage = L.stage;
  $('#menu').style.display = 'none';
  $('#back-menu-btn').style.display = 'none';
  $('#home').style.display = 'none';
  const runner = $('#runner'); runner.style.display = '';
  $('#lesson-title').textContent = window.EikenI18n.gradeName(L.stage) + ' ' + t('lessonTitle', { num: L.num, topic: window.EikenI18n.topicFor(L) });
  clearInterval(cur.timerInt);
  cur.timerInt = setInterval(updateTimer, 1000);
  renderPart();
}
function updateTimer() {
  if (!cur) return;
  const s = Math.floor((Date.now() - cur.startedAt) / 1000);
  const el = $('#timer'); if (el) el.textContent = '⏱ ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') +
    t('timerGuide', { min: window.STAGE_META[cur.lesson.stage].minutes[cur.part] });
}
function partHeader() {
  const meta = window.STAGE_META[cur.lesson.stage];
  const names = window.EikenI18n.partNames(cur.lesson.stage);
  return '<div class="part-head"><div class="part-name">' + names[cur.part] + '</div>' +
    '<div class="part-dots">' +
    [0, 1, 2, 3, 4].map(i => '<span class="dot' + (i < cur.part || cur.partsDone[i] ? ' on' : '') + (i === cur.part ? ' now' : '') + '"></span>').join('') + '</div>' +
    '<div id="timer" class="timer"></div></div>';
}
function nextButton(label) {
  return '<div class="nav-row"><button class="part-back-btn" id="back-btn" type="button">◀ ' + rubyWrap(t('back')) + '</button>' +
    '<button class="big-btn next-btn" id="next-btn">' + rubyWrap(label || t('next')) + '</button></div>' +
    '<div class="gate-hint" id="gate-hint"></div>' +
    '<div class="redo-row" id="redo-row" style="display:none"><button class="big-btn redo-btn" id="redo-btn" type="button">' + rubyWrap(t('redoBtn')) + '</button></div>';
}
/* Part gate: every scored activity in the part registers with gateAdd() and
   reports completion with gateDone(). Next stays locked until all are done. */
function gateAdd() { if (cur && cur.gate) { cur.gate.total++; refreshGate(); } }
function gateDone() { if (cur && cur.gate) { cur.gate.done++; refreshGate(); } }
function gateLeft() { return cur && cur.gate ? cur.gate.total - cur.gate.done : 0; }
/* Strict mastery (same rule as store APK 1.5, user 2026-12-24): one choice
   per question; the part passes only at 100% first-try. Below 100% Next
   stays locked, a warning shows the score, and Redo restarts the part with
   reshuffled answers. Unscored activities count mistakes instead. */
function partResult() {
  const sc = cur.scores['p' + (cur.part + 1)] || { c: 0, t: 0 };
  const mistakes = cur.partMistakes || 0;
  const pct = sc.t > 0 ? Math.round(sc.c / sc.t * 100) : 100;
  return { c: sc.c, t: sc.t, pct: pct, mistakes: mistakes,
           passed: mistakes === 0 && (sc.t === 0 || sc.c === sc.t) };
}
function refreshGate() {
  const btn = document.getElementById('next-btn'); if (!btn || !cur) return;
  const hint = document.getElementById('gate-hint');
  const redoRow = document.getElementById('redo-row');
  const left = gateLeft();
  if (left > 0) {
    btn.disabled = true; btn.classList.add('gated');
    if (redoRow) redoRow.style.display = 'none';
    if (hint) hint.textContent = t(cur.lesson.stage <= 2 ? 'gateLeftYoung' : 'gateLeft', { n: left });
    return;
  }
  const r = partResult();
  if (!r.passed) {
    btn.disabled = true; btn.classList.add('gated');
    if (hint) hint.textContent = '⚠ ' + t('partScore', { c: r.c, t: r.t, pct: r.pct }) + ' ' + t('mustAllCorrect');
    if (redoRow) redoRow.style.display = '';
  } else {
    btn.disabled = false; btn.classList.remove('gated');
    if (redoRow) redoRow.style.display = 'none';
    if (hint) hint.textContent = cur.gate && cur.gate.total > 0
      ? (r.t > 0 ? t('partScore', { c: r.c, t: r.t, pct: r.pct }) + ' ' : '') + t('gateDone') : '';
  }
}
function redoPart() {
  stopAudio();
  cur.redoCount = (cur.redoCount || 0) + 1;
  cur.scores['p' + (cur.part + 1)] = { c: 0, t: 0 };
  cur.partsDone[cur.part] = false;
  renderPart(); // fresh render reshuffles answers; review content is at the top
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
  $('#next-btn').addEventListener('click', () => { if (gateLeft() > 0 || !partResult().passed) { refreshGate(); return; } cur.partsDone[cur.part] = true; fn ? fn() : advance(); });
  const backBtn = $('#back-btn');
  if (backBtn) backBtn.addEventListener('click', goBack);
  const redoBtn = $('#redo-btn');
  if (redoBtn) redoBtn.addEventListener('click', redoPart);
}
function advance() {
  if (cur.part < 4) { cur.part++; renderPart(); }
  else finishLesson();
}
function renderPart() {
  stopAudio();
  updateTimer();
  cur.gate = { total: 0, done: 0 };
  cur.partMistakes = 0;
  const body = $('#part-body');
  body.innerHTML = partHeader();
  [renderWarmup, renderVocab, renderListening, renderReading, renderSpeaking][cur.part](body);
  refreshGate();
  window.scrollTo(0, 0);
}

/* Auto-graded MCQ, one choice only (store APK 1.5 rule): the first click
   scores (c/t) and locks every option, showing right/wrong immediately.
   A wrong first pick fails the part: Next stays locked with a warning and
   a Redo button (see refreshGate). */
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
    if (op.label) { const sp = document.createElement('span'); sp.className='opt-text';
      const lb=document.createElement('span'); lb.textContent=op.label; sp.appendChild(lb);
      if (op.sub) { const sb=document.createElement('span'); sb.className='opt-sub'; sb.textContent=op.sub; sp.appendChild(sb); }
      b.appendChild(sp); }
    b.addEventListener('click', () => {
      if (locked || answered || b.disabled) return;
      answered = true; locked = true;
      const sc = cur.scores[opts.scoreKey];
      sc.t++;
      const right = i === opts.answer;
      if (right) sc.c++;
      Array.from(wrap.children).forEach((x, xi) => {
        x.disabled = true;
        if (order[xi] === opts.answer) x.classList.add('correct');
      });
      if (!right) b.classList.add('wrong');
      gateDone();
      if (opts.onDone) opts.onDone(right);
    });
    wrap.appendChild(b);
  });
  container.appendChild(wrap);
  return wrap;
}
function playBtn(src, label) {
  const b = document.createElement('button'); b.className = 'play-btn'; b.textContent = label || t('listen');
  b.addEventListener('click', () => play(src));
  return b;
}
const RUBY_MAP = [['思い出そう', 'おもいだそう'], ['新しい', 'あたらしい'], ['並び替え', 'ならびかえ'], ['終わり', 'おわり'], ['挨拶', 'あいさつ'], ['単語', 'たんご'], ['問題', 'もんだい'], ['本物', 'ほんもの'], ['試験', 'しけん'], ['練習', 'れんしゅう'], ['文型', 'ぶんけい'], ['楽しい', 'たのしい'], ['真似', 'まね'], ['言葉', 'ことば'], ['聞いて', 'きいて'], ['選ぼう', 'えらぼう'], ['読んで', 'よんで'], ['答えよう', 'こたえよう'], ['作ろう', 'つくろう'], ['星', 'ほし'], ['見る', 'みる'], ['音', 'おと'], ['絵', 'え'], ['前', 'まえ'], ['次', 'つぎ'], ['戻る', 'もどる']];
function rubyWrap(s) {
  if (window.EikenI18n && window.EikenI18n.getLang() !== 'ja') return s;
  if (!(typeof cur !== 'undefined' && cur && cur.lesson && cur.lesson.stage <= 2)) return s;
  RUBY_MAP.forEach(function (pair) { s = s.split(pair[0]).join('<ruby>' + pair[0] + '<rt>' + pair[1] + '</rt></ruby>'); });
  return s;
}
function sectionTitle(t) { const d = document.createElement('div'); d.className = 'sec-title'; d.innerHTML = rubyWrap(t); return d; }
/* Localized instruction above an English exercise sentence (round 2):
   the sentence itself is the English learning target and stays English;
   the learner still sees what to do in the selected UI language. */
function instrLine(key) { const d = document.createElement('div'); d.className = 'q-instr'; d.textContent = t(key); return d; }
function isJapaneseText(str) { return /[\u3040-\u30ff\u4e00-\u9fff]/.test(String(str || '')); }

/* Part 1 — Warm-up / spaced review (+1 / +3 / +7 / +14 lessons back) */
function renderWarmup(body) {
  const L = cur.lesson;
  if (L.warmup && L.warmup.type === 'hello') {
    body.appendChild(sectionTitle(t('warmHelloTitle')));
    const p = document.createElement('p'); p.className = 'lead'; p.textContent = t('warmHelloLead'); body.appendChild(p);
    body.appendChild(playBtn(L.warmup.audio, t('listenGreeting')));
    const q = document.createElement('div'); q.className = 'q-text'; q.textContent = window.EikenI18n.contentFor(L.warmup.question.q); body.appendChild(q);
    mcq(body, { options: L.warmup.question.options.map(o => ({ label: window.EikenI18n.contentFor(o) })), answer: L.warmup.question.answer, scoreKey: 'p1' });
  } else {
    body.appendChild(sectionTitle(t('warmRecallTitle')));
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
      q.appendChild(playBtn(wordAudio(w), t('listen')));
      const others = allPrevWords.filter(x => x !== w);
      const d1 = others[(gidx + qi * 5 + 1) % others.length], d2 = others[(gidx + qi * 7 + 3) % others.length];
      const choices = shuffleDeterministic([w, d1, d2 === d1 ? others[(gidx + 11) % others.length] : d2], gidx * 10 + qi);
      mcq(q, { options: choices.map(wordOpt), answer: choices.indexOf(w), scoreKey: 'p1' });
      body.appendChild(q);
    });
  }
  body.insertAdjacentHTML('beforeend', nextButton());
  bindNext();
}

/* Part 2 — Vocabulary & phonics (phonics block only when the lesson has one) */
function renderVocab(body) {
  const L = cur.lesson;
  body.appendChild(sectionTitle(t('newWords', { n: L.words.length })));
  const grid = document.createElement('div'); grid.className = 'word-grid';
  L.words.forEach(wd => {
    const card = document.createElement('button'); card.className = 'word-card';
    card.innerHTML = '<img src="' + wordImage(wd.w) + '" alt="' + wd.w + '"><span class="w-word">' + wd.w + '</span>' + (window.EikenI18n.glossFor(wd) ? '<span class="w-jp" style="font-size:14px;color:#2b6cb0;text-align:center;line-height:1.5;">' + window.EikenI18n.glossFor(wd) + '</span>' : '') + '<span class="w-ex">' + wd.ex + '</span><span class="w-play">🔊</span>';
    card.addEventListener('click', () => play(wordAudio(wd.w)));
    grid.appendChild(card);
  });
  body.appendChild(grid);
  if (L.phonics && L.letters && L.letters.length) {
    body.appendChild(sectionTitle(t('phonicsTitle', { letters: L.letters.join(' ・ ') })));
    const ph = document.createElement('div'); ph.className = 'phonics';
    ph.innerHTML = L.letters.map((ch, i) => '<div class="letter"><div class="letter-big">' + ch + '</div><div class="letter-ex">' + (L.phonics.examples[i] || '') + '</div></div>').join('');
    body.appendChild(ph);
    body.appendChild(playBtn(L.phonics.audio, t('listenSound')));
  }
  body.appendChild(sectionTitle(t('quizListenPic')));
  const quizWords = L.quizWords && L.quizWords.length ? L.quizWords : L.words.slice(0, 3).map(w => w.w);
  quizWords.forEach(w => {
    const q = document.createElement('div'); q.className = 'q-block';
    q.appendChild(playBtn(wordAudio(w), t('listen')));
    mcq(q, { options: quizWords.map(wordOpt), answer: quizWords.indexOf(w), scoreKey: 'p2' });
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
  const seenLabel = {};
  const pool = L.words.filter(wd => {
    if (!picMode && !window.EikenI18n.glossFor(wd)) return false;
    const label = picMode ? wd.w : window.EikenI18n.glossFor(wd);
    if (seenLabel[label]) return false;
    seenLabel[label] = 1;
    return true;
  });
  if (pool.length < 3) return;
  let picks = pool;
  if (pool.length > 8) { // cap at 8 pairs, evenly spaced through the lesson's words
    picks = [];
    const step = pool.length / 8;
    for (let i = 0; i < 8; i++) picks.push(pool[Math.floor(i * step)]);
  }
  const seed = globalIndex(L) * 31 + 7 + (cur.redoCount || 0) * 101;
  body.appendChild(sectionTitle(t(picMode ? 'gamePicTitle' : 'gameWordTitle')));
  const hint = document.createElement('div'); hint.className = 'dd-hint';
  hint.textContent = t(picMode ? 'gamePicHint' : 'gameWordHint');
  body.appendChild(hint);
  const counter = document.createElement('div'); counter.className = 'dd-counter';
  body.appendChild(counter);
  const slots = document.createElement('div'); slots.className = 'dd-slots';
  const slotList = [];
  picks.forEach(wd => {
    const s = document.createElement('div'); s.className = 'dd-slot'; s.dataset.word = wd.w;
    const lab = document.createElement('div'); lab.className = 'dd-slot-label';
    lab.textContent = picMode ? wd.w : window.EikenI18n.glossFor(wd);
    s.appendChild(lab);
    const box = document.createElement('div'); box.className = 'dd-slot-box';
    box.textContent = t(picMode ? 'slotPic' : 'slotWord');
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
  function updateCounter() { counter.textContent = t('gameDoneCount', { done: done, total: picks.length }); }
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
      if (done === picks.length) { finish.textContent = t('gameFinish'); gateDone(); }
    } else {
      cur.partMistakes = (cur.partMistakes || 0) + 1;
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
  body.appendChild(sectionTitle(t('realListeningTitle')));
  const src = document.createElement('div'); src.className = 'source-label';
  src.textContent = t('sourceReal', { label: window.EikenI18n.sourceLabelFor(ex.source.label) });
  body.appendChild(src);
  if (ex.image) { const im = document.createElement('img'); im.className = 'exam-img'; im.src = ex.image; im.alt = t('examImgAlt'); body.appendChild(im); }
  const au = document.createElement('audio'); au.controls = true; au.src = ex.audio; au.className = 'exam-audio'; if (window.EikenRate) EikenRate.applyTo(au); body.appendChild(au);
  if (ex.audioTts) { const tn = document.createElement('div'); tn.className = 'src-label'; tn.textContent = t('ttsNote'); body.appendChild(tn); }
  const q = document.createElement('div'); q.className = 'q-text'; q.textContent = t('listenChoose'); body.appendChild(q);
  mcq(body, { options: ex.options.map(o => ({ label: o })), answer: ex.answer, scoreKey: 'p3' });
  if (L.exam2) { // Stages 3-5: a second real exam item instead of a lesson drill
    const ex2 = L.exam2;
    body.appendChild(sectionTitle(t('anotherReal')));
    const src2 = document.createElement('div'); src2.className = 'source-label';
    src2.textContent = t('sourceReal', { label: window.EikenI18n.sourceLabelFor(ex2.source.label) });
    body.appendChild(src2);
    if (ex2.image) { const im2 = document.createElement('img'); im2.className = 'exam-img'; im2.src = ex2.image; im2.alt = t('examImgAlt'); body.appendChild(im2); }
    const au2 = document.createElement('audio'); au2.controls = true; au2.src = ex2.audio; au2.className = 'exam-audio'; if (window.EikenRate) EikenRate.applyTo(au2); body.appendChild(au2);
    const q2 = document.createElement('div'); q2.className = 'q-text'; q2.textContent = t('listenChoose'); body.appendChild(q2);
    mcq(body, { options: ex2.options.map(o => ({ label: o })), answer: ex2.answer, scoreKey: 'p3' });
    body.insertAdjacentHTML('beforeend', nextButton());
    bindNext();
    return;
  }
  body.appendChild(sectionTitle(t('anotherListenPic')));
  const dq = document.createElement('div'); dq.className = 'q-block';
  dq.appendChild(playBtn(L.drill.audio, t('listen')));
  mcq(dq, { options: L.drill.choices.map(wordOpt), answer: L.drill.choices.indexOf(L.drill.answer), scoreKey: 'p3' });
  body.appendChild(dq);
  const note = document.createElement('div'); note.className = 'source-label sub'; note.textContent = t('drillNote'); body.appendChild(note);
  body.insertAdjacentHTML('beforeend', nextButton());
  bindNext();
}

/* Part 4 — Reading & pattern */
function renderReading(body) {
  const L = cur.lesson, R = L.reading;
  body.appendChild(sectionTitle(t('patternTitle', { pattern: window.EikenI18n.patternFor(L.pattern) })));
  const pat = document.createElement('div'); pat.className = 'pattern-banner'; pat.textContent = window.EikenI18n.patternFor(L.pattern); body.appendChild(pat);
  body.appendChild(playBtn(L.patternAudio, t('listenPattern')));
  if (R.source && R.source.type === 'exam-real' && R.source.labels) {
    const sl = document.createElement('div'); sl.className = 'source-label';
    sl.textContent = t('sourceReal', { label: R.source.labels.map(x => window.EikenI18n.sourceLabelFor(x)).join(' / ') });
    body.appendChild(sl);
  }
  if (R.text) {
    body.appendChild(sectionTitle(t('readTitle')));
    const rd = document.createElement('div'); rd.className = 'reading-text'; rd.textContent = R.text; body.appendChild(rd);
    if (R.audio) body.appendChild(playBtn(R.audio, t('listenReading')));
  } else if (R.questions && R.questions.length) {
    body.appendChild(sectionTitle(t('answerQuestions')));
  }
  R.questions.forEach(qq => {
    const q = document.createElement('div'); q.className = 'q-block';
    if (!isJapaneseText(qq.q)) q.appendChild(instrLine(/___|\(\s*\d*\s*\)/.test(qq.q) ? 'fillBlankInstr' : 'englishQuestionInstr'));
    const t = document.createElement('div'); t.className = 'q-text'; t.textContent = window.EikenI18n.contentFor(qq.q); q.appendChild(t);
    mcq(q, { options: qq.options.map(o => ({ label: window.EikenI18n.contentFor(o) })), answer: qq.answer, scoreKey: 'p4' });
    body.appendChild(q);
  });
  if (R.ordering && R.ordering.answer && R.ordering.answer.length > 1) {
    body.appendChild(sectionTitle(t('orderingTitle')));
    const ord = document.createElement('div'); ord.className = 'ordering';
    const placed = document.createElement('div'); placed.className = 'placed';
    const bank = document.createElement('div'); bank.className = 'bank';
    let progress = 0, mistakes = 0, doneOrd = false;
    const sc = cur.scores.p4; sc.t++;
    gateAdd();
    // After 2 mistakes, offer to reveal the answer (store APK 1.5): some
    // orderings admit another grammatical order, so never get stuck here.
    // Revealing completes the gate but fails the part (Redo required).
    const revealBtn = document.createElement('button');
    revealBtn.type = 'button'; revealBtn.className = 'reveal-btn';
    revealBtn.textContent = t('revealAnswer');
    revealBtn.style.display = 'none';
    revealBtn.addEventListener('click', () => {
      if (doneOrd) return;
      doneOrd = true;
      placed.innerHTML = '';
      R.ordering.answer.forEach(tok => {
        const sp = document.createElement('span'); sp.className = 'placed-tok'; sp.textContent = tok; placed.appendChild(sp);
      });
      placed.classList.add('complete');
      Array.from(bank.children).forEach(x => { x.disabled = true; });
      revealBtn.style.display = 'none';
      cur.partMistakes = (cur.partMistakes || 0) + 1;
      gateDone();
    });
    R.ordering.tokens.forEach(tok => {
      const b = document.createElement('button'); b.className = 'tok-btn'; b.textContent = tok;
      b.addEventListener('click', () => {
        if (doneOrd || b.disabled) return;
        if (tok === R.ordering.answer[progress]) {
          b.disabled = true; b.classList.add('used');
          const s = document.createElement('span'); s.className = 'placed-tok'; s.textContent = tok; placed.appendChild(s);
          progress++;
          if (progress === R.ordering.answer.length) { doneOrd = true; if (mistakes === 0) sc.c++; placed.classList.add('complete'); revealBtn.style.display = 'none'; gateDone(); }
        } else {
          mistakes++;
          cur.partMistakes = (cur.partMistakes || 0) + 1;
          b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 300);
          if (mistakes >= 2) revealBtn.style.display = '';
        }
      });
      bank.appendChild(b);
    });
    ord.appendChild(placed); ord.appendChild(bank); ord.appendChild(revealBtn); body.appendChild(ord);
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
  body.appendChild(sectionTitle(t('writingRealTitle')));
  const src = document.createElement('div'); src.className = 'source-label';
  src.textContent = t('sourceReal', { label: window.EikenI18n.sourceLabelFor(W.source.label) });
  body.appendChild(src);
  const instr = document.createElement('p'); instr.className = 'lead';
  if (W.kind === 'email') {
    const from = document.createElement('div'); from.className = 'reading-text preserve'; from.textContent = W.from; body.appendChild(from);
    instr.textContent = t('emailInstr', { words: window.EikenI18n.wordsFor(W.words) });
  } else if (W.kind === 'summary') {
    const ps = document.createElement('div'); ps.className = 'reading-text preserve'; ps.textContent = W.passage; body.appendChild(ps);
    instr.textContent = t('summaryInstr', { words: window.EikenI18n.wordsFor(W.words) });
  } else {
    const q = document.createElement('div'); q.className = 'q-text'; q.textContent = W.topic || W.question; body.appendChild(q);
    if (W.points) { const pt = document.createElement('div'); pt.className = 'source-label'; pt.textContent = t('pointsLabel', { points: W.points.join(' ／ ') }); body.appendChild(pt); }
    instr.textContent = t(W.kind === 'essay' ? 'essayInstr' : 'opinionInstr', { words: window.EikenI18n.wordsFor(W.words) });
  }
  body.appendChild(instr);
  const ta = document.createElement('textarea'); ta.className = 'write-area'; ta.rows = 8;
  ta.placeholder = t('writePlaceholder');
  body.appendChild(ta);
  const wc = document.createElement('div'); wc.className = 'word-count'; wc.textContent = t('wordCount', { n: 0 }); body.appendChild(wc);
  ta.addEventListener('input', () => { const n = (ta.value.trim().match(/\S+/g) || []).filter(x => x.length).length; wc.textContent = t('wordCount', { n: ta.value.trim() ? n : 0 }); wstate.words = ta.value.trim() ? n : 0; wcheck(); });
  const modelBtn = document.createElement('button'); modelBtn.className = 'model-btn'; modelBtn.textContent = t('modelBtn');
  body.appendChild(modelBtn);
  const modelWrap = document.createElement('div');
  body.appendChild(modelWrap);
  modelBtn.addEventListener('click', () => {
    if (modelWrap.childNodes.length) return;
    const mt = document.createElement('div'); mt.className = 'sec-title'; mt.textContent = t('modelOfficial'); modelWrap.appendChild(mt);
    const md = document.createElement('div'); md.className = 'reading-text preserve'; md.textContent = String(W.model || '').split('（*上記')[0].trim(); modelWrap.appendChild(md);
    const note = document.createElement('div'); note.className = 'source-label'; note.textContent = t('modelNoteReal', { label: window.EikenI18n.sourceLabelFor(W.source.label) }); modelWrap.appendChild(note);
    const self = document.createElement('div'); self.className = 'self-check';
    const mk = (label, val) => { const b = document.createElement('button'); b.className = 'self-btn'; b.textContent = label;
      b.addEventListener('click', () => { cur.speakingSelf = val; $$('.self-btn', self).forEach(x => x.classList.remove('picked')); b.classList.add('picked'); wstate.self = true; wcheck(); }); return b; };
    self.appendChild(mk(t('selfDone'), 'done')); self.appendChild(mk(t('selfRetry'), 'retry'));
    modelWrap.appendChild(self);
  });
}

/* Part 5 — Speaking + fun check + finish */
function renderSpeaking(body) {
  const L = cur.lesson;
  if (L.writing) { renderWriting(body, L); }
  else {
  body.appendChild(sectionTitle(t('speakingTitle')));
  body.appendChild(playBtn(L.dialogue.audio, t('listenDialogue')));
  const dl = document.createElement('div'); dl.className = 'dialogue';
  dl.innerHTML = L.dialogue.lines.map(l => '<div class="dline"><span class="dwho">' + window.EikenI18n.contentFor(l.who) + '</span> ' + l.text + '</div>').join('');
  body.appendChild(dl);
  const self = document.createElement('div'); self.className = 'self-check';
  gateAdd();
  let selfCounted = false;
  const mk = (label, val) => { const b = document.createElement('button'); b.className = 'self-btn'; b.textContent = label;
    b.addEventListener('click', () => { cur.speakingSelf = val; $$('.self-btn', self).forEach(x => x.classList.remove('picked')); b.classList.add('picked'); if (!selfCounted) { selfCounted = true; gateDone(); } }); return b; };
  self.appendChild(mk(t('selfDone'), 'done')); self.appendChild(mk(t('selfRetry'), 'retry'));
  body.appendChild(self);
  }
  body.appendChild(sectionTitle(t('funCheckTitle')));
  L.funcheck.forEach(fc => {
    const q = document.createElement('div'); q.className = 'q-block';
    if (fc.kind === 'image-word') { const im = document.createElement('img'); im.className = 'fc-img'; im.src = wordImage(fc.image); im.alt = ''; q.appendChild(im); }
    if (fc.kind === 'audio-image' || fc.kind === 'audio-text') q.appendChild(playBtn(fc.audio, t('listen')));
    if (fc.kind === 'text') { if (!isJapaneseText(fc.q)) q.appendChild(instrLine('fillBlankInstr')); const t = document.createElement('div'); t.className = 'q-text'; t.textContent = window.EikenI18n.contentFor(fc.q); q.appendChild(t); }
    const isImg = fc.kind === 'audio-image';
    mcq(q, { options: fc.options.map(o => isImg ? wordOpt(o) : { label: o }), answer: fc.answer, scoreKey: 'p5' });
    body.appendChild(q);
  });
  body.insertAdjacentHTML('beforeend', nextButton(t('finishNext')));
  bindNext();
}

function finishLesson() {
  clearInterval(cur.timerInt);
  cur.partsDone[4] = true;
  const L = cur.lesson;
  const seconds = Math.round((Date.now() - cur.startedAt) / 1000);
  const stars = cur.partsDone.filter(Boolean).length;
  const prog = loadProgress();
  // Redoing a lesson must never lose the best result.
  const prev = prog.lessons[L.key] || {};
  const bestScore = (a, b) => {
    if (!a) return b || null; if (!b) return a;
    return (b.c > a.c || (b.c === a.c && b.t > a.t)) ? b : a;
  };
  const mergedScores = {};
  ['p1', 'p2', 'p3', 'p4', 'p5'].forEach(k => {
    mergedScores[k] = bestScore((prev.partScores || {})[k], cur.scores[k]);
  });
  const words = (prev.wordsLearned || []).slice();
  L.words.forEach(w => { if (!words.includes(w.w)) words.push(w.w); });
  prog.lessons[L.key] = {
    done: true, stage: L.stage, num: L.num,
    date: prev.date && prev.date < new Date().toISOString() ? prev.date : new Date().toISOString(),
    stars: Math.max(prev.stars || 0, stars), seconds: Math.max(prev.seconds || 0, seconds),
    partScores: mergedScores,
    funCheck: bestScore(prev.funCheck, { c: cur.scores.p5.c, t: cur.scores.p5.t }),
    speakingSelf: cur.speakingSelf,
    wordsLearned: words
  };
  saveProgress(prog);
  const body = $('#part-body');
  const meta = window.STAGE_META[L.stage];
  const names = window.EikenI18n.partShort(L.stage);
  body.innerHTML = '<div class="finish"><div class="finish-title">' + t('finishTitle', { num: L.num }) + '</div>' +
    '<div class="finish-stars">' + '★'.repeat(stars) + '☆'.repeat(5 - stars) + '</div>' +
    names.map((n, i) => { const s = cur.scores['p' + (i + 1)]; return '<div class="finish-row">' + n + '： ' + t('correctCount', { c: s.c, t: s.t }) + '</div>'; }).join('') +
    '<p class="lead">' + t('showParent') + '</p>' +
    '<button class="big-btn" id="home-btn">' + t('homeBtn') + '</button></div>';
  $('#home-btn').addEventListener('click', goHome);
  window.scrollTo(0, 0);
}

document.addEventListener('eiken-lang-changed', () => {
  document.title = t('appTitle');
  if (cur) {
    $('#lesson-title').textContent = window.EikenI18n.gradeName(cur.lesson.stage) + ' ' +
      t('lessonTitle', { num: cur.lesson.num, topic: window.EikenI18n.topicFor(cur.lesson) });
    renderPart();
  } else renderHome();
  if (window.renderLangPicker) window.renderLangPicker();
});
document.addEventListener('DOMContentLoaded', () => {
  document.title = t('appTitle');
  renderHome();
  const backBtn = $('#back-home-btn');
  if (backBtn) backBtn.addEventListener('click', goHome);
  const menuBtn = $('#back-menu-btn');
  if (menuBtn) menuBtn.addEventListener('click', () => { homeView = 'menu'; renderHome(); window.scrollTo(0, 0); });
});
