// Arrival animation: the board sets itself up and plays the four-move mate
// (1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qxf7#), then the site shows through.
// Plain script, loaded before the page body so the site never flashes
// underneath it. Once per tab (sessionStorage). Not shown with reduced
// motion or on game pages, where a player may be on the clock. Any click,
// tap or key skips it.
//
// It brings its own styles. Browsers can hold an older app.css after a
// deploy, and without these rules the pieces render as giant images.
(function () {
  if (/^\/game(\/|$)/.test(location.pathname)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var KEY = 'cb_intro';
  try {
    if (sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, '1');
  } catch (e) { return; }

  var EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
  var STYLES = [
    'html.intro-on, html.intro-on body { overflow: hidden; }',
    '#intro { position: fixed; inset: 0; z-index: 1000; margin: 0; padding: 16px; box-sizing: border-box;',
    '  background: #0f212e; color: #fff; font-family: Figtree, system-ui, -apple-system, "Segoe UI", sans-serif;',
    '  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px;',
    '  cursor: pointer; user-select: none; -webkit-user-select: none; touch-action: none;',
    '  transition: opacity 0.4s ' + EASE + ', visibility 0s linear 0.4s; }',
    '#intro.out { opacity: 0; visibility: hidden; pointer-events: none; }',
    '#intro .intro-stage { perspective: 1100px; }',
    '#intro .intro-board { --size: min(84vw, 58vh, 480px); position: relative; width: var(--size); height: var(--size);',
    '  display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr);',
    '  transform: rotateX(36deg) scale(0.86); transform-origin: 50% 65%; }',
    '#intro.go .intro-board { animation: introTilt 1.1s ' + EASE + ' forwards; }',
    '#intro .intro-sq { position: relative; background: #dfe4e8; opacity: 0; transform: scale(0.4); }',
    '#intro .intro-sq.d { background: #7f97a8; }',
    '#intro.go .intro-sq { animation: introSq 0.42s ' + EASE + ' var(--d) forwards; }',
    '#intro .intro-sq.hl::after { content: ""; position: absolute; inset: 0; background: rgba(255, 214, 79, 0.42); }',
    '#intro .intro-sq.mate::after { content: ""; position: absolute; inset: 0;',
    '  background: radial-gradient(circle, rgba(237, 65, 99, 0.95) 0%, rgba(237, 65, 99, 0.5) 40%, rgba(237, 65, 99, 0) 72%); }',
    '#intro .intro-pc { position: absolute; left: 0; top: 0; width: 12.5%; height: 12.5%;',
    '  translate: calc(var(--f) * 100%) calc(var(--r) * 100%);',
    '  opacity: 0; transform: translateY(-38%); transform-origin: 50% 88%;',
    '  transition: translate 0.2s ' + EASE + ', opacity 0.22s ' + EASE + ', transform 0.45s ' + EASE + '; pointer-events: none; }',
    '#intro .intro-pc img { display: block; width: 100%; height: 100%; max-width: none; margin: 0; }',
    '#intro .intro-pc.in { opacity: 1; transform: none; }',
    '#intro .intro-pc.mv { z-index: 2; }',
    '#intro .intro-pc.gone { opacity: 0; transform: scale(0.55); }',
    '#intro .intro-pc.tip { transform-origin: 50% 50%; transform: rotate(90deg) scale(0.84); transition-duration: 0.2s, 0.22s, 0.5s; }',
    '#intro .intro-word { display: flex; align-items: center; gap: 9px; margin: 0;',
    '  font-weight: 800; font-style: italic; font-size: 32px; line-height: 1; letter-spacing: -0.03em; color: #fff;',
    '  opacity: 0; transform: translateY(10px); transition: opacity 0.35s ' + EASE + ', transform 0.35s ' + EASE + '; }',
    '#intro .intro-word svg { display: block; width: 32px; height: 32px; flex: none; }',
    '#intro.won .intro-word { opacity: 1; transform: none; }',
    '#intro .intro-skip { position: absolute; right: 16px; bottom: max(16px, env(safe-area-inset-bottom)); margin: 0;',
    '  background: none; border: 0; border-radius: 4px; padding: 8px 12px; color: #7d8ea6;',
    '  font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }',
    '#intro .intro-skip:hover { color: #b1bad3; }',
    '#intro .intro-skip:focus-visible { outline: 2px solid #1475e1; outline-offset: 2px; }',
    '@keyframes introTilt { to { transform: none; } }',
    '@keyframes introSq { to { opacity: 1; transform: none; } }',
    '@media (max-width: 600px) { #intro { gap: 22px; } #intro .intro-word { font-size: 26px; } #intro .intro-word svg { width: 26px; height: 26px; } }',
  ].join('\n');

  var KNIGHT = '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path fill="#00e701" d="M9 27h13.5l-.9-3.4c2.7-2.6 3.7-5.7 3.7-8.9 0-5-3.8-8.2-8.9-8.2L15 4.8l-1.1 2.4C10.8 8.3 9.2 10.5 8.3 12.8L5 16.3l1.7 2.3 3.6-1c1-.3 2-.1 2.6.4-2 2.4-3.8 5.3-3.9 9Z"/></svg>';
  // Rows from rank 8 down to rank 1; files a-h left to right.
  var START = ['rnbqkbnr', 'pppppppp', '', '', '', '', 'PPPPPPPP', 'RNBQKBNR'];
  // [fromFile, fromRow, toFile, toRow], row 0 = rank 8.
  var MOVES = [[4, 6, 4, 4], [4, 1, 4, 3], [5, 7, 2, 4], [1, 0, 2, 2], [3, 7, 7, 3], [6, 0, 5, 2], [7, 3, 5, 1]];
  var PLY_MS = 220;
  var FIRST_MOVE_MS = 950;

  var style = document.createElement('style');
  style.id = 'intro-css';
  style.textContent = STYLES;
  document.head.appendChild(style);

  var root = document.createElement('div');
  root.className = 'intro';
  root.id = 'intro';
  root.innerHTML =
    '<div class="intro-stage" aria-hidden="true"><div class="intro-board"></div></div>' +
    '<div class="intro-word" aria-hidden="true">' + KNIGHT + '<span>ChessBets</span></div>' +
    '<button type="button" class="intro-skip">Skip</button>';
  var board = root.querySelector('.intro-board');

  var squares = [];
  for (var r = 0; r < 8; r++) {
    for (var f = 0; f < 8; f++) {
      var sq = document.createElement('div');
      sq.className = 'intro-sq' + ((r + f) % 2 ? ' d' : '');
      // A wave that starts at a1, the corner nearest the player.
      sq.style.setProperty('--d', ((7 - r) + f) * 26 + 'ms');
      board.appendChild(sq);
      squares.push(sq);
    }
  }

  var at = {};
  var pieces = [];
  START.forEach(function (row, r) {
    for (var f = 0; f < row.length; f++) {
      var ch = row[f];
      var code = (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase();
      var pc = document.createElement('div');
      pc.className = 'intro-pc';
      pc.style.setProperty('--f', f);
      pc.style.setProperty('--r', r);
      pc.innerHTML = '<img src="/pieces/' + code + '.svg" alt="" width="45" height="45" draggable="false">';
      board.appendChild(pc);
      at[f + ',' + r] = pc;
      pieces.push({ el: pc, wave: (7 - r) + f });
    }
  });

  document.documentElement.classList.add('intro-on');
  document.body.appendChild(root);

  function cleanUp() {
    root.remove();
    style.remove();
    document.documentElement.classList.remove('intro-on');
  }

  // If the styles didn't take (an old browser, a blocked style element),
  // show nothing rather than a pile of unstyled pieces.
  var cs = window.getComputedStyle(root);
  var boardCs = window.getComputedStyle(board);
  if (cs.position !== 'fixed' || boardCs.display !== 'grid' || !window.CSS || !window.CSS.supports || !window.CSS.supports('translate', '1px 1px')) {
    cleanUp();
    return;
  }

  var timers = [];
  var later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
  var finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    window.removeEventListener('keydown', finish, true);
    root.classList.add('out');
    setTimeout(cleanUp, 420);
  }

  var lastFrom = null, lastTo = null, mover = null;
  function play(m) {
    var from = m[0] + ',' + m[1], to = m[2] + ',' + m[3];
    var pc = at[from], cap = at[to];
    if (!pc) return;
    if (cap) later(120, function () { cap.classList.add('gone'); });
    if (mover) mover.classList.remove('mv');
    mover = pc;
    pc.classList.add('mv');
    pc.style.setProperty('--f', m[2]);
    pc.style.setProperty('--r', m[3]);
    delete at[from];
    at[to] = pc;
    if (lastFrom) { lastFrom.classList.remove('hl'); lastTo.classList.remove('hl'); }
    lastFrom = squares[m[1] * 8 + m[0]];
    lastTo = squares[m[3] * 8 + m[2]];
    lastFrom.classList.add('hl');
    lastTo.classList.add('hl');
  }

  function start() {
    // Never left covering the site, whatever happens to the timers below.
    setTimeout(finish, 7000);
    root.classList.add('go');
    pieces.forEach(function (p) { later(260 + p.wave * 16, function () { p.el.classList.add('in'); }); });
    MOVES.forEach(function (m, i) { later(FIRST_MOVE_MS + i * PLY_MS, function () { play(m); }); });
    var mate = FIRST_MOVE_MS + MOVES.length * PLY_MS;
    later(mate, function () {
      squares[4].classList.add('mate'); // e8
      var king = at['4,0'];
      if (king) king.classList.add('tip');
    });
    later(mate + 120, function () { root.classList.add('won'); });
    later(mate + 860, finish);
  }

  root.addEventListener('pointerdown', finish);
  window.addEventListener('keydown', finish, true);

  // Opened in a background tab: wait until someone is looking.
  if (document.hidden) {
    document.addEventListener('visibilitychange', function onVis() {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', onVis);
      if (!finished) start();
    });
  } else {
    start();
  }
})();
