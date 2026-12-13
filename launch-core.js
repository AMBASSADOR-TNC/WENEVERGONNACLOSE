(function(root) {
  'use strict';
  var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }
  function dayOfYear(date) {
    var start = new Date(date.getFullYear(), 0, 0);
    return Math.floor((date - start) / 86400000);
  }
  function dateLabel(date) {
    return WEEKDAYS[date.getDay()] + ', ' + MONTHS[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear();
  }
  function pickFor(date, days, fallback) {
    var keys = Object.keys(days || {}).sort();
    if (!keys.length) return fallback;
    var today = dayKey(date);
    if (days[today]) return days[today];
    var doy = dayOfYear(date);
    return days[keys[doy % keys.length]];
  }
  function todayEntry(days, fallback) {
    var now = new Date();
    return { date: now, dateLabel: dateLabel(now), pick: pickFor(now, days, fallback) };
  }
  root.LaunchCore = {
    dayKey: dayKey,
    dayOfYear: dayOfYear,
    dateLabel: dateLabel,
    pickFor: pickFor,
    todayEntry: todayEntry
  };
})(typeof window !== 'undefined' ? window : this);
