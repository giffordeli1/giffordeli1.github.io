/* Game film on the main page and the All games page: a tap plays the video where it is, the card grows to the full width on a laptop, one plays at a time (Eric, 2026-12-23).
   Without script each card is a plain link to the game's own page. data-yt = YouTube film, data-mp4 = a file of this site. */
(function () {
  var lists = [].slice.call(document.querySelectorAll('ul.film, ul.grid')), all = [];
  lists.forEach(function (list) {
    var cards = [].slice.call(list.children);
    all.push(function () { cards.forEach(close); place(); });

    function place() {                                        // the playing card takes the row it stood in; the others keep their order
      var open = cards.findIndex(function (c) { return c.classList.contains('on'); });
      list.classList.remove('has-on');
      var cols = getComputedStyle(list).gridTemplateColumns.split(' ').length;
      cards.forEach(function (c, i) { c.style.order = open < 0 || cols < 2 ? '' : i === open ? 2 * (i - i % cols) - 1 : 2 * i; });
      list.classList.toggle('has-on', open >= 0);
    }

    function close(li) {
      var p = li.querySelector('.player');
      if (p) { p.remove(); }
      li.classList.remove('on');
    }

    cards.forEach(function (li) {
      var a = li.querySelector('a[data-yt], a[data-mp4]');
      if (!a) { return; }
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) { return; }
        e.preventDefault();
        if (li.classList.contains('on')) { return; }
        all.forEach(function (shut) { shut(); });
        var box = document.createElement('div'), p;
        box.className = 'player';
        if (a.dataset.yt) {
          p = document.createElement('iframe');
          p.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&mute=1&rel=0&playsinline=1&enablejsapi=1';
          p.title = a.dataset.title;
          p.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
          p.allowFullscreen = true;
        } else {
          p = document.createElement('video');
          p.controls = p.muted = p.playsInline = true;
          p.setAttribute('playsinline', '');
          p.setAttribute('aria-label', a.dataset.title);
          p.src = a.dataset.mp4;
        }
        box.appendChild(p);
        li.insertBefore(box, a);
        li.classList.add('on');
        place();
        if (p.play) { var go = p.play(); if (go && go.catch) { go.catch(function () {}); } }
        var r = box.getBoundingClientRect();                  // the whole picture in view, without a ride down the page
        if (r.top < 0 || r.bottom > innerHeight) { box.scrollIntoView({ block: 'center', behavior: 'instant' }); }
        p.focus({ preventScroll: true });
      });
    });
    window.addEventListener('resize', function () { if (list.classList.contains('has-on')) { place(); } });
  });

  // the line under the highlight video plays it too, in place of opening YouTube
  var top = document.querySelector('a.video[data-yt]'), line = document.querySelector('.vcap a');
  if (top && line) {
    line.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) { return; }
      e.preventDefault();
      if (top.isConnected) { top.click(); }
    });
  }
}());
