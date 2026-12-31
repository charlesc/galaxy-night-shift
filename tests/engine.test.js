let efail = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { efail++; print('X ' + m); } };
function game() { const g = { log: [], death: null, won: false }; g.e = GN.Engine({ say: s => g.log.push(s), onDeath: k => g.death = k, onWin: () => g.end = true, onRoom: r => { if (r === 'hall') g.won = true; } });
  g.at = (x, y) => { g.e.S.x = x; g.e.S.y = y; }; g.c = s => g.e.command(s).reply; g.t = s => { for (let i = 0; i < s * 30; i++) g.e.tick(1 / 30); };
  // 真的用方向鍵走，確認路是通的
  g.walk = (dir, stop) => { g.e.stop(); g.e.key(dir); for (let i = 0; i < 400 && g.e.S.moving && !stop(g.e.S); i++) g.e.tick(1 / 30); g.e.stop(); }; return g; }

// 蒸氣解法，全程走路
let g = game(); let S = () => g.e.S;
g.walk('right', s => s.x >= 68); g.c('讀店規'); g.walk('left', s => s.x <= 58); g.walk('up', s => s.y < 80); g.c('拿託運單');
g.walk('right', s => s.x >= 92); g.c('打卡'); ok(S().punched, '打卡'); g.walk('down', s => s.y > 98); g.walk('left', s => s.x <= 66);
g.c('拿茶葉蛋'); ok(S().inv.egg === 1, '拿蛋');
g.walk('left', s => s.x <= 52); g.c('把蛋放進微波爐'); ok(S().mw === 'egg', '放蛋'); g.c('加熱'); ok(S().mwT > 0, '啟動');
g.walk('right', s => s.x >= 90); g.t(6); ok(S().steam && !g.death, '蒸氣且存活');
g.walk('right', s => s.x >= 126); g.walk('up', s => s.guard === 'challenge'); ok(S().guard === 'challenge', '被盤問');
g.c('我是店員'); ok(S().strikes === 1, '答錯一次'); g.c('讀店規'); ok(S().strikes === 1, '看店規不扣次數');
g.c('歡迎光臨'); ok(S().guard === 'customer', '切換顧客'); g.walk('up', () => g.won); ok(g.won && S().score === 50, '過關滿分 ' + S().score);

// 冷藏解法
g = game(); g.at(22, 80); g.c('躲進冷藏庫'); ok(S().cold > 0, '降溫'); g.walk('right', s => s.x >= 126); g.walk('up', s => s.guard !== 'post');
ok(S().guard === 'challenge' && !g.death, '冷藏過關'); g.c('對他說歡迎光臨'); g.walk('up', () => g.won); ok(g.won, '冷藏結局');

// 死法與退回
g = game(); g.at(90, 90); g.walk('right', s => s.x >= 126); ok(!g.death, '先警告'); g.walk('right', s => s.x >= 126); g.walk('up', () => g.death); ok(g.death === 'laser', '雷射');
g.e.undo('cmd'); ok(!S().dead && S().x < 104, '退回警告處'); 
g = game(); g.at(50, 100); S().inv.egg = 1; g.c('用微波爐加熱蛋'); g.t(7); ok(g.death === 'egg', '蛋爆'); g.e.undo('cmd'); ok(S().inv.egg === 1 && !S().mwT, '退回拿蛋狀態');
g = game(); g.at(22, 80); g.c('進冰箱'); g.c('躲進冷藏庫'); ok(g.death === 'freeze', '冷凍');
g = game(); g.at(50, 100); S().inv.drink = 1; g.c('微波飲料'); g.t(7); ok(g.death === 'can', '鋁罐');
g = game(); S().guard = 'challenge'; g.c('哈囉'); g.c('我是客人'); g.c('說放我走'); ok(g.death === 'speech', '話術');

