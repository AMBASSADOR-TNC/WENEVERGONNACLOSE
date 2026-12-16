/*
 * Whole Donuts — counter configuration (FINAL BUILD, Dec 15, 2026)
 *
 * Load this BEFORE wd-counter.js on any page that counts.
 *
 * WD_COUNTER_ENDPOINT is filled in at deploy time, after the counting
 * Worker exists (see B1-counter/worker/README.md). Until then it stays
 * empty and counting is a silent no-op — the door works exactly as it
 * does today, nothing breaks, nothing is sent anywhere.
 *
 * WD_COUNTER_READ_URL is deliberately NOT set here. The read URL
 * carries Brian's private read key; it never goes in the public repo.
 * Public pages show a person only their own pass count (B2 /mine),
 * never the house tally. Aggregate display is Brian's separate call
 * (Dec 8 counter spec: counts are Brian's private tally by default).
 */
window.WD_COUNTER_ENDPOINT = 'https://wd-counter.1scarmegg.workers.dev/count'; // e.g. 'https://wd-counter.<account>.workers.dev/count'
