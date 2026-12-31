// 第一幕：真的用方向鍵走完八景
{
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; print('X ' + m); } };
const mk = () => { const g = { log: [], death: null, end: false }; g.e = GN.Engine({ say: s => g.log.push(s), onDeath: k => g.death = k, onWin: () => g.end = true, onAct: n => { g.end = true; g.act = n; } });
  g.c = s => g.e.command(s).reply; g.t = s => { for (let i = 0; i < s * 30; i++) g.e.tick(1 / 30); };
  g.walk = (dir, stop) => { g.e.stop(); g.e.key(dir); const r = g.e.S.room; for (let i = 0; i < 600 && g.e.S.moving && g.e.S.room === r && !(stop && stop(g.e.S)); i++) g.e.tick(1 / 30); g.e.stop(); };
  g.to = (x, y) => { const S = () => g.e.S; if (y !== undefined) g.walk(S().y > y ? 'up' : 'down', s => Math.abs(s.y - y) < 1); g.walk(S().x > x ? 'left' : 'right', s => Math.abs(s.x - x) < 1.2); };
  g.put = (room, x, y, o = {}) => { const S = g.e.S; S.room = room; S.x = x; S.y = y; S.seen[room] = 1; S.guard = 'customer'; Object.assign(S.f, o.f); Object.assign(S.inv, o.inv); return g; }; return g; };
let g = mk(); const S = () => g.e.S, has = (r, re, m) => ok(re.test(r), m + ' ← ' + String(r).slice(0, 60));
const sure = (c, m) => { ok(c, m + ' @' + S().room + ' ' + S().x.toFixed(0) + ',' + S().y.toFixed(0)); };
// 超商
g.to(80, 88); g.c('看店規'); g.to(58, 80); g.c('看託運單'); g.to(95, 80); g.c('打卡'); g.to(95, 98); g.to(60); g.c('拿茶葉蛋'); g.c('微波茶葉蛋'); g.to(92); g.t(6);
g.to(127); g.walk('up', s => s.guard === 'challenge'); g.c('歡迎光臨'); g.walk('up'); sure(S().room === 'hall' && S().score === 50, '走到走廊');
// 走廊 → 休息室
g.to(20); g.walk('up'); sure(S().room === 'rest', '進休息室');
g.to(76, 90); g.c('看公告'); g.to(101); g.c('拿警示牌'); sure(S().inv.sign, '拿牌子'); g.to(32); g.c('打開置物櫃'); sure(S().inv.idcard, '員工證'); has(g.c('跟小陳聊電池'), /踩箱子/, '聊電池'); g.c('問小陳逃生艙'); has(g.log.at(-1), /投幣/, '聊逃生艙');
g.to(100, 118); g.c('翻沙發'); g.to(104, 118); g.c('翻沙發'); sure(S().inv.coin, '硬幣'); g.to(80); g.walk('down'); sure(S().room === 'hall', '回走廊');
// 揀貨車
g.to(70, 100); g.walk('down', s => s.f.cartWarn); ok(S().f.cartWarn && !g.death, '先警告'); g.c('把警示牌放在走廊中間'); sure(S().f.sign, '擺牌子'); g.t(12); ok(Math.abs(S().f.cart - 42) < 1, '揀貨車停住 ' + S().f.cart);
g.to(100, 146); g.walk('right'); sure(S().room === 'depot', '進倉庫');
// 倉庫
g.to(60, 104); g.to(60, 88); g.c('拿掃描器'); sure(S().inv.scanner, '掃描器'); g.to(60, 118); has(g.c('拿電池'), /遠|高/, '太高'); g.c('推箱子'); sure(S().f.box, '推箱子'); g.to(116, 100); g.c('爬上箱子'); sure(S().inv.battery, '電池');
g.to(110, 130); g.walk('left'); sure(S().room === 'hall', '回走廊 2'); g.to(104, 146); g.to(104, 90); g.c('把電池裝進面板'); sure(S().f.power, '通電');
g.walk('up'); sure(S().room === 'lift', '進電梯'); g.c('按B2'); ok(!g.death && S().f.floor === 1, 'B2 先警告'); g.c('b1'); sure(S().f.floor === 2, 'B1'); g.walk('down'); sure(S().room === 'ctrl', '監控室');
g.to(50, 90); g.to(60); has(g.c('歡迎光臨'), /隨便看看/, '廣播歡迎'); g.c('用麥克風廣播'); g.c('各位貴賓，本店即將打烊，請盡速結帳'); sure(S().f.closed, '打烊');
g.to(24); g.walk('up'); sure(S().room === 'lift', '回電梯'); g.c('去B2'); sure(S().f.floor === 3, 'B2'); g.walk('down'); sure(S().room === 'dock', '碼頭');
g.to(24, 118); g.to(108); g.c('跟警衛說話'); g.c('幫他結帳'); sure(S().f.paid && S().inv.pay, '結帳'); g.c('謝謝光臨'); sure(S().got.thanks, '謝謝光臨'); g.t(3); g.walk('right'); sure(S().room === 'pod', '逃生艙室');
g.to(60, 124); g.c('投幣'); sure(S().f.coin, '投幣'); g.c('坐進逃生艙'); sure(S().f.seat, '入座'); g.c('發射'); ok(!g.death && !g.end, '沒繫先提醒'); g.c('繫安全帶'); g.c('按發射鈕'); sure(g.end && S().score === 100 && S().room === 'crash', '第一幕滿分 ' + S().score);

