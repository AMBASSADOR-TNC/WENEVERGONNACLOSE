(function() {
  'use strict';
  var core = window.LaunchCore;
  var config = window.LAUNCH_CONFIG;
  if (!core || !config) {
    return;
  }
  function byId(id) {
    return document.getElementById(id);
  }
  function status(text) {
    var el = byId('status');
    if (el) el.textContent = text;
  }
  async function copy(text, field) {
    try {
      await navigator.clipboard.writeText(text);
      status('Copied to your clipboard.');
      return true;
    } catch (err) {
      status(field ? 'Clipboard access is unavailable. Select and copy the text manually.' : 'Clipboard access is unavailable. Enter $wholedonuts manually in the official Chime app.');
      return false;
    }
  }
  function download(filename, content, type) {
    var blob = new Blob([content], {type: type});
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function() { URL.revokeObjectURL(url); }, 500);
  }
  function setValue(id, value) {
    var field = byId(id);
    if (!field) return;
    field.value = value;
    field.disabled = false;
  }
  function enable(id) {
    var field = byId(id);
    if (field) field.disabled = false;
  }
  function enableLink(id, href) {
    var field = byId(id);
    if (!field) return;
    field.href = href;
    field.setAttribute('aria-disabled', 'false');
  }
  var value = config.donationUrl;
  var qrSvg = '';
  if (value) {
    try {
      var qr = qrcode(0, 'M');
      qr.addData(value);
      qr.make();
      qrSvg = qr.createSvgTag({cellSize:5,margin:20,scalable:true});
      byId('support-qr').innerHTML = qrSvg;
    } catch (err) {
      byId('support-qr').textContent = 'QR generation is unavailable in this browser.';
    }
  }
  core.applyConfig(config);
  core.updateShareLinks(config);
  setValue('profile-copy', core.profileCopy(config));
  setValue('launch-copy', core.launchCopy(config));
  setValue('request-copy', core.requestCopy(config));
  setValue('outreach-copy', core.outreachCopy(config));
  setValue('donation-url', value);
  setValue('support-link', value);
  byId('copy-profile').addEventListener('click', () => copy(core.profileCopy(config), true));
  byId('copy-chime').addEventListener('click', () => copy(config.chimeSign));


  document.querySelectorAll('[data-copy]').forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => copy(byId(button.getAttribute('data-copy')).value, true));
  });
  byId('verify-link').addEventListener('click', () => {
    status(core.verifyLink(value) ? 'Saved support link verified: ' + value : 'Saved support link does not match the owner-confirmed link.');
  });
  byId('native-share').addEventListener('click', async () => {
    if (!navigator.share) {
      status('Sharing is unavailable in this browser. Copy the launch message instead.');
      return;
    }
    try { await navigator.share({title: 'Whole Donuts — Launch Center', text: core.launchCopy(config), url: value}); status('Share sheet opened.'); } catch (err) { status('Share cancelled.'); }
  });
  byId('download-donor').addEventListener('click', () => download('whole-donuts-donor.html',core.donorPage(config,value),'text/html'));
  byId('download-qr').addEventListener('click', () => download('whole-donuts-support-qr.svg',qrSvg,'image/svg+xml'));
  status('Launch assets are ready.');
})();
