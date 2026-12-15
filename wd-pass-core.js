(function(root) {
  'use strict';
  // Whole Donuts — "To Be Continued" QR (B2) core logic (FINAL BUILD, Dec 15, 2026).
  //
  // Brian's design (Dec 10, 2026, approved "All ways in all ways"):
  // every person who enters receives their own QR, named "To Be
  // Continued." The QR sends to the one door, wenevergonnaclose.com.
  // When the person they passed it to completes entry, the passer is
  // credited — a count in the Pot o' Positivity. Counts only, never
  // personal information.
  //
  // How the credit works without holding anything personal: the
  // passer's own device makes a random token (10 characters, no
  // name, no contact, no device ID — it exists only on that device
  // and in the QR they choose to show). The token rides in the door
  // URL as ?p=<token>. A completed entry that arrived through it
  // fires ONE counting event, pass:<token>, at the B1 endpoint. The
  // endpoint holds a number next to that random string — nothing
  // else, about nobody. Clearing the device's storage retires it.
  const DOOR_URL = 'https://wenevergonnaclose.com/';
  const TOKEN_ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789'; // no l, o, 0, 1 — nothing look-alike
  const TOKEN_LENGTH = 10;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function isToken(value) {
    return typeof value === 'string' && /^[a-z2-9]{10}$/.test(value);
  }
  function makeToken(random) {
    const next = typeof random === 'function' ? random : Math.random;
    let token = '';
    for (let i = 0; i < TOKEN_LENGTH; i++) {
      token += TOKEN_ALPHABET[Math.floor(next() * TOKEN_ALPHABET.length)];
    }
    return token;
  }
  function passUrl(token, base) {
    if (!isToken(token)) throw new Error('A To Be Continued QR needs a valid passer token.');
    return (base || DOOR_URL) + '?p=' + token;
  }
  function tokenFromUrl(value) {
    const text = String(value || '');
    const match = /[?&]p=([a-z2-9]{10})(?:[&#]|$)/i.exec(text);
    if (!match) return '';
    const token = match[1].toLowerCase();
    return isToken(token) ? token : '';
  }
  function creditEvent(token) {
    if (!isToken(token)) throw new Error('No passer token, no credit event.');
    return 'pass:' + token;
  }
  // The person-specific brief explanation, given just before the
  // first share (THE BRIDGE, viral rule 4). Drafted from Brian's own
  // mechanics — draw, tap "That's me," you are in — his word can
  // change any line of it.
  function invitation(token, base) {
    const url = passUrl(token, base);
    return `This is my To Be Continued.\n\nI drew my stick figure, tapped "That's me," and I was in — free, ten seconds, no name, no money, nothing personal. Now it is your turn: ${url}\n\nDraw your figure, tap "That's me," and you get your own To Be Continued to pass on. Every pass counts. +U is we try, instead of cry.\n\nPASS IT ON.`;
  }
  const api = {DOOR_URL, TOKEN_LENGTH, escape, isToken, makeToken, passUrl, tokenFromUrl, creditEvent, invitation};
  if (typeof module === 'object') module.exports = api; else root.WholeDonutsPass = api;
})(typeof window === 'object' ? window : globalThis);
