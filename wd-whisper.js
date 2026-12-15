(function() {
  'use strict';
  // TheWhisper — always present, one line, Brian's own words only.
  // Rotates daily by date, the way the house already does it.
  // Lines: Brian's confirmed closers and mission lines, verbatim.
  const LINES = [
    '+U is we try, instead of cry.',
    'JUST A FEW CRUMBS MAKES A GREAT BITE.',
    'DO NUT GIVE UP.',
    'NO EXCUSES. JUST TRY. PASS IT ON.',
    'MADE BY +U; 4 ALL',
  ];
  function todaysLine() {
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    return LINES[day % LINES.length];
  }
  function render() {
    const el = document.getElementById('the-whisper');
    if (el) el.textContent = todaysLine();
  }
  window.WDWhisperLine = todaysLine;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
