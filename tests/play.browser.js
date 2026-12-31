// 在真的頁面上走完第一幕；playAct1(true) 走完四幕。畫面迴圈照跑，時間由 tick 快轉。
// 電腦版用鍵盤事件；手機版（html.touch）用畫面上的方向鍵、送出鍵和點擊。
window.playAct1 = async full => {
  const touch = document.documentElement.classList.contains('touch'), $ = q => document.querySelector(q);
  const ptr = (t, el) => { const r = el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); };
  const i = document.getElementById('cmd'), D = GN.debug, E = D.E, out = [], wait = ms => new Promise(r => setTimeout(r, ms));
  const key = (k, c) => { const e = new KeyboardEvent('keydown', { key: k, code: c || k, bubbles: true, cancelable: true }); (document.querySelector('#dialog:not([hidden])') || i).dispatchEvent(e); };
  const S = () => E.S, clear = async () => { for (let n = 0; n < 40 && (D.fx || !document.getElementById('msgbox').hidden); n++) { await wait(D.fx ? 300 : 620); if (!D.fx) touch ? $('#msg').click() : key('Escape'); } };
  const walk = async (dir, stop) => { await clear(); E.stop(); const r = S().room; touch ? ptr('pointerdown', $(`#pad [data-dir=${dir}]`)) : key('Arrow' + dir[0].toUpperCase() + dir.slice(1)); for (let n = 0; n < 900 && S().moving && S().room === r && !(stop && stop(S())); n++) E.tick(1 / 30); if (touch) ptr('pointerup', $(`#pad [data-dir=${dir}]`)); E.stop(); await clear(); };
  const to = async (x, y) => { if (y !== undefined && Math.abs(S().y - y) > 1) await walk(S().y > y ? 'up' : 'down', s => Math.abs(s.y - y) < 1); if (Math.abs(S().x - x) > 1.5) await walk(S().x > x ? 'left' : 'right', s => Math.abs(s.x - x) < 1.2); };
  const say = async t => { await clear(); i.value = t; touch ? $('#send').click() : key('Enter'); await wait(touch ? 130 : 60); };
  const mark = n => out.push(`${n}: ${S().room} ${S().score}`);
  E.restart(); await wait(300);
  await to(80, 88); await say('看店規'); await to(58, 80); await say('看託運單'); await to(95, 80); await say('打卡'); await to(95, 98); await to(60); await say('拿茶葉蛋'); await say('微波茶葉蛋'); await clear(); await to(92); for (let n = 0; n < 200; n++) E.tick(1 / 30); await clear();
  await to(127); await walk('up', s => s.guard === 'challenge'); await say('歡迎光臨'); await walk('up'); mark('出店');
  await to(20); await walk('up'); await to(76, 90); await say('看公告'); await to(101); await say('拿警示牌'); await to(32); await say('打開置物櫃'); await to(104, 118); await say('翻沙發'); await to(80); await walk('down'); mark('休息室');
  await to(70, 96); await say('放警示牌'); for (let n = 0; n < 400; n++) E.tick(1 / 30); await walk('down', s => s.f.cartWarn); await to(100, 146); await walk('right'); mark('到倉庫');
  await to(60, 104); await to(60, 88); await say('拿掃描器'); await to(60, 118); await say('推箱子'); await to(116, 100); await say('爬上箱子'); await to(110, 130); await walk('left'); await to(104, 146); await to(104, 90); await say('裝電池'); await walk('up'); mark('進電梯');
  await say('按b1'); await walk('down'); await to(50, 90); await to(60); await say('本店即將打烊，請盡速結帳'); await to(24); await walk('up'); await say('按b2'); await walk('down'); mark('碼頭');
  await to(24, 118); await to(108); await say('結帳'); await say('謝謝光臨'); await clear(); for (let n = 0; n < 90; n++) E.tick(1 / 30); await walk('right'); mark('逃生艙');
  await to(60, 124); await say('投幣'); await say('坐進去'); await say('繫安全帶'); await say('發射'); mark('發射'); for (let n = 0; n < 40 && !document.querySelector('#dialog:not([hidden])'); n++) await wait(300);
  const dlgText = () => (document.querySelector('#dialog:not([hidden])') || {}).innerText || '沒有視窗', dlgWait = async () => { for (let n = 0; n < 60 && !document.querySelector('#dialog:not([hidden])'); n++) await wait(300); };
  if (!full) { out.push(dlgText()); return out.join('\n'); }
  const nextAct = async n => { await dlgWait(); out.push(dlgText().split('\n')[0]); await wait(700); touch ? $('#dialog [data-k]').click() : key('Enter'); await wait(300); mark(n); await clear(); };
  await nextAct('第二幕');
  await to(60, 118); await say('拿氣泡紙'); await walk('right'); await to(40); await say('把氣泡紙丟給膠帶蟲'); await to(130, 118); await say('拿拖鞋'); await walk('right'); await to(64, 100); await say('刷拖鞋的條碼'); await to(60, 124); await walk('right'); await to(104, 114); await say('我要退貨'); await say('只有左腳'); await to(100, 124); await walk('right'); mark('接駁站'); await say('招手');
  await nextAct('第三幕');
  await to(40, 110); await say('拿集點卡'); await to(120, 118); await say('超商'); await to(118, 124); await walk('right'); await to(80, 128); await say('搬繩子'); await to(80, 106); await say('丟圈圈'); await to(82, 124); await walk('right'); await to(82, 116); await say('吃臭豆腐'); await say('喝汽水'); await to(84, 124); await walk('right'); await to(50); await say('出示員工證'); await walk('right'); mark('車行'); await to(34, 108); await say('換餐車'); await to(100, 118); await say('收遮雨棚'); await say('起飛');
  await nextAct('第四幕');
  await say('您好，外送'); await walk('right'); await to(44, 112); await say('拿金色託運單'); await say('貼在身上'); await to(116); await say('躺上輸送帶'); await clear(); mark('隧道'); for (let n = 0; n < 240 && S().room === 'scan'; n++) E.tick(1 / 30); await clear(); await to(96, 100); await say('調時鐘'); await to(98, 124); await walk('right'); mark('執行長室'); await say('證件照片與本人不符，不得交付'); await say('核對證件'); await say('一共49元'); mark('結局');
  await dlgWait(); out.push(dlgText()); return out.join('\n');
};