// 反問與補答
g = game(); g.at(68, 100); ok(/拿什麼/.test(g.c('拿')), '缺受詞反問'); g.c('蛋'); ok(S().inv.egg, '補答名詞');
g = game(); g.at(68, 100); g.c('茶葉蛋'); g.c('拿'); ok(S().inv.egg, '補答動詞');
g = game(); g.at(68, 100); g.c('不要拿蛋'); ok(!S().inv.egg, '否定不執行');
g = game(); g.at(68, 100); g.c('拿蛋，但不要加熱'); ok(!S().inv.egg, '含否定整句不執行');
g = game(); g.at(60, 100); g.c('拿蛋'); g.c('把它放進微波爐'); ok(S().mw === 'egg', '代名詞');
g = game(); g.at(68, 100); ok(/後半句/.test(g.c('拿蛋然後放進微波爐')) && S().inv.egg, '說明後半沒做');

// ── 獨立測試找到的問題，防止再犯 ──
const chal = () => { const x = game(); x.e.S.guard = 'challenge'; g = x; return x; };
for (const s of ['我不說歡迎光臨', '我不想說歡迎光臨', '千萬別喊歡迎光臨', '拒絕說歡迎光臨', '說不歡迎光臨', '我不歡迎你', '我是店員，不歡迎你', '為什麼要說歡迎光臨', '可以說歡迎光臨嗎', '我是不會說歡迎光臨的']) { chal(); g.c(s); ok(S().guard === 'challenge' && !S().strikes, '不該過關也不該扣：' + s); }
for (const s of ['不好意思，歡迎光臨', '對不起，歡迎光臨', '歡迎光臨，需要幫忙嗎', '您好，歡迎光臨', '我說歡迎光臨']) { chal(); g.c(s); ok(S().guard === 'customer', '該過關：' + s); }
for (const s of ['看標語', '看螢幕', '怎麼回答', '看槍', '標準話術是什麼', '我在看店規', '我來讀店規', '店規', '退後', '我該說什麼', '要說什麼', '微波爐']) { chal(); g.c(s); ok(!S().strikes, '不該扣機會：' + s); }
for (const s of ['我是店員', '我是來送貨的', '說我是客人', '你好']) { chal(); g.c(s); ok(S().strikes === 1, '該扣一次：' + s); }
g = game(); g.at(60, 100); g.c('讀店規'); g.c('拿蛋'); { const j = g.e.dump(); g.e.load(j); g.e.undo('cmd'); ok(S().score >= 5, '讀檔後復原不回開場'); }
g = game(); g.at(90, 90); g.c('讀店規'); g.walk('right', s => s.x >= 120); g.e.load(g.e.dump()); g.at(126, 90); g.walk('up', () => g.death); g.e.undo('cmd'); ok(S().score === 5 && !S().dead, '讀檔後死亡退回保留進度');
g = game(); g.at(60, 100); g.c('讀店規'); g.c('看託運單'); g.at(95, 80); g.c('打卡'); g.at(60, 100); g.c('拿蛋'); S().cold = 20; g.c('微波蛋'); g.at(126, 90); g.walk('up', s => s.guard === 'challenge'); g.t(8); g.c('歡迎光臨'); g.walk('up', () => g.won); ok(g.won && S().score === 50, '兩種解法並用不超過滿分 ' + S().score);
for (const [a, b, f] of [['打開', '微波爐', r => /裡面是空的/.test(r)], ['吃', '茶葉蛋', r => /吃掉了/.test(r)], ['攻擊', '警衛', r => /軍用機器人/.test(r)], ['關', '微波爐', r => /維持現狀/.test(r)], ['摸', '茶葉蛋', r => /冷的/.test(r)], ['放蛋', '放進微波爐', () => S().mw === 'egg'], ['丟蛋', '丟向警衛', r => /玻璃門/.test(r)], ['給蛋', '給警衛', r => /玻璃門/.test(r)], ['給警衛', '茶葉蛋', r => /玻璃門/.test(r)]]) { g = game(); g.at(56, 100); S().inv.egg = 1; g.c(a); const r = g.c(b); ok(f(r), a + '→' + b + '：' + r); }
g = game(); g.at(56, 100); S().inv.egg = 1; g.c('放蛋'); g.c('放飲料'); ok(S().inv.egg === 1, '改口不算去處');
g = game(); g.at(50, 100); S().inv.egg = 1; g.c('把蛋放進微波爐'); g.at(140, 160); ok(/太遠/.test(g.c('從微波爐拿蛋')), '隔空拿'); 
g = game(); S().cold = 20; g.at(107, 90); g.walk('up', s => s.guard === 'challenge'); g.e.key('up'); g.t(1); g.e.stop(); g.c('歡迎光臨'); g.t(.2); ok(!g.won, '喊完不會立刻過關'); g.walk('up', () => g.won); ok(g.won, '喊完可以走出去');
g = game(); S().cold = 20; S().guard = 'challenge'; g.t(25); ok(S().cold === 0, '盤問後體溫會回升');
g = game(); g.at(60, 100); g.c('拿蛋'); g.e.undo('scene'); ok(g.e.undo('cmd') === false, '重來後不能跳回上一輪');
for (const s of ['重新開始微波爐', '退回包裹', '儲存飲料']) { g = game(); const r = g.e.command(s); ok(!r.sys && /嗎？/.test(r.reply), '系統指令先確認：' + s); }
g = game(); ok(g.e.command('我要重新開始遊戲').sys === 'restart', '重新開始遊戲'); g.c('退回包裹'); ok(g.e.command('是').sys === 'undo', '確認後執行');
g = game(); { const r = g.e.command('先存檔再拿茶葉蛋'); ok(r.sys === 'save' && /後半句/.test(r.reply), '系統指令後半句'); }
g = game(); g.at(56, 100); S().inv.egg = 1; g.c('看飲料'); g.c('把這顆蛋加熱'); ok(S().mwT > 0, '這顆蛋');
g = game(); g.at(68, 100); g.c('拿蛋來吃'); ok(S().inv.egg === 1, '拿來吃先拿');
g = game(); g.at(68, 100); g.c('拿茶葉旦'); g.c('是'); ok(S().inv.egg === 1, '錯字確認');
g = game(); g.at(56, 100); S().inv.egg = 1; ok(!S().mwT, ''); g.c('可以幫我把蛋加熱嗎'); ok(!S().mwT, '問句先確認'); g.c('好'); ok(S().mwT > 0, '答好才做');

