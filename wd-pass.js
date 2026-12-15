(function() {
  'use strict';
  // Whole Donuts — "To Be Continued" QR (B2) page glue (FINAL BUILD, Dec 15, 2026).
  //
  // Runs on any door page that loads it (pass.html in this package;
  // the live entry after the wiring step in DEPLOY.md). Three jobs:
  //   1. Arrive: if the URL carries ?p=<token>, remember the passer
  //      for this visit only (sessionStorage — gone when the tab
  //      closes, never a cookie, never sent anywhere by itself).
  //   2. Enter: when the entry act completes, the page calls
  //      window.WDEntryComplete(). That counts the entry (B1) and,
  //      if a passer brought this person in, credits the passer with
  //      the pass:<token> event. Then it sends the new person to
  //      their own To Be Continued (pass.html).
  //   3. Pass: on pass.html, show the person's own QR (their token,
  //      made once and kept only on this device), their invitation,
  //      and their own pass count from the endpoint's /mine route.
  const core = window.WholeDonutsPass;
  if (!core) return;
  const TOKEN_KEY = 'wd-pass-token';
  const PASSER_KEY = 'wd-pass-from';

  function myToken() {
    try {
      const saved = localStorage.getItem(TOKEN_KEY);
      if (core.isToken(saved)) return saved;
      const fresh = core.makeToken();
      localStorage.setItem(TOKEN_KEY, fresh);
      return fresh;
    } catch (e) {
      return core.makeToken(); // private mode etc. — a QR for this visit still works
    }
  }

  function capturePasser() {
    const token = core.tokenFromUrl(window.location.href);
    if (!token) return;
    if (token === myToken()) return; // your own QR never credits yourself
    try { sessionStorage.setItem(PASSER_KEY, token); } catch (e) { /* visit still counts as an entry */ }
  }

  function pendingPasser() {
    try { return sessionStorage.getItem(PASSER_KEY) || ''; } catch (e) { return ''; }
  }

  function clearPasser() {
    try { sessionStorage.removeItem(PASSER_KEY); } catch (e) {}
  }

  window.WDEntryComplete = function() {
    if (typeof window.wdCount === 'function') {
      window.wdCount('entry');
      const passer = pendingPasser();
      if (passer && core.isToken(passer)) window.wdCount(core.creditEvent(passer));
    }
    clearPasser();
    myToken(); // the new person's own To Be Continued now exists
  };

  function renderPassScreen() {
    const qrBox = document.getElementById('tbc-qr');
    if (!qrBox) return; // not the pass screen — arrival/entry jobs only
    const token = myToken();
    const url = core.passUrl(token);
    const invite = core.invitation(token);
    const inviteField = document.getElementById('tbc-invite');
    if (inviteField) inviteField.value = invite;
    const link = document.getElementById('tbc-link');
    if (link) { link.href = url; link.textContent = url; }
    if (typeof qrcode === 'function') {
      // Same bundled-generator pattern as launch.js (Dec 13, verified live).
      const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
      qrBox.innerHTML = qr.createSvgTag({cellSize: 5, margin: 20, scalable: true});
    }
    const countBox = document.getElementById('tbc-my-count');
    const endpoint = window.WD_COUNTER_ENDPOINT;
    if (countBox && endpoint) {
      const mineUrl = endpoint.replace(/\/count\/?$/, '') + '/mine?t=' + encodeURIComponent(token);
      fetch(mineUrl).then(r => r.json()).then(data => {
        if (typeof data.passes === 'number') countBox.textContent = String(data.passes);
      }).catch(() => { /* the count is a credit, not a gate — silence on failure */ });
    } else if (countBox && window.WD_COUNTER_DEMO && typeof window.wdCounts === 'function') {
      window.wdCounts(counts => { countBox.textContent = String(counts[core.creditEvent(token)] || 0); });
    }
    const copyButton = document.getElementById('tbc-copy');
    if (copyButton && inviteField) {
      copyButton.addEventListener('click', async () => {
        const status = document.getElementById('tbc-status');
        try { await navigator.clipboard.writeText(invite); if (status) status.textContent = 'Copied. Paste it anywhere — the passing is yours to do.'; }
        catch (_) { inviteField.focus(); inviteField.select(); if (status) status.textContent = 'Copy is blocked here — the text is selected, copy it by hand.'; }
      });
    }
    const downloadButton = document.getElementById('tbc-download');
    if (downloadButton) {
      downloadButton.addEventListener('click', () => {
        const svg = qrBox.querySelector('svg');
        if (!svg) return;
        const blobUrl = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], {type: 'image/svg+xml'}));
        const a = document.createElement('a'); a.href = blobUrl; a.download = 'to-be-continued-qr.svg';
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      });
    }
  }

  capturePasser();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderPassScreen);
  else renderPassScreen();
})();
