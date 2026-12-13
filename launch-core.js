(function(root) {
  'use strict';
  function validateDonationUrl(value) {
    const text = String(value || '').trim();
    if (!text) return '';
    if (text !== 'https://cash.app/$wholedonuts') throw new Error('Only the owner-confirmed Cash App route https://cash.app/$wholedonuts is allowed. Chime uses $wholedonuts manually in the official app.');
    return text;
  }
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function assets(config, value) {
    const donationUrl = validateDonationUrl(value);
    const ecosystemUrl = config.ecosystemUrl;
    const m = config.movement;
    const goal = '$' + m.goalAmount.toLocaleString('en-US');
    const profile = `${m.displayName} (@${m.username})\n${m.bio}\nGoal: ${goal} — ${m.goalLabel}`;
    const launch = `${m.displayName}: ${goal} goal — ${m.goalLabel}. ${ecosystemUrl}` + (donationUrl ? ` Voluntary support: ${donationUrl} · Chime: $wholedonuts (official app)` : '');
    const request = `Hello,\n\n${profile}\n\nI’m preparing for surgery and asking for voluntary support as I continue building Whole Donuts LLC and the +U movement. Any amount, a share, or a useful connection is appreciated.\n\nSupport via Cash App: ${donationUrl}\nOr open the official Chime app and enter $wholedonuts.\nExplore +U: ${ecosystemUrl}\n\nSupport is voluntary, is not a merchandise purchase, and is not represented as a charitable or tax-deductible donation. Thank you for being part of the whole.\n\nWhole Donuts LLC\nthewholedonuts@gmail.com`;
    const outreach = `Hello,\n\n${profile}\n\nI’m reaching out from Whole Donuts LLC to invite you to +U: a place for practical guides, creative exploration, and useful community connections.\n\nStart here: ${ecosystemUrl}\nExplore TNC: ${ecosystemUrl}#tnc\nExplore AWD: ${ecosystemUrl}#awd\nVoluntary support: ${donationUrl} · Chime: $wholedonuts (official app)\n\nWould you share the movement or connect us with someone who could contribute a skill, resource, or opportunity? Support is optional and separate from merchandise purchases; it is not represented as a charitable or tax-deductible donation.\n\nThank you,\nWhole Donuts LLC\nthewholedonuts@gmail.com`;
    return {donationUrl, ecosystemUrl, launch, request, outreach, profile, goal,
      x: 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(launch),
      facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(ecosystemUrl),
      linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(ecosystemUrl),
      requestEmail: 'mailto:?subject=' + encodeURIComponent('A voluntary support request before surgery — Whole Donuts LLC') + '&body=' + encodeURIComponent(request),
      outreachEmail: 'mailto:?subject=' + encodeURIComponent('An invitation to +U — Whole Donuts LLC') + '&body=' + encodeURIComponent(outreach)};
  }
  function donorPage(config, value) {
    const a = assets(config, value);
    if (!a.donationUrl) throw new Error('Save your Cash App link first.');
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Whole Donuts LLC — voluntary support</title><style>body{margin:0;font:1rem/1.6 system-ui,sans-serif;background:#f5f0e6;color:#15130f}main{max-width:760px;margin:auto;padding:2rem 1rem}h1{font-size:2.2rem}a{color:#245238}.button{display:inline-block;background:#15130f;color:#fff;padding:.7rem 1rem;border-radius:999px;text-decoration:none;margin:.25rem .5rem .25rem 0}</style></head><body><main><p>WHOLE DONUTS LLC</p><h1>${escape(a.profile)}</h1><p>Voluntary support. No merchandise purchase. Not represented as a charitable or tax-deductible donation.</p><a class="button" href="${a.donationUrl}">Support on Cash App ↗</a><a class="button" href="${a.ecosystemUrl}">Return to +U ↗</a><p>Chime: $wholedonuts — entered manually in the official app.</p></main></body></html>`;
  }
  const api = {validateDonationUrl, assets, donorPage};
  if (typeof module === 'object') module.exports = api; else root.WholeDonutsLaunch = api;
})(typeof window === 'object' ? window : globalThis);
