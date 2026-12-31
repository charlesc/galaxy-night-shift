// 第一幕後七景的畫面。工具與角色由 art.js 提供（kit），座標與 rooms.js 的 block、spot 對齊。
// 每景：bg() 不會動的背景；items(S, t, fx) 回傳 [基準線 y, 繪圖函式]，和主角一起依前後排序。
GN.RoomArt = function (kit) {
  const { r, box, dith, spr, disc, person, guard, beam, burst, ash, parcel, FROST, C } = kit;
  const { K, BL, GR, CY, RD, MG, BR, LG, DG, LB, LGN, LC, LR, LM, YE, WH } = C;

  // ── 共用 ──
  function shell(wall = CY, shade = K, floor = LG, line = DG) {
    r(0, 0, 160, 15, K); dith(0, 9, 160, 5, K, DG, 2); r(0, 14, 160, 1, LG); for (let x = 14; x < 150; x += 48) { box(x, 3, 30, 5, DG); r(x + 2, 5, 26, 1, LG); }
    r(0, 15, 160, 57, wall); dith(0, 15, 160, 7, wall, shade, 2); r(0, 64, 160, 8, DG); r(0, 64, 160, 1, K);
    r(0, 72, 160, 96, floor); r(0, 72, 160, 2, line); [82, 94, 110, 130, 154].forEach(y => r(0, y, 160, 1, line));
    for (let i = -7; i <= 7; i++) for (let y = 74; y < 168; y++) if (y % 4) r(80 + i * (12 + (y - 72) * .17), y, 1, 1, line);
    dith(0, 156, 160, 12, null, line, 4);
  }
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const stars = (x, y, w, h) => { r(x, y, w, h, K); for (let i = 0; i < w * h / 60; i++) r(x + Math.floor(rnd(i) * w), y + Math.floor(rnd(i + 500) * h), 1, 1, [WH, LG, LC, DG][i % 4]); };
  // 母艦：白色箱形，紅條紋
  const ship = (x, y, s = 1) => { box(x, y, 40 * s, 13 * s, WH, DG); r(x + 1, y + 7 * s, 40 * s - 2, 2, RD); box(x + 26 * s, y - 5 * s, 9 * s, 6 * s, WH, DG); for (let i = 0; i < 5; i++) r(x + (4 + i * 5) * s, y + 3 * s, 2, 2, LC); r(x - 3, y + 4 * s, 3, 5 * s, LB); r(x - 6, y + 5 * s, 3, 3 * s, LC); };
  function elevator(x, on, open) {
    box(x, 22, 28, 50, LG); box(x + 8, 24, 12, 5, K); if (on) spr(x + 12, 25, ['.y.', 'yyy', '.y.']); else r(x + 11, 26, 6, 1, DG);
    r(x + 3, 31, 22, 41, K);
    if (open) { r(x + 5, 33, 18, 39, YE); dith(x + 5, 33, 18, 39, null, WH, 4); r(x + 5, 60, 18, 1, BR); r(x + 3, 31, 3, 41, WH); r(x + 22, 31, 3, 41, WH); } else { r(x + 3, 31, 9, 41, DG); r(x + 16, 31, 9, 41, DG); r(x + 11, 31, 1, 41, LG); r(x + 16, 31, 1, 41, LG); }
  }
  const signboard = (x, y) => spr(x, y, ['....kk....', '...kyyk...', '...kyyk...', '..kyyyyk..', '..kykkyk..', '..kykkyk..', '.kyykkyyk.', '.kyykkyyk.', '.kyyyyyyk.', '.kyykkyyk.', 'kyyyyyyyyk', 'kyyyyyyyyk', 'kkkkkkkkkk', 'kk......kk']);
  const mat = (x, y, w) => { box(x, y, w, 7, RD); for (let i = 3; i < w - 3; i += 4) r(x + i, y + 3, 2, 1, LR); };
  const arrow = (x, y, dir) => spr(x, y, dir === 'right' ? ['....y...', '....yy..', 'yyyyyyy.', 'yyyyyyyy', 'yyyyyyy.', '....yy..', '....y...'] : ['...y....', '..yy....', '.yyyyyyy', 'yyyyyyyy', '.yyyyyyy', '..yy....', '...y....']);

  const R = {
    hall: {
      bg() {
        shell(CY, K); r(0, 56, 160, 2, YE); r(0, 58, 160, 1, LR);
        // 休息室：木門、咖啡杯標誌
        box(8, 28, 26, 44, BR); box(11, 31, 20, 41, BR, YE); box(15, 35, 12, 11, WH); spr(17, 37, ['.k.k...', 'nnnnn..', 'nnnnnnn', 'nnnnn.n', 'nnnnnn.', '.nnn...']); r(27, 54, 2, 4, YE);
        // 超商：招牌與玻璃門
        box(44, 18, 34, 8, WH); r(45, 20, 32, 2, CY); r(45, 22, 32, 1, YE); r(45, 23, 32, 2, LR); box(46, 26, 30, 46, LG); r(48, 28, 26, 44, LC); dith(48, 28, 26, 44, LC, WH, 4); r(60, 28, 2, 44, WH); r(48, 64, 26, 3, YE);
        spr(51, 38, ['..k..', '.knk.', 'knnnk', 'knnnk', '.kkk.']); spr(66, 36, ['kkk', 'krk', 'kwk', 'krk', 'kkk']);
        // 窗外母艦
        box(130, 20, 28, 34, LG); stars(132, 22, 24, 30); ship(136, 34, .5);
        // 拖痕：從超商到電梯
        for (let i = 0; i < 40; i++) { r(62 + i, 78 + (i % 3) + i / 8, 2, 1, DG); r(60 + i, 86 + (i % 2), 2, 1, DG); }
        // 揀貨車軌道
        for (let x = 0; x < 160; x += 8) { r(x, 108, 4, 1, YE); r(x, 135, 4, 1, YE); } arrow(148, 119, 'right');
        // 翻倒的紙箱
        parcel(130, 74, 18, 14); parcel(146, 80, 14, 18, LG); parcel(126, 86, 20, 16); parcel(142, 92, 16, 11);
      },
      items(S, t) {
        const f = S.f, out = [], cart = f.cart === undefined ? -30 : f.cart, stop = f.sign && Math.abs(cart - 42) < 1;
        elevator(90, f.power, f.power); box(120, 38, 7, 18, DG); r(122, 40, 3, 2, f.power ? LGN : RD); box(121, 44, 5, 9, f.power ? LGN : K, LG); if (f.power) r(122, 46, 3, 2, YE);
        if (f.closed) for (let i = 0; i < 5; i++) out.push([79 + i * .1, () => guard(78 - i * 13, 80, 'customer', t + i)]);
        out.push([128, () => {
          const x = Math.round(cart) - 15, j = stop ? 0 : (t * 8 | 0) % 2;
          r(x, 129, 30, 2, DG); box(x, 112, 30, 14, WH); r(x + 1, 120, 28, 2, RD); box(x + 2, 104, 15, 9, BR); r(x + 9, 105, 2, 7, YE); box(x + 20, 104, 9, 9, K, LG); r(x + 22, 107, 5, 2, stop ? YE : LR);
          for (const w of [3, 21]) { box(x + w, 124, 6, 6, K, K); r(x + w + 2 + j, 126, 2, 2, LG); }
          r(x + 21, 105, 2, 2, stop ? YE : LR); r(x + 26, 105, 2, 2, stop ? YE : LR); r(x + 28, 98, 1, 6, K); r(x + 27, 97, 3, 2, stop ? YE : LR); if (!stop) { r(x + 29, 121, 2, 4, YE); dith(x + 31, 119, 10, 9, null, YE, 2); }
        }]);
        if (f.sign) out.push([131, () => signboard(62, 117)]);
        return out;
      }
    },
    rest: {
      bg() {
        shell(BR, K, LG, DG); dith(0, 22, 160, 42, BR, YE, 8);
        // 公告：黃紙、月亮、店門
        box(61, 24, 30, 34, YE); r(62, 25, 28, 5, BL); spr(64, 26, ['.yy', 'yy.', 'yy.', '.yy'], { y: WH }); r(70, 27, 16, 1, WH); [34, 38, 42, 46].forEach((y, i) => r(65, y, [22, 18, 22, 12][i], 2, K)); r(65, 52, 14, 1, LR);
        // 拖把與水桶
        r(96, 24, 2, 42, YE); spr(92, 64, ['..wwwwww..', '.wwwwwwww.', 'wlwwlwwlww', 'w.wl.wl.ww', 'w..w..w..w']); box(88, 66, 11, 13, LB); r(89, 67, 9, 2, LC);
        // 海報與電視
        box(114, 20, 34, 26, K, LG); dith(116, 22, 30, 22, BL, LB, 2); spr(127, 27, ['w.w.w', '.www.', 'wwwww', '.www.', 'w.w.w']); r(128, 46, 6, 3, DG);
        mat(68, 159, 24);
      },
      items(S, t) {
        const shake = (t * 10 | 0) % 9 < 4 ? (t * 20 | 0) % 2 : 0;
        for (let i = 0; i < 3; i++) { const x = 10 + i * 15 + (i === 2 ? shake : 0); box(x, 22, 14, 54, [LB, DG, LB][i]); r(x + 2, 26, 10, 1, K); r(x + 2, 29, 10, 1, K); r(x + 2, 32, 10, 1, K); r(x + 10, 48, 2, 5, YE); if (i === 0) { box(x + 2, 36, 9, 5, WH); r(x + 4, 38, 5, 1, K); } if (i === 1) { box(x + 4, 52, 5, 6, YE); r(x + 6, 54, 1, 2, K); } if (i === 2) { r(x + 5, 40, 3, 26, K); if ((t | 0) % 4) { r(x + 5, 44, 3, 2, WH); r(x + 6, 44, 1, 2, K); } r(x + 4, 68, 4, 5, LC); } }
        if (S.f.gotId) { r(12, 24, 10, 50, K); r(17, 30, 1, 38, LR); r(15, 66, 5, 2, LR); }
        const out = [[110, () => {
          box(110, 78, 46, 20, MG); r(111, 79, 44, 3, LM); r(132, 82, 1, 14, K); box(110, 94, 46, 16, MG); r(116, 95, 16, 5, LM); r(134, 95, 16, 5, LM); r(131, 95, 4, 6, K); box(107, 86, 7, 24, MG); box(152, 86, 7, 24, MG); r(108, 87, 5, 2, LM); r(153, 87, 5, 2, LM); r(110, 110, 3, 3, K); r(153, 110, 3, 3, K);
          if (!S.f.gotCoin) { disc(140, 95, 3, K); disc(140, 95, 2, (t * 3 | 0) % 4 ? YE : WH); }
        }]];
        if (!S.f.gotSign) out.push([79, () => signboard(102, 65)]);
        return out;
      }
    },
    depot: {
      bg() {
        shell(DG, K, LG, DG); dith(0, 22, 160, 42, DG, K, 4);
        // 高架
        for (const x of [54, 100, 150]) box(x, 18, 4, 60, LB); [36, 56, 76].forEach(y => { r(54, y, 100, 3, K); r(54, y, 100, 1, LB); });
        parcel(60, 24, 13, 12); parcel(76, 27, 16, 9, LG); parcel(132, 23, 16, 13); parcel(76, 44, 18, 12); parcel(106, 42, 14, 14, LG); parcel(124, 45, 20, 11); parcel(106, 63, 20, 13); parcel(130, 66, 14, 10, LG); parcel(80, 65, 15, 11);
        arrow(4, 128, 'left'); mat(0, 138, 10);
      },
      items(S, t) {
        const f = S.f, out = [], lean = f.stackWarn ? 3 : 1;
        if (!f.gotBattery) { box(113, 21, 14, 15, GR); r(116, 19, 2, 2, LG); r(122, 19, 2, 2, LG); spr(117, 24, ['...yy', '..yy.', '.yyyy', '..yy.', '.yy..', 'yy...'], {}); if ((t * 2 | 0) % 2) { r(111, 20, 1, 16, LGN); r(128, 20, 1, 16, LGN); } }
        if (!f.gotScanner) r(69, 63, 5, 1, RD); r(69, 65, 6, 1, RD); r(75, 62, 1, 5, LR); spr(60, 62, ['wwwwwwwww.', 'wrrwwwwwwk', 'wwwwwwwwwk', '.kwwwkkkk.', '..wwwk....', '..wwwk....', '..wwwk....', '..wwwk....', '..kkk.....'], { r: LR });
        out.push([98, () => { [[18, 84, 28, 15], [20, 70, 25, 15], [17, 57, 27, 14], [22, 44, 22, 14], [19, 32, 23, 13]].forEach(([x, y, w, h], i) => parcel(x + i * lean, y, w, h, i % 2 ? LG : BR)); box(21, 87, 16, 8, YE); r(23, 90, 12, 1, RD); r(23, 92, 8, 1, RD); }]);
        const [bx, by] = f.box ? [120, 95] : [80, 122];
        out.push([by - .5, () => { box(bx - 13, by - 20, 26, 17, YE); r(bx - 12, by - 12, 24, 1, BR); spr(bx - 3, by - 18, ['..kk..', '.kkkk.', 'kkkkkk', '..kk..', '..kk..']); box(bx - 11, by - 4, 5, 5, K, K); box(bx + 6, by - 4, 5, 5, K, K); r(bx - 9, by - 2, 1, 1, LG); r(bx + 8, by - 2, 1, 1, LG); }]);
        return out;
      }
    },
    lift: {
      bg() {
        r(0, 0, 160, 168, K); box(38, 8, 84, 100, LG); for (let x = 46; x < 120; x += 12) r(x, 9, 1, 98, DG); r(39, 70, 82, 2, YE); r(39, 72, 82, 1, LR); r(39, 9, 82, 6, WH); dith(39, 15, 82, 5, LG, WH, 2);
        for (let y = 108; y < 154; y++) { const w = (y - 108) * .3; r(38 - w, y, 84 + w * 2, 1, DG); } for (let y = 110; y < 154; y += 4) for (let x = 34 + (y % 8 ? 0 : 3); x < 126; x += 6) r(x, y, 2, 1, LG);
        for (let i = 0; i < 40; i++) { r(38 - i * .4, 108 + i * 1.5, 1, 2, WH); r(121 + i * .4, 108 + i * 1.5, 1, 2, WH); } mat(66, 154, 28);
        box(48, 28, 20, 26, WH); spr(53, 32, ['...kk...', '...kk...', '..kkkk..', '.k.kk.k.', '...kk...', '..k..k..', '.k....k.']); r(51, 44, 14, 1, RD); r(51, 47, 10, 1, RD);
      },
      items(S, t) {
        box(90, 24, 26, 70, DG); box(93, 27, 20, 9, K, LG); spr(97, 29, S.f.floor === 1 ? ['yy.yyy', '.y.y..', '.y.yy.', '.y.y..', 'yyyy..'] : S.f.floor === 2 ? ['yy..yy', 'y.y..y', 'yy...y', 'y.y..y', 'yy..yyy'] : ['yy..yy.', 'y.y...y', 'yy...y.', 'y.y.y..', 'yy..yyy']);
        const N = [['kk.kkk', '.k.k..', '.k.kk.', '.k.k..', 'kkkk..'], ['kk..kk.', 'k.k..k.', 'kk...k.', 'k.k..k.', 'kk..kkk'], ['kk..kk.', 'k.k...k', 'kk...k.', 'k.k.k..', 'kk..kkk']];
        for (let i = 0; i < 3; i++) { box(95, 40 + i * 13, 16, 11, S.f.floor === i + 1 ? YE : WH); spr(100, 43 + i * 13, N[i]); } box(93, 80, 20, 11, K, LG); box(95, 82, 9, 6, WH); r(96, 83, 3, 3, LR); r(100, 84, 3, 1, K); r(107, 83, 3, 4, S.inv.idcard ? LGN : RD);
        return [];
      }
    },
    ctrl: {
      bg() {
        shell(BL, K, DG, K); dith(0, 22, 160, 42, BL, K, 4); box(42, 16, 92, 50, DG);
        box(138, 26, 18, 46, LG); r(139, 27, 16, 3, YE); for (let x = 139; x < 155; x += 4) r(x, 27, 2, 3, K); mat(10, 74, 28);
      },
      items(S, t) {
        elevator(10, true, true); box(139, 32, 17, 23, YE); box(141, 48, 13, 5, DG); disc(147, 43, 6, K); disc(147, 42, 5, LR); r(142, 46, 11, 3, RD); r(144, 39, 3, 1, WH); box(141, 58, 12, 9, WH); r(143, 60, 8, 1, K); r(143, 62, 8, 1, K); r(143, 64, 5, 1, K);
        const cl = S.f.closed, mini = (x, y, cust) => { r(x, y, 3, 3, WH); r(x + 1, y + 1, 1, 1, cust ? GR : RD); r(x, y + 3, 3, 4, RD); r(x, y + 7, 1, 2, LG); r(x + 2, y + 7, 1, 2, LG); };
        for (let i = 0; i < 6; i++) { const x = 45 + (i % 3) * 30, y = 19 + (i / 3 | 0) * 23; box(x, y, 26, 21, K, LG); if ((t * 2 + i | 0) % 11 === 0) { dith(x + 2, y + 2, 22, 17, K, LG, 2); continue; }
          if (i === 0) { r(x + 2, y + 15, 22, 1, DG); r(x + 4, y + 4, 8, 11, LC); r(x + 4, y + 3, 8, 1, LR); if (cl) for (let j = 0; j < 4; j++) mini(x + 9 + j * 4, y + 7, true); }
          else if (i === 1) { r(x + 2, y + 16, 22, 1, DG); if (!cl) for (let j = 0; j < 5; j++) mini(x + 2 + j * 4, y + 8 - (j % 2) * 3); else mini(x + 17, y + 8, true); }
          else if (i === 2) ship(x + 9, y + 9, .35);
          else if (i === 3) { r(x + 6, y + 6, 13, 10, BR); r(x + 12, y + 6, 1, 10, YE); }
          else if (i === 4) { for (let j = 0; j < 6; j++) r(x + 3 + j * 4, y + 15 - ((t * 3 + j * 7 | 0) % 9), 2, 2 + ((t * 3 + j * 7 | 0) % 9), LGN); }
          else { for (let j = -8; j <= 8; j++) { const w = Math.round(Math.sqrt(1 - (j / 9) ** 2) * 6); r(x + 13 - w, y + 10 + j, w * 2, 1, j < 0 ? LC : j < 2 ? LR : WH); } } }
        return [[116, () => {
          r(56, 114, 76, 5, K); box(56, 96, 76, 20, LG); r(57, 97, 74, 3, WH); dith(57, 108, 74, 7, LG, DG, 2);
          for (let i = 0; i < 12; i++) r(60 + i * 3, 102, 2, 2, (t * 2 + i * 3 | 0) % 5 ? RD : LR); box(108, 101, 18, 7, K); r(110, 103, 14, 2, LGN);
          r(92, 84, 2, 14, K); r(88, 96, 10, 2, K); disc(93, 79, 6, K); disc(93, 79, 5, LG); dith(89, 75, 9, 9, null, DG, 2); r(89, 85, 9, 2, K); r(97, 88, 2, 2, S.f.mic ? LGN : GR);
        }]];
      }
    },
    dock: {
      bg() {
        shell(DG, K, LG, DG); box(42, 16, 112, 50, WH); stars(44, 18, 108, 46); [78, 114].forEach(x => r(x, 18, 2, 46, LG));
        mat(10, 74, 28); for (let x = 0; x < 160; x += 10) { r(x, 100, 6, 2, YE); }
      },
      items(S, t) {
        elevator(10, true, true); ship(72 + Math.sin(t * .5) * 2, 34, 1.4);
        // 逃生艙入口
        box(148, 66, 14, 72, S.f.paid ? GR : DG); r(152, 74, 8, 60, K); dith(152, 74, 8, 60, K, S.f.paid ? LGN : DG, 2); box(145, 58, 15, 8, S.f.paid ? GR : RD); r(148, 61, 9, 2, S.f.paid ? LGN : LR); arrow(138, 112, 'right');
        const pile = (x, y) => { parcel(x, y, 18, 15); parcel(x + 17, y + 2, 17, 13, LG); parcel(x + 6, y - 12, 18, 13); };
        const out = [[160, () => { pile(122, 150); }]];
        out.push([S.gy, () => guard(S.gx, S.gy, 'customer', t, S.f.paid && S.gx > 112.5)]);
        return out;
      }
    },
    pod: {
      bg() {
        shell(CY, K, LG, DG); box(8, 20, 44, 40, WH); stars(10, 22, 40, 36); arrow(4, 122, 'left'); mat(0, 132, 10);
        box(134, 22, 22, 46, WH); [28, 38, 48, 58].forEach((y, i) => { box(136, y - 2, 7, 9, YE); spr(138, y, [['.k.', 'kk.', '.k.', '.k.', 'kkk'], ['kk.', '..k', '.k.', 'k..', 'kkk'], ['kk.', '..k', '.k.', '..k', 'kk.'], ['k.k', 'k.k', 'kkk', '..k', '..k']][i]); r(144, y, 10, 1, K); r(144, y + 2, [6, 8, 9, 7][i], 1, K); });
        for (let i = 0; i < 40; i += 4) { r(66 + i * 1.7, 118, 3, 2, YE); }
      },
      items(S, t, fx) {
        const f = S.f, gone = fx && fx.k === 'd_belt' ? fx.p * 150 : 0;
        return [[116, () => {
          const y = -gone, sh = fx && fx.k === 'd_belt' ? (t * 20 | 0) % 2 : 0;
          if (gone) for (let i = 0; i < 30; i++) r(88 + rnd(i) * 24, 114 + y + (rnd(i + 90) * 34 + t * 90) % 34, 2, 4, [YE, LR, WH][i % 3]);
          else r(70, 113, 62, 4, DG);
          for (let j = -36; j <= 34; j++) { const w = Math.round(Math.sqrt(1 - (j / 36) ** 2) * 29); if (w < 1) continue; r(100 - w + sh, 80 + j + y, w * 2, 1, K); if (w > 2) r(101 - w + sh, 80 + j + y, w * 2 - 2, 1, j < 4 ? LC : j < 7 ? LR : WH); }
          if (!f.coin) { dith(80, 54 + y, 40, 26, null, WH, 4); r(82, 58 + y, 3, 12, WH); r(99, 88 + y, 2, 24, LG); }
          else { r(80, 56 + y, 40, 28, K); r(80, 84 + y, 40, 10, DG); box(90, 60 + y, 20, 30, RD); r(92, 62 + y, 16, 3, LR); box(112, 76 + y, 7, 7, RD, YE); if (f.belt) { for (let i = 0; i < 14; i++) r(93 + i, 72 + y + i, 2, 2, YE); } else { r(88, 64 + y, 2, 20, YE); } }
          if (f.seat && !gone) { spr(95, 62 + y, ['..kkkkkk..', '.kkkkkkkk.', '.kRRRRRRk.', '.RRkRRkRR.', '.RRRRRRRR.', '..RRnnRR..', '.CCCCCCCC.', 'CCCCCCCCCC', 'CCCCCCwwCC', 'CCCCCCCCCC', 'CCCCCCCCCC']); if (f.belt) for (let i = 0; i < 10; i++) r(95 + i, 68 + i * .6 + y, 2, 2, YE); }
          if (!gone) { box(133, 86, 13, 24, YE); r(138, 90, 3, 7, K); spr(136, 100, ['.nnnnn.', 'nyyyyyn', 'nyynyyn', 'nyyyyyn', '.nnnnn.']); r(137, 110, 5, 6, DG); }
        }]];
      }
    }
  };

  // ── 發射結局：先衝出站，再切到太空 ──
  function launch(S, t, p) {
    if (p < .32) { const q = p / .32; R.pod.bg(); const y = -q * q * 150; for (let i = 0; i < 46; i++) r(84 + rnd(i) * 30, 112 + y + (rnd(i + 90) * 60 + t * 120) % 60, 2, 5, [YE, LR, WH, LR][i % 4]); capsule(100, 80 + y, 1, t); return; }
    const q = (p - .32) / .68; stars(0, 0, 160, 168);
    // 被氣泡紙包起來的太空站，拖在母艦後面
    const sx = 96 + q * 14, sy = 52 - q * 8; disc(sx, sy, 24, LG); r(sx - 22, sy - 2, 44, 5, CY); r(sx - 22, sy + 3, 44, 2, LR); disc(sx, sy, 27, WH, true); r(sx - 3, sy - 26, 5, 52, YE); r(sx - 18, sy - 2, 36, 3, YE); box(sx - 14, sy - 12, 13, 8, WH, RD); r(sx - 12, sy - 9, 9, 2, RD);
    for (let i = 0; i < 18; i++) r(sx - 18 - i * 2, sy - 6 - i * .6, 2, 1, WH); ship(sx - 92, sy - 26, 1);
    // 退貨星
    disc(150, 190 - q * 26, 62, BR); disc(144, 184 - q * 26, 48, YE, true); [[128, 146], [142, 138], [150, 152]].forEach(([x, y]) => { if (q > .4) parcel(x, y - q * 18 + 18, 9, 8); });
    const x = 34 + q * 74, y = 92 + q * 34; for (let i = 0; i < 22; i++) r(x - 9 - i * 1.6 + rnd(i) * 4, y - 6 - i * .8 + (rnd(i + 30) * 7 + t * 40) % 7, 2, 2, [YE, LR, WH][i % 3]); capsule(x, y, .32, t);
  }
  function capsule(cx, cy, s, t) { const H = 36 * s, WD = 29 * s; for (let j = -H; j <= H - 2 * s; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / H) ** 2)) * WD); if (w > 0) { r(cx - w, cy + j, w * 2, 1, K); if (w > 1) r(cx - w + 1, cy + j, w * 2 - 2, 1, j < 4 * s ? LC : j < 7 * s ? LR : WH); } } if (s === 1) spr(cx - 5, cy - 18, ['..kkkkkk..', '.kkkkkkkk.', '.kRRRRRRk.', '.RRkRRkRR.', '.RRRRRRRR.', '..RRnnRR..', '.CCCCCCCC.', 'CCCCCCCCCC']); else { r(cx - 2, cy - 6, 4, 2, K); r(cx - 2, cy - 4, 4, 3, LR); } }

  const acts = GN.ActArt(kit, { shell, stars, ship, arrow, rnd }); Object.assign(R, acts.rooms);
  const bgs = {};
  return { draw(S, t, fx, canvas, g, actor) {
    const A = R[S.room], k = fx && fx.k, p = fx ? fx.p : 0;
    if (k === 'launch') return launch(S, t, p); if (acts.scenes[k]) return acts.scenes[k](S, t, p);
    if (!bgs[S.room]) { A.bg(); const b = document.createElement('canvas'); b.width = 160; b.height = 168; b.getContext('2d').drawImage(canvas, 0, 0); bgs[S.room] = b; }
    g.drawImage(bgs[S.room], 0, 0);
    const items = A.items(S, t, fx);
    const me = (dx = 0, dy = 0, map) => actor({ ...S, x: S.x + dx, y: S.y + dy }, t, map);
    if (acts.die[k]) items.push([['d_crush', 'd_shred', 'd_squash', 'd_late', 'd_awning', 'd_alive', 'd_bus'].includes(k) ? 163 : S.y, () => acts.die[k](S, t, p, me)]);
    else if (!(S.f.seat && k !== 'd_belt')) items.push([k === 'd_shipped' && p > .3 ? 140 : S.y, () => {
      if (k === 'd_shipped' && p > .3) { const j = (p < .7 ? (t * 16 | 0) % 2 : 0) + 14; parcel(S.x - 9 + j, S.y - 22, 18, 22); box(S.x - 6 + j, S.y - 18, 10, 7, WH); r(S.x - 4 + j, S.y - 16, 1, 3, K); r(S.x - 2 + j, S.y - 16, 1, 3, K); r(S.x + 1 + j, S.y - 16, 1, 3, K); return; }
      if (k === 'd_vacuum') { for (let i = 0; i < 26; i++) r((i * 29 + t * 160) % 160, 20 + (i * 17) % 130, 9, 1, i % 3 ? LG : WH); return person(S.x - p * 40 + Math.sin(p * 20) * 4, S.y - p * 20 + Math.sin(p * 12) * 8, ['down', 'left', 'up', 'right'][(p * 16 | 0) % 4], 1, p > .4 ? FROST : {}); }
      if (k === 'd_crowd' && p > .55) return ash(S.x, S.y);
      if (k === 'd_nap' && p > .65) return ash(131, 96);
      if (k === 'd_nap') { spr(118, 82, ['.kkkk.....................', 'kkkRRR.CCCCCCCCCCbbbbbbbbb', 'kkRRRR.CCCCCCCCCCbbbbbbbbk', 'kkkRRR.CCCCCCCCCCbbbbbbbbk']); [0, 1, 2].forEach(i => { const q = (p * 3 + i / 3) % 1; spr(116 + q * 10, 78 - q * 26, ['www', '..w', '.w.', 'www']); }); return; }
      if (k === 'd_belt') { spr(95, 104, ['..kkkkkk..', '.kkkkkkkk.', '.kRRRRRRk.', '.RRkRRkRR.', '.RRRRRRRR.', '..RRnnRR..', '.CCCCCCCC.', 'CCCCCCCCCC'], p > .3 ? { R: DG, C: DG, n: WH } : {}); return; }
      if (k === 'd_crate' && p > .75) return;
      me(); if (A.over) A.over(S, t);
    }]);
    if (k === 'd_nap') items.push([111, () => { if (p > .5 && p < .68) for (let i = 0; i < 3; i++) beam(4, 60 + i * 30, 128, 86, t); if (p <= .65) spr(118, 84, ['.kkkk.....................', 'kkkRRR.CCCCCCCCCCbbbbbbbbb', 'kkRRRR.CCCCCCCCCCbbbbbbbbk', 'kkkRRR.CCCCCCCCCCbbbbbbbbk']); }]);
    items.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
    if (k === 'd_crate') for (let i = 0; i < 12; i++) { const q = Math.min(1, Math.max(0, p * 1.8 - i * .06)); if (q > 0) parcel(S.x - 22 + (i * 11) % 36, -16 + (S.y - 8 - (i / 4 | 0) * 11 + 12) * q * q, 15, 13, i % 3 ? BR : LG); }
    if (k === 'd_crowd') { if (p > .15 && p < .6) for (let i = 0; i < 12; i++) beam(i * 14.5, 166, S.x + (i % 3) - 1, S.y - 14, t + i); if (p > .55) for (let i = 0; i < 3; i++) { const q = (t * .6 + i / 3) % 1; disc(S.x + Math.sin(i * 3 + t) * 2, S.y - 8 - q * 22, 1 + (q * 3 | 0), DG, true); } }
  }, rooms: R };
};