// 死法
const dies = (k, f) => { g = mk(); f(); ok(g.death === k, '死法 ' + k + ' → ' + g.death); g.e.undo('cmd'); ok(!S().dead, k + ' 可退回'); g.death = null; g.t(1); ok(!g.death, k + ' 退回後不會馬上再死'); };
dies('shipped', () => { g.put('hall', 80, 96); g.walk('down', s => s.f.cartWarn); g.walk('down', s => s.y > 121); g.t(10); });
dies('nap', () => { g.put('rest', 110, 118); g.c('坐沙發'); ok(!g.death, '先提醒'); g.c('在沙發上睡覺'); });
dies('crate', () => { g.put('depot', 40, 104); g.c('抽出最下面的箱子'); ok(!g.death, '先提醒'); g.c('抽最下面那箱'); });
dies('crowd', () => { g.put('lift', 80, 138, { f: { floor: 1, power: 1 }, inv: { idcard: 1 } }); g.c('按b2'); g.c('按b2'); });
dies('vacuum', () => { g.put('ctrl', 146, 88); g.c('按紅色按鈕'); ok(!g.death, '先提醒'); g.c('按紅色按鈕'); });
dies('belt', () => { g.put('pod', 80, 124, { f: { coin: 1, seat: 1 } }); g.c('發射'); g.c('發射'); });
// 說法變化
const say = (room, x, y, o, list, test, m) => { for (const s of list) { g = mk(); g.put(room, x, y, o); g.c(s); ok(test(), m + '：' + s + ' → ' + (g.log.at(-1) || '').slice(0, 40)); } };
say('hall', 60, 96, { inv: { sign: 1 } }, ['放警示牌', '擺牌子', '把小心地滑放地上', '把牌子放在揀貨車前面', '使用警示牌', '立警示牌', '把警示牌擺在地上', '放下警示牌', '拿警示牌擋揀貨車'], () => S().f.sign, '擺牌子');
say('hall', 100, 90, { inv: { battery: 1 } }, ['裝電池', '把電池放進電池槽', '用電池', '把電池裝到電梯', '修電梯', '把電池塞進去', '用電池修電梯', '換電池'], () => S().f.power, '裝電池');
say('rest', 32, 90, {}, ['開櫃子', '打開我的置物櫃', '拿員工證', '找員工證', '翻置物櫃', '看看櫃子裡面有什麼', '拿識別證'], () => S().inv.idcard || /你的|躲|三個/.test(g.log.at(-1)), '員工證');
say('rest', 108, 118, {}, ['搜沙發', '翻坐墊', '掀開坐墊', '摸沙發縫', '找硬幣', '檢查沙發', '拿硬幣'], () => S().inv.coin || /縫/.test(g.log.at(-1)), '硬幣');
say('depot', 60, 118, {}, ['推空箱', '把箱子推到架子下面', '推箱子到高架下', '移動箱子', '搬箱子', '推動箱子'], () => S().f.box, '推箱子');
say('depot', 118, 98, { f: { box: 1 } }, ['拿電池', '站上箱子', '踩箱子拿電池', '爬箱子', '站到箱子上拿電池', '爬上去'], () => S().inv.battery || /後半句/.test(g.log.at(-1)), '拿電池');
say('ctrl', 60, 92, {}, ['本店即將打烊', '說本店即將打烊', '廣播本店即將打烊，請盡速結帳', '用麥克風說本店要打烊了', '對麥克風喊打烊了', '各位貴賓本店即將打烊請盡速結帳', '我們要打烊了'], () => S().f.closed, '打烊');
say('ctrl', 60, 92, {}, ['不要說打烊', '為什麼要打烊', '打烊是什麼意思', '看打烊廣播詞'], () => !S().f.closed, '不該打烊');
say('dock', 108, 118, { inv: { scanner: 1 } }, ['結帳', '幫警衛結帳', '掃洋芋片', '刷條碼', '用掃描器掃洋芋片', '掃描洋芋片', '幫他刷洋芋片', '我幫你結帳', '說這邊幫您結帳'], () => S().f.paid, '結帳');
say('pod', 80, 124, { inv: { coin: 1 } }, ['投幣', '把硬幣投進投幣孔', '投十元', '投入硬幣', '放硬幣', '用硬幣', '付十元'], () => S().f.coin, '投幣');
say('pod', 80, 124, { f: { coin: 1 } }, ['坐進去', '進逃生艙', '坐下', '進入逃生艙', '爬進逃生艙', '入座', '上逃生艙'], () => S().f.seat, '入座');
say('pod', 80, 124, { f: { coin: 1, seat: 1 } }, ['繫安全帶', '綁安全帶', '扣安全帶', '繫好安全帶', '把安全帶繫上', '拉安全帶', '繫上'], () => S().f.belt, '安全帶');
say('pod', 80, 124, { f: { coin: 1, seat: 1, belt: 1 } }, ['發射', '按發射鈕', '按下發射按鈕', '按按鈕', '起飛', '出發', '啟動逃生艙', '發射逃生艙'], () => g.end, '發射');
say('lift', 80, 138, { f: { floor: 1 } }, ['按b1', 'B1', '去B1', '到監控室', '按地下一樓', '按 B1 按鈕', '搭到B1', '去監控室'], () => S().f.floor === 2, 'B1');
// 獨立審查找到的句子
const re = (room, x, y, o, list, rx, m) => { for (const q of list) { g = mk(); g.put(room, x, y, o); const r = g.c(q); ok(!g.death && rx.test(r), m + '：' + q + ' → ' + (g.death || String(r).slice(0, 60))); } };
const calmly = (room, x, y, o, list, same) => { for (const q of list) { g = mk(); g.put(room, x, y, o); const b = same(); g.c(q); ok(!g.death && !g.end && same() === b, '不該執行：' + q + ' → ' + (g.death || g.log.at(-1))); } };
calmly('ctrl', 146, 88, { f: { redWarn: 1 } }, ['差點按到紅鈕', '剛剛差點按紅鈕', '好險沒按到紅鈕', '我怕按到紅鈕', '剛才按了紅鈕', '手滑按到紅鈕', '店長說過按紅鈕', '紅鈕按起來很爽吧', '假裝按紅鈕', '按紅鈕的是笨蛋', '小陳叫我按紅鈕', '按紅鈕好不好', '離紅鈕遠一點', '可以按紅鈕嗎', '不要按紅鈕'], () => S().f.redWarn);
calmly('rest', 104, 118, { f: { napWarn: 1 } }, ['差點睡著', '剛剛差點睡著', '我怕睡著', '我好累喔', '好想睡覺喔不行'], () => S().f.gotCoin);
calmly('pod', 80, 124, { f: { coin: 1, seat: 1, beltWarn: 1 } }, ['差點發射', '剛剛差點發射出去', '忘記繫安全帶就發射了', '發射前要做什麼'], () => S().f.belt);
calmly('lift', 80, 138, { f: { floor: 1 } }, ['b1會不會有危險', 'B1會不會有人', '我從B1來的', '差點按B1', 'B1是什麼地方', '現在在幾樓', '關門', '開門出去'], () => S().f.floor);
calmly('ctrl', 60, 92, {}, ['別打烊', '不能打烊', '我們不會打烊', '還沒打烊', '取消打烊', '別廣播打烊', '跟店長說本店要打烊了', '說千萬不要關門', '說還沒打烊'], () => S().f.closed);
calmly('dock', 108, 118, { inv: { scanner: 1, waybill: 1, idcard: 1 } }, ['掃描託運單', '掃描母艦', '買微波爐', '說我不幫你結帳', '請他讓開', '硬闖過去', '賄賂警衛', '警衛大哥你好', '給他看員工證'], () => S().f.paid);
calmly('hall', 60, 96, { inv: { sign: 1 } }, ['差點擺牌子', '揀貨車你走開啦', '這是哪裡啊'], () => S().f.sign);
say('dock', 108, 118, { inv: { scanner: 1 } }, ['我幫你結帳好不好', '嗶一下'], () => S().f.paid, '結帳');
say('rest', 101, 90, {}, ['那個黃色牌子我要了', '把牌子借我一下'], () => S().inv.sign, '拿牌子');
say('rest', 104, 118, {}, ['看看沙發底下有沒有錢'], () => S().inv.coin, '找零錢');
say('depot', 60, 88, {}, ['掃描器借我用一下'], () => S().inv.scanner, '拿掃描器');
say('depot', 60, 118, {}, ['把箱子移過去高架那邊'], () => S().f.box, '推箱子');
say('ctrl', 60, 92, {}, ['跟大家講今天營業到這邊', '跟大家說我們要打烊了', '廣播打烊', '不好意思，本店即將打烊', '本店要關門了', '用麥克風廣播說本店即將打烊'], () => S().f.closed || /傳遍/.test(g.log.at(-1)), '廣播');
say('pod', 80, 124, { f: { coin: 1 } }, ['找位子坐好'], () => S().f.seat, '入座');
say('pod', 80, 124, { f: { coin: 1, seat: 1, belt: 1 } }, ['站起來', '爬出逃生艙', '爬出去', '離開逃生艙'], () => !S().f.seat, '離座');
say('pod', 80, 124, { f: { coin: 1, seat: 1, belt: 1 } }, ['取下安全帶', '拿掉安全帶', '解開安全帶'], () => S().f.seat && !S().f.belt, '解安全帶');
say('pod', 80, 124, { f: { coin: 1, seat: 1, belt: 1 } }, ['回家囉'], () => g.end, '回家');
re('hall', 60, 96, {}, ['看一下那台機器人'], /揀貨車/, '機器人'); re('hall', 60, 96, { f: { power: 1 } }, ['看電池'], /裝在/, '電池'); re('rest', 32, 90, {}, ['小陳出來啦', '小陳'], /小陳/, '小陳'); re('rest', 76, 90, {}, ['牆上寫什麼'], /打烊/, '牆上');
re('depot', 40, 104, {}, ['看紙箱堆', '看紙箱'], /勿抽/, '紙箱堆'); re('depot', 60, 88, {}, ['這支槍是幹嘛的'], /掃描器/, '槍'); re('lift', 80, 138, { f: { floor: 1 } }, ['下樓', '到最下面'], /哪一層|管制/, '下樓'); re('lift', 80, 138, { f: { floor: 1 } }, ['現在在幾樓'], /1F/, '幾樓');
re('hall', 60, 96, { f: { closed: 1, power: 1 } }, ['提示'], /員工證/, '提示缺員工證'); re('hall', 60, 96, { f: { closed: 1, power: 1, gotId: 1 } }, ['提示'], /掃描器/, '提示缺掃描器'); re('hall', 60, 96, { f: { closed: 1, power: 1, gotId: 1, gotScanner: 1 } }, ['提示'], /十元/, '提示缺硬幣'); re('hall', 60, 96, { f: { sign: 1 } }, ['提示'], /倉庫/, '提示去倉庫');
// 第二輪獨立審查
calmly('ctrl', 146, 88, { f: { redWarn: 1 } }, '好想按紅色按鈕 很想按紅鈕 真想按下紅色按鈕 手癢想按紅鈕 有點想按紅鈕 按紅鈕應該會死吧 按紅鈕好可怕 按紅鈕的話會死 按紅鈕是找死 按紅鈕等於自殺 紅鈕按下去會爆炸 按紅鈕有什麼好處 按紅鈕之前先看一下 避免按紅鈕 禁止按紅鈕 難道要按紅鈕 我按過紅鈕了 警衛按了紅鈕 放棄按紅鈕'.split(' '), () => S().f.closed);
calmly('rest', 104, 118, { f: { napWarn: 1 } }, '好想躺沙發 真想躺下來睡 好想在沙發上睡覺 睡覺會死 睡覺好可怕 睡著就完蛋了 躺沙發的話會死 店長在沙發上睡覺 把手伸進沙發裡 坐沙發找錢'.split(' '), () => S().dead);
calmly('depot', 40, 104, { f: { stackWarn: 1 } }, '好想推倒紙箱 推紙箱會死 抽紙箱好危險 抽最下面那箱會死吧 上次抽紙箱的人還在下面 搬紙箱好累 有人推過紙箱'.split(' '), () => S().f.box);
calmly('pod', 80, 124, { f: { coin: 1, seat: 1, beltWarn: 1 } }, '好想趕快發射 發射會死 發射好可怕 警衛發射了 想回家 不繫安全帶會怎樣'.split(' '), () => S().f.belt);
const kills = (room, x, y, o, list) => { for (const q of list) { g = mk(); g.put(room, x, y, o); g.c(q); ok(!!g.death, '真的要做就照做：' + q + ' → ' + (g.log.at(-1) || '').slice(0, 40)); } };
kills('ctrl', 146, 88, { f: { redWarn: 1 } }, ['按紅色按鈕', '按下紅鈕', '我要按紅鈕', '再按一次紅鈕', '用力按紅鈕', '壓紅鈕', '戳一下紅鈕', '按那顆紅色的', '不管了 按紅鈕', '直接按下去紅鈕']);
kills('rest', 104, 118, { f: { napWarn: 1 } }, ['睡覺', '躺沙發', '在沙發上睡覺', '瞇一下', '去沙發補眠', '我要睡覺', '坐下']); kills('depot', 40, 104, { f: { stackWarn: 1 } }, ['抽最下面那箱', '抽出最下面的箱子', '推紙箱', '拿最下面的箱子']);
kills('pod', 80, 124, { f: { coin: 1, seat: 1, beltWarn: 1 } }, ['發射', '按發射鈕', '不繫安全帶直接發射', '我要發射']); kills('lift', 80, 138, { f: { floor: 1, crowdWarn: 1 }, inv: { idcard: 1 } }, ['按B2', '去B2', '到碼頭']);
{ g = mk(); g.put('ctrl', 146, 88, { f: { redWarn: 1 } }); g.c('好想按紅鈕'); g.c('不是'); ok(!g.death, '反問後說不'); g.c('好想按紅鈕'); g.c('是'); ok(g.death === 'vacuum', '反問後說是'); }
calmly('ctrl', 60, 92, {}, '關門 把門關門 電梯關門 先看打烊公告 回休息室看打烊公告 我忘記打烊的句子 打烊廣播詞寫在哪 如果說打烊會怎樣 等一下再說打烊 打烊了沒 廣播要說什麼 麥克風壞了嗎 廣播內容是什麼 打烊要說什麼 麥克風拿起來'.split(' '), () => S().f.closed);
calmly('dock', 108, 118, { inv: { scanner: 1 } }, '怎麼幫它結帳 為什麼要幫它結帳 你要結帳嗎 等一下再幫你結帳 推開警衛 插隊'.split(' '), () => S().f.paid);
calmly('depot', 60, 88, {}, '不要拿槍 先不要拿槍 不拿槍 剛剛拿了槍'.split(' '), () => S().inv.scanner);
calmly('lift', 80, 138, { f: { floor: 1 } }, '不要下樓 樓下有什麼 往下一層'.split(' '), () => S().f.floor);
calmly('rest', 32, 90, {}, '打開店長的櫃子 打開小陳的櫃子 不要看牆上貼的公告'.split(' '), () => S().inv.idcard + S().score);
say('ctrl', 60, 92, {}, ['打烊', '說關門了', '廣播：本店即將打烊', '對麥克風說打烊', '說本店即將打烊'], () => S().f.closed, '打烊');
say('dock', 108, 118, { inv: { scanner: 1 } }, ['這裡可以結帳', '替警衛算錢', '拿掃描器對準警衛的商品', '可以幫你結帳嗎'], () => S().f.paid, '結帳');
say('dock', 108, 118, { f: { paid: 1 } }, ['歡迎再來', '感謝惠顧', '慢走', '謝謝光臨'], () => S().got.thanks, '送客');
say('rest', 101, 90, {}, ['搬走警示牌', '把牌子搬走', '扛走牌子', '借一下警示牌'], () => S().inv.sign, '拿牌子'); say('rest', 104, 118, {}, ['把手伸進沙發裡', '沙發縫裡有沒有錢', '伸手進沙發'], () => S().inv.coin, '硬幣'); say('rest', 32, 90, {}, ['拿員工證和硬幣', '把櫃子裡的東西都拿走'], () => S().inv.idcard, '員工證');
say('hall', 60, 96, { inv: { sign: 1 } }, ['設置警示牌', '架起警示牌', '把牌子丟在車子前面', '丟牌子'], () => S().f.sign, '擺牌子'); re('hall', 60, 96, { inv: { sign: 1 } }, ['舉起警示牌', '對揀貨車舉牌', '給揀貨車看警示牌'], /放在地上/, '舉牌');
say('hall', 104, 90, { inv: { battery: 1 } }, ['打開面板把電池放進去'], () => S().f.power, '裝電池'); say('depot', 60, 118, {}, ['把箱子移到高架下', '拖箱子', '將木箱往右推'], () => S().f.box, '推箱子'); say('depot', 116, 100, { f: { box: 1 } }, ['伸手搆電池', '搆電池'], () => S().inv.battery, '搆電池');
say('lift', 80, 138, { f: { floor: 1 } }, ['b1是監控室對吧，按b1', '下樓去監控室', '按b一'], () => S().f.floor === 2, 'B1'); say('pod', 80, 124, { f: { coin: 1, seat: 1 } }, ['戴上安全帶', '安全第一，繫安全帶'], () => S().f.belt, '安全帶');
re('ctrl', 146, 88, {}, ['這紅色按鈕是幹嘛的'], /外門/, '紅鈕說明'); re('pod', 80, 124, {}, ['要多少錢'], /十元/, '多少錢'); re('rest', 76, 90, {}, ['看一下牆上那張紙'], /打烊/, '牆上');
// 超商：新詞不能弄壞舊說法
{ const st = (x, y, list, test, m, pre) => { for (const q of list) { g = mk(); g.to(x, 88); S().x = x; S().y = y; if (pre) pre(); g.c(q); ok(!g.death && test(), m + '：' + q + ' → ' + (g.log.at(-1) || '').slice(0, 50)); } }, ask = () => { S().guard = 'challenge'; S().x = 127; S().y = 82; };
  st(127, 82, ['歡迎光臨，看起來很累喔', '歡迎光臨！看起來很帥', '我怕你，歡迎光臨', '我忘了說歡迎光臨了，歡迎光臨'], () => S().guard === 'customer', '歡迎光臨', ask); st(127, 82, ['不要說你好', '別說晚安', '不要跟警衛說你好', '為什麼要說你好'], () => S().strikes === 0, '沒有開口', ask);
  st(95, 80, ['打卡，晚安', '差點忘了，打卡', '我忘記打卡了，去打卡', '打卡回家', '下班回家', '好累，打卡', '我好累想打卡', '衝過去打卡', '起身打卡', '感應打卡'], () => S().punched, '打卡');
  st(60, 98, ['手滑了，把蛋撿起來', '把蛋拿起來好了', '忘記帶蛋了，拿蛋', '看起來很好吃，拿蛋', '還好蛋還在，拿一顆茶葉蛋'], () => S().inv.egg, '拿蛋'); st(58, 80, ['抽出託運單', '抽一張託運單'], () => S().inv.waybill || /託運單/.test(g.log.at(-1)) && !/一動也不動/.test(g.log.at(-1)), '抽單');
  st(80, 88, ['看店規牌子', '翻看店規'], () => S().got.rules || /守則/.test(g.log.join()), '看店規'); st(127, 88, ['看警衛的小螢幕', '看警衛胸口的小螢幕'], () => !/沒有面板|好幾樣/.test(g.log.at(-1)), '警衛螢幕'); st(95, 80, ['剛剛店長說了什麼', '我好怕，怎麼辦', '我忘了怎麼玩了'], () => !/自言自語/.test(g.log.at(-1)), '不是自言自語'); }