// 第二輪獨立測試
for (const s of ['還沒要打卡啦', '還沒要拿蛋', '還沒要躲進冷藏庫']) ok(GN.parse(s).status === 'neg', '否定：' + s);
for (const s of ['唸出店規', '說店規第一條', '講標準話術', '我要說標準話術', '回答警衛', '回答他', '回答問題', '再說一次', '我說錯了', '看一下我的識別證', '救命啊我不會玩']) { chal(); g.c(s); ok(!S().strikes && !g.death, '不扣：' + s); }
for (const s of ['跟它說我是來送包裹的', '不要開槍！我是人類', '不要開槍，我是店員']) { chal(); g.c(s); ok(S().strikes === 1, '算開口：' + s); }
for (const [s, a, o] of [['咖啡機怎麼不會動', 'look', 'coffee'], ['這包是寄給誰的', 'look', 'waybill'], ['收件人是誰', 'look', 'waybill'], ['冰箱裡面有賣什麼', 'look', 'fridge'], ['這罐成分標示寫什麼', 'look', 'drink'], ['我要下班', 'punch', null], ['警衛是靠什麼找人的', 'look', 'guard'], ['我不知道要幹嘛', 'help', null], ['給咖啡機一拳', 'attack', 'coffee'], ['帶我到冰箱前面', 'go', 'fridge'], ['剛剛那步不算', 'undo', null], ['把這罐喝掉', 'drink', 'drink'], ['摸摸看茶葉蛋', 'touch', 'egg']]) { const p = GN.parse(s); ok(p.status === 'ok' && p.act === a && (!o || p.target === o), s + ' → ' + JSON.stringify([p.status, p.act, p.target, p.unk])); }
g = game(); g.at(60, 100); for (const s of ['可以拿蛋然後加熱嗎', '可以拿蛋，然後加熱嗎']) { g.c(s); ok(!S().inv.egg, '問句先確認：' + s); g.c('不是'); }
g = game(); g.at(56, 100); S().inv.egg = 1; g.c('加熱蛋'); g.t(5.7); g.e.restart(true); g.e.undo('cmd'); ok(!S().mwT && S().inv.egg === 1, '倒數中重來再復原不會必死');
g = game(); g.at(56, 100); S().inv.egg = 1; g.c('茶葉蛋'); g.c('放進微波爐'); ok(S().mw === 'egg', '先說東西再補動作');
g = game(); g.at(60, 100); g.c('拿蛋'); ok(g.e.undo('cmd') === true && g.e.undo('cmd') === false, '連續復原如實回報');
{ let loops = 0; for (let c = 0.3; c < 0.7; c += 0.001) { g = game(); g.at(127, 100); S().cold = c; g.e.key('up'); for (let i = 0; i < 120 && !g.death; i++) g.e.tick(1 / 60); if (g.death) { g.e.undo('cmd'); g.death = null; g.e.tick(1 / 60); if (g.death) loops++; } } ok(!loops, '體溫回升瞬間的死亡迴圈 ' + loops); }
g = game(); g.c('拿'); ok(/先不做/.test(g.c('不要')), '反問後可以說不要');

