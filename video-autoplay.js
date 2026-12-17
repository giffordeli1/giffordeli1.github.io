/* Videos start muted; the speaker button turns the sound on.
   The site's own videos play (muted) while at least half on screen and pause when scrolled away.
   YouTube players start muted when tapped; from Dec 24, 2026 they also play muted while on screen
   (YouTube doesn't count autoplayed plays as views, so the first week stays tap to play).
   Nothing plays by itself when the visitor asks for reduced motion or data saving. */
(function () {
  var YT_FROM = Date.UTC(2026, 11, 24, 8); // Dec 24, 2026, midnight Pacific
  var calm = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
             (navigator.connection && navigator.connection.saveData);
  if (calm || !('IntersectionObserver' in window)) return;

  var players = [];
  function seen(el) { return el._onScreen === true; }

  // The site's own videos.
  document.querySelectorAll('video[data-autoplay]').forEach(function (v) {
    v.muted = true;
    v.addEventListener('pause', function () {
      if (!v._byScript) v._held = true;   // the visitor paused it: leave it paused
      v._byScript = false;
    });
    v._go = function (on) {
      if (on && v.paused && !v._held) {
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      } else if (!on && !v.paused) {
        v._byScript = true;
        v.pause();
      }
    };
    players.push(v);
  });

  // YouTube players (embed URLs carry enablejsapi=1), from Dec 24.
  if (Date.now() >= YT_FROM) {
    var frames = [];
    document.querySelectorAll('iframe[data-autoplay]').forEach(function (f, i) {
      f._id = i + 1;
      f._send = function (func) {
        if (f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: [] }), '*');
      };
      f._go = function (on) {
        if (!f._ready || f._held) return;
        if (on && !f._playing) f._send('playVideo');
        else if (!on && f._playing) { f._byScript = true; f._send('pauseVideo'); }
      };
      frames.push(f);
      players.push(f);
    });
    if (frames.length) {
      window.addEventListener('message', function (m) {
        if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(m.origin)) return;
        var d;
        try { d = JSON.parse(m.data); } catch (e) { return; }
        var f = frames.filter(function (x) { return x.contentWindow === m.source; })[0];
        if (!f || !d) return;
        if (d.event === 'onReady' || d.event === 'initialDelivery') {
          if (!f._ready) { f._ready = true; f._send('mute'); f._go(seen(f)); }
        } else if (d.event === 'onStateChange' || (d.event === 'infoDelivery' && d.info && 'playerState' in d.info)) {
          var s = d.event === 'onStateChange' ? d.info : d.info.playerState;
          if (s === 1) f._playing = true;
          if (s === 2) {                    // paused
            f._playing = false;
            if (!f._byScript) f._held = true;
            f._byScript = false;
          }
          if (s === 0) f._playing = false;  // ended
        }
      });
      // Ask each player to report back (it answers once ready).
      var tries = 0;
      var ping = setInterval(function () {
        tries += 1;
        frames.forEach(function (f) {
          if (!f._ready && f.contentWindow) {
            f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: f._id, channel: 'widget' }), '*');
          }
        });
        if (tries > 40 || frames.every(function (f) { return f._ready; })) clearInterval(ping);
      }, 250);
    }
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      e.target._onScreen = e.intersectionRatio >= 0.5;
      e.target._go(e.target._onScreen);
    });
  }, { threshold: [0, 0.5] });
  players.forEach(function (p) { io.observe(p); });
})();
