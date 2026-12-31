// 160×168、16 色 EGA。規則：網點只用在大面積背景；可互動物品一律黑框＋純色，才看得出是什麼。
// draw(S, t, fx)：S 是遊戲狀態，t 是秒數，fx 是 {k: 演出名稱, p: 0–1 進度} 或 null。
(function () {
  const EGA = ['#000000', '#0000AA', '#00AA00', '#00AAAA', '#AA0000', '#AA00AA', '#AA5500', '#AAAAAA', '#555555', '#5555FF', '#55FF55', '#55FFFF', '#FF5555', '#FF55FF', '#FFFF55', '#FFFFFF'];
  const [K, BL, GR, CY, RD, MG, BR, LG, DG, LB, LGN, LC, LR, LM, YE, WH] = EGA.map((_, i) => i);
  const PAL = { k: K, b: BL, g: GR, c: CY, r: RD, m: MG, n: BR, l: LG, d: DG, u: LB, G: LGN, C: LC, R: LR, M: LM, y: YE, w: WH };

  GN.Art = function (canvas) {
    const g = canvas.getContext('2d');
    const r = (x, y, w, h, c) => { g.fillStyle = EGA[c]; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const box = (x, y, w, h, c, o = K) => { r(x, y, w, h, o); r(x + 1, y + 1, w - 2, h - 2, c); };
    // 規律網點：每隔 m 格一點，隔列錯開
    const dith = (x, y, w, h, a, b, m = 2) => { if (a !== null) r(x, y, w, h, a); for (let j = 0; j < h; j++) for (let i = (j % 2) * (m >> 1); i < w; i += m) r(x + i, y + j, 1, 1, b); };
    const spr = (x, y, rows, map = {}, flip) => { x = Math.round(x); y = Math.round(y); rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; if (ch !== '.') r(x + (flip ? row.length - 1 - i : i), y + j, 1, 1, map[ch] ?? PAL[ch]); } }); };
    const disc = (x, y, rad, c, dotted) => { for (let j = -rad; j <= rad; j++) { const h = Math.sqrt(rad * rad - j * j) * .6 | 0; if (!dotted) r(x - h, y + j, h * 2 + 1, 1, c); else for (let i = -h; i <= h; i++) if ((Math.round(x) + i + Math.round(y) + j) % 2 === 0) r(x + i, y + j, 1, 1, c); } };

    // ── 不會動的背景 ──
    function backdrop() {
      r(0, 0, 160, 15, K); dith(0, 9, 160, 5, K, DG, 2); r(0, 14, 160, 1, LG);
      for (let x = 6; x < 150; x += 36) { box(x, 3, 26, 5, DG); r(x + 2, 5, 22, 1, LG); }
      r(0, 15, 160, 57, CY); dith(0, 15, 160, 8, CY, K, 2); dith(0, 23, 160, 6, CY, DG, 4);
      r(0, 60, 160, 2, YE); r(0, 62, 160, 1, LR); r(0, 66, 160, 6, DG); r(0, 66, 160, 1, K);
      // 地板
      r(0, 72, 160, 96, LG); r(0, 72, 160, 2, DG); dith(0, 74, 160, 8, LG, DG, 4);
      [82, 94, 110, 130, 154].forEach(y => r(0, y, 160, 1, DG));
      for (let i = -7; i <= 7; i++) for (let y = 74; y < 168; y++) if (y % 4) r(80 + i * (12 + (y - 72) * .17), y, 1, 1, DG);
      dith(0, 155, 160, 13, null, DG, 4);
      dith(8, 74, 30, 14, null, LC, 2);      // 冷藏庫的光
      fridge(); rack(); rules(); clock(); doorway();
      // 廣播喇叭
      spr(90, 16, ['......k....', '.....kwk..C', '..kkkwwk.C.', 'kkwkwwwk..C', 'kdwkwwwk.C.', 'kkwkwwwk..C', '..kkkwwk.C.', '.....kwk..C', '......k....'], { C: YE });
      // 監視器
      r(154, 24, 2, 5, K); box(150, 28, 9, 6, WH); box(148, 29, 4, 4, DG); r(149, 30, 1, 2, LC);
    }
    function fridge() {
      box(3, 17, 37, 55, WH); box(5, 19, 33, 8, BL);
      spr(8, 20, ['C.C.C', '.CCC.', 'CCCCC', '.CCC.', 'C.C.C'], { C: WH });   // 雪花
      spr(24, 20, ['C.C.', 'C.CC', 'CCC.', '..C.', '..C.'], { C: LC }); r(29, 20, 2, 2, LC); r(32, 20, 3, 1, LC); r(32, 21, 1, 3, LC); r(32, 24, 3, 1, LC);
      for (let d = 0; d < 2; d++) {
        const x = 5 + d * 17; box(x, 28, 16, 42, BL, K); r(x + 1, 29, 14, 1, LC);
        for (let s = 0; s < 4; s++) {
          const y = 31 + s * 10;
          for (let i = 0; i < 4; i++) {
            const c = [[LR, LGN, YE, LR], [YE, LR, LR, LGN], [LGN, YE, LGN, YE], [LR, LR, YE, LGN]][s][(i + d) % 4], X = x + 2 + i * 3 + (i > 1 ? 1 : 0);
            r(X, y, 2, 7, c); r(X, y, 2, 1, WH); r(X, y + 3, 2, 2, WH); r(X, y + 6, 2, 1, LG);
          }
          r(x + 1, y + 7, 14, 1, WH);
        }
        r(d ? x + 1 : x + 14, 44, 1, 14, YE);
      }
    }
    const parcel = (x, y, w, h, c = BR) => { box(x, y, w, h, c); r(x + (w >> 1) - 1, y + 1, 2, h - 2, YE); r(x + 1, y + (h >> 1), 3, 2, WH); };
    function rack() {
      box(43, 24, 30, 48, BR); for (let s = 0; s < 3; s++) { r(45, 26 + s * 15, 26, 13, K); r(44, 39 + s * 15, 28, 1, YE); }
      parcel(46, 28, 11, 11); parcel(59, 31, 11, 8, LG); parcel(46, 60, 9, 9, LG); parcel(57, 57, 13, 12);
      // 被搶走的那一格：虛線框出灰塵印子
      for (let i = 0; i < 24; i += 3) { r(46 + i, 42, 2, 1, DG); r(46 + i, 53, 2, 1, DG); } for (let j = 0; j < 12; j += 3) { r(46, 42 + j, 1, 2, DG); r(69, 42 + j, 1, 2, DG); }
    }
    function waybill() {
      box(51, 41, 15, 13, WH); r(64, 41, 2, 2, K); r(63, 42, 1, 2, LG);
      r(53, 43, 5, 1, BL); r(53, 45, 9, 1, DG);
      [53, 54, 56, 58, 59, 61, 63].forEach(x => r(x, 47, 1, 5, K));
    }
    function rules() {
      box(75, 24, 15, 32, YE); r(76, 25, 13, 4, RD); r(78, 26, 9, 1, WH); r(78, 27, 6, 1, WH);
      for (let i = 0; i < 4; i++) { const y = 31 + i * 6; r(77, y, 2, 2, RD); r(80, y, 8, 1, K); r(80, y + 2, i % 2 ? 5 : 7, 1, K); }
      r(76, 54, 1, 1, K); r(88, 54, 1, 1, K);
    }
    function clock() {
      box(92, 29, 11, 27, LG); box(93, 30, 9, 13, WH); r(97, 32, 1, 5, K); r(97, 36, 3, 1, K); [[97, 31], [97, 41], [94, 36], [100, 36]].forEach(([x, y]) => r(x, y, 1, 1, RD));
      r(94, 45, 7, 2, K); r(93, 52, 9, 1, DG);
    }
    function doorway() {
      box(104, 15, 46, 9, GR); r(106, 17, 3, 5, WH);                       // 出口標誌：小人與箭頭
      spr(113, 16, ['..ww..', '..ww..', '.wwww.', 'w.ww.w', '.w..w.', 'w....w']); r(124, 19, 14, 1, WH); spr(136, 17, ['w..', '.w.', '..w', '.w.', 'w..']);
      box(103, 24, 48, 48, LG); r(106, 26, 42, 46, K);
      dith(106, 26, 42, 26, K, BL, 2); r(106, 52, 42, 1, LB); dith(106, 53, 42, 19, DG, K, 4);
      [[110, 30], [120, 35], [139, 29], [132, 42], [145, 46], [109, 46], [126, 30]].forEach(([x, y]) => r(x, y, 1, 1, WH));
      box(108, 73, 38, 5, RD); for (let x = 111; x < 144; x += 4) r(x, 75, 2, 1, LR);   // 地墊
    }

    // ── 角色：10×30 ──
    const HEAD = {
      side: ['...kkkkk..', '..kkkkkkk.', '..kkkkkkk.', '..kkRRRRR.', '..kRRRkRR.', '..RRRRRRRR', '...RRRRR..', '...RRRnn..', '....RRR...'],
      down: ['..kkkkkk..', '.kkkkkkkk.', '.kkkkkkkk.', '.kRRRRRRk.', '.RRkRRkRR.', '.RRRRRRRR.', '..RRRRRR..', '..RRnnRR..', '...RRRR...'],
      up: ['..kkkkkk..', '.kkkkkkkk.', '.kkkkkkkk.', '.kkkkkkkk.', '.kkkkkkkk.', '.kkkkkkkk.', '..kkkkkk..', '...RRRR...', '...RRRR...']
    };
    const BODY = {
      side: ['..kCCCCk..', '..CCCCCC..', '..CCCCww..', '..CCkCCC..', '..CCkCCC..', '..CCkCCC..', '..CCRRCC..', '..yyyyyy..', '..CCCCCC..', '..kkkkkk..'],
      down: ['.kCCCCCCk.', 'kCCCCCCCCk', 'kCkCCwwkCk', 'kCkCCCCkCk', 'kCkCCCCkCk', 'kCkCCCCkCk', 'kRkCCCCkRk', '.kyyyyyyk.', '..CCCCCC..', '..kkkkkk..'],
      up: ['.kCCCCCCk.', 'kCCCCCCCCk', 'kCkCCCCkCk', 'kCkCCCCkCk', 'kCkCCCCkCk', 'kCkCCCCkCk', 'kRkCCCCkRk', '.kyyyyyyk.', '..CCCCCC..', '..kkkkkk..']
    };
    const LEG = {
      side: [['..bbbbb...', '...bbbb...', '...bbb....', '...bbb....', '...bbb....', '...bbb....', '...bbb....', '...bbb....', '...bbb....', '...bbb....', '...kkkkk..'],
        ['..bbbbbb..', '..bbbbbb..', '..bbbbbb..', '.bbb.bbb..', '.bbb..bbb.', '.bb....bb.', 'bbb....bbb', 'bb......bb', 'bb......bb', 'kk......bb', 'kkk.....kk'],
        ['..bbbbb...', '..bbbbb...', '..bbbbb...', '..bb.bb...', '..bb.bb...', '..bbbbb...', '..bbbb....', '.bbbb.....', '.bbb......', '.bbb......', '.kkkkk....']],
      front: [['..bbbbbb..', '..bbbbbb..', '..bbbbbb..', '..bb..bb..', '..bb..bb..', '..bb..bb..', '..bb..bb..', '..bb..bb..', '..bb..bb..', '..bb..bb..', '..kk..kk..'],
        ['..bbbbbb..', '..bbbbbb..', '..bbbbbb..', '..bb..bb..', '..bb..bb..', '..bb..bb..', '..bb..bb..', '..bb..bb..', '..kk..bb..', '......bb..', '......kk..'],
        ['..bbbbbb..', '..bbbbbb..', '..bbbbbb..', '..bb..bb..', '..bb..bb..', '..bb..bb..', '..bb..bb..', '..bb..bb..', '..bb..kk..', '..bb......', '..kk......']]
    };
    const FROST = { R: LC, C: WH, n: LB, y: LC, b: LB }, CHAR = { R: DG, C: DG, w: DG, n: K, y: DG, b: K, k: K }, SOOT = { R: DG, C: LG, w: DG, n: WH };
    function person(x, y, dir, step, map = {}) {
      const side = dir === 'left' || dir === 'right', k = side ? 'side' : dir, f = dir === 'left';
      const bob = step ? 1 : 0;
      r(x - 5, y - 1, 10, 2, DG);
      spr(x - 5, y - 11, LEG[side ? 'side' : 'front'][step], map, f); spr(x - 5, y - 21 + bob, BODY[k], map, f); spr(x - 5, y - 30 + bob, HEAD[k], map, f);
    }
    const actor = (S, t, map) => {
      person(S.x, S.y, S.dir, S.moving ? [1, 0, 2, 0][Math.floor(t * 7) % 4] : 0, map || (S.cold > 0 ? FROST : {}));
      // 手上拿著什麼看得出來
      const hx = S.x + (S.dir === 'left' ? -5 : 4);
      if (S.dir !== 'up' && !map) { if (S.inv.egg) { r(hx, S.y - 16, 2, 3, BR); r(hx, S.y - 16, 1, 1, YE); } if (S.inv.drink) { const dx = S.x + (S.dir === 'left' ? 3 : -5); r(dx, S.y - 17, 2, 4, LR); r(dx, S.y - 17, 2, 1, WH); } }
    };

    function guard(gx, gy, mode, t, walking) {
      const x = Math.round(gx) - 7, y = Math.round(gy) - 40, cust = mode !== 'post' && mode !== 'challenge', eye = cust ? LGN : (t * 2 | 0) % 2 ? LR : RD;
      const step = walking ? (t * 6 | 0) % 2 : -1;
      r(x, y + 39, 14, 2, DG);
      r(x + 7, y - 3, 1, 4, LG); r(x + 6, y - 4, 3, 2, eye);
      box(x + 2, y, 10, 10, WH); r(x + 3, y + 3, 8, 4, K);
      const e = cust ? 6 : 5 + Math.round(Math.sin(t * 1.5) * 2); r(x + e, y + 4, 3, 2, eye); r(x + e + 1, y + 4, 1, 1, WH);
      r(x + 5, y + 10, 4, 2, DG);
      box(x, y + 12, 14, 16, RD); r(x + 1, y + 13, 12, 1, LR); box(x + 3, y + 16, 8, 6, K, WH); r(x + 4, y + 18, 5, 1, cust ? LGN : YE); r(x + 4, y + 20, 3, 1, cust ? LGN : YE); r(x + 1, y + 25, 12, 1, YE);
      const lift = i => step === i ? -2 : 0;
      for (const i of [0, 1]) { const X = x + 2 + i * 6, d = lift(i); r(X, y + 28, 4, 10 + d, K); r(X + 1, y + 28, 2, 10 + d, LG); r(X - 1, y + 37 + d, 6, 3, K); r(X, y + 38 + d, 4, 1, DG); }
      box(x - 2, y + 13, 4, 12, LG); box(x + 12, y + 13, 4, 12, LG);
      if (cust && mode !== 'customer') return;
      if (cust) { box(x - 5, y + 18, 6, 8, YE); r(x - 4, y + 21, 4, 2, LR); }          // 拿著洋芋片
      else { r(x - 6, y + 22, 8, 3, K); r(x - 7, y + 23, 1, 1, eye); r(x - 3, y + 25, 2, 3, K); }
    }
    function doors(open) {
      const slide = Math.round(open * 17);
      for (const [x, d] of [[106, -1], [127, 1]]) {
        const X = d < 0 ? x : x + slide, w = 21 - slide;
        r(X, 26, w, 1, WH); r(X, 26, 1, 46, WH); r(X + w - 1, 26, 1, 46, WH); r(X, 70, w, 2, WH);
        if (w > 10) { r(X + 1, 62, w - 2, 2, YE); for (let i = 0; i < 5; i++) { r(X + 3 + i, 34 - i, 1, 1, LC); r(X + 5 + i, 35 - i, 1, 1, LC); } }
      }
    }

    // ── 櫃台與上面的東西 ──
    function counter(S, t, wreck) {
      r(26, 100, 75, 24, K); r(27, 101, 73, 22, LB); r(27, 101, 73, 2, K); dith(27, 117, 73, 6, LB, BL, 2); r(27, 109, 73, 2, WH); r(27, 111, 73, 2, LR);
      [45, 63, 81].forEach(x => r(x, 103, 1, 20, BL));
      box(24, 95, 79, 6, WH); r(25, 99, 77, 1, LG);
      // 咖啡機：豆槽、彈孔、杯子
      box(28, 71, 11, 6, LC); r(29, 73, 9, 3, BR); [30, 33, 36].forEach(x => r(x, 72, 1, 1, BR));
      box(27, 76, 13, 20, RD); r(28, 77, 11, 1, LR); box(29, 87, 9, 8, K); r(32, 87, 3, 2, LG); box(31, 90, 5, 5, WH); r(36, 91, 1, 2, WH); r(32, 91, 3, 1, BR);
      disc(33, 81, 3, K); [[29, 79], [30, 80], [37, 79], [36, 80], [29, 84], [37, 84]].forEach(([x, y]) => r(x, y, 1, 1, K)); r(33, 81, 1, 1, LR);
      if (!S.steam) for (let i = 0; i < 4; i++) { const q = (t * .5 + i / 4) % 1; disc(33 + Math.sin(t * 2 + i * 2) * 1.5, 77 - q * 18, 1 + (q * 3 | 0), LG, true); }
      microwave(S, t, wreck);
      // 茶葉蛋鍋：敞口、滷汁、裂紋蛋、湯勺、價牌
      box(61, 86, 19, 10, LG); r(59, 89, 2, 2, K); r(80, 89, 2, 2, K);
      for (const x of [61, 73]) spr(x, 74, ['..kkk..', '.knnnk.', '.kynnk.', 'kyynnnk', 'kynnknk', 'knnknnk', 'knknnnk', 'knnknnk', 'knnnknk', 'knnnnnk', 'knnnnnk', 'knnnnnk']);
      spr(67, 73, ['..kkk..', '.kwwwk.', '.kwwwk.', 'kwwwwwk', 'kwwywwk', 'kwyyywk', 'kwyyywk', 'kwyyywk', 'kwyyywk', 'kwwywwk', 'kwwwwwk', '.kwwwk.', '..kkk..']);
      r(62, 86, 17, 1, K); r(62, 87, 17, 1, BR);
      box(65, 89, 11, 5, YE); r(67, 91, 7, 1, BR);
      // 收銀機：斜螢幕、按鍵、錢箱、發票
      box(84, 72, 10, 8, K, LG); r(86, 74, 6, 1, LGN); r(86, 76, 4, 1, LGN); r(88, 80, 2, 2, K);
      box(82, 81, 15, 9, LG); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) r(84 + i * 2, 83 + j * 2, 1, 1, i === 3 ? LR : K); r(92, 78, 4, 6, WH); r(93, 80, 2, 1, DG); r(93, 82, 2, 1, DG);
      box(81, 89, 17, 7, DG); r(88, 92, 3, 1, YE);
      // 對講機
      r(100, 82, 1, 6, K); box(98, 87, 5, 9, K, DG); r(99, 89, 3, 1, LG); r(99, 91, 3, 1, LG); r(100, 93, 1, 1, LR);
    }
    function microwave(S, t, wreck) {
      if (S.steam || wreck) {
        box(42, 80, 18, 16, LG); r(43, 81, 12, 13, K); spr(44, 83, ['y..w..n...', '..n..y..w.', '.w..n..y..', 'n..y..w..n', '..w..n..y.', '.nn.yy.nn.']); r(56, 82, 3, 2, K); [84, 86, 88].forEach(y => r(56, y, 3, 1, DG)); r(41, 78, 3, 3, K); r(57, 79, 2, 2, K);
        return;
      }
      box(42, 80, 18, 16, WH); box(43, 82, 12, 12, S.mwT ? YE : K, DG);
      if (!S.mwT) { r(45, 84, 1, 4, DG); r(46, 84, 2, 1, DG); }
      r(46, 92, 6, 1, S.mwT ? BR : LG);
      if (S.mw) { const j = S.mwT ? (t * 14 | 0) % 2 : 0; if (S.mw === 'egg') spr(47, 87 - j, ['.nn.', 'nynn', 'nnyn', 'nnnn', '.nn.']); else { r(48, 85 - j, 3, 7, LR); r(48, 85 - j, 3, 1, WH); if (j) { r(46, 84, 1, 1, LB); r(52, 88, 1, 1, LB); } } }
      r(54, 84, 1, 8, LG); r(56, 82, 3, 2, S.mwT ? LGN : GR); for (let j = 0; j < 3; j++) { r(56, 86 + j * 2, 1, 1, K); r(58, 86 + j * 2, 1, 1, K); } r(56, 92, 3, 2, RD);
      box(48, 76, 7, 6, YE, RD); r(51, 77, 1, 2, RD); r(51, 80, 1, 1, RD);                 // 警告標示
    }
    // 店內貨架：洋芋片、泡麵、雜誌
    function shelf() {
      box(107, 104, 47, 38, DG); r(108, 105, 45, 1, LG);
      for (let s = 0; s < 3; s++) { r(109, 107 + s * 12, 43, 9, K); r(108, 116 + s * 12, 45, 2, WH); for (let i = 0; i < 5; i++) r(112 + i * 9, 117 + s * 12, 3, 1, LR); }
      for (let i = 0; i < 6; i++) { const c = [LR, YE, LGN, LR, YE, LGN][i], x = 110 + i * 7; spr(x, 107, ['w.w.w.', 'cccccc', 'cwwwwc', 'cwyywc', 'cwyywc', 'cwwwwc', 'cccccc', 'cccccc', 'w.w.w.'], { c }); }
      for (let i = 0; i < 6; i++) { const x = 110 + i * 7; spr(x, 120, ['wwwwww', 'cccccc', 'cyyyyc', 'cyyyyc', '.cccc.', '.cwwc.', '.cccc.', '.cccc.'], { c: i % 2 ? RD : LB }); }
      for (let i = 0; i < 5; i++) {
        const x = 109 + i * 9; r(x, 130, 8, 10, WH); r(x + 1, 131, 7, 9, [BL, MG, GR, BL, MG][i]); r(x + 1, 131, 7, 2, LR); r(x + 2, 131, 5, 1, WH);
        spr(x + 2, 134, ['..y..', '.yyy.', 'wwwww', '.yyy.'], {}); r(x + 2, 139, 4, 1, WH);
      }
    }

    // 蒸氣是一縷縷橫向薄霧，畫在人物後面，不擋主角和警衛
    const puffs = Array.from({ length: 34 }, (_, i) => [(i * 47) % 190, 18 + (i * 31) % 136, 9 + (i * 7) % 13, 1 + (i % 3)]);
    function steam(t, grow = 1) {
      const e = Math.min(1, grow * 1.3);
      puffs.forEach(([x, y, w, v], i) => {
        if (i / puffs.length > grow) return;
        const cx = 51 + ((x + t * v * 2) % 190 - 15 - 51) * e, cy = Math.round(88 + (y + Math.sin(t * .7 + x) * 2 - 88) * e);
        for (let j = 0; j < 7; j++) { const h = Math.round(w * [.35, .7, .9, 1, .85, .6, .3][j]), ox = Math.round(cx + Math.sin(j + i) * 2); for (let k = -h; k <= h; k++) if ((ox + k + cy + j) % 2 === 0) r(ox + k, cy + j, 1, 1, i % 4 ? WH : LG); }
      });
    }
    const burst = (x, y, p, cols, n = 22, far = 46) => { for (let i = 0; i < n; i++) { const a = i * 2.4, d = p * far * (.5 + (i * 7 % 10) / 20); r(x + Math.cos(a) * d * .6, y + Math.sin(a) * d + p * p * 24, 1 + (i % 2), 1 + (i % 3 > 0), cols[i % cols.length]); } };
    const beam = (x0, y0, x1, y1, t) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; r(x, y - 1, 1, 3, LR); r(x, y, 1, 1, (t * 20 | 0) % 2 ? WH : YE); } };
    const ash = (x, y) => { spr(x - 6, y - 5, ['.....dd.....', '...dkkdd....', '..dddkkddd..', '.ddkddddkdd.', 'kkkkkkkkkkkk']); r(x - 5, y - 1, 3, 2, K); r(x + 3, y - 1, 3, 2, K); spr(x - 1, y - 8, ['ww', 'ww']); };

    const bg = document.createElement('canvas'); bg.width = 160; bg.height = 168;
    backdrop(); bg.getContext('2d').drawImage(canvas, 0, 0);
    let lastG = null;
    const roomArt = GN.RoomArt({ r, box, dith, spr, disc, person, guard, beam, burst, ash, parcel, FROST, C: { K, BL, GR, CY, RD, MG, BR, LG, DG, LB, LGN, LC, LR, LM, YE, WH } });

    return { EGA, draw(S, t, fx) {
      if (S.room && S.room !== 'store') return roomArt.draw(S, t, fx, canvas, g, actor);
      const k = fx && fx.k, p = fx ? fx.p : 0;
      g.drawImage(bg, 0, 0);
      if (!S.inv.waybill) waybill();
      if (S.punched) { r(95, 39, 1, 1, LGN); box(94, 47, 7, 4, YE); r(96, 48, 3, 1, LB); } else { box(94, 47, 7, 7, YE); r(96, 49, 3, 1, K); r(96, 51, 3, 1, K); }
      if ((t * 9 | 0) % 23 < 2) r(80, 5, 22, 1, WH);                       // 快壞掉的燈管
      if ((t | 0) % 2) r(156, 30, 1, 1, LR);
      const boltHole = k === 'd_laser' && p > .1;
      const open = k === 'door' ? Math.min(1, p * 1.6) : k === 'exit' ? (p < .6 ? 1 : 1 - (p - .6) / .4) : S.guard !== 'post' ? 1 : 0;
      const walking = lastG && (Math.abs(lastG[0] - S.gx) + Math.abs(lastG[1] - S.gy) > .05); lastG = [S.gx, S.gy];

      // 門外的東西先畫，門再蓋上去
      if (k === 'exit') person(S.x, S.y - p * 10, 'up', [1, 0, 2, 0][Math.floor(t * 7) % 4]);
      if (S.guard === 'post') guard(S.gx, S.gy, 'post', t); 
      else if (k === 'door' || S.guard === 'challenge') guard(k === 'door' ? 117 + 10 * Math.min(1, p * 1.4) : S.gx, S.gy, 'challenge', t, k === 'door');
      doors(open);
      if (boltHole) { disc(117, 57, 3, K); r(113, 53, 2, 1, WH); r(120, 60, 2, 1, WH); }

      // 躲進冷藏庫：開門、人影、關門
      if (k === 'cold' || k === 'd_freeze') {
        const inside = p > .2 && (k === 'd_freeze' || p < .8);
        if (p > .1 && p < .9 || k === 'd_freeze') { r(6, 29, 14, 40, K); dith(6, 29, 14, 40, K, LC, 4); }
        if (inside) person(13, 69, 'down', 0, p > .5 ? FROST : {});
        if (k === 'd_freeze' && p > .55) { r(5, 34, 17, 1, WH); r(5, 34, 1, 36, WH); r(21, 34, 1, 36, WH); r(5, 69, 17, 1, WH); dith(6, 35, 15, 34, null, WH, 4); r(8, 37, 1, 7, WH); r(9, 37, 3, 1, WH); }
        if (inside) for (let i = 0; i < 8; i++) r(6 + (i * 5 + t * 3) % 14, 30 + (i * 11 + t * 18) % 38, 1, 1, WH);
      }

      const items = [[124, () => counter(S, t, k === 'boom' && fx.egg || k === 'd_egg')], [142, shelf]];
      const hide = k === 'exit' || k === 'd_freeze' || (k === 'cold' && p > .2 && p < .8);
      if (!hide) items.push([S.y, () => {
        if (k === 'd_laser' || k === 'd_speech') { if (p < .3) actor(S, t); else if (p < .65) actor(S, t, CHAR); else ash(S.x, S.y); }
        else if ((k === 'd_egg' || k === 'd_can') && p > .15) { actor(S, t, SOOT); if (k === 'd_egg') { spr(S.x - 3, S.y - 33, ['.nnnn.', 'nynnyn', 'n.nn.n']); } }
        else actor(S, t);
      }]);
      if (S.guard === 'customer' && !S.f?.closed) items.push([S.gy, () => guard(S.gx, S.gy, 'customer', t, walking)]);
      const eggy = k === 'd_egg' || (k === 'boom' && fx.egg);
      // 先畫家具再畫霧會破壞前後遮擋，所以霧排在背景之後、所有人物之前
      if (eggy) steam(t, p); else if (S.steam) steam(t);
      items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());

      if ((k === 'd_laser' || k === 'd_speech') && p > .1 && p < .42) beam(k === 'd_laser' ? S.gx - 7 : S.gx - 7, S.gy - 16, S.x, S.y - 16, t);
      if ((k === 'd_laser' || k === 'd_speech') && p > .4) for (let i = 0; i < 3; i++) { const q = (t * .6 + i / 3) % 1; disc(S.x + Math.sin(i * 3 + t) * 2, S.y - 8 - q * 22, 1 + (q * 3 | 0), DG, true); }
      if (eggy) { if (p < .22) { disc(51, 88, 4 + p * 70 | 0, YE); disc(51, 88, 2 + p * 45 | 0, WH); } burst(51, 88, p, [BR, YE, WH, BR]); r(47 - p * 30, 84 + p * p * 38 - Math.sin(p * 3) * 20, 5, 8, K); r(48 - p * 30, 85 + p * p * 38 - Math.sin(p * 3) * 20, 3, 6, DG); }
      else if (k === 'boom' || k === 'd_can') { for (let i = 0; i < 4; i++) { const q = p * 1.5 - i * .18; if (q > 0 && q < 1) burst(51 + [0, -12, 14, 2][i], 80 - [0, 16, 22, 34][i], q, [[LC, WH], [LM, WH], [YE, LR], [LGN, WH]][i], 16, 26); } }
      if (S.steam && !eggy) { box(32, 128, 9, 4, DG); r(34, 129, 5, 1, LG); }  // 飛出去的門
    } };
  };
})();
