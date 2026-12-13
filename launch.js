(function() {
  'use strict';
  var core = window.LaunchCore;
  var cfg = window.LAUNCH_CONFIG || {};
  var days = cfg.days || {};
  var fallback = cfg.fallback || 'The donuts are on their way — check back soon.';
  var dateEl = document.querySelector('[data-launch-date]');
  var todayEl = document.querySelector('[data-launch-today]');
  var qrEl = document.querySelector('[data-qr]');
  var qrFallback = document.querySelector('.qr-fallback');
  function ready() {
    if (core && core.todayEntry) {
      var entry = core.todayEntry(days, fallback);
      if (dateEl) dateEl.textContent = entry.dateLabel;
      if (todayEl) todayEl.textContent = entry.pick;
    } else {
      if (dateEl) dateEl.textContent = '';
      if (todayEl) todayEl.textContent = fallback;
    }
    var url = window.location.href.split('#')[0];
    if (qrEl && window.QRCode) {
      try {
        new window.QRCode(qrEl, { text: url, width: 160, height: 160 });
      } catch (err) {
        if (qrFallback) qrFallback.hidden = false;
      }
    } else if (qrFallback) {
      qrFallback.hidden = false;
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ready);
  } else {
    ready();
  }
})();