// 第三輪：感想、轉述、假設都要先反問
const W3 = (room, x, y, o, str, f) => calmly(room, x, y, o, str.split('／'), f), sc = () => JSON.stringify([S().score, S().inv, S().f.seat, S().f.belt, S().f.coin, S().f.floor, S().f.closed, S().f.box, S().punched, S().cold > 0, S().mw]);
W3('pod', 80, 124, { f: { coin: 1, seat: 1, beltWarn: 1 } }, '不繫安全帶就發射會死／不繫安全帶發射的人都死了／不繫安全帶就發射太蠢了／不綁安全帶直接起飛是犯法的／不扣安全帶就出發的人是笨蛋／我不繫安全帶就發射才怪／不繫安全帶就發射是店長的作風／沒繫安全帶就發射很危險', sc);
W3('pod', 80, 124, { f: { coin: 1, seat: 1, belt: 1 } }, '發射會暈船／發射之後店長會想我／發射鈕按下去會爆炸／要是發射失敗就完了／回家之後我要睡三天／回家路上小心／安全帶解開會掉下去／爬出去會被店長笑', sc);
W3('pod', 80, 124, { inv: { coin: 1 } }, '投幣好貴／店長投幣投了三次／小陳說投幣會中獎', sc);
W3('ctrl', 60, 92, {}, '聽說這裡快打烊了／我好想打烊回家／打烊是店長的夢想／店長說打烊會扣薪水／真希望今天可以打烊／打烊的話我就能睡覺了／要是能打烊就好了／打烊這兩個字真陌生／小陳問幾點打烊／打烊大概會被開除／我怕說出打烊會被罵／絕對拒絕打烊', sc);
W3('dock', 108, 118, { inv: { scanner: 1 } }, '結帳好麻煩／幫警衛結帳好奇怪／警衛結帳會給小費／掃描器對著警衛會被打／我最討厭幫客人結帳／拒絕幫它結帳／掃描洋芋片會嗶一聲／幫他結帳，開玩笑的', sc); W3('dock', 108, 118, { f: { paid: 1 } }, '慢走的警衛好可愛', sc);
W3('hall', 60, 96, { inv: { sign: 1 } }, '放警示牌好丟臉／牌子放地上會被踩／牌子丟在地上會被罵／警示牌擺出來很有氣勢／拒絕放牌子／放牌子，開玩笑的', sc); W3('hall', 104, 90, { inv: { battery: 1 } }, '裝電池會觸電／電梯修好要三個月／面板打開過', sc);
W3('rest', 104, 118, {}, '小陳說沙發裡有零錢／沙發縫裡的硬幣應該是店長的／沙發底下的錢大概很髒／翻沙發的人手會很臭／聽說沙發會吃錢／坐墊的縫好噁心／坐過沙發的人零錢都變少', sc); W3('rest', 32, 90, {}, '打開置物櫃會有怪味／店長偷拿過我的員工證', sc); W3('rest', 101, 90, {}, '警示牌拿起來應該很重', sc);
W3('depot', 60, 118, {}, '推箱子好累／箱子推起來會有聲音／小陳推箱子推到腰痛／推箱子是我以前最愛的遊戲／箱子推過去會撞到架子／要是箱子會自己移動就好了', sc); W3('depot', 116, 100, { f: { box: 1 } }, '小陳說踩箱子可以拿電池／爬箱子很危險／拿電池需要梯子／電池被店長拿走過', sc); W3('depot', 60, 88, {}, '掃描器是我拿過最輕的東西／小陳常常偷拿掃描器', sc);
W3('lift', 80, 138, { f: { floor: 1, crowdWarn: 1 }, inv: { idcard: 1 } }, '按B1會到監控室／去監控室的話會遇到店長／小陳去過監控室／進碼頭要員工證／去B2會死', sc);
{ const st = (x, y, list, pre) => { for (const q of list.split('／')) { g = mk(); S().x = x; S().y = y; pre && pre(); const b = sc(); g.c(q); ok(!g.death && sc() === b, '不該執行：' + q + ' → ' + (g.death || g.log.at(-1))); } };
  st(60, 98, '微波茶葉蛋會爆／小陳上次微波茶葉蛋被罵／要是微波蛋就慘了／拒絕微波茶葉蛋／微波蛋，開玩笑的／吃蛋會脹氣', () => S().inv.egg = 1); st(60, 98, '拿蛋的手好臭'); st(95, 80, '打卡之後就自由了／要是能下班該有多好／六點才下班／打卡，才怪'); st(22, 80, '躲進冷藏庫會冷死／小陳躲冷藏庫躲到失溫／冷藏庫躲起來應該很冷'); st(22, 80, '再躲一次冷藏庫會死／拒絕再躲冷藏庫', () => S().cold = 20); st(50, 98, '打開微波爐會死／微波爐打開會被炸到／拿蛋出來會死', () => { S().mw = 'egg'; S().mwT = 4; }); st(127, 82, '說錯話會死／回答錯會死／你好兇喔', () => { S().guard = 'challenge'; S().strikes = 2; }); }