g = game(); g.at(22, 80); S().inv.drink = 1; g.c('把飲料放回去'); ok(!S().inv.drink, '放回去');

// 第二步審查：新詞與「它」
g = game(); g.at(55, 100); S().inv.egg = 1; g.c('打開烤箱'); g.c('把它放進烤箱'); ok(S().mw === 'egg', '它＝手上的蛋');
for (const s of ['把茶葉蛋拿去烤箱', '拿蛋去微波爐']) { g = game(); g.at(55, 100); S().inv.egg = 1; g.c(s); ok(S().mw === 'egg', s); }
g = game(); g.at(22, 80); g.c('從飲料機拿飲料'); ok(S().inv.drink, '飲料機');
g = game(); g.at(58, 80); g.c('拿包裹上的託運單'); ok(S().inv.waybill, '拿包裹上的託運單');
g = game(); g.c('需要發票嗎'); ok(!S().got.waybill, '店員問話不是看單子');
for (const [s, a, o] of [['看包裹清單', 'look', 'waybill'], ['看出貨清單', 'look', 'waybill'], ['看商品清單', 'look', 'rules'], ['打開烤箱門', 'open', 'microwave'], ['把烤箱的門打開', 'open', 'microwave'], ['付帳單', 'buy', null], ['茶葉蛋多少錢', 'look', 'egg'], ['我是來送包裹的', 'say', null], ['用對講機跟店長說話', 'talk', null], ['去冰箱拿飲料', 'take', 'drink']]) { const p = GN.parse(s); ok(p.status === 'ok' && p.act === a && (!o || p.target === o), s + ' → ' + JSON.stringify([p.status, p.act, p.target, p.unk, p.extra])); }

// 每個動詞配每個名詞都不能出錯或印出 undefined
g = game(); let weird = 0;
const verbs = { ...GN.VERBS, ...GN.WEAK };
for (const mode of ['post', 'challenge', 'customer']) for (const v in verbs) for (const id of ['', ...Object.keys(GN.NOUNS)]) for (const inv of [0, 1]) {
  g.e.restart(); S().guard = mode; S().inv = { egg: inv, drink: inv, waybill: inv }; g.at(60, 100);
  const s = verbs[v].split(' ')[0] + (id ? GN.NOUNS[id].split(' ')[0] : '');
  const isSys = ['save', 'load', 'undo', 'restart', 'reports', 'misread'].includes(v);
  try { const r = g.c(s); if (/undefined|null|NaN|這個我不會/.test(r) || (!r && !S().dead && !isSys)) { if (weird++ < 12) print('X ' + mode + ' ' + s + ' → ' + r); } } catch (e) { if (weird++ < 12) print('X ' + s + ' ' + e); }
}
ok(!weird, '全組合無錯誤，問題數 ' + weird);
print(`場景規則：${n - efail}/${n} 通過`);
globalThis.FAILED = (globalThis.FAILED || 0) + efail;
