/* Shared audio playback-rate control.
   Levels: 1 / 1.25 / 1.5 — default 1.5. Choice persists in localStorage
   under one key shared by the lessons app, the exam app and the 7ESL
   practice page (same origin), so setting it once applies everywhere.
   Audio files themselves are never modified.
   The floating button is only shown on pages that set
   window.EIKEN_SHOW_RATE_BTN = true before loading this file
   (currently just the parent page); every other page only applies
   the stored/default rate without showing a control. */
(function () {
  var KEY = 'eikenAudioRate.v1';
  var RATES = [1, 1.25, 1.5];
  function get() {
    var v = null;
    try { v = parseFloat(localStorage.getItem(KEY)); } catch (e) {}
    return RATES.indexOf(v) >= 0 ? v : 1.5;
  }
  function applyTo(a) {
    if (!a) return;
    try { a.playbackRate = get(); } catch (e) {}
  }
  function applyAll() {
    document.querySelectorAll('audio').forEach(applyTo);
  }
  function label() { return '速度 ×' + get(); }
  function set(r) {
    try { localStorage.setItem(KEY, String(r)); } catch (e) {}
    applyAll();
    var b = document.getElementById('eikenRateBtn');
    if (b) b.textContent = label();
  }
  function cycle() {
    var cur = get();
    set(RATES[(RATES.indexOf(cur) + 1) % RATES.length]);
  }
  function init() {
    if (!document.body) return;
    if (window.EIKEN_SHOW_RATE_BTN && !document.getElementById('eikenRateBtn')) {
      var b = document.createElement('button');
      b.id = 'eikenRateBtn';
      b.type = 'button';
      b.textContent = label();
      b.setAttribute('aria-label', '音声の速度を切り替える');
      b.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:99999;padding:9px 16px;border-radius:999px;border:2px solid #6b6b6b;background:rgba(255,255,255,0.94);color:#222;font-size:15px;font-weight:600;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,0.28)';
      b.addEventListener('click', cycle);
      document.body.appendChild(b);
    }
    applyAll();
  }
  window.EikenRate = { get: get, set: set, cycle: cycle, applyTo: applyTo, applyAll: applyAll, init: init, RATES: RATES.slice() };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