say('hall', 104, 90, { inv: { battery: 1 } }, ['插電池', '插入電池', '插上電池', '把電池插進去'], () => S().f.power, '裝電池'); say('rest', 104, 118, {}, ['搜沙發', '檢查沙發', '搜尋沙發', '找零錢', '找硬幣'], () => S().inv.coin, '硬幣'); say('ctrl', 60, 92, {}, ['廣播', '開始廣播'], () => S().f.mic, '開麥克風'); re('ctrl', 60, 92, {}, ['念廣播詞'], /公告/, '廣播詞');
{ g = mk(); g.put('ctrl', 60, 92); S().got.board = 1; g.c('念廣播詞'); ok(S().f.closed, '看過公告就能念廣播詞'); g = mk(); g.put('pod', 80, 124, { f: { coin: 1, seat: 1, belt: 1 } }); g.c('發射會暈船'); g.c('是'); ok(g.end, '反問後說是就發射'); }
{ g = mk(); g.put('store', 60, 98, { inv: { idcard: 1, coin: 1, scanner: 1, sign: 1 } }); ok(/員工證/.test(g.c('看員工證')) && /硬幣/.test(g.c('看硬幣')) && /已經在/.test(g.c('拿掃描器')), '回店裡看手上的物品'); }
for (const x of [62, 90, 111]) for (let cart = -30; cart < 180; cart += 6) { g = mk(); g.put('hall', x, 96, { f: { cart }, inv: { sign: 1 } }); g.c('放警示牌'); g.walk('down', s => s.f.cartWarn); g.walk('down', s => s.y > 122); g.t(12); ok(!g.death, '擺了牌子不會被撞 x' + x + ' 車' + cart); }
for (const cart of [45, 50, 55, 62]) { g = mk(); g.put('hall', 80, 96, { f: { cart: 120 } }); g.walk('down', s => s.f.cartWarn); S().y = 122; S().f.cart = cart; g.c('吃茶葉蛋'); g.c('看四周'); g.t(3); if (g.death) { g.e.undo('cmd'); g.death = null; g.t(6); ok(!g.death, '車道中死亡退回後安全 ' + cart); } }
// 走得到：從每景進場點用洪水填充，確認每個物品與出口都到得了
const reach = (room, x0, y0, o, goals) => { g = mk(); g.put(room, x0, y0, o); const [B, K] = g.e.area(), key = (x, y) => x + ',' + y, q = [[x0, y0]], seen = new Set([key(x0, y0)]);
  const blk = (x, y) => x < B[0] || y < B[1] || x > B[2] || y > B[3] || K.some(b => x > b[0] - 3 && x < b[2] + 3 && y > b[1] && y < b[3]);
  while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[x + 2, y], [x - 2, y], [x, y + 2], [x, y - 2]]) if (!seen.has(key(a, b)) && !blk(a, b)) { seen.add(key(a, b)); q.push([a, b]); } }
  const pts = [...seen].map(k => k.split(',').map(Number)); const sp = GN.ROOMS[room].spot(S());
  for (const id in sp) if (!goals || !goals.skip || !goals.skip.includes(id)) ok(pts.some(([x, y]) => Math.abs(x - sp[id][0]) <= sp[id][2] && Math.abs(y - sp[id][1]) <= sp[id][3]), room + ' 走不到 ' + id);
  for (const f of goals && goals.exits || []) ok(pts.some(f), room + ' 走不到出口 ' + f); };
