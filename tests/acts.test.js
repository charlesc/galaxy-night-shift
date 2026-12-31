// 後三幕：真的用方向鍵走完十五景；每種死法；各種說法；感想與問句不執行；走得到
{
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; print('X ' + m); } };
const mk = () => { const g = { log: [], death: null, end: false }; g.e = GN.Engine({ say: s => g.log.push(s), onDeath: k => g.death = k, onWin: () => g.end = true, onAct: a => g.act = a });
  g.c = s => g.e.command(s).reply; g.t = s => { for (let i = 0; i < s * 30; i++) g.e.tick(1 / 30); };
  g.walk = (dir, stop) => { g.e.stop(); g.e.key(dir); const r = g.e.S.room; for (let i = 0; i < 600 && g.e.S.moving && g.e.S.room === r && !(stop && stop(g.e.S)); i++) g.e.tick(1 / 30); g.e.stop(); };
  g.to = (x, y) => { const S = () => g.e.S; if (y !== undefined) g.walk(S().y > y ? 'up' : 'down', s => Math.abs(s.y - y) < 1); if (x !== undefined) g.walk(S().x > x ? 'left' : 'right', s => Math.abs(s.x - x) < 1.2); };
  g.put = (room, x, y, o = {}) => { const S = g.e.S; S.act = GN.ROOMS[room].act; S.room = room; S.x = x; S.y = y; S.seen[room] = 1; S.guard = 'customer'; Object.assign(S.inv, { idcard: 1, scanner: 1, pay: 1 }, o.inv); Object.assign(S.f, o.f); return g; }; return g; };
