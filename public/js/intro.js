// Arrival animation: the board springs up and plays the four-move mate
// (1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qxf7#), the logo lands, then the site
// shows through. Plain script, loaded before the page body so the site
// never flashes underneath it. Once per tab (sessionStorage). Not shown
// with reduced motion or on game pages, where a player may be on the
// clock. Any click, tap or key skips it.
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
  var SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
  var SNAP = 'cubic-bezier(0.3, 1.3, 0.5, 1)';
  var STYLES = [
    'html.intro-on, html.intro-on body { overflow: hidden; }',
    '#intro { position: fixed; inset: 0; z-index: 1000; margin: 0; padding: 16px; box-sizing: border-box;',
    '  background: #0f212e; color: #fff; font-family: Figtree, system-ui, -apple-system, "Segoe UI", sans-serif;',
    '  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 30px;',
    '  cursor: pointer; user-select: none; -webkit-user-select: none; touch-action: none;',
    '  transition: opacity 0.45s ' + EASE + ', transform 0.45s ' + EASE + ', visibility 0s linear 0.45s; }',
    '#intro.out { opacity: 0; transform: scale(1.05); visibility: hidden; pointer-events: none; }',

    // Board: springs up from a steep tilt, shakes on the capture, steps back for the logo.
    '#intro .intro-stage { perspective: 1100px; transition: opacity 0.6s ' + EASE + ', transform 0.7s ' + SPRING + '; }',
    '#intro .intro-stage.shake { animation: introShake 0.34s linear; }',
    '#intro.won .intro-stage { opacity: 0.4; transform: scale(0.92); }',
    '#intro .intro-board { --size: min(84vw, 54vh, 460px); position: relative; width: var(--size); height: var(--size);',
    '  display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr);',
    '  transform: rotateX(55deg) scale(0.68); transform-origin: 50% 70%; }',
    '#intro.go .intro-board { animation: introTilt 0.9s cubic-bezier(0.25, 0.8, 0.3, 1) forwards; }',

    // Squares pop in with a little overshoot.
    '#intro .intro-sq { position: relative; background: #dfe4e8; opacity: 0; transform: scale(0); }',
    '#intro .intro-sq.d { background: #7f97a8; }',
    '#intro.go .intro-sq { animation: introSq 0.38s ' + EASE + ' var(--d) forwards; }',
    '#intro .intro-sq.hl::after { content: ""; position: absolute; inset: 0; background: rgba(255, 214, 79, 0.42); }',
    '#intro .intro-sq.ring::before { content: ""; position: absolute; inset: 8%; border-radius: 50%; z-index: 1;',
    '  border: 3px solid rgba(255, 255, 255, 0.9); animation: introRing 0.42s ' + EASE + ' forwards; pointer-events: none; }',
    '#intro .intro-sq.ring.win::before { border-color: #00e701; border-width: 4px; animation-duration: 0.6s; }',
    '#intro .intro-sq.mate::after { content: ""; position: absolute; inset: 0;',
    '  background: radial-gradient(circle, rgba(237, 65, 99, 0.95) 0%, rgba(237, 65, 99, 0.5) 40%, rgba(237, 65, 99, 0) 72%);',
    '  animation: introPulse 0.5s ' + EASE + ' 2; }',

    // Pieces: the outer box moves between squares; the image drops, bounces and hops.
    '#intro .intro-pc { position: absolute; left: 0; top: 0; width: 12.5%; height: 12.5%;',
    '  translate: calc(var(--f) * 100%) calc(var(--r) * 100%);',
    '  transition: translate 0.17s ' + SNAP + ', opacity 0.5s ease-in, transform 0.5s ' + EASE + '; pointer-events: none; }',
    '#intro .intro-pc img { display: block; width: 100%; height: 100%; max-width: none; margin: 0; opacity: 0; transform-origin: 50% 100%; }',
    '#intro .intro-pc.in img { opacity: 1; animation: introDrop 0.5s ' + EASE + ' both; }',
    '#intro .intro-pc.in.hop img { animation: introHop 0.2s ease-out; }',
    '#intro .intro-pc.mv { z-index: 2; }',
    '#intro .intro-pc.gone { opacity: 0; transform: translate(70%, -180%) rotate(230deg) scale(0.8); }',
    '#intro .intro-pc.tip { transform-origin: 50% 50%; transform: rotate(90deg) scale(0.84); transition: translate 0.17s, transform 0.5s ' + SPRING + '; }',

    // Logo: the knight leaps in, the letters bounce in one after another.
    '#intro .intro-word { display: flex; align-items: center; gap: 12px; margin: 0; white-space: nowrap;',
    '  font-weight: 800; font-style: italic; font-size: 46px; line-height: 1; letter-spacing: -0.03em; color: #fff; }',
    '#intro .intro-word svg { display: block; width: 44px; height: 44px; flex: none; opacity: 0; }',
    '#intro .intro-word .l { display: inline-block; opacity: 0; }',
    '#intro.won .intro-word svg { animation: introKnight 0.6s ' + EASE + ' both; }',
    '#intro.won .intro-word .l { animation: introLetter 0.5s ' + EASE + ' both; animation-delay: calc(140ms + var(--i) * 42ms); }',

    '#intro .intro-skip { position: absolute; right: 16px; bottom: max(16px, env(safe-area-inset-bottom)); margin: 0;',
    '  background: none; border: 0; border-radius: 4px; padding: 8px 12px; color: #7d8ea6;',
    '  font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }',
    '#intro .intro-skip:hover { color: #b1bad3; }',
    '#intro .intro-skip:focus-visible { outline: 2px solid #1475e1; outline-offset: 2px; }',

    '@keyframes introTilt { 0% { transform: rotateX(55deg) scale(0.68); } 65% { transform: rotateX(-5deg) scale(1.03); } 100% { transform: none; } }',
    '@keyframes introSq { 0% { opacity: 0; transform: scale(0); } 70% { opacity: 1; transform: scale(1.12); } 100% { opacity: 1; transform: none; } }',
    '@keyframes introDrop { 0% { opacity: 0; transform: translateY(-160%); } 55% { opacity: 1; transform: translateY(4%) scale(1.08, 0.88); }',
    '  78% { transform: translateY(-7%) scale(0.97, 1.05); } 100% { opacity: 1; transform: none; } }',
    '@keyframes introHop { 0% { transform: none; } 45% { transform: translateY(-10%) scale(1.22); } 100% { transform: none; } }',
    '@keyframes introRing { 0% { opacity: 1; transform: scale(0.35); } 100% { opacity: 0; transform: scale(1.45); } }',
    '@keyframes introPulse { 0% { opacity: 0.4; transform: scale(0.6); } 50% { opacity: 1; transform: scale(1.12); } 100% { opacity: 1; transform: none; } }',
    '@keyframes introShake { 0% { translate: 0 0; } 20% { translate: -8px 4px; } 40% { translate: 7px -4px; } 60% { translate: -5px 2px; } 80% { translate: 3px -1px; } 100% { translate: 0 0; } }',
    '@keyframes introKnight { 0% { opacity: 0; transform: translate(-90%, 40%) rotate(-40deg) scale(0.5); }',
    '  55% { opacity: 1; transform: translate(0, -40%) rotate(14deg) scale(1.18); } 100% { opacity: 1; transform: none; } }',
    '@keyframes introLetter { 0% { opacity: 0; transform: translateY(80%) scale(0.4); } 60% { opacity: 1; transform: translateY(-14%) scale(1.12); }',
    '  100% { opacity: 1; transform: none; } }',
    '@media (max-width: 600px) { #intro { gap: 24px; } #intro .intro-word { font-size: 36px; gap: 10px; } #intro .intro-word svg { width: 34px; height: 34px; } }',
  ].join('\n');

  var KNIGHT = '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><path fill="#00e701" d="M9 27h13.5l-.9-3.4c2.7-2.6 3.7-5.7 3.7-8.9 0-5-3.8-8.2-8.9-8.2L15 4.8l-1.1 2.4C10.8 8.3 9.2 10.5 8.3 12.8L5 16.3l1.7 2.3 3.6-1c1-.3 2-.1 2.6.4-2 2.4-3.8 5.3-3.9 9Z"/></svg>';
  var WORD = 'ChessBets'.split('').map(function (c, i) { return '<span class="l" style="--i:' + i + '">' + c + '</span>'; }).join('');
  // Rows from rank 8 down to rank 1; files a-h left to right.
  var START = ['rnbqkbnr', 'pppppppp', '', '', '', '', 'PPPPPPPP', 'RNBQKBNR'];
  // [fromFile, fromRow, toFile, toRow], row 0 = rank 8.
  var MOVES = [[4, 6, 4, 4], [4, 1, 4, 3], [5, 7, 2, 4], [1, 0, 2, 2], [3, 7, 7, 3], [6, 0, 5, 2], [7, 3, 5, 1]];
  var FIRST_MOVE_MS = 900;
  var PLY_MS = 175;
  var LOGO_HOLD_MS = 2300; // from the logo starting to land until the fade

  var style = document.createElement('style');
  style.id = 'intro-css';
  style.textContent = STYLES;
  document.head.appendChild(style);

  var root = document.createElement('div');
  root.className = 'intro';
  root.id = 'intro';
  root.innerHTML =
    '<div class="intro-stage" aria-hidden="true"><div class="intro-board"></div></div>' +
    '<div class="intro-word" aria-hidden="true">' + KNIGHT + '<span>' + WORD + '</span></div>' +
    '<button type="button" class="intro-skip">Skip</button>';
  var stage = root.querySelector('.intro-stage');
  var board = root.querySelector('.intro-board');

  var squares = [];
  for (var r = 0; r < 8; r++) {
    for (var f = 0; f < 8; f++) {
      var sq = document.createElement('div');
      sq.className = 'intro-sq' + ((r + f) % 2 ? ' d' : '');
      // A wave that starts at a1, the corner nearest the player.
      sq.style.setProperty('--d', ((7 - r) + f) * 20 + 'ms');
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
    setTimeout(cleanUp, 470);
  }

  // Restart a CSS animation that is already applied.
  function retrigger(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  var lastFrom = null, lastTo = null, mover = null;
  function play(m, last) {
    var from = m[0] + ',' + m[1], to = m[2] + ',' + m[3];
    var pc = at[from], cap = at[to];
    if (!pc) return;
    if (mover && mover !== pc) mover.classList.remove('mv');
    mover = pc;
    pc.classList.add('mv');
    retrigger(pc, 'hop');
    pc.style.setProperty('--f', m[2]);
    pc.style.setProperty('--r', m[3]);
    delete at[from];
    at[to] = pc;
    if (lastFrom) { lastFrom.classList.remove('hl'); lastTo.classList.remove('hl'); }
    lastFrom = squares[m[1] * 8 + m[0]];
    lastTo = squares[m[3] * 8 + m[2]];
    lastFrom.classList.add('hl');
    lastTo.classList.add('hl');
    later(150, function () {
      if (last) lastTo.classList.add('win');
      retrigger(lastTo, 'ring');
      if (cap) {
        cap.classList.add('gone');
        retrigger(stage, 'shake');
      }
    });
  }

  function start() {
    // Never left covering the site, whatever happens to the timers below.
    setTimeout(finish, 9000);
    root.classList.add('go');
    pieces.forEach(function (p) { later(180 + p.wave * 14, function () { p.el.classList.add('in'); }); });
    MOVES.forEach(function (m, i) { later(FIRST_MOVE_MS + i * PLY_MS, function () { play(m, i === MOVES.length - 1); }); });
    var mate = FIRST_MOVE_MS + (MOVES.length - 1) * PLY_MS + 260;
    later(mate, function () {
      squares[4].classList.add('mate'); // e8
      var king = at['4,0'];
      if (king) king.classList.add('tip');
    });
    var logo = mate + 200;
    later(logo, function () { root.classList.add('won'); });
    later(logo + LOGO_HOLD_MS, finish);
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
