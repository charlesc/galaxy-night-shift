// 後三幕的畫面、過場與死法演出。座標與 acts.js 的 block、spot 對齊。由 art-rooms.js 載入。
// 規則同第一幕：網點只用在大面積背景，可互動物品用黑框＋純色。
GN.ActArt = function (kit, H) {
  const { r, box, dith, spr, disc, person, guard, beam, burst, ash, parcel, FROST, C } = kit, { shell, stars, ship, arrow, rnd } = H;
  const { K, BL, GR, CY, RD, MG, BR, LG, DG, LB, LGN, LC, LR, LM, YE, WH } = C;
  const line = (x0, y0, x1, y1, c, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c); };
  const blink = (t, s = 2) => (t * s | 0) % 2;

  // ── 人物 ──
  const SUIT = { C: DG, w: RD, y: LG, b: K }, OLD = { k: WH }, AUNT = { k: MG, C: RD, w: YE, b: DG }, BOSS = { C: WH, y: BR, b: BL }, DEAL = { k: BR, C: GR, w: YE, b: K };
  const npc = (x, y, map, dir = 'down') => person(x, y, dir, 0, map);
  function robot(x, y, t, on) { // 小退：映像管頭、單輪
    const a = on ? 0 : [0, 1, 2, 1][(t * 5 | 0) % 4] - 1; box(x - 9 + a, y - 34, 18, 14, LG); box(x - 7 + a, y - 32, 14, 10, K); if (on) { r(x - 4, y - 29, 2, 3, LGN); r(x + 3, y - 29, 2, 3, LGN); r(x - 2, y - 25, 5, 1, LGN); } else { r(x - 4 + a * 2, y - 29, 2, 2, YE); r(x + 2 + a * 2, y - 29, 2, 2, YE); r(x - 2, y - 25, 4, 1, YE); }
    r(x - 1, y - 38, 1, 4, K); r(x - 2, y - 40, 3, 2, on ? LGN : LR); r(x - 2, y - 20, 4, 3, DG); box(x - 8, y - 17, 16, 17, CY); box(x - 5, y - 14, 10, 6, WH); r(x - 3, y - 12, 6, 1, K); box(x - 12, y - 15, 5, 11, LG); box(x + 7, y - 15, 5, 11, LG);
  }
  // ── 大型物件 ──
  function stall(x, w, top, base, a, b) { r(x + 1, top + 10, 2, base - top - 10, LG); r(x + w - 3, top + 10, 2, base - top - 10, LG); for (let i = 0; i < w; i++) { const c = (i / 6 | 0) % 2 ? a : b; r(x + i, top, 1, 10, c); r(x + i, top + 10, 1, 2 + ((i % 6) < 1 || (i % 6) > 4 ? 0 : 2), c); } r(x, top - 1, w, 1, K); }
  const bulbs = (y, t) => { for (let x = 4; x < 160; x += 12) { r(x - 4, y + Math.abs((x % 48) - 24) / 8, 12, 1, DG); r(x, y + 2 + Math.abs((x % 48) - 24) / 8, 2, 3, ((x / 12 | 0) + (t * 2 | 0)) % 3 ? YE : LR); } };
  function bus(x, y, t) { const b = blink(t, 9); r(x + 3, y + 27, 60, 2, DG); box(x, y, 66, 22, YE); r(x + 1, y + 14, 64, 3, RD); for (let i = 0; i < 4; i++) { box(x + 4 + i * 12, y + 3, 10, 8, LC); r(x + 6 + i * 12, y + 4, 2, 2, WH); } box(x + 53, y + 2, 11, 12, LC); r(x + 57, y + 6, 5, 5, LR); r(x + 57, y + 7, 5, 1, K); r(x + 63, y + 16, 3, 3, WH); for (const w of [9, 47]) { box(x + w, y + 18, 10, 9, K, K); r(x + w + 3 + b, y + 21, 3, 3, LG); } }
  function truck(x, y, open, t, fly) { // 餐車太空船，寬 86 高 50
    box(x, y + 6, 66, 36, WH); r(x + 1, y + 32, 64, 4, RD); r(x + 1, y + 37, 64, 2, YE); box(x + 64, y + 14, 20, 28, WH); box(x + 68, y + 17, 14, 11, LC); r(x + 70, y + 18, 3, 3, WH); r(x + 82, y + 34, 4, 4, YE);
    box(x + 10, y + 13, 42, 17, K); r(x + 12, y + 15, 38, 9, YE); box(x + 16, y + 18, 9, 7, BR); r(x + 30, y + 17, 2, 7, LG); r(x + 36, y + 16, 8, 8, RD); r(x + 38, y + 18, 4, 1, WH); r(x + 9, y + 29, 44, 3, LG);
    if (open) for (let i = 0; i < 52; i++) { const c = (i / 5 | 0) % 2 ? RD : WH; for (let j = 0; j < 8; j++) r(x + 5 + i, y + 3 + j + (i % 3 === 0 && j > 6 ? 1 : 0), 1, 1, j === 7 ? K : c); } else box(x + 6, y + 8, 50, 4, RD);
    box(x + 4, y - 3, 12, 10, LG); r(x + 6, y - 1, 8, 1, K); box(x - 6, y + 20, 7, 14, DG); if (fly) for (let i = 0; i < 16; i++) r(x - 8 - rnd(i) * 26, y + 21 + rnd(i + 40) * 12, 4, 2, [LB, YE, LR, WH][(i + (t * 12 | 0)) % 4]); else for (const w of [10, 52]) { box(x + w, y + 38, 12, 11, K, K); r(x + w + 4, y + 42, 4, 4, LG); }
  }
  const slipper = (x, y) => { spr(x - 2, y - 3, ['...kkkkkk......', '..kuuuuuuk.....', '.kuuukkuuuk....', '.kuuk..kuuuk...', 'kwwwwwwwwwwwwk.', 'kwwwwwwwwwwwwwk', 'kuuuuuuuuuuuuuk', '.kkkkkkkkkkkkk.']); };
  const plate = (x, y, d) => { box(x - 2, y - 2, 12, 11, BR); arrow(x, y, d); }; // 沙地上的箭頭要墊底色
  const bubble = (x, y, w, h, t = 0) => { box(x, y, w, h, LC); for (let j = 2; j < h - 2; j += 3) for (let i = 2; i < w - 2; i += 3) r(x + i + (j % 2), y + j, 1, 1, WH); };
  const face = (x, y) => spr(x, y, ['...llllll...', '..llllllll..', '.lRRRRRRRRl.', '.RkkRRRRkkR.', '.RRRRRRRRRR.', '.RkkRRRRkkR.', '.RnnRRRRnnR.', '.RRRRnnRRRR.', '.RnRRRRRRnR.', '.RRnkkkknRR.', '..RnRRRRnR..', '...RRRRRR...', '..CCCCCCCC..', '.CCCCCCCCCC.']);
  function sand(sky = YE, dot = BR) { r(0, 0, 160, 72, sky); dith(0, 0, 160, 34, sky, dot, 2); dith(0, 34, 160, 20, sky, dot, 4); disc(132, 20, 8, WH); disc(112, 13, 4, WH); for (let i = 0; i < 15; i++) { const w = 12 + rnd(i) * 10 | 0, h = 9 + rnd(i + 9) * 8 | 0; parcel(i * 11 - 4, 72 - h - (rnd(i + 30) * 9 | 0), w, h + 9, i % 4 ? BR : LG); } r(0, 72, 160, 96, YE); dith(0, 72, 160, 96, null, BR, 4); for (let i = 0; i < 12; i++) { const y = 82 + i * 7, x = rnd(i + 60) * 130 | 0; r(x, y, 22, 1, BR); r(x + 6, y + 1, 12, 1, BR); } }
  function street(wall = K) { r(0, 0, 160, 168, K); stars(0, 0, 160, 44); for (let i = 0; i < 9; i++) { const h = 14 + rnd(i + 5) * 20 | 0; box(i * 19 - 4, 72 - h, 18, h, wall === K ? DG : wall, K); for (let k = 0; k < 4; k++) if (rnd(i * 4 + k) > .4) r(i * 19 + (k % 2) * 7, 76 - h + (k >> 1) * 8, 4, 4, [YE, LM, LC][(i + k) % 3]); } r(0, 72, 160, 96, DG); dith(0, 72, 160, 96, null, MG, 4); r(0, 72, 160, 2, K); [90, 112, 138].forEach(y => { for (let x = 0; x < 160; x += 9) r(x, y, 6, 1, K); }); }
  function lab() { shell(WH, LG, LG, DG); r(0, 52, 160, 3, RD); r(0, 57, 160, 1, RD); }
  const notice = (x, y, w, h, c = RD) => { box(x, y, w, h, WH); r(x + 1, y + 1, w - 2, 4, c); for (let i = 8; i < h - 3; i += 4) r(x + 3, y + i, w - 6 - (i % 3) * 3, 1, K); };

  const R = {
    crash: {
      bg() {
        sand(); for (let i = 0; i < 40; i++) r(6 + rnd(i) * 70, 100 + rnd(i + 50) * 14, 3, 1, BR);
        for (let j = -34; j <= 26; j++) { const w = Math.round(Math.sqrt(1 - (j / 36) ** 2) * 27), cx = 40 + j * .25, y = 82 + j; r(cx - w, y, w * 2, 1, K); r(cx - w + 1, y, w * 2 - 2, 1, j < -28 ? LC : j < -25 ? LR : WH); } box(28, 60, 24, 34, K); r(31, 63, 18, 28, DG); box(35, 72, 12, 16, RD); r(24, 66, 3, 14, LG); line(18, 104, 66, 108, BR, 3); for (let i = 0; i < 6; i++) disc(12 + i * 11, 109, 4, YE);
        r(121, 56, 3, 36, BR); box(102, 44, 42, 22, WH); r(103, 45, 40, 3, RD); arrow(128, 53, 'right'); r(131, 56, 5, 1, K); r(106, 51, 16, 1, K); r(106, 55, 12, 1, K); r(106, 59, 16, 1, K); plate(147, 122, 'right');
      },
      items: S => S.f.gotWrap ? [] : [[116, () => { bubble(62, 100, 22, 15); disc(84, 107, 7, LC); disc(84, 107, 4, WH); disc(84, 107, 2, K); }]]
    },
    dune: {
      bg() { sand(); plate(147, 122, 'right'); plate(3, 122, 'left'); [[114, 82, 20, 18], [132, 80, 24, 20, LG], [120, 66, 18, 17, LG], [136, 64, 18, 17], [127, 52, 17, 15]].forEach(a => parcel(...a)); },
      items(S, t) {
        const out = []; if (!S.f.gotSlipper) out.push([104, () => { r(133, 45, 2, 8, BR); slipper(129, 42); }]);
        if (!S.f.worm) { const x = 78 + Math.sin(t * .7) * 18, y = 120 + Math.sin(t * .4) * 14; out.push([78, () => { for (let i = 5; i >= 0; i--) { const X = x - i * 7 * Math.cos(t * .7), Y = y - i * 2; disc(X, Y, 8 - i, K); disc(X, Y, 7 - i, BR); r(X - 3, Y - 5 + i, 6, 1, WH); } r(x - 6, y + 6, 13, 1, K); }]); }
        else out.push([100, () => { for (let i = 0; i < 4; i++) { const y = 98 - i * 7, w = 23 - i * 4; box(76 - w, y - 5, w * 2, 9, BR); r(77 - w, y - 4, w * 2 - 2, 2, YE); } bubble(66, 84, 22, 9, t); box(68, 60, 18, 15, BR); r(69, 61, 16, 3, YE); r(72, 66, 3, 3, WH); r(80, 66, 3, 3, WH); r(73, 67, 1, 1, K); r(81, 67, 1, 1, K); r(73, 72, 8, 1, K); if (blink(t, 3)) spr(90, 70, ['w.w', '.w.', 'w.w']); }]);
        return out;
      }
    },
    kiosk: {
      bg() {
        sand(); plate(147, 122, 'right'); plate(3, 122, 'left');
        box(50, 28, 28, 64, LB); box(53, 32, 22, 16, K); r(56, 35, 12, 1, LGN); r(56, 38, 16, 1, LGN); r(56, 41, 9, 1, LGN); box(53, 52, 22, 9, RD, LG); r(55, 56, 18, 1, WH); box(56, 66, 16, 4, K); spr(57, 72, ['wwwwwwwwwwwwww', 'wkkkkwwwkkkkkw', 'wwwwwwwwwwwwww', 'wkkkwwkkkkkwww', 'w.ww.ww.ww.www']); r(51, 88, 26, 3, DG);
        box(102, 26, 44, 70, LG); for (let i = 0; i < 42; i += 6) { spr(103 + i, 27, ['kkkyyy', '.kkkyy', '..kkky']); } box(108, 44, 32, 44, K); for (let i = 0; i < 5; i++) { spr(110 + i * 6, 45, ['lllll', '.lll.', '..l..']); spr(110 + i * 6, 84, ['..l..', '.lll.', 'lllll']); } box(114, 33, 20, 8, YE); spr(121, 34, ['r...r', '.r.r.', '..r..', '.r.r.', 'r...r']);
      }, items: (S, t) => [[93, () => { r(55, 53 + (t * 6 | 0) % 6, 18, 1, LR); }]]
    },
    desk: {
      bg() { shell(CY, K, LG, DG); notice(12, 24, 30, 36, GR); box(50, 34, 14, 40, YE); box(53, 38, 8, 6, K); r(54, 40, 6, 2, LR); r(54, 50, 6, 3, WH); dith(70, 22, 74, 30, CY, WH, 4); r(74, 26, 66, 6, WH); r(78, 28, 20, 2, RD); r(102, 28, 34, 2, K); arrow(4, 122, 'left'); },
      items(S, t) { const f = S.f; return [[84, () => robot(108, 88, t, f.bot)], [106, () => { box(70, 82, 76, 24, BR); r(71, 83, 74, 3, YE); for (let x = 82; x < 146; x += 16) r(x, 88, 1, 16, K); if (f.rGoods) slipper(78, 78); if (f.rInv) { box(94, 78, 7, 5, WH); } }], [f.bot ? 78 : 164, () => { if (f.bot) { box(150, 40, 9, 6, LGN); arrow(149, 122, 'right'); } else for (let y = 82; y < 166; y += 10) { box(153, y, 6, 10, LG); r(154, y + 1, 4, 3, RD); } }]]; }
    },
    stop: {
      bg() {
        r(0, 0, 160, 72, BL); dith(0, 34, 160, 38, BL, MG, 2); stars(0, 0, 160, 20); disc(120, 48, 16, YE); dith(100, 52, 40, 14, null, MG, 2); r(0, 72, 160, 96, YE); dith(0, 72, 160, 62, null, BR, 4); r(0, 134, 160, 34, DG); r(0, 134, 160, 2, WH); for (let x = 2; x < 160; x += 20) r(x, 150, 11, 2, YE); for (let i = 0; i < 6; i++) r(78 + i * 12, 158 + (i % 2) * 3, 10, 1, K);
        box(8, 38, 48, 6, RD); r(12, 44, 2, 54, LG); r(50, 44, 2, 54, LG); dith(14, 46, 36, 34, null, LC, 2); box(16, 84, 32, 5, BR); r(18, 89, 2, 9, K); r(44, 89, 2, 9, K); r(20, 80, 24, 2, BR);
        r(75, 52, 3, 48, LG); box(65, 38, 23, 23, WH); r(66, 39, 21, 4, GR); spr(71, 45, ['yyyyyyyyyy', 'yCCyCCyCCy', 'yCCyCCyCCy', 'yyyyyyyyyy', 'rrrrrrrrrr', '.kk....kk.']); r(68, 54, 17, 1, K); r(68, 57, 12, 1, K);
      },
      items: (S, t) => [[160, () => bus(-80 + ((S.f.busT || 0) / 6) * 280, 128, t)]]
    },
    night: {
      bg() {
        street(); arrow(148, 122, 'right'); stall(14, 42, 36, 74, WH, RD); box(16, 78, 38, 20, RD); r(17, 79, 36, 3, YE); box(22, 74, 10, 5, YE); r(24, 76, 6, 1, RD);
        stall(94, 58, 28, 80, MG, YE); box(96, 86, 54, 18, MG); r(97, 87, 52, 3, LM);
      },
      items: (S, t) => [[77, () => { npc(42, 88, AUNT); spr(37, 57, ['.mmmmmmmm.', 'mmkmmkmmkm', 'mkmmkmmkmm', 'mm......mm']); box(16, 78, 38, 20, RD); r(17, 79, 36, 3, YE); if (!S.inv.card && !S.f.ship) { box(22, 74, 10, 5, YE); r(24, 76, 6, 1, RD); } }], [78, () => { npc(136, 96, { C: BL, k: WH }); spr(132, 72, ['wwwwwwww', '.wwwwww.', '..wwww..', '..wwww..', '...ww...']); box(96, 86, 54, 18, MG); r(97, 87, 52, 3, LM); }], [79, () => { const g = Math.sin(t) * 1; r(112 + g, 41, 1, 7, K); disc(112 + g, 58, 12, RD); disc(112 + g, 58, 9, LR, true); r(106 + g, 46, 13, 2, YE); r(106 + g, 69, 13, 2, YE); spr(110 + g, 53, ['.yyy.', 'y...y', '...y.', '..y..', '.....', '..y..']); r(112 + g, 71, 1, 6, YE); }], [2, () => bulbs(18, t)]]
    },
    toss: {
      bg() { street(); arrow(148, 142, 'right'); arrow(4, 142, 'left'); stall(20, 120, 22, 78, YE, MG); box(28, 76, 104, 14, BR); r(29, 77, 102, 3, YE); notice(142, 40, 16, 26); },
      items(S, t) {
        const y = S.f.rope ? 99 : 123, out = [[76, () => { npc(30, 76, BOSS); box(28, 76, 104, 14, BR); r(29, 77, 102, 3, YE); for (let i = 0; i < 9; i++) if (!(S.f.s2 && i === 4)) { const x = 40 + i * 10; box(x, 62, 6, 15, LC); r(x + 1, 66, 4, 5, [LR, LGN, LB][i % 3]); r(x + 2, 59, 2, 4, K); r(x + 2, 60, 2, 1, WH); } }]];
        out.push([y, () => { for (let x = 24; x < 138; x += 2) r(x, y - 1 + Math.round(Math.sin(x * .3)), 2, 2, (x / 2 | 0) % 3 ? LR : WH); disc(24, y, 2, RD); disc(138, y, 2, RD); for (let i = 0; i < 3; i++) { const X = 122 + i * 7; box(X, y + 6, 9, 5, YE, BR); r(X + 2, y + 8, 5, 1, K); } }]); out.push([2, () => bulbs(12, t)]); return out;
      }
    },
    tofu: {
      bg() { street(); arrow(148, 132, 'right'); arrow(4, 132, 'left'); stall(30, 102, 22, 84, RD, YE); box(136, 34, 22, 38, LG); person(147, 70, 'down', 1, { k: K, R: K, C: K, w: K, n: K, y: K, b: K }); r(139, 38, 3, 9, K); r(153, 40, 3, 8, K); notice(6, 38, 20, 26); },
      items: (S, t) => [[100, () => { npc(56, 88, { C: RD, y: WH }); box(48, 56, 16, 13, DG); box(50, 60, 12, 4, LC); box(34, 84, 94, 24, RD); r(35, 85, 92, 3, LR); spr(40, 92, ['y.y.y', '.yyy.', 'yyyyy', '.yyy.', 'y.y.y']); box(76, 74, 40, 12, K, K); r(78, 74, 36, 4, blink(t, 6) ? LR : YE); r(80, 75, 30, 2, RD); for (let i = 0; i < 3; i++) { box(82 + i * 10, 70, 7, 6, LR); r(83 + i * 10, 71, 3, 2, YE); } for (let i = 0; i < 7; i++) { const q = (t * .5 + i / 7) % 1; disc(82 + i * 5 + Math.sin(t * 2 + i) * 2, 68 - q * 24, 1 + q * 3 | 0, i % 2 ? LGN : LG, true); } }], [2, () => bulbs(12, t)]],
      over(S, t) { if (S.f.hot > 0) for (let i = 0; i < 10; i++) { const q = (t * 1.6 + i / 10) % 1; r(S.x - 5 + rnd(i) * 10, S.y - 30 - q * 14, 2, 3, [YE, LR, WH][i % 3]); } }
    },
    alley: {
      bg() { r(0, 0, 160, 168, K); r(0, 0, 160, 72, DG); for (let y = 2; y < 72; y += 7) for (let x = (y % 2) * 8; x < 160; x += 16) { r(x, y, 15, 1, K); r(x, y, 1, 7, K); } dith(0, 0, 160, 26, null, K, 2); r(0, 72, 160, 96, DG); dith(0, 72, 160, 96, null, K, 2); for (let i = 0; i < 40; i++) r(118 + i, 72, 1, 96, i > 26 || (i % 3 === 0) ? DG : K); dith(132, 72, 28, 96, null, YE, 4); box(27, 22, 32, 44, YE); r(29, 24, 28, 5, RD); r(33, 26, 20, 1, WH); box(33, 31, 20, 20, LC); face(37, 34); r(30, 54, 26, 2, K); r(33, 58, 20, 2, RD); r(33, 62, 14, 1, K); box(92, 52, 16, 20, GR); r(91, 50, 18, 3, K); box(110, 56, 14, 16, LG); arrow(148, 122, 'right'); arrow(4, 122, 'left'); },
      items: (S, t) => [[S.f.idok ? 82 : 122, () => guard(S.f.idok ? 118 : 88, S.f.idok ? 86 : 122, S.f.idok ? 'customer2' : 'post', t)]]
    },
    lot: {
      bg() { street(); r(0, 72, 160, 96, DG); dith(0, 72, 160, 96, null, LG, 4); for (const x of [58, 156]) r(x, 74, 2, 60, YE); r(58, 134, 100, 2, YE); box(4, 18, 52, 14, YE); r(6, 20, 48, 2, RD); spr(12, 23, ['.kkkkkk....', 'kCCkCCkkkk.', 'kkkkkkkkkkk', '.kk....kk..']); spr(34, 23, ['..kk...', '.kkkk..', 'kkkkkkk', '..kk...', '..kk...']); box(14, 78, 34, 20, BR); r(15, 79, 32, 3, YE); arrow(4, 122, 'left'); },
      items: (S, t, fx) => [[97, () => { npc(32, 90, DEAL); r(37, 66, 4, 1, YE); box(14, 80, 34, 18, BR); r(15, 81, 32, 3, YE); }], [110, () => { if (fx && fx.k === 'd_awning') return; truck(64, 60, !S.f.fold, t); if (!S.f.ship) { box(133, 78, 11, 8, YE); r(135, 81, 7, 2, RD); } }], [2, () => bulbs(8, t)]]
    },
    bay: {
      bg() { lab(); box(66, 26, 26, 24, WH); r(67, 27, 24, 4, RD); r(70, 34, 18, 1, K); r(70, 38, 14, 1, K); r(70, 42, 18, 1, K); box(100, 22, 50, 50, LG); for (let y = 26; y < 70; y += 6) r(102, y, 46, 1, DG); r(108, 30, 34, 10, RD); arrow(121, 32, 'right'); for (let x = 60; x < 160; x += 12) spr(x, 160, ['yyyyyykkkkkk', '.yyyyyykkkkk', '..yyyyyykkkk']); arrow(148, 122, 'right'); },
      items: (S, t) => [[104, () => { truck(-22, 58, false, t); }], [S.f.deliv ? 96 : 124, () => { const x = S.f.deliv ? 132 : 122, y = S.f.deliv ? 98 : 124; guard(x, y, S.f.deliv ? 'fed' : 'post', t); if (S.f.deliv) { box(x - 14, y - 22, 9, 6, WH); r(x - 12, y - 21, 5, 2, LR); } else { box(x - 24, y - 52, 14, 11, WH); spr(x - 21, y - 50, ['k.k.k', 'kkkkk', '..k..', '..k..', '..k..', '..k..'], { k: RD }); r(x - 12, y - 41, 3, 2, WH); } }]]
    },
    label: {
      bg() { lab(); box(16, 24, 58, 42, LG); [[20, YE], [38, RD], [56, LB]].forEach(([x, c], i) => { box(x, 28, 14, 14, DG); disc(x + 7, 35, 4, WH); disc(x + 7, 35, 1, K); box(x + 1, 41, 12, 22, c); r(x + 3, 46, 8, 1, i === 0 ? K : WH); r(x + 3, 49, 6, 1, i === 0 ? K : WH); for (let k = 0; k < 4; k++) r(x + 3 + k * 2, 54, 1, 5, i === 0 ? K : WH); }); notice(82, 22, 18, 28); box(128, 28, 28, 52, DG); box(131, 34, 22, 40, K); for (let x = 128; x < 154; x += 6) spr(x + 1, 29, ['yyykkk', '.yyykk', '..yyyk']); spr(8, 74, ['']); r(8, 74, 90, 0, K); },
      items: (S, t) => [[100, () => { box(92, 82, 62, 18, DG); r(93, 83, 60, 6, K); for (let i = 0; i < 11; i++) r(94 + (i * 6 + t * 12) % 58, 83, 2, 6, LG); for (const x of [96, 112, 128, 144]) { disc(x, 95, 3, LG); r(x, 95, 1, 1, K); } const q = (t * .16) % 1; if (q < .8) parcel(96 + q * 46, 72, 13, 13, BR); }], [83, () => { box(8, 76, 78, 20, WH); r(9, 77, 76, 2, RD); r(9, 88, 76, 1, LG); }]],
      over(S) { if (S.f.worn) tagOn(S); }
    },
    scan: {
      bg() { r(0, 0, 160, 168, K); for (let i = 0; i < 6; i++) { const w = 150 - i * 20, h = 120 - i * 17; box(80 - w / 2, 70 - h / 2, w, h, i % 2 ? K : DG, i % 2 ? DG : K); } dith(5, 10, 150, 26, null, DG, 4); r(0, 112, 160, 30, DG); r(0, 112, 160, 2, LG); r(0, 142, 160, 26, K); for (let x = 6; x < 160; x += 20) { disc(x, 134, 5, LG); disc(x, 134, 2, K); } },
      items: (S, t) => { const move = (t * 14) % 20; return [[113, () => { for (let x = -20; x < 180; x += 20) r(x + move, 114, 3, 12, K); parcel(6, 94, 24, 20); r(12, 100, 9, 5, LG); parcel(132, 92, 22, 22, LG); spr(138, 98, ['.r.r.r.', 'rrrrrrr', '.rrrrr.', '..rrr..']);
        r(58, 101, 48, 11, CY); r(58, 101, 48, 1, K); r(92, 102, 26, 9, BL); r(116, 99, 5, 13, K); box(48, 97, 13, 14, LR, K); r(48, 97, 5, 14, K); r(56, 101, 3, 1, K); r(56, 106, 3, 1, K); box(70, 96, 16, 9, YE); r(73, 99, 8, 1, K); r(73, 101, 5, 1, K); }], [150, () => { const x = 24 + ((S.f.scanT || 0) / 7) * 112; box(x - 6, 14, 13, 8, LG); r(x - 3, 20, 7, 3, LR); for (let y = 24; y < 112; y += 2) { const w = (y - 24) * .12; r(x - w, y, 1, 1, LR); r(x + w, y, 1, 1, LR); if (y % 4 === 0) r(x, y, 1, 1, LR); } r(x - 10, 111, 21, 2, LR); }]]; }
    },
    time: {
      bg() {
        lab(); box(8, 20, 70, 76, DG); for (let s = 0; s < 4; s++) { r(10, 22 + s * 18, 66, 16, K); r(9, 38 + s * 18, 68, 2, LG); }
        notice(118, 26, 14, 26); box(136, 22, 22, 56, RD); box(139, 27, 16, 51, K); box(141, 30, 12, 9, DG); box(140, 104, 17, 40, LG, DG); dith(141, 105, 15, 38, null, DG, 4); arrow(148, 122, 'right');
      },
      items: (S, t) => [[96, () => { for (let s = 0; s < 4; s++) for (let i = 0; i < 6; i++) { const x = 12 + i * 11, y = 24 + s * 18, c = [LC, YE, LM, LGN, LB, LR][(i + s * 2) % 6]; box(x, y + 2, 9, 12, DG, WH); r(x + 2, y, 5, 2, BR); const a = t * 1.5 + i + s; r(x + 4 + Math.cos(a) * 2, y + 7 + Math.sin(a) * 3, 2, 2, c); r(x + 4 - Math.cos(a) * 2, y + 7 - Math.sin(a) * 3, 1, 1, WH); } }], [76, () => { disc(96, 40, 16, K); disc(96, 40, 14, WH); for (let i = 0; i < 12; i++) r(96 + Math.sin(i * .5236) * 7, 40 - Math.cos(i * .5236) * 12, 1, 1, K); line(96, 40, 90, 40, K, 2); if (S.f.clockok) line(96, 40, 96, 29, RD); else line(96, 40, 98, 29, RD); r(142, 32, 10, 5, S.f.clockok ? LGN : LR); r(88, 60, 17, 1, K); }]]
    },
    boss: {
      bg() { shell(RD, K, LG, DG); dith(0, 22, 160, 42, RD, K, 4); box(28, 18, 72, 42, LG); stars(30, 20, 68, 38); disc(64, 40, 13, LG); r(52, 38, 25, 3, CY); disc(64, 40, 15, WH, true); r(62, 25, 4, 30, YE); disc(146, 29, 9, K); disc(146, 29, 8, WH); r(146, 23, 1, 6, K); r(146, 29, 4, 1, K); box(105, 20, 24, 32, YE); box(108, 23, 18, 21, LG); face(111, 25); r(111, 25, 12, 3, K); r(109, 47, 16, 1, K); },
      items: (S, t) => {
        const f = S.f, out = [[104, () => { npc(130, 104, SUIT, f.ph ? 'left' : 'down'); if (!f.ph) { r(119, 86, 8, 3, LR); r(117, 85, 3, 3, LR); } }], [76, () => { guard(150, 84, 'fed', t); }]];
        out.push([112, () => { box(56, 86, 50, 26, BR); r(57, 87, 48, 3, YE); r(57, 100, 48, 1, K); if (!(f.ph > 2)) { parcel(60, 68, 20, 19); if (blink(t, 2)) r(58, 66, 24, 1, LC); } box(86, 60, 16, 27, LB); box(88, 63, 12, 10, K); r(90, 65, 8, 1, f.ph ? LGN : LR); r(90, 68, 6, 1, f.ph ? LGN : LR); r(90, 70, 8, 1, f.ph ? LGN : LR); r(89, 77, 10, 3, RD); }]);
        if (f.ph) { out.push([80, () => { for (let y = 64; y < 112; y += 2) { const w = 3 + Math.sin(y * .5 + t * 6) * 2; r(18 - w, y, w * 2, 2, blink(t + y, 5) ? LC : WH); } }]); out.push([114, () => { npc(38, 114, OLD, 'right'); }]); } return out;
      }
    }
  };
  const tagOn = S => { const c = { gold: YE, red: RD, blue: LB }[S.f.tag] || YE; if (S.dir === 'up') return; box(S.x - 4, S.y - 19, 8, 7, c); r(S.x - 2, S.y - 17, 4, 1, c === YE ? K : WH); r(S.x - 2, S.y - 15, 3, 1, c === YE ? K : WH); };

  // ── 死法：回傳 true 表示已畫好主角 ──
  const die = {
    d_tape(S, t, p, me) { if (p < .35) { me(p * 8 % 2, 0); for (let i = 0; i < 4; i++) disc(S.x - 26 + p * 60, S.y - 6 - i * 7, 6, i % 2 ? YE : BR); return; } box(S.x - 7, S.y - 31, 14, 31, BR); for (let y = 0; y < 30; y += 4) line(S.x - 6, S.y - 29 + y, S.x + 5, S.y - 27 + y, YE, 2); r(S.x - 4, S.y - 25, 3, 2, WH); r(S.x + 2, S.y - 25, 3, 2, WH); if (p > .6) { box(S.x - 5, S.y - 16, 10, 7, WH); r(S.x - 3, S.y - 14, 6, 1, RD); r(S.x - 3, S.y - 12, 4, 1, RD); } },
    d_crush(S, t, p) { const j = p > .3 && p < .7 ? blink(t, 14) : 0, q = Math.min(1, p * 2.2); if (p < .25) person(124, 88, 'up', 0); box(108 + j, 44, 32, 4 + q * 19, LG); box(108 + j, 88 - q * 19, 32, 4 + q * 19, LG); if (p > .7) { box(114, 92, 22, 6, CY); r(116, 93, 6, 3, LR); r(130, 93, 4, 3, BL); } },
    d_hold(S, t, p, me) { if (p < .4) return me(); const x = S.x, y = S.y; spr(x - 5, y - 30, ['..wwwwww..', '.wwwwwwww.', '.wkkwwkkw.', '.wkkwwkkw.', '.wwwkkwww.', '..wwwwww..', '..wkwkww..', '....ww....', '.wwwwwwww.', '....ww....', '..wwwwww..', '....ww....', '..wwwwww..', '....ww....', '...wwww...', '..w....w..', '..w....w..', '..w....w..', '..w....w..', '..w....w..', '.ww....ww.']); if (p > .6) { line(x - 12, y - 34, x + 8, y - 12, LG); line(x + 12, y - 34, x - 8, y - 12, LG); line(x - 12, y - 24, x + 12, y - 26, LG); } },
    d_bus(S, t, p, me) { const x = -70 + p * 300; if (x + 60 < S.x) me(); else if (x - 10 < S.x + 40) spr(S.x - 6 + p * 20, S.y - 40 - p * 40, ['k..........k', '.RR.CCCC.RR.', '..CCCCCCCC..', '.RR.CCCC.RR.', 'k..bb..bb..k']); bus(x, 128, t); },
    d_fire(S, t, p, me) { if (p < .6) { me(); for (let i = 0; i < 40; i++) { const q = rnd(i) * Math.min(1, p * 3); r(S.x + 5 + q * 70, S.y - 25 + (rnd(i + 50) - .5) * q * 34, 4, 3, [YE, LR, WH, RD][(i + (t * 14 | 0)) % 4]); } } else ash(S.x, S.y); },
    d_wanted(S, t, p, me) { if (p < .55) { me(); if (p > .12) beam(81, 106, S.x, S.y - 16, t); } else ash(S.x, S.y); },
    d_awning(S, t, p) { const q = p * p; truck(64 + q * 20, 60 - q * 120, false, t, p > .1); if (p > .3) { const u = p - .3; for (let i = 0; i < 52; i++) r(60 - u * 70 + i, 60 - u * 40 + Math.sin(i * .3 + t * 9) * 4, 1, 8, (i / 5 | 0) % 2 ? RD : WH); person(100 - u * 10, 90 + u * 60, 'down', 1); } },
    d_spam(S, t, p) { for (let i = 0; i < 26; i++) r((i * 29 + t * 160) % 160, 20 + (i * 17) % 130, 9, 1, i % 3 ? LG : WH); person(S.x - p * 60, S.y - p * 30 + Math.sin(p * 12) * 8, ['down', 'left', 'up', 'right'][(p * 16 | 0) % 4], 1, p > .4 ? FROST : {}); if (p > .6) { box(S.x - p * 60 + 12, S.y - 56, 9, 11, WH); r(S.x - p * 60 + 14, S.y - 53, 5, 1, K); } },
    d_shred(S, t, p) { if (p < .35) { person(110 + p * 80, 84, 'right', 0); tagOn({ ...S, x: 110 + p * 80, y: 84, dir: 'right' }); return; } for (let i = 0; i < 40; i++) { const q = p - .35; r(134 - rnd(i) * q * 90, 60 + rnd(i + 40) * 50 + q * 30, 2, 5, [CY, LR, RD, BL, WH][i % 5]); } },
    d_squash(S, t, p) { if (p < .35) return person(110 + p * 80, 84, 'right', 0); if (p < .6) { box(131, 34 + blink(t, 12), 22, 40, LG); return; } const x = 128 - (p - .6) * 70; box(x, 68, 16, 15, CY); r(x + 2, 70, 6, 5, LR); r(x + 3, 72, 1, 1, K); r(x + 6, 72, 1, 1, K); r(x + 1, 79, 14, 3, BL); r(x + 9, 70, 5, 3, WH); },
    d_alive(S, t, p) { if (p > .1 && p < .6) for (let i = 0; i < 5; i++) beam(16 + i * 32, 14, 78, 102, t + i); if (p > .6) { ash(76, 111); box(48, 97, 0, 0, K); } },
    d_late(S, t, p) { const y = S.y; box(140, 104, 17, 40, K, DG); if (p < .5) { const q = p * 2; if (q < .9) person(148, y + q * 24, 'down', 1); r(138, 145, 22, 23, LG); } if (p > .5) { box(138, 78, 22, 12, WH); r(141, 81, 16, 1, K); r(141, 84, 10, 1, RD); } },
    d_signed(S, t, p, me) { if (p < .3) return me(); const q = (p - .3) / .7; for (let i = 0; i < 30; i++) { const a = i * 2.4 + t * 3, d = (1 - q) * 60 + 6; r(70 + Math.cos(a) * d * .8, 78 + Math.sin(a) * d, 2, 2, [LC, WH, YE][i % 3]); } person(S.x, S.y + 1, 'down', 0, p > .55 ? { k: WH } : { k: LG }); if (p > .7) line(S.x + 8, S.y - 14, S.x + 8, S.y, BR, 2); }
  };

  // ── 過場 ──
  const station = (x, y, wrapped, t) => { disc(x, y, 24, LG); r(x - 22, y - 2, 44, 5, CY); r(x - 22, y + 3, 44, 2, LR); box(x - 14, y - 14, 15, 9, WH, RD); r(x - 12, y - 11, 11, 3, RD); for (let i = 0; i < 6; i++) r(x - 17 + i * 6, y + 9, 3, 3, (i + (t * 2 | 0)) % 4 ? YE : WH); if (wrapped) { disc(x, y, 27, WH, true); r(x - 3, y - 26, 5, 52, YE); } };
  const scenes = {
    busride(S, t, p) {
      if (p < .3) { R.stop.bg(); person(S0(S).x, 124, 'down', 0); return bus(-70 + Math.min(1, p * 5) * 100 + Math.max(0, p - .2) * 1400, 128, t); }
      const q = (p - .3) / .7; stars(0, 0, 160, 168); disc(-6 - q * 20, 150 + q * 20, 60, BR); disc(-10 - q * 20, 146 + q * 20, 46, YE, true);
      const x = 128 + (1 - q) * 30, y = 52; disc(x, y, 18 + q * 12, MG); disc(x, y, 14 + q * 10, K, true); for (let i = 0; i < 16; i++) { const a = i * .39; r(x + Math.cos(a) * (12 + q * 8), y + Math.sin(a) * (18 + q * 12) - 1, 2, 3, [YE, LR, LC, LM][(i + (t * 3 | 0)) % 4]); } for (let i = 0; i < 5; i++) box(x - 14 + i * 6, y - 34 - (i % 2) * 5, 5, 10, [RD, YE, GR, LB, MG][i]);
      for (let i = 0; i < 12; i++) r(q * 80 - 26 - i * 4, 104 - q * 30 + 14 + (rnd(i) * 6), 3, 1, i % 2 ? LG : WH); bus(q * 80 - 20, 100 - q * 30, t);
    },
    takeoff(S, t, p) {
      if (p < .3) { R.lot.bg(); const q = (p / .3) ** 2; return truck(64 + q * 30, 60 - q * 110, false, t, true); }
      const q = (p - .3) / .7; stars(0, 0, 160, 168); disc(6, 170, 40, MG); for (let i = 0; i < 9; i++) r(i * 5, 134 + i * i * .3, 2, 2, [YE, LR, LC][i % 3]);
      const x = 92 - q * 8, y = 34 + q * 6; ship(x, y, 1.6); line(x + 62, y + 14, x + 70, y + 40, YE); station(146, y + 58, true, t); truck(-70 + q * 90, 112 - q * 26, false, t, true);
    },
    finale(S, t, p) {
      if (p < .22) { bgs(S, t); const q = p / .22; disc(70, 78, q * 90 | 0, LC, true); disc(70, 78, q * 60 | 0, WH); return; }
      const q = (p - .22) / .78; stars(0, 0, 160, 168); const W = [[24, 30, 11, BR], [140, 26, 13, GR], [22, 124, 14, MG], [80, 16, 8, LB]]; W.forEach(([x, y, d, c]) => { disc(x, y, d, c); disc(x - 2, y - 2, d - 4, WH, true); }); ship(44, 58, 1.4);
      for (let i = 0; i < 60; i++) { const [x, y] = i % 5 === 4 ? [112, 122] : W[i % 5], u = (q * 1.8 + rnd(i) * .8) % 1, a = Math.sin(u * 3.1) * (rnd(i + 70) - .5) * 40; r(74 + (x - 74) * u + a, 66 + (y - 66) * u - a * .4, 2, 2, [LC, YE, LM, LGN, WH][i % 5]); }
      station(112, 122, q < .45, t); if (q >= .45 && q < .7) for (let i = 0; i < 24; i++) { const a = i * .26, d = 28 + (q - .45) * 150; r(112 + Math.cos(a) * d * .8, 122 + Math.sin(a) * d, 2, 2, WH); }
    }
  };
  const S0 = () => ({ x: 84 });
  let bgs = () => { R.boss.bg(); R.boss.items({ f: { ph: 3 } }, 0).sort((a, b) => a[0] - b[0]).forEach(i => i[1]()); };
  return { rooms: R, die, scenes };
};
