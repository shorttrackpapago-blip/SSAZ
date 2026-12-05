/* SSAZ: the arcade game on the camp page.
   A maze chase: ride around, drink every beer can, don't get busted by the cops.
   Eat a mushroom and you're invincible for a few seconds: ride through the cops to send them back to the station.
   No sound, no libraries. Everything is drawn on one small canvas and scaled up with crisp pixels. */
(function () {
  "use strict";
  var root = document.getElementById("ssaz-game");
  if (!root) return;

  // ---------- the maze (our own layout) ----------
  // # wall   . beer can   o mushroom   - station door   C cop station   P rider start   (space) empty
  // Row 9 wraps around at both ends (the tunnel).
  var MAP = [
    "#####################",
    "#o........#........o#",
    "#.###.###.#.###.###.#",
    "#...................#",
    "#.###.#.#####.#.###.#",
    "#.....#...#...#.....#",
    "#####.###.#.###.#####",
    "#####.#.......#.#####",
    "#####.#.##-##.#.#####",
    "......#.#CCC#.#......",
    "#####.#.#####.#.#####",
    "#####.#.......#.#####",
    "#####.#.#####.#.#####",
    "#.........#.........#",
    "#.###.###.#.###.###.#",
    "#o..#.....P.....#..o#",
    "###.#.#.#####.#.#.###",
    "#.....#...#...#.....#",
    "#.#######.#.#######.#",
    "#...................#",
    "#####################"
  ];
  var COLS = 21, ROWS = MAP.length, T = 12, HUD = 14, FOOT = 13;
  var EXIT = { x: 10, y: 7 };            // where cops come out, just above the station door

  var cv = root.querySelector("canvas"), ctx = cv.getContext("2d");
  cv.width = COLS * T; cv.height = ROWS * T + HUD + FOOT;
  var FONT = '8px "Press Start 2P", monospace';

  // ---------- sprites (12x12 pixel maps, rider faces right) ----------
  var RIDER = {
    boy: [
      "....hhhh....",
      "...hhhhhh...",
      "....ssse....",
      "....ssss....",
      "....ttt.....",
      "...ttttsss..",
      "...ttt..fs..",
      "...kkffff...",
      ".www.kf.www.",
      "w...wffw...w",
      "w.f.w..w.f.w",
      ".www....www."
    ],
    girl: [
      "....hhhh....",
      "..phhhhhh...",
      ".pp.ssse....",
      ".p..ssss....",
      "....ttt.....",
      "...ttttsss..",
      "...ttt..fs..",
      "...kkffff...",
      ".www.kf.www.",
      "w...wffw...w",
      "w.f.w..w.f.w",
      ".www....www."
    ]
  };
  var RIDER_PAL = {
    boy:  { h: "#f4f4f4", s: "#f1b58a", e: "#000", t: "#2fb7ff", k: "#1b1b1b", w: "#d8d8d8", p: "#ffcc33" },
    girl: { h: "#f4f4f4", s: "#f1b58a", e: "#000", t: "#ff5fb0", k: "#1b1b1b", w: "#d8d8d8", p: "#ffcc33" }
  };
  var COP = [
    "...nnnnnn...",
    "..nnnyynnn..",
    "..kkkkkkkk..",
    "...ssssss...",
    "...sesses...",
    "...ssssss...",
    "..nnnnnnnn..",
    ".snnnynnnns.",
    ".snnnnnnnns.",
    "...nnnnnn...",
    "...nn..nn...",
    "...kk..kk..."
  ];
  var COP_LEGS = ["..nn....nn..", "..kk....kk.."];
  var COP_BADGES = ["#ffde06", "#ff5fb0", "#3de8ff", "#ff9a1f"];
  var SHROOM = [
    "..rrrr..",
    ".rwrrwr.",
    "rrrrrrrr",
    "rwrrrrwr",
    "..cccc..",
    "..cccc..",
    "..cccc..",
    "...cc..."
  ];
  var BIKE_COLORS = ["#ff2a2a", "#ffde06", "#39ff6a", "#3de8ff", "#ff5fb0", "#ff9a1f"];

  function sprite(map, pal, x, y, flip, c) {
    c = c || ctx;
    for (var r = 0; r < map.length; r++) {
      var row = map[r], w = row.length;
      for (var i = 0; i < w; i++) {
        var col = pal[row.charAt(i)];
        if (!col) continue;
        c.fillStyle = col;
        c.fillRect(Math.round(x + (flip ? w - 1 - i : i)), Math.round(y + r), 1, 1);
      }
    }
  }

  // ---------- saved choices ----------
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var choice = {
    rider: store.get("ssaz-game-rider") === "girl" ? "girl" : "boy",
    color: BIKE_COLORS.indexOf(store.get("ssaz-game-color")) >= 0 ? store.get("ssaz-game-color") : BIKE_COLORS[0]
  };
  var hi = parseInt(store.get("ssaz-game-hi"), 10) || 0;

  // ---------- grid helpers ----------
  var grid, items, canCount, playerStart, penTiles;
  function loadLevel() {
    grid = MAP.map(function (r) { return r.split(""); });
    items = {}; canCount = 0; penTiles = [];
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
      var ch = grid[y][x];
      if (ch === ".") { items[x + "," + y] = "can"; canCount++; }
      else if (ch === "o") items[x + "," + y] = "shroom";
      else if (ch === "P") playerStart = { x: x, y: y };
      else if (ch === "C") penTiles.push({ x: x, y: y });
    }
  }
  function wrap(x) { return (x + COLS) % COLS; }
  function open(x, y) {
    if (y < 0 || y >= ROWS) return false;
    var ch = grid[y][wrap(x)];
    return ch !== "#" && ch !== "-" && ch !== "C";
  }
  var DIRS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
  var DIR_LIST = [DIRS.up, DIRS.left, DIRS.down, DIRS.right];
  function opposite(a, b) { return a && b && a.x === -b.x && a.y === -b.y; }
  function canGo(e, d) { return open(e.x + d.x, e.y + d.y); }

  // move an entity along the grid: it travels tile to tile, deciding at each tile centre
  function step(e, dt, decide) {
    var dist = e.speed * dt;
    var guard = 0;
    while (dist > 0 && guard++ < 6) {
      if (!e.dir) { decide(e); if (!e.dir) return; }
      var need = 1 - e.p;
      if (dist < need) { e.p += dist; dist = 0; }
      else {
        dist -= need;
        e.x = wrap(e.x + e.dir.x); e.y += e.dir.y; e.p = 0;
        if (e.arrive) e.arrive(e);
        decide(e);
        if (!e.dir) return;
      }
    }
  }
  function pos(e) {
    var px = e.x + (e.dir ? e.dir.x * e.p : 0), py = e.y + (e.dir ? e.dir.y * e.p : 0);
    return { x: px, y: py };
  }

  // ---------- game state ----------
  var state = "menu", level = 1, score = 0, lives = 3, timer = 0, fright = 0, combo = 0, clock = 0, paused = false;
  var player, cops = [], pops = [];

  function newPlayer() {
    player = { x: playerStart.x, y: playerStart.y, p: 0, dir: null, want: null, face: 1, speed: Math.min(7.6, 6.8 + level * 0.12), frame: 0 };
    player.arrive = function (e) {
      var k = e.x + "," + e.y, it = items[k];
      if (!it) return;
      delete items[k];
      if (it === "can") { score += 10; canCount--; if (canCount <= 0) { state = "clear"; timer = 1.6; } }
      else {
        score += 50; combo = 0;
        fright = Math.max(3, 7.5 - level * 0.5);
        cops.forEach(function (c) {
          if (c.mode !== "out") return;
          c.scared = true;
          if (c.dir && c.p > 0) { c.x = wrap(c.x + c.dir.x); c.y += c.dir.y; c.p = 1 - c.p; c.dir = { x: -c.dir.x, y: -c.dir.y }; }
        });
      }
    };
  }
  function newCops() {
    cops = [0, 1, 2, 3].map(function (i) {
      var home = penTiles[Math.min(i, penTiles.length - 1)];
      return { i: i, x: home.x, y: home.y, p: 0, dir: null, speed: 0, mode: "pen", release: 1 + i * 3.2, scared: false, frame: 0 };
    });
  }
  function resetPositions() { newPlayer(); newCops(); fright = 0; clock = 0; state = "ready"; timer = 1.8; }
  function startGame() {
    level = 1; score = 0; lives = 3; loadLevel(); resetPositions();
    root.classList.add("playing"); hideMenus(); cv.focus({ preventScroll: true });
  }

  function playerDecide(e) {
    if (e.want && canGo(e, e.want)) e.dir = e.want;
    else if (e.dir && !canGo(e, e.dir)) e.dir = null;
    if (e.dir && e.dir.x) e.face = e.dir.x;
  }
  function setWant(d) {
    if (!player) return;
    player.want = d;
    var e = player;
    if (e.dir && opposite(e.dir, d) && e.p > 0) {   // turn around mid-tile
      e.x = wrap(e.x + e.dir.x); e.y += e.dir.y; e.p = 1 - e.p; e.dir = d;
      if (d.x) e.face = d.x;
    } else if (!e.dir) playerDecide(e);
  }

  var CORNERS = [{ x: COLS - 2, y: 0 }, { x: 1, y: 0 }, { x: COLS - 2, y: ROWS }, { x: 1, y: ROWS }];
  function copTarget(c) {
    var pl = player, pd = pl.dir || { x: 0, y: 0 };
    if (clock < 5) return CORNERS[c.i];                         // spread out for a few seconds first
    if (c.i === 0) return { x: pl.x, y: pl.y };                   // straight at you
    if (c.i === 1) return { x: pl.x + pd.x * 4, y: pl.y + pd.y * 4 };   // cuts you off
    var d = Math.abs(c.x - pl.x) + Math.abs(c.y - pl.y);
    if (c.i === 2) return d > 7 ? { x: pl.x, y: pl.y } : CORNERS[2];   // shy
    return Math.floor(clock / 7) % 2 ? { x: pl.x, y: pl.y } : CORNERS[3];   // takes breaks
  }
  function copDecide(c) {
    var opts = DIR_LIST.filter(function (d) { return canGo(c, d) && !opposite(d, c.dir); });
    if (!opts.length) opts = DIR_LIST.filter(function (d) { return canGo(c, d); });
    if (!opts.length) { c.dir = null; return; }
    if (c.scared) { c.dir = opts[Math.floor(Math.random() * opts.length)]; return; }
    var t = copTarget(c), best = null, bd = 1e9;
    opts.forEach(function (d) {
      var nx = c.x + d.x, ny = c.y + d.y, dd = (nx - t.x) * (nx - t.x) + (ny - t.y) * (ny - t.y);
      if (dd < bd) { bd = dd; best = d; }
    });
    c.dir = best;
  }
  function copSpeed(c) { return c.scared ? 3.8 : Math.min(7.2, 5.4 + level * 0.35); }

  function bust(c) {
    var home = penTiles[1] || penTiles[0];
    var p = pos(c);
    combo++;
    var pts = 100 * Math.pow(2, combo);
    score += pts;
    pops.push({ x: p.x, y: p.y, text: String(pts), t: 1 });
    c.mode = "pen"; c.x = home.x; c.y = home.y; c.p = 0; c.dir = null; c.scared = false; c.release = clock + 3;
  }

  function update(dt) {
    pops.forEach(function (q) { q.t -= dt; }); pops = pops.filter(function (q) { return q.t > 0; });
    if (state === "ready") { timer -= dt; if (timer <= 0) state = "play"; return; }
    if (state === "dying") {
      timer -= dt;
      if (timer <= 0) { if (lives <= 0) gameOver(); else resetPositions(); }
      return;
    }
    if (state === "clear") {
      timer -= dt;
      if (timer <= 0) { level++; loadLevel(); resetPositions(); }
      return;
    }
    if (state !== "play") return;

    clock += dt;
    if (fright > 0) { fright -= dt; if (fright <= 0) { fright = 0; cops.forEach(function (c) { c.scared = false; }); } }

    step(player, dt, playerDecide);
    if (player.dir) player.frame += dt * 10;
    if (state !== "play") return;   // just cleared the level

    cops.forEach(function (c) {
      if (c.mode === "pen") {
        if (clock >= c.release) { c.mode = "out"; c.x = EXIT.x; c.y = EXIT.y; c.p = 0; c.dir = null; }
        return;
      }
      c.speed = copSpeed(c);
      step(c, dt, copDecide);
      c.frame += dt * 6;
    });

    var pp = pos(player);
    for (var i = 0; i < cops.length; i++) {
      var c = cops[i];
      if (c.mode !== "out") continue;
      var cp = pos(c), dx = Math.abs(cp.x - pp.x), dy = Math.abs(cp.y - pp.y);
      if (dx > COLS / 2) dx = COLS - dx;
      if (dx < 0.65 && dy < 0.65) {
        if (c.scared) bust(c);
        else { lives--; state = "dying"; timer = 1.6; break; }
      }
    }
    if (score > hi) { hi = score; store.set("ssaz-game-hi", String(hi)); }
  }

  // ---------- drawing ----------
  var mazeLayer = document.createElement("canvas");
  function buildMaze() {
    mazeLayer.width = COLS * T; mazeLayer.height = ROWS * T;
    var m = mazeLayer.getContext("2d");
    var wall = function (x, y) { return y >= 0 && y < ROWS && x >= 0 && x < COLS && MAP[y].charAt(x) === "#"; };
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
      var ch = MAP[y].charAt(x), X = x * T, Y = y * T;
      if (ch === "#") {
        m.fillStyle = "#3a1490"; m.fillRect(X, Y, T, T);
        m.fillStyle = "#ffde06";
        if (!wall(x, y - 1) && y > 0) m.fillRect(X, Y, T, 1);
        if (!wall(x, y + 1) && y < ROWS - 1) m.fillRect(X, Y + T - 1, T, 1);
        if (!wall(x - 1, y) && x > 0) m.fillRect(X, Y, 1, T);
        if (!wall(x + 1, y) && x < COLS - 1) m.fillRect(X + T - 1, Y, 1, T);
      } else if (ch === "-") {
        m.fillStyle = "#ff5fb0"; m.fillRect(X, Y + 5, T, 2);
      } else if (ch === "C") {
        m.fillStyle = "#14062e"; m.fillRect(X, Y, T, T);
      }
    }
  }

  function drawCan(X, Y) {
    ctx.fillStyle = "#cfd3da"; ctx.fillRect(X + 4, Y + 3, 4, 6);
    ctx.fillStyle = "#cc1218"; ctx.fillRect(X + 4, Y + 5, 4, 2);
    ctx.fillStyle = "#7a7f88"; ctx.fillRect(X + 4, Y + 3, 4, 1);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(X + 5, Y + 4, 1, 1);
  }
  var SHROOM_PAL = { r: "#ff2a2a", w: "#ffffff", c: "#f3e6c8" };

  function text(s, x, y, color, align) {
    ctx.font = FONT; ctx.textBaseline = "top"; ctx.textAlign = align || "left";
    ctx.fillStyle = "#000"; ctx.fillText(s, x + 1, y + 1);
    ctx.fillStyle = color; ctx.fillText(s, x, y);
  }
  function pad(n, w) { n = String(n); while (n.length < w) n = "0" + n; return n; }

  function riderPal() {
    var p = Object.assign({}, RIDER_PAL[choice.rider]);
    p.f = choice.color;
    return p;
  }

  function draw() {
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, cv.width, cv.height);
    text("SCORE " + pad(score, 5), 2, 3, "#fff");
    text("HI " + pad(hi, 5), cv.width - 2, 3, "#ffde06", "right");

    ctx.save(); ctx.translate(0, HUD);
    ctx.drawImage(mazeLayer, 0, 0);

    var blink = Math.floor(performance.now() / 220) % 2;
    for (var k in items) {
      var xy = k.split(","), X = +xy[0] * T, Y = +xy[1] * T;
      if (items[k] === "can") drawCan(X, Y);
      else if (blink || state !== "play") sprite(SHROOM, SHROOM_PAL, X + 2, Y + 2);
    }

    if (player && state !== "menu" && state !== "over") {
      // cops
      cops.forEach(function (c) {
        var p = c.mode === "pen" ? { x: c.x, y: c.y + Math.sin(performance.now() / 200 + c.i) * 0.15 } : pos(c);
        var flash = c.scared && fright < 2 && Math.floor(performance.now() / 160) % 2;
        var pal = c.scared
          ? { n: flash ? "#ffffff" : "#2b6cff", y: flash ? "#2b6cff" : "#ffffff", k: "#000", s: "#bcd0ff", e: "#000" }
          : { n: "#1b2a8f", y: COP_BADGES[c.i], k: "#000", s: "#f1b58a", e: "#000" };
        var map = COP;
        if (c.mode === "out" && Math.floor(c.frame) % 2) map = COP.slice(0, 10).concat(COP_LEGS);
        sprite(map, pal, p.x * T, p.y * T);
        if (p.x * T > cv.width - T) sprite(map, pal, p.x * T - cv.width, p.y * T);   // in the tunnel
      });
      // rider
      var show = state !== "dying" || Math.floor(timer * 8) % 2;
      if (show) {
        var pp = pos(player), pal = riderPal();
        if (fright > 0) pal.t = ["#ff2a2a", "#ffde06", "#39ff6a", "#3de8ff", "#ff5fb0"][Math.floor(performance.now() / 90) % 5];
        var bob = player.dir && Math.floor(player.frame) % 2 ? -1 : 0;
        sprite(RIDER[choice.rider], pal, pp.x * T, pp.y * T + bob, player.face < 0);
        if (pp.x * T > cv.width - T) sprite(RIDER[choice.rider], pal, pp.x * T - cv.width, pp.y * T + bob, player.face < 0);
      }
      pops.forEach(function (q) { text(q.text, q.x * T + 6, q.y * T - 4 - (1 - q.t) * 8, "#3de8ff", "center"); });

      var mid = 11 * T + 2;
      if (state === "ready") text("READY!", cv.width / 2, mid, "#ffde06", "center");
      if (state === "dying") text("BUSTED!", cv.width / 2, mid, "#ff2a2a", "center");
      if (state === "clear") text("CANS CRUSHED!", cv.width / 2, mid, "#39ff6a", "center");
      if (paused && state === "play") text("PAUSED", cv.width / 2, mid, "#fff", "center");
    }
    ctx.restore();

    // footer: spare lives and level
    var fy = HUD + ROWS * T + 1;
    if (state !== "menu") {
      for (var i = 0; i < Math.max(0, lives - (state === "dying" ? 0 : 1)); i++) sprite(RIDER[choice.rider], riderPal(), 3 + i * 14, fy);
      text("LV " + level, cv.width - 2, fy + 3, "#fff", "right");
    }
  }

  // ---------- loop ----------
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!paused) update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  // ---------- menus ----------
  var menu = root.querySelector(".ga-menu"), over = root.querySelector(".ga-over");
  function hideMenus() { menu.hidden = true; over.hidden = true; }
  function gameOver() {
    state = "over"; root.classList.remove("playing");
    over.querySelector(".ga-final").textContent = pad(score, 5);
    over.querySelector(".ga-hi").textContent = pad(hi, 5);
    over.hidden = false;
    over.querySelector("button").focus({ preventScroll: true });
  }
  function showMenu() { state = "menu"; over.hidden = true; menu.hidden = false; drawPreviews(); }

  var previews = [].slice.call(menu.querySelectorAll("[data-rider]"));
  function drawPreviews() {
    previews.forEach(function (b) {
      var c = b.querySelector("canvas"), g = c.getContext("2d"), r = b.getAttribute("data-rider");
      g.clearRect(0, 0, c.width, c.height);
      var pal = Object.assign({}, RIDER_PAL[r]); pal.f = choice.color;
      sprite(RIDER[r], pal, 0, 0, false, g);
      b.setAttribute("aria-pressed", r === choice.rider ? "true" : "false");
    });
    [].forEach.call(menu.querySelectorAll("[data-color]"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-color") === choice.color ? "true" : "false");
    });
  }
  previews.forEach(function (b) {
    b.addEventListener("click", function () { choice.rider = b.getAttribute("data-rider"); store.set("ssaz-game-rider", choice.rider); drawPreviews(); });
  });
  var swatches = menu.querySelector(".ga-colors");
  BIKE_COLORS.forEach(function (col, i) {
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("data-color", col); b.style.background = col;
    b.setAttribute("aria-label", ["Red", "Yellow", "Green", "Cyan", "Pink", "Orange"][i] + " bike");
    b.addEventListener("click", function () { choice.color = col; store.set("ssaz-game-color", col); drawPreviews(); });
    swatches.appendChild(b);
  });
  menu.querySelector(".ga-start").addEventListener("click", startGame);
  over.querySelector("button").addEventListener("click", showMenu);

  // ---------- controls ----------
  var KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  function active() { return state === "play" || state === "ready" || state === "dying" || state === "clear"; }
  document.addEventListener("keydown", function (ev) {
    if (!active() || paused) return;
    var t = ev.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var k = KEYS[ev.key];
    if (!k) return;
    ev.preventDefault();
    setWant(DIRS[k]);
  });
  [].forEach.call(root.querySelectorAll("[data-dir]"), function (b) {
    b.addEventListener("pointerdown", function (ev) { ev.preventDefault(); if (active()) setWant(DIRS[b.getAttribute("data-dir")]); });
  });
  // swipe on the screen
  var sx = 0, sy = 0, swiping = false;
  cv.addEventListener("touchstart", function (ev) { var t = ev.touches[0]; sx = t.clientX; sy = t.clientY; swiping = true; }, { passive: true });
  cv.addEventListener("touchmove", function (ev) {
    if (!active()) return;
    ev.preventDefault();
    if (!swiping) return;
    var t = ev.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
    setWant(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? DIRS.right : DIRS.left) : (dy > 0 ? DIRS.down : DIRS.up));
    sx = t.clientX; sy = t.clientY;
  }, { passive: false });
  cv.addEventListener("touchend", function () { swiping = false; });

  // pause when the cabinet scrolls out of view or the tab is hidden
  var offscreen = false;
  function syncPause() { paused = offscreen || document.hidden; }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { offscreen = en[0].intersectionRatio < 0.35; syncPause(); }, { threshold: [0, 0.35, 1] }).observe(cv);
  }
  document.addEventListener("visibilitychange", function () { syncPause(); last = performance.now(); });

  loadLevel(); buildMaze(); drawPreviews();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  requestAnimationFrame(frame);
})();
