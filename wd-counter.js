/*
 * Whole Donuts — numbers-only counter (FINAL BUILD, Dec 15, 2026)
 *
 * This is the Dec 8, 2026 candidate module carried over unchanged in
 * behavior for the final WD INPUT build. Brian's law: counts and
 * patterns only. No names, no cookies, no device IDs, no
 * fingerprinting, nothing personal — ever. This module sends ONE
 * thing to the counting endpoint: an event name. The endpoint adds 1.
 *
 * Usage:
 *   wdCount('touch')                    — a tap arrived at the door
 *   wdCount('entry')                    — the first act completed (entered)
 *   wdCount('class:just-try')           — a class was touched
 *   wdCount('gallery:piece-slug')       — a Gallery place of interest
 *   wdCount('whisper:place-slug')       — a Whisper place of interest
 *
 * Config (set in wd-counter-config.js, loaded before this file):
 *   window.WD_COUNTER_ENDPOINT — the counting endpoint URL (set at deploy).
 *   window.WD_COUNTER_DEMO = true — local demo mode: counts stay in the
 *   page (in-memory + localStorage on THIS device only) so the build
 *   can be tapped through without any server. Demo counts never leave
 *   the device.
 */
(function () {
  'use strict';

  var SEED = { entry: 1140 }; // Brian's word, Dec 8 2026: entries start at 1140.
  var demoCounts = null;

  function loadDemoCounts() {
    if (demoCounts) return demoCounts;
    demoCounts = {};
    try {
      var raw = localStorage.getItem('wd-counter-demo');
      if (raw) demoCounts = JSON.parse(raw) || {};
    } catch (e) { /* private mode etc. — counts just live in memory */ }
    Object.keys(SEED).forEach(function (k) {
      if (typeof demoCounts[k] !== 'number') demoCounts[k] = SEED[k];
    });
    return demoCounts;
  }

  function saveDemoCounts() {
    try { localStorage.setItem('wd-counter-demo', JSON.stringify(demoCounts)); } catch (e) {}
  }

  function wdCount(eventName) {
    if (typeof eventName !== 'string' || !eventName) return;
    if (window.WD_COUNTER_DEMO) {
      var counts = loadDemoCounts();
      counts[eventName] = (counts[eventName] || 0) + 1;
      saveDemoCounts();
      document.dispatchEvent(new CustomEvent('wd-count', { detail: { event: eventName, counts: counts } }));
      return;
    }
    var endpoint = window.WD_COUNTER_ENDPOINT;
    if (!endpoint) return; // not deployed yet — counting silently does nothing
    var url = endpoint + '?e=' + encodeURIComponent(eventName);
    try {
      if (navigator.sendBeacon) { navigator.sendBeacon(url); return; }
    } catch (e) { /* fall through to fetch */ }
    try { fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true }); } catch (e) {}
  }

  // Read the current tally. Live mode: fetched from the endpoint's read URL
  // (Brian-only — never set on a public page). Demo mode: the in-page counts.
  function wdCounts(callback) {
    if (window.WD_COUNTER_DEMO) { callback(loadDemoCounts()); return; }
    var readUrl = window.WD_COUNTER_READ_URL;
    if (!readUrl) { callback({}); return; }
    fetch(readUrl).then(function (r) { return r.json(); }).then(callback).catch(function () { callback({}); });
  }

  window.wdCount = wdCount;
  window.wdCounts = wdCounts;
})();
