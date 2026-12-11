/* Eiken portal — progress sync via Google sign-in (Firebase Auth + Firestore).
   Inert until FIREBASE_CONFIG below is filled in with the project's web config
   (Firebase console > Project settings > Your apps > Web app). The config
   values are not secrets; access is controlled by Firestore security rules:
     match /users/{uid} {
       allow read, write: if request.auth != null && request.auth.uid == uid;
     }
   Local storage stays the working copy; the cloud copy merges with the same
   rules as the Export/Import feature, so no device can lose progress. */
(function () {
  'use strict';
  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyDNjzEIrQonWvX6j-5iZ5NK0Lgpx4tjwjg",
    authDomain: "eiken-portal-29910.firebaseapp.com",
    projectId: "eiken-portal-29910",
    storageBucket: "eiken-portal-29910.firebasestorage.app",
    messagingSenderId: "908426292431",
    appId: "1:908426292431:web:5ecac5bebc8a1ba8c61bba"
  };

  var CFG = (typeof window !== 'undefined' && window.EIKEN_FIREBASE_CONFIG) || FIREBASE_CONFIG;
  if (!CFG || typeof firebase === 'undefined' || !firebase.auth || !firebase.firestore) return;

  var PKEY = 'eikenKidsProgress.v1', EKEY = 'eikenExamHistory.v1';

  /* ---- merge logic: identical semantics to Export/Import (window.EikenXfer) ---- */
  function read(key, fb) { try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } }
  function best(x, y) { if (!x) return y || null; if (!y) return x; if ((y.c || 0) > (x.c || 0)) return y; if ((y.c || 0) === (x.c || 0) && (y.t || 0) > (x.t || 0)) return y; return x; }
  function mergeRec(a, b) {
    if (!a) return b; if (!b) return a;
    var out = {}, k;
    for (k in a) out[k] = a[k];
    for (k in b) out[k] = b[k];
    out.done = !!(a.done || b.done);
    out.stars = Math.max(a.stars || 0, b.stars || 0);
    out.seconds = Math.max(a.seconds || 0, b.seconds || 0);
    var dates = [a.date, b.date].filter(Boolean).sort();
    out.date = dates.length ? dates[0] : null;
    var seen = {}, words = [];
    (a.wordsLearned || []).concat(b.wordsLearned || []).forEach(function (w) { if (!seen[w]) { seen[w] = 1; words.push(w); } });
    out.wordsLearned = words;
    out.partScores = {};
    var pk = {}, all = Object.keys(a.partScores || {}).concat(Object.keys(b.partScores || {}));
    all.forEach(function (key) { pk[key] = 1; });
    Object.keys(pk).forEach(function (key) { out.partScores[key] = best((a.partScores || {})[key], (b.partScores || {})[key]); });
    out.funCheck = best(a.funCheck, b.funCheck);
    return out;
  }
  function mergeLessons(cur, inc) {
    var out = {}, all = {};
    Object.keys(cur || {}).concat(Object.keys(inc || {})).forEach(function (k) { all[k] = 1; });
    Object.keys(all).forEach(function (k) { out[k] = mergeRec((cur || {})[k], (inc || {})[k]); });
    return out;
  }
  function mergeExams(cur, inc) {
    var seen = {}, out = [];
    (cur || []).concat(inc || []).forEach(function (r) {
      if (!r) return;
      var k = [r.grade, r.session, r.score, r.total, r.date].join('|');
      if (!seen[k]) { seen[k] = 1; out.push(r); }
    });
    out.sort(function (x, y) { return String(x.date || '').localeCompare(String(y.date || '')); });
    return out.slice(-200);
  }
  function readLocal() {
    var p = read(PKEY, { lessons: {} }); if (!p.lessons) p.lessons = {};
    var ex = read(EKEY, []); if (!Array.isArray(ex)) ex = [];
    return { lessons: p, examHistory: ex };
  }
  function writeLocal(data) {
    try {
      localStorage.setItem(PKEY, JSON.stringify(data.lessons));
      localStorage.setItem(EKEY, JSON.stringify(data.examHistory));
    } catch (e) {}
  }
  function mergeData(local, cloud) {
    cloud = cloud || {};
    var cl = (cloud.lessons && cloud.lessons.lessons) || {};
    return {
      lessons: { lessons: mergeLessons(local.lessons.lessons, cl) },
      examHistory: mergeExams(local.examHistory, Array.isArray(cloud.examHistory) ? cloud.examHistory : [])
    };
  }
  function snapshot() {
    try { return (localStorage.getItem(PKEY) || '') + '|' + (localStorage.getItem(EKEY) || ''); }
    catch (e) { return ''; }
  }

  /* ---- Firebase ---- */
  try { if (!firebase.apps.length) firebase.initializeApp(CFG); } catch (e) { return; }
  var auth = firebase.auth(), db = firebase.firestore();
  var user = null, lastSnap = null, syncing = false;

  /* ---- UI ---- */
  var btn = document.createElement('button');
  btn.id = 'eikenSyncBtn'; btn.type = 'button';
  btn.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99999;padding:9px 16px;border-radius:999px;border:2px solid #6b6b6b;background:rgba(255,255,255,0.94);color:#222;font-size:14px;font-weight:600;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,0.28);max-width:70vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
  var panel = document.createElement('div');
  panel.id = 'eikenSyncPanel';
  panel.style.cssText = 'position:fixed;left:12px;bottom:60px;z-index:99999;background:#fff;border:2px solid #6b6b6b;border-radius:14px;padding:12px 14px;box-shadow:0 4px 16px rgba(0,0,0,0.25);display:none;font-size:14px;color:#222;max-width:80vw';
  function setBtn(text) { btn.textContent = text; }
  function renderPanel() {
    panel.innerHTML = '';
    var who = document.createElement('div');
    who.textContent = (user.displayName || '') + (user.email ? ' (' + user.email + ')' : '');
    who.style.cssText = 'font-weight:700;margin-bottom:8px;overflow-wrap:break-word';
    panel.appendChild(who);
    var row = document.createElement('div');
    var syncBtn = document.createElement('button'); syncBtn.type = 'button'; syncBtn.textContent = '今すぐ同期';
    syncBtn.style.cssText = 'padding:7px 14px;border-radius:999px;border:2px solid #4dabf7;background:#e7f5ff;font-weight:700;cursor:pointer;margin-right:8px';
    syncBtn.addEventListener('click', function () { syncNow(true); });
    var outBtn = document.createElement('button'); outBtn.type = 'button'; outBtn.textContent = 'ログアウト';
    outBtn.style.cssText = 'padding:7px 14px;border-radius:999px;border:2px solid #adb5bd;background:#f1f3f5;font-weight:700;cursor:pointer';
    outBtn.addEventListener('click', function () { auth.signOut(); panel.style.display = 'none'; });
    row.appendChild(syncBtn); row.appendChild(outBtn);
    panel.appendChild(row);
  }
  btn.addEventListener('click', function () {
    if (!user) {
      setBtn('ログイン中…');
      var provider = new firebase.auth.GoogleAuthProvider();
      auth.signInWithPopup(provider).catch(function (e) {
        if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) {
          auth.signInWithRedirect(provider);
          return;
        }
        setBtn('Googleでログイン');
        if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') {
          alert('ログインできませんでした: ' + (e.message || e.code || e));
        }
      });
    } else {
      renderPanel();
      panel.style.display = panel.style.display === 'none' ? '' : 'none';
    }
  });
  function mount() { document.body.appendChild(btn); document.body.appendChild(panel); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  setBtn('Googleでログイン');
  if (auth.getRedirectResult) auth.getRedirectResult().catch(function () {});

  function refreshPortalChips(data) {
    var cl = document.getElementById('chipLessons'); if (!cl) return;
    var lessons = (data.lessons && data.lessons.lessons) || {};
    var done = 0, stars = 0;
    Object.keys(lessons).forEach(function (k) {
      var r = lessons[k] || {};
      if (r.done) done++;
      stars += (typeof r.stars === 'number' ? r.stars : 0);
    });
    cl.textContent = done.toLocaleString('en-US') + ' / 1,044';
    var ce = document.getElementById('chipExams');
    if (ce) ce.textContent = (data.examHistory || []).length.toLocaleString('en-US') + '回';
    var cs = document.getElementById('chipStars');
    if (cs) cs.textContent = stars.toLocaleString('en-US');
  }

  function syncNow(manual) {
    if (!user || syncing) return Promise.resolve();
    syncing = true;
    setBtn('同期中…');
    var ref = db.collection('users').doc(user.uid);
    return ref.get().then(function (snap) {
      var cloud = snap.exists ? snap.data() : null;
      var merged = mergeData(readLocal(), cloud);
      writeLocal(merged);
      refreshPortalChips(merged);
      var payload = { lessons: merged.lessons, examHistory: merged.examHistory };
      var unchanged = cloud &&
        JSON.stringify({ lessons: cloud.lessons, examHistory: cloud.examHistory }) === JSON.stringify(payload);
      if (unchanged) return null;
      payload.updatedAt = new Date().toISOString();
      return ref.set(payload);
    }).then(function () {
      lastSnap = snapshot();
      setBtn('✓ 同期済み');
    }).catch(function (e) {
      setBtn('⚠ 同期エラー');
      if (manual) alert('同期できませんでした: ' + (e.message || e.code || e));
      if (window.console) console.warn('eiken sync:', e);
    }).then(function () { syncing = false; });
  }
  function uploadIfChanged() {
    if (!user || syncing) return;
    if (snapshot() === lastSnap) return;
    syncNow(false);
  }

  auth.onAuthStateChanged(function (u) {
    user = u;
    if (u) { setBtn('同期中…'); syncNow(false); }
    else { setBtn('Googleでログイン'); panel.style.display = 'none'; lastSnap = null; }
  });
  document.addEventListener('visibilitychange', function () {
    if (!user) return;
    if (document.visibilityState === 'hidden') uploadIfChanged();
    else syncNow(false);
  });
  window.addEventListener('pagehide', uploadIfChanged);
  setInterval(uploadIfChanged, 30000);

  window.EikenSync = { syncNow: syncNow, _mergeData: mergeData };
})();
