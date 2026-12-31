// 每列：句子 | 預期狀態或動作 | 角色（t 目標 w 工具 d 去處 s 來源 p 對象 o 話題），未寫的角色不檢查
const CASES = `
看櫃台|look|t=counter
檢查一下櫃檯|look|t=counter
看臺前的櫃臺|look|t=counter
拿茶葉蛋|take|t=egg
把蛋撿起來|take|t=egg
從鍋子裡拿一顆茶葉蛋|take|t=egg,s=pot
拿鍋子裡的蛋|take|t=egg,s=pot
去冰箱拿飲料|take|t=drink,s=fridge
把冰箱裡的飲料拿走|take|t=drink,s=fridge
冰箱拿飲料|take|t=drink,s=fridge
用微波爐加熱蛋|heat|t=egg,w=microwave
把蛋放進微波爐|put|t=egg,d=microwave
把蛋放到微波爐裡|put|t=egg,d=microwave
把蛋放進微波爐加熱|heat|t=egg,w=microwave
拿蛋放進微波爐|put|t=egg,d=microwave
蛋放微波爐|put|t=egg,d=microwave
拿蛋去微波|heat|t=egg
把蛋叮一下|heat|t=egg
微波茶葉蛋|heat|t=egg
微波爐加熱茶葉蛋|heat|t=egg,w=microwave
把茶葉蛋拿去微波爐熱一下|heat|t=egg
打開微波爐|open|t=microwave
關微波爐|close|t=microwave
啟動微波爐|press|t=microwave
按微波爐的開關|press|t=microwave
打開微波爐把蛋放進去|open|t=microwave,rest
打開冰箱，拿飲料|open|t=fridge,rest
打開冰箱拿飲料|open|t=fridge,rest
先拿蛋再放進微波爐|take|t=egg,rest
拿蛋然後放進微波爐|take|t=egg,rest
把它放進微波爐|put|t=#it,d=microwave
加熱它|heat|t=#it
跟他說歡迎光臨|say|p=#person
不要拿蛋|neg|
別開門|neg|
先不要加熱|neg|
拿蛋，但不要加熱|neg|
拿蛋丟警衛|throw|t=egg,d=guard
用蛋丟警衛|throw|t=egg,d=guard
把飲料給警衛|give|t=drink,d=guard
拿飲料給警衛|give|t=drink,d=guard
攻擊警衛|attack|t=guard
用鍋子打警衛|attack|t=guard,w=pot
跟警衛聊包裹|talk|p=guard,o=package
問店長關於包裹的事|talk|p=manager,o=package
問警衛包裹在哪裡|*|
跟警衛說話|talk|p=guard
對警衛說歡迎光臨|say|p=guard
歡迎光臨|say|
歡迎光臨！|say|
警衛，歡迎光臨|say|
說「歡迎光臨」|say|
告訴警衛歡迎光臨|say|p=guard
大喊歡迎光臨|say|
不要說歡迎光臨|neg|
讀店規|read|t=rules
瞄一眼店規|look|t=rules
唸牆上的店規|read|t=rules
店規第一條是什麼|look|t=rules
看包裹架上的託運單|look|t=waybill,s=rack
拿包裹架上的託運單|take|t=waybill,s=rack
躲進冷藏庫|enter|t=fridge
進冰箱|enter|t=fridge
走進冷藏庫|enter|t=fridge
進去冷藏庫|enter|t=fridge
打卡|punch|
用打卡鐘打卡|punch|
離開商店|exit|
出去|exit|
拿蛋和飲料|extra|
茶葉蛋|noun|t=egg
拿|take|
拿吹風機|unknownNoun|
呱呱呱|unknown|
怎麼加熱蛋|question|
蛋可以加熱嗎|question|
微波爐在哪裡|look|t=microwave
怎麼辦|help|
睡覺|sleep|
辭職|quit|
罵店長|scold|t=manager
看四周|look|t=store
看看|look|
我想要喝可樂|drink|t=drink
吃茶葉蛋|eat|t=egg
剝蛋殼|peel|
拿折價券去結帳|*|
看開關|*|
打開鍋蓋|open|t=pot
关门|close|t=door
推開門|open|t=door
把這顆蛋放進微波爐|put|t=egg,d=microwave
用這台微波爐|use|t=microwave
揍那台機器人|attack|t=guard
看那張店規|look|t=rules
放它微波爐裡|put|t=#it,d=microwave
念一下店規給我聽|read|t=rules
按咖啡機看看|press|t=coffee
把託運單貼在身上|stick|t=waybill
看牆上貼的店規|look|t=rules
不要拿飲料，拿蛋|neg|rest
別開門先看外面|neg|rest
微波爐裡面有什麼|look|t=microwave
外面那個機器人是誰|*|
蛋是冷的嗎|look|t=egg
咖啡機怎麼壞了|look|t=coffee
牆上貼的那張是什麼|look|t=wall
從冷藏庫拿一罐咖啡|take|t=drink
拿咖啡|take|t=coffee
把蛋給機器人吃|give|t=egg,d=guard
請警衛喝飲料|give|t=drink,d=guard
我叫賴大業|say|
我來讀店規|read|t=rules
店規說什麼|look|t=rules
現在幾點了|look|t=clock
我想喝點東西|drink|
`.trim().split('\n');
let bad = 0;
const K = { t: 'target', w: 'tool', d: 'dest', s: 'source', p: 'person', o: 'topic' };
for (const line of CASES) {
  const [s, want, roles] = line.split('|'); const p = GN.parse(s);
  const got = p.status === 'ok' ? p.act : p.status;
  let ok = want === '*' || got === want;
  if (roles) for (const r of roles.split(',')) ok = ok && (r === 'rest' ? !!p.rest : p[K[r[0]]] === r.slice(2));
  if (roles !== undefined && !roles.includes('rest') && want !== '*' && p.rest) ok = false;
  if (!ok) bad++;
  if (!ok || want === '*') print((ok ? '  ' : 'X ') + s + ' → ' + JSON.stringify({ ...p, raw: undefined, norm: undefined }, (k, v) => v || undefined));
}
print(`指令辨識：${CASES.length - bad}/${CASES.length} 通過`);
globalThis.FAILED = (globalThis.FAILED || 0) + bad;