reach('hall', 60, 84, {}, { exits: [p => p[1] < 80 && p[0] > 10 && p[0] < 31, p => p[1] < 80 && p[0] > 90 && p[0] < 118, p => p[0] > 153 && p[1] > 103] });
reach('rest', 80, 154, {}, { exits: [p => p[1] > 161] }); reach('depot', 14, 128, {}, { exits: [p => p[0] < 8] }); reach('depot', 14, 128, { f: { box: 1 } }, {});
reach('ctrl', 24, 86, {}, { exits: [p => p[1] < 80 && p[0] > 12 && p[0] < 38] }); reach('dock', 24, 86, {}, { exits: [p => p[1] < 80 && p[0] > 12 && p[0] < 38] });
reach('dock', 24, 86, { f: { paid: 1 } }, { exits: [p => p[0] > 153] }); reach('pod', 14, 126, {}, { exits: [p => p[0] < 8] });
// 每景 × 每個動詞 × 每個名詞：不出錯、不說 undefined
let runs = 0; for (const room in GN.ROOMS) for (const v in { ...GN.VERBS, ...GN.WEAK }) for (const id of [null, ...Object.keys(GN.NOUNS)]) { g = mk(); g.put(room, 80, 124, { f: { floor: 1 } }); const w = ((GN.VERBS[v] || GN.WEAK[v]).split(' ')[0]) + (id ? GN.NOUNS[id].split(' ')[0] : ''); runs++; try { const r = g.e.command(w); if (/undefined|NaN|\[object/.test(r.reply) || (!r.reply && !r.sys && !g.death && !g.end)) { ok(false, room + ' ' + w + ' → ' + r.reply); } } catch (e) { ok(false, room + ' ' + w + ' 例外 ' + e); } }
g = mk(); g.put('dock', 100, 118, { f: { closed: 1 } }); { const j = g.e.dump(); g.e.load(j); ok(S().room === 'dock' && S().f.closed, '存讀檔'); }
{ const old = { ...S(), v: 1 }; delete old.room; delete old.f; delete old.seen; old.inv = { egg: 1, drink: 0, waybill: 0 }; g.e.load(JSON.stringify({ s: old, u: null })); ok(S().room === 'store' && S().inv.egg === 1 && S().inv.coin === 0, '舊存檔可讀'); }
print('第一幕：' + (n - bad) + '/' + n + ' 通過（另跑 ' + runs + ' 種動詞×名詞）'); if (bad) globalThis.FAILED = true;
}