let g = mk(); const S = () => g.e.S;
const sure = (c, m) => ok(c, m + ' @' + S().room + ' ' + S().x.toFixed(0) + ',' + S().y.toFixed(0) + ' ← ' + String(g.log.at(-1)).slice(0, 50));
// ── 全程 ──
g.put('pod', 98, 122, { f: { coin: 1, seat: 1, belt: 1 } }); S().act = 1; S().score = 95; g.c('發射'); sure(g.act === 1 && S().room === 'crash' && S().score === 100, '進第二幕');
g.to(122, 124); g.c('看路標'); g.to(60, 118); g.c('撿起氣泡紙'); sure(S().inv.wrap, '氣泡紙'); g.walk('right'); sure(S().room === 'dune', '到沙丘');
g.walk('right'); sure(S().x < 50 && !g.death && S().f.w_tape, '膠帶蟲先警告'); g.c('把氣泡紙丟給膠帶蟲'); sure(S().f.worm, '餵蟲'); g.to(130, 118); g.c('拿拖鞋'); sure(S().inv.slipper, '拖鞋'); g.walk('right'); sure(S().room === 'kiosk', '到自助區');
g.to(64, 100); g.c('用掃描器刷拖鞋的條碼'); sure(S().inv.invoice, '補發票'); g.to(undefined, 124); g.walk('right'); sure(S().room === 'desk', '到客服');
g.walk('right'); sure(S().room === 'desk', '閘門擋住'); g.to(104, 114); g.c('把拖鞋給機器人'); g.c('給它發票'); sure(S().f.rGoods && S().f.rInv, '交件'); g.c('因為只有左腳'); sure(S().f.bot, '退貨原因'); g.to(undefined, 124); g.walk('right'); sure(S().room === 'stop', '到接駁站');
g.c('看站牌'); g.c('招手'); sure(g.act === 2 && S().room === 'night' && S().score === 130, '進第三幕 ' + S().score);
g.to(40, 110); g.c('跟阿姨拿集點卡'); sure(S().inv.card, '集點卡'); g.to(120, 118); g.c('看燈謎'); g.c('超商'); sure(S().f.s1, '燈謎'); g.to(undefined, 124); g.walk('right'); sure(S().room === 'toss', '到套圈圈');
g.to(80, 128); g.c('丟圈圈'); sure(!S().f.s2, '太遠'); g.c('把繩子往前搬'); sure(S().f.rope, '搬繩子'); g.to(80, 106); g.c('套圈圈'); sure(S().f.s2 && S().inv.soda, '套中'); g.to(undefined, 124); g.walk('right'); sure(S().room === 'tofu', '到臭豆腐');
g.to(82, 116); g.c('吃臭豆腐'); sure(S().f.hot > 0, '著火'); g.c('喝汽水'); sure(S().f.s3, '解辣'); g.to(undefined, 124); g.walk('right'); sure(S().room === 'alley', '到暗巷');
g.walk('right'); sure(S().x < 72, '臨檢'); g.c('出示員工證'); sure(S().f.idok, '照片不符'); g.walk('right'); sure(S().room === 'lot', '到車行');
g.to(34, 108); g.c('用集點卡換餐車'); sure(S().f.ship, '換車'); g.to(100, 118); g.c('起飛'); sure(!g.death && S().room === 'lot', '遮雨棚警告'); g.c('收遮雨棚'); g.c('起飛'); sure(g.act === 3 && S().room === 'bay' && S().score === 165, '進第四幕 ' + S().score);
g.walk('right'); sure(S().room === 'bay', '警衛擋'); g.c('我是來送外送的'); sure(S().f.deliv, '外送'); g.walk('right'); sure(S().room === 'label', '到貼標站');
g.to(44, 112); g.c('拿金色託運單'); sure(S().f.tag === 'gold', '金色'); g.c('把託運單貼在自己身上'); sure(S().f.worn, '貼上'); g.to(116); g.c('躺上輸送帶'); sure(S().room === 'scan', '進隧道'); g.t(8); sure(S().room === 'time', '掃描通過');
g.to(96, 100); g.c('把時鐘調回九點'); sure(S().f.clockok, '調時鐘'); g.to(undefined, 124); g.walk('right'); sure(S().room === 'boss', '到執行長室');
g.c('看取貨機'); g.c('看員工證'); g.c('證件照片與本人不符，不得交付'); sure(S().f.ph === 1, '拒絕交付'); g.c('核對證件'); sure(S().f.ph === 2, '核對'); g.c('一共49元'); sure(g.end && S().score === 200 && g.e.MAX === 200, '滿分 ' + S().score + '/' + g.e.MAX);
// ── 死法：先警告、可退回、退回後不會馬上再死 ──
const dies = (k, f) => { g = mk(); f(); ok(g.death === k, '死法 ' + k + ' → ' + g.death + ' ' + g.log.at(-1)); g.e.undo('cmd'); ok(!S().dead, k + ' 可退回'); g.death = null; g.t(1); ok(!g.death, k + ' 退回後不會馬上再死'); }, twice = (r, x, y, s, o) => () => { g.put(r, x, y, o); g.c(s); ok(!g.death, '先警告：' + s); g.c(s); };
dies('tape', () => { g.put('dune', 30, 124); g.walk('right'); ok(!g.death, '先警告'); g.walk('right'); }); dies('tape', twice('dune', 40, 124, '打膠帶蟲')); dies('crush', twice('kiosk', 124, 102, '跳進回收口')); dies('hold', twice('desk', 104, 114, '轉接真人'));
dies('bus', () => { g.put('stop', 80, 120); g.walk('down'); ok(!g.death, '先警告'); g.walk('down'); }); dies('fire', twice('tofu', 82, 116, '吃臭豆腐', { inv: { card: 1 } })); dies('fire', () => { g.put('tofu', 82, 116, { inv: { card: 1, soda: 1 } }); g.c('吃臭豆腐'); g.t(13); });
dies('wanted', twice('alley', 60, 120, '硬闖過去')); dies('awning', twice('lot', 100, 118, '起飛', { f: { ship: 1 } })); dies('spam', () => { g.put('bay', 90, 120); for (const q of ['說我是來應徵的', '說你要買保險嗎', '說你相信神嗎', '說我要見老闆']) g.c(q); }); dies('spam', twice('bay', 90, 120, '硬闖'));
dies('squash', twice('label', 116, 112, '上輸送帶')); dies('shred', twice('label', 116, 112, '上輸送帶', { f: { tag: 'red', worn: 1 } })); dies('late', () => { g.put('time', 130, 124); g.walk('right'); ok(!g.death, '先警告'); g.walk('right'); }); dies('signed', twice('boss', 80, 120, '把員工證交給執行長'));
dies('alive', () => { g.put('scan', 80, 112, { f: { seat: 1 } }); g.e.key('left'); ok(!g.death, '先警告'); g.e.key('left'); });
ok(Object.keys(g.e.DEATHS).length === 24, '死法共 24 種：' + Object.keys(g.e.DEATHS).length);
// ── 各種說法 ──
const say = (r, x, y, o, list, f, m) => { for (const q of list.split('／')) { g = mk(); g.put(r, x, y, o); g.c(q); ok(f(), `${m}：${q} → ${String(g.log.at(-1)).slice(0, 60)}`); } };
say('crash', 58, 118, {}, '拿氣泡紙／撿起氣泡紙／把氣泡紙帶走／拿那捲泡泡紙／帶走氣泡紙／拿起來那捲氣泡紙', () => S().inv.wrap, '氣泡紙');
say('dune', 40, 124, { inv: { wrap: 1 } }, '丟氣泡紙／把氣泡紙丟出去／把氣泡紙給膠帶蟲／用氣泡紙引開蟲／餵蟲吃氣泡紙／使用氣泡紙／把泡泡紙滾到沙地上／拿氣泡紙丟牠／氣泡紙給你', () => S().f.worm, '餵蟲');
say('dune', 130, 114, { f: { worm: 1 } }, '拿拖鞋／撿藍白拖／把拖鞋拔起來／拿走那隻鞋子／翻退貨堆', () => S().inv.slipper || /拔/.test(g.log.at(-1)), '拖鞋');
say('kiosk', 64, 98, { inv: { slipper: 1 } }, '掃描拖鞋／刷條碼／用掃描器掃拖鞋／補發票／刷拖鞋／掃描條碼／把拖鞋放在玻璃上／補一張發票／使用補發票機／列印發票', () => S().inv.invoice, '補發票');
const D2 = { inv: { slipper: 1, invoice: 1 } }; say('desk', 104, 114, D2, '退貨／我要退貨／辦理退貨／跟機器人說我要退貨', () => S().f.rGoods && S().f.rInv, '辦退貨');
say('desk', 104, 114, { f: { rGoods: 1, rInv: 1 } }, '我不喜歡／太小了／只有一隻／說不喜歡／因為顏色不對／不想要了／鞋子壞了／心情不好／就是想退／穿起來很痛／要是有右腳就好了', () => S().f.bot, '原因');
say('stop', 80, 124, {}, '招手／揮手／攔車／向司機招手／對車子揮手／舉手攔車／伸手攔接駁車／我要招手／叫車', () => g.act === 2, '招手');
say('night', 36, 108, {}, '拿集點卡／跟阿姨說話／跟阿姨要一張集點卡／領卡／問阿姨／給我一張卡片', () => S().inv.card, '拿卡');
say('night', 122, 114, { inv: { card: 1 } }, '超商／便利商店／答案是超商／我猜便利商店／說超商／是超商嗎／回答便利商店／應該是超商／超商！', () => S().f.s1, '燈謎'); say('night', 122, 114, { inv: { card: 1 } }, '醫院／答案是加油站／網咖／書店', () => /關門|有床|茶葉蛋/.test(g.log.at(-1)), '猜錯');
say('toss', 80, 128, {}, '搬繩子／把繩子往前移／移動繩子／拿起繩子／把線往前推／挪繩子／拉繩子', () => S().f.rope, '繩子'); say('toss', 80, 106, { inv: { card: 1 }, f: { rope: 1 } }, '丟圈圈／套圈圈／套汽水／把圈圈丟出去／玩套圈圈／丟／用圈圈套瓶子', () => S().f.s2, '套中');
say('tofu', 82, 116, { inv: { card: 1, soda: 1 } }, '吃臭豆腐／挑戰／我要挑戰宇宙辣／吃一塊／買臭豆腐', () => S().f.hot > 0, '吃'); say('tofu', 82, 116, { inv: { card: 1, soda: 1 }, f: { hot: 9 } }, '喝汽水／喝彈珠汽水／快喝汽水／喝／打開汽水喝掉／把汽水喝光', () => S().f.s3, '喝'); say('tofu', 82, 116, { inv: { card: 1, drink: 1 }, f: { hot: 9 } }, '喝沙士／喝飲料', () => S().f.s3, '喝沙士');
say('alley', 60, 120, {}, '出示員工證／給警衛看員工證／拿出證件／把員工證給它／交出員工證／給證件／亮出識別證／接受臨檢', () => S().f.idok, '臨檢');
const L3 = { inv: { card: 1 }, f: { s1: 1, s2: 1, s3: 1 } }; say('lot', 32, 106, L3, '給阿財集點卡／換餐車／用集點卡換車／買餐車／兌換餐車／我要換車／把集點卡給老闆', () => S().f.ship, '換車'); say('lot', 106, 118, { f: { ship: 1 } }, '收遮雨棚／把遮雨棚收起來／收棚子／關上遮雨棚／摺雨棚', () => S().f.fold, '收棚'); say('lot', 106, 118, { f: { ship: 1, fold: 1 } }, '起飛／發動餐車／開車／出發／開餐車／上車／點火／坐上駕駛座', () => g.act === 3, '起飛');
say('bay', 90, 120, {}, '外送／您好，外送／我是來送餐的／說外送／送宵夜／你的晚餐到了／送上臭豆腐／跟警衛說我是外送員', () => S().f.deliv, '外送');
say('label', 44, 112, {}, '拿金色託運單／拿金色的／金色／撕一張金色單子／把金色託運單貼在身上／拿執行長的單子', () => S().f.tag === 'gold', '金單'); say('label', 116, 112, { inv: { tag: 1 }, f: { tag: 'gold' } }, '貼在身上／把託運單貼在胸口／貼託運單／貼在自己身上／把單子貼在額頭上', () => S().f.worn, '貼'); say('label', 116, 112, { f: { tag: 'gold', worn: 1 } }, '上輸送帶／躺在輸送帶上／坐上輸送帶／爬上去輸送帶／跳上輸送帶／躺上去', () => S().room === 'scan', '輸送帶');
say('time', 96, 92, {}, '調時鐘／把時鐘調到九點／撥時鐘／轉指針／把指針往回轉／調整時間／把鐘撥回九點', () => S().f.clockok, '時鐘');
say('boss', 80, 120, {}, '照片與本人不符／證件照片與本人不符，不得交付／說照片不像我／你不是本人／我說：照片跟我不一樣／店規第十一條／不是本人不能領／說證件照片與本人不符／不相符／告訴執行長照片不像', () => S().f.ph === 1, '拒絕');
say('boss', 80, 120, { f: { ph: 1 } }, '看證件／核對證件／檢查照片／請出示證件／確認身分／看他的員工證／比對照片／說請出示證件', () => S().f.ph === 2, '核對'); say('boss', 80, 120, { f: { ph: 2 } }, '收錢／收49元／一共四十九元／結帳／說49元／跟老先生收錢／刷條碼／總共49元', () => g.end, '收錢');
// ── 感想、問句、否定、轉述不執行 ──
const calm = (r, x, y, o, list) => { for (const q of list.split('／')) { g = mk(); g.put(r, x, y, o); const j = () => JSON.stringify([S().score, S().inv, S().f, S().room]), b = j(); g.c(q); ok(!g.death && !g.end && !g.act && j() === b, '不該執行：' + q + ' → ' + String(g.death || g.log.at(-1)).slice(0, 50)); } };
calm('dune', 40, 124, { inv: { wrap: 1 }, f: { w_tape: 1 } }, '不要丟氣泡紙／氣泡紙丟掉好可惜／要是把氣泡紙丟了怎麼辦／打蟲會死／我怕膠帶蟲／聽說氣泡紙可以丟給蟲／剛剛差點打到蟲');
calm('kiosk', 124, 102, { inv: { slipper: 1 }, f: { w_crush: 1 } }, '跳進回收口會死／我才不要進回收口／進回收口會怎樣／小陳說跳進洞裡會死／別跳進去／上次有人跳進回收口'); calm('desk', 104, 114, { f: { w_hold: 1 } }, '轉接真人要等三十一年／不要轉接真人／真人好貴／要是轉接真人就完了／真人客服在哪裡');
calm('tofu', 82, 116, { inv: { card: 1 }, f: { w_fire: 1 } }, '臭豆腐好臭／吃臭豆腐會死／我不敢吃臭豆腐／要是吃了臭豆腐會怎樣／聽說臭豆腐很好吃／拒絕吃臭豆腐'); calm('alley', 60, 120, { f: { w_wanted: 1 } }, '硬闖會死／不要硬闖／打警衛會被罵／我才不會硬闖／要是逃跑會怎樣'); calm('lot', 106, 118, { f: { ship: 1, w_awning: 1 } }, '遮雨棚沒收就起飛會死／不要起飛／起飛會怎樣／要是起飛就完了／起飛好可怕');
calm('label', 116, 112, { f: { tag: 'red', worn: 1, w_shred: 1 } }, '上輸送帶會死／不要上輸送帶／躺輸送帶好可怕／要是躺上輸送帶會怎樣'); calm('boss', 80, 120, { f: { w_signed: 1 } }, '不要給他員工證／把員工證給他會死／員工證交出去就完了／我不簽名／簽名會怎樣／要是交出證件會怎樣／拿包裹');
calm('boss', 80, 120, { f: { ph: 2 } }, '不收錢／四百三十億好貴'); calm('stop', 80, 124, {}, '不要招手／招手會怎樣／要是招手有用就好了');
// ── 每景的提示與看四周都有內容；存檔讀檔 ──
for (const r in GN.ROOMS) if (GN.ROOMS[r].act) { g = mk(); g.put(r, 80, 124); ok(g.c('看四周').length > 15 && g.c('提示').length > 5, r + ' 有描述'); const d = g.e.dump(); g.e.load(d); ok(S().room === r, r + ' 可讀檔'); for (const id in GN.ROOMS[r].look) { ok(GN.ROOMS[r].spot(S()), r); ok(g.e.NAME[id], '缺名稱 ' + id); } for (const k of Object.values(GN.ROOMS[r].does || {})) ok(typeof GN.ROOMS[r].fns[k] === 'function', r + ' 缺動作 ' + k); for (const k of GN.ROOMS[r].cmds || []) ok(typeof GN.ROOMS[r].fns[k[1]] === 'function', r + ' 缺動作 ' + k[1]); }
// ── 盲玩找到的矛盾與認錯：回應要對題，不可順便解謎 ──
const says = (spec, list) => { const [r, x, y, f, i] = spec.split('|'); for (const [q, re, moved] of list) { g = mk(); g.put(r, +x, +y, { f: JSON.parse(f || '{}'), inv: JSON.parse(i || '{}') }); const b = S().score; g.log.length = 0; g.c(q); const t = g.log.join(' '); ok(re.test(t) && (moved || S().score === b && !g.end), `${r} ${q} → ${t.slice(0, 60)}`); } };
says('desk|104|114||{"slipper":1,"invoice":1}', [['跟小退說話', /請交出商品和發票/], ['開閘門', /先完成/], ['看牆', /退貨須知/], ['罵客服', /小退/]]); says('desk|104|114|{"rGoods":1,"rInv":1}', [['填表格', /說出退貨原因/], ['我要退貨', /說出退貨原因/]]);
says('kiosk|64|98||{"slipper":1}', [['掃描員工證', /查無/], ['看條碼', /拖鞋/], ['進去', /哪裡/]]); says('label|44|112|{"tag":"red"}|{"tag":1}', [['提示', /不是你要去/], ['看標籤', /銷毀/]]); says('tofu|82|116||{"soda":1}', [['提示', /集點卡/], ['吃臭豆腐', /老闆娘/]]); says('tofu|82|116|{"hot":9}|{"soda":1,"card":1}', [['看四周', /冒煙/], ['滅火', /冰的/]]);
says('toss|80|128||{"card":1}', [['把繩子往後搬', /隔壁星球/], ['趁老闆不注意搬繩子', /往前走/, 1]]); says('toss|80|106|{"rope":1}|{"card":1}', [['丟員工證', /只能丟圈圈/]]); says('boss|80|120', [['看螢幕', /不得交付/], ['看機器', /不得交付/], ['拒絕簽名', /由不得你/], ['這不是你', /不得交付/, 1]]); says('boss|80|120|{"ph":1}', [['看老先生證件', /相符/, 1]]); says('boss|80|120|{"ph":2}', [['給49元', /不是你/], ['簽名', /只差收錢/]]);
says('time|96|92', [['看罐子', /星球/], ['調到下班時間', /遲到得更多/]]); says('scan|80|112|{"seat":1}', [['動', /偵測到移動/]]); says('lot|32|106||{"card":1}', [['殺價', /牙籤/], ['付49元', /不收/], ['看擋風玻璃', /八百萬/]]); says('night|122|114||{"card":1}', [['放棄', /放棄也可以/]]);
g = mk(); g.put('desk', 104, 114); g.c('打電話'); g.c('不是'); ok(!g.death, '轉接答不是'); g.c('打電話'); g = mk(); g.put('desk', 104, 114); g.c('打電話'); g.c('是'); ok(g.death === 'hold', '轉接答是');
// 每個可互動的位置都站得到
for (const r in GN.ROOMS) if (GN.ROOMS[r].act) { g = mk(); g.put(r, 80, 124); const [B, K] = g.e.area(), free = (x, y) => x >= B[0] && y >= B[1] && x <= B[2] && y <= B[3] && !K.some(b => x > b[0] - 3 && x < b[2] + 3 && y > b[1] && y < b[3]); const sp = GN.ROOMS[r].spot(S()); for (const id in sp) { let hit = 0; for (let x = 6; x < 154; x += 3) for (let y = 80; y < 162; y += 3) if (free(x, y) && Math.abs(x - sp[id][0]) <= sp[id][2] && Math.abs(y - sp[id][1]) <= sp[id][3]) hit++; ok(hit > 3, `${r} 站不到 ${id}`); } }
// 舊版第一幕玩完的存檔，可以接著玩
{ g = mk(); g.put('pod', 98, 122); S().won = true; S().act = undefined; const d = g.e.dump(); g = mk(); g.e.load(d); ok(S().room === 'crash' && !S().won, '舊存檔接第二幕'); }
print(`後三幕：${n - bad}/${n} 通過`); if (bad) globalThis.FAILED = 1;
}
