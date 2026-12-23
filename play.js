/* The gold play button in the middle of every film the site serves itself, the same as on the highlight video (2026-12-23).
   After the first tap the browser's own controls take over. Without script they are there from the start. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '.vbox{position:relative;display:block;width:100%}.frame>.vbox{height:100%}' +
    '.vplay{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;border-radius:10px;cursor:pointer;' +
    'display:grid;place-items:center;background:linear-gradient(0deg,rgba(0,0,0,.28),rgba(0,0,0,.03));box-shadow:none}' +
    '.vplay span{width:74px;height:74px;border-radius:50%;background:#f2c14e;display:grid;place-items:center;box-shadow:0 6px 24px rgba(0,0,0,.4)}' +
    '.vplay svg{width:28px;height:28px;margin-left:4px;display:block}' +
    '.vplay:hover span{transform:scale(1.05)}' +
    '.vplay:focus-visible{outline:3px solid #f2c14e;outline-offset:3px}' +
    '@media print{.vplay{display:none}}';
  document.head.appendChild(css);
  document.querySelectorAll('video[controls]').forEach(function (v) {
    var box = document.createElement('div');
    box.className = 'vbox';
    v.parentNode.insertBefore(box, v);
    box.appendChild(v);
    v.controls = false;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'vplay';
    b.setAttribute('aria-label', 'Play the video');
    b.innerHTML = '<span aria-hidden="true"><svg viewBox="0 0 24 24" fill="#1b1400"><path d="M8 5v14l11-7z"/></svg></span>';
    b.addEventListener('click', function () {
      v.controls = true;
      b.remove();
      v.focus();
      var p = v.play();
      if (p && p.catch) { p.catch(function () {}); }
    });
    box.appendChild(b);
  });
}());
