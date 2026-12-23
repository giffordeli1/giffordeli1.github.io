/* One play arrow for every video of the site: a white outline in a dark, see-through circle, in the middle (Eric, 2026-12-23).
   Films the site serves itself: after the first tap the browser's own controls take over. YouTube films: the player stays in the page
   under its cover and starts at the tap. Without script both are there from the start, as plain players. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '.vbox{position:relative;display:block;width:100%}.frame>.vbox{height:100%}' +
    '.vplay{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;border-radius:10px;cursor:pointer;' +
    'display:grid;place-items:center;background:none;box-shadow:none;overflow:hidden}' +
    '.vplay img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
    '.vplay span{position:relative;width:64px;height:64px;border-radius:50%;background:rgba(18,18,18,.62);display:grid;place-items:center}' +
    '.vplay svg{width:26px;height:26px;margin-left:3px;display:block}' +
    '.vplay:hover span{background:rgba(18,18,18,.78)}' +
    '.vplay:focus-visible{outline:3px solid #f2c14e;outline-offset:3px}' +
    '@media print{.vplay{display:none}}';
  document.head.appendChild(css);
  var ARROW = '<span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round">' +
    '<path d="M6 3.8v16.4L20 12z"/></svg></span>';

  function cover(player, label, start) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'vplay';
    b.setAttribute('aria-label', label);
    b.innerHTML = ARROW;
    b.addEventListener('click', function () { b.remove(); start(); player.focus(); });
    return b;
  }

  document.querySelectorAll('video[controls]').forEach(function (v) {
    var box = document.createElement('div');
    box.className = 'vbox';
    v.parentNode.insertBefore(box, v);
    box.appendChild(v);
    v.controls = false;
    box.appendChild(cover(v, 'Play the video', function () {
      v.controls = true;
      var p = v.play();
      if (p && p.catch) { p.catch(function () {}); }
    }));
  });

  document.querySelectorAll('.frame > iframe[src*="youtube-nocookie.com/embed/"]').forEach(function (f) {
    var id = (f.src.match(/embed\/([\w-]{11})/) || [])[1];
    if (!id) { return; }
    var b = cover(f, 'Play: ' + (f.title || 'the video'), function () {
      f.allow = 'autoplay; ' + f.allow;
      f.src = f.src + (f.src.indexOf('?') < 0 ? '?' : '&') + 'autoplay=1&playsinline=1';
    });
    var i = document.createElement('img');
    i.alt = f.title || 'Video';
    i.src = f.dataset.poster || 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg';
    i.onerror = function () { i.onerror = null; i.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; };
    b.insertBefore(i, b.firstChild);
    f.parentNode.appendChild(b);
  });
}());
