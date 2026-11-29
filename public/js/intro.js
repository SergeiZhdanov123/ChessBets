// Arrival animation: the board sets itself up and plays the four-move mate
// (1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qxf7#), then the site shows through.
// Plain script, loaded before the page body so the site never flashes
// underneath it. Once per tab (sessionStorage). Not shown with reduced
// motion or on game pages, where a player may be on the clock. Any click,
// tap or key skips it.
(function () {
  if (/^\/game(\/|$)/.test(location.pathname)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var KEY = 'cb_intro';
  try {
    if (sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, '1');
  } catch (e) { return; }

  var KNIGHT = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#00e701" d="M9 27h13.5l-.9-3.4c2.7-2.6 3.7-5.7 3.7-8.9 0-5-3.8-8.2-8.9-8.2L15 4.8l-1.1 2.4C10.8 8.3 9.2 10.5 8.3 12.8L5 16.3l1.7 2.3 3.6-1c1-.3 2-.1 2.6.4-2 2.4-3.8 5.3-3.9 9Z"/></svg>';
  // Rows from rank 8 down to rank 1; files a-h left to right.
  var START = ['rnbqkbnr', 'pppppppp', '', '', '', '', 'PPPPPPPP', 'RNBQKBNR'];
  // [fromFile, fromRow, toFile, toRow], row 0 = rank 8.
  var MOVES = [[4, 6, 4, 4], [4, 1, 4, 3], [5, 7, 2, 4], [1, 0, 2, 2], [3, 7, 7, 3], [6, 0, 5, 2], [7, 3, 5, 1]];
  var PLY_MS = 220;
  var FIRST_MOVE_MS = 950;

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
      pc.innerHTML = '<img src="/pieces/' + code + '.svg" alt="" draggable="false">';
      board.appendChild(pc);
      at[f + ',' + r] = pc;
      pieces.push({ el: pc, wave: (7 - r) + f });
    }
  });

  document.documentElement.classList.add('intro-on');
  document.body.appendChild(root);

  var timers = [];
  var later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
  var finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    window.removeEventListener('keydown', finish, true);
    root.classList.add('out');
    setTimeout(function () {
      root.remove();
      document.documentElement.classList.remove('intro-on');
    }, 420);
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
