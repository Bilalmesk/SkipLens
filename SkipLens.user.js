// ==UserScript==
// @name SkipLens
// @namespace https://github.com/Bilalmesk/SkipLens
// @version 1.0.0
// @description Preview and unwrap embedded HTTPS destinations locally.
// @match https://coinilium.net/*
// @match https://blog.klublog.com/*
// @match https://sfl.gl/*
// @match https://kisalt.digital/*
// @match https://adtival.network/*
// @match https://kongutoday.com/*
// @match https://proappapk.com/*
// @match https://hipsonyc.com/*
// @match https://ecryptly.com/*
// @match https://equickle.com/*
// @match https://www.youtube.com/*
// @match https://www.google.com/*
// @match https://l.facebook.com/*
// @match https://l.instagram.com/*
// @match https://www.reddit.com/*
// @match https://linkvertise.com/*
// @grant GM_getValue
// @grant GM_setValue
// @grant GM_registerMenuCommand
// @noframes
// @run-at document-end
// ==/UserScript==
(() => {
  'use strict';
  const rules = new Map(Object.entries({
    "coinilium.net": "id",
    "blog.klublog.com": "safe",
    "sfl.gl": "u",
    "kisalt.digital": "u",
    "adtival.network": "shortid",
    "kongutoday.com": "safe",
    "proappapk.com": "safe",
    "hipsonyc.com": "safe",
    "ecryptly.com": "id",
    "equickle.com": "id",
    "www.youtube.com": "q",
    "www.google.com": "q",
    "l.facebook.com": "u",
    "l.instagram.com": "u",
    "www.reddit.com": "url",
    "linkvertise.com": "r"
}));
  const paths = {
    'www.youtube.com': '/redirect',
    'www.google.com': '/url',
    'l.facebook.com': '/l.php',
    'www.reddit.com': '/out'
  };

  function decode(value) {
    for (let i = 0; i <= 3; i++) {
      if (/^https:\/\//i.test(value)) {
        if (/[\x00-\x20\\]/.test(value)) return null;
        const url = new URL(value);
        if (url.username || url.password || url.port ||
            !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname) ||
            /\.(local|internal|localhost)$/.test(url.hostname)) return null;
        return url;
      }
      if (value.includes('%')) value = decodeURIComponent(value);
      else {
        const bytes = atob(value.replaceAll('-', '+').replaceAll('_', '/').replaceAll(' ', '+'));
        value = new TextDecoder('utf-8', {fatal:true}).decode(Uint8Array.from(bytes, c => c.charCodeAt(0)));
      }
    }
    return null;
  }

  function resolve(input) {
    try {
      if (input.length > 32768) return null;
      let url = new URL(input);
      const seen = new Set();
      while (rules.has(url.hostname)) {
        const host = url.hostname;
        if (url.protocol !== 'https:' || url.port || seen.has(host) || seen.size >= 6) return null;
        if (paths[host] && paths[host] !== url.pathname) break;
        const values = url.searchParams.getAll(rules.get(host));
        if (!values.length) break;
        if (values.length !== 1 || !values[0]) return null;
        seen.add(host);
        url = decode(values[0]);
        if (!url) return null;
      }
      return seen.size ? url.href : null;
    } catch {
      return null;
    }
  }

  if (typeof window === 'undefined') {
    module.exports = {resolve, rules, paths};
    return;
  }
  const source = location.href;
  const key = 'trusted:' + location.origin;
  GM_registerMenuCommand('Reset automatic skips for this site', () => GM_setValue(key, []));
  const target = resolve(source);
  if (!target) return;
  const origin = new URL(target).origin;
  const trusted = GM_getValue(key, []);
  function go() {
    if (location.href === source) location.replace(target);
  }
  if (trusted.includes(origin)) return go();

  const container = document.createElement('div');
  const root = container.attachShadow({mode:'closed'});
  document.body.append(container);
  function add(parent, tag, text = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }
  add(root, 'style', `
    dialog{font:16px/1.5 system-ui;color:#eff6ff;background:#101d2b;border:1px solid #385069;
      padding:25px;border-radius:18px;width:min(400px,80vw);box-sizing:border-box;overflow-wrap:anywhere}
    dialog::backdrop{background:#06101bbb}
    strong{color:#73ead2;letter-spacing:2px;font-size:12px}
    h2{margin:8px 0;font-size:22px}
    p{background:#081421;padding:12px;border-radius:8px;max-height:24vh;overflow:auto;font:14px/1.5 monospace}
    button{font:inherit;font-weight:600;border:none;border-radius:8px;background:#294057;color:white;
      padding:9px 15px;margin:18px 8px 0 0;cursor:pointer}
    button:last-child{background:#73ead2;color:#09272a}
    label{font-size:14px}
  `);
  const box = add(root, 'dialog');
  box.setAttribute('aria-label', 'SkipLens destination preview');
  add(box, 'strong', 'SKIPLENS  /  DESTINATION');
  add(box, 'h2', new URL(target).hostname);
  add(box, 'p', target).dir = 'ltr';
  const label = add(box, 'label');
  const remember = add(label, 'input');
  remember.type = 'checkbox';
  label.append(' Always skip from ' + location.hostname + ' to this host');
  const row = add(box, 'div');
  const stay = add(row, 'button', 'Stay');
  stay.autofocus = true;
  stay.onclick = () => box.close();
  add(row, 'button', 'Continue').onclick = event => {
    if (!event.isTrusted || location.href !== source) return box.close();
    if (remember.checked) GM_setValue(key, [...trusted, origin]);
    go();
  };
  box.onclose = () => container.remove();
  box.showModal();
})();
