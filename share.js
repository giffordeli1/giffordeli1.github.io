/* Share buttons (the family, 2026-12-17).
   Phones and tablets: the phone's own share sheet.
   PC/Mac (a mouse and hover): a small menu -- Copy link, Email, Post on X -- because a desktop share sheet often shows nothing useful.
   Without script, the button is a plain link to the page. */
(function () {
  var desktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var menu = null;
  var opener = null;

  var css = document.createElement('style');
  css.textContent =
    '.share-menu{position:absolute;z-index:50;min-width:180px;padding:6px;background:var(--surface,#fff);' +
    'border:1px solid var(--line,#ddd);border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.14)}' +
    '.share-item{display:block;padding:9px 12px;border-radius:8px;color:var(--link,#1a5c38);font-weight:600;' +
    'font-size:15px;text-decoration:none;white-space:nowrap}' +
    '.share-item:hover,.share-item:focus-visible{background:rgba(0,0,0,.06);outline:none}';
  document.head.appendChild(css);

  function close() {
    if (menu) { menu.remove(); menu = null; }
    if (opener) { opener.setAttribute('aria-expanded', 'false'); }
    document.removeEventListener('click', outside, true);
    document.removeEventListener('keydown', onKey);
  }
  function outside(e) {
    if (menu && !menu.contains(e.target) && !(opener && opener.contains(e.target))) { close(); }
  }
  function onKey(e) {
    if (e.key === 'Escape') { var o = opener; close(); if (o) { o.focus(); } }
  }
  function copyLink(a, url) {
    var label = a.querySelector('span');
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(function () {
        label.textContent = 'Link copied';
        setTimeout(function () { label.textContent = 'Share'; }, 2000);
      }, function () { location.href = url; });
    } else {
      location.href = url;
    }
  }
  function item(text, href, newTab) {
    var i = document.createElement('a');
    i.className = 'share-item';
    i.setAttribute('role', 'menuitem');
    i.textContent = text;
    i.href = href;
    if (newTab) { i.target = '_blank'; i.rel = 'noopener noreferrer'; }
    i.addEventListener('click', function () { setTimeout(close, 0); });
    return i;
  }
  function openMenu(a, url, title) {
    close();
    opener = a;
    a.setAttribute('aria-expanded', 'true');
    menu = document.createElement('div');
    menu.className = 'share-menu';
    menu.setAttribute('role', 'menu');
    var copy = item('Copy link', url, false);
    copy.addEventListener('click', function (e) { e.preventDefault(); copyLink(a, url); });
    menu.appendChild(copy);
    menu.appendChild(item('Email', 'mailto:?subject=' + encodeURIComponent(title) +
      '&body=' + encodeURIComponent(title + '\n' + url), false));
    menu.appendChild(item('Post on X', 'https://x.com/intent/post?text=' + encodeURIComponent(title) +
      '&url=' + encodeURIComponent(url), true));
    document.body.appendChild(menu);
    var r = a.getBoundingClientRect();
    var maxLeft = window.scrollX + document.documentElement.clientWidth - menu.offsetWidth - 8;
    menu.style.left = Math.max(8, Math.min(r.left + window.scrollX, maxLeft)) + 'px';
    menu.style.top = (r.bottom + window.scrollY + 6) + 'px';
    copy.focus();
    setTimeout(function () {
      document.addEventListener('click', outside, true);
      document.addEventListener('keydown', onKey);
    }, 0);
  }

  document.querySelectorAll('a.share').forEach(function (a) {
    var url = new URL(a.getAttribute('href'), location.href).href;
    var title = a.dataset.shareTitle || document.title;
    if (desktop) { a.setAttribute('aria-haspopup', 'menu'); a.setAttribute('aria-expanded', 'false'); }
    a.addEventListener('click', function (e) {
      if (desktop) {
        e.preventDefault();
        if (menu && opener === a) { close(); } else { openMenu(a, url, title); }
      } else if (navigator.share) {
        e.preventDefault();
        navigator.share({ title: title, url: url }).catch(function () {});
      } else if (navigator.clipboard && window.isSecureContext) {
        e.preventDefault();
        copyLink(a, url);
      }
    });
  });
}());
