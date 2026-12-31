// 手機版：在手機尺寸的頁面主控台執行（或網址加 #touch）。檢查方向鍵、送出、鍵盤收放與暫停。
(async () => {
  const $ = q => document.querySelector(q), i = $('#cmd'), D = GN.debug, E = D.E, R = [], ok = (c, m) => R.push((c ? '通過 ' : '失敗 ') + m), wait = ms => new Promise(r => setTimeout(r, ms));
  const at = (t, x, y, pid = 7) => $('#pad').dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: pid, pointerType: 'touch', clientX: x, clientY: y }));
  const mid = d => { const r = $(`#pad [data-dir=${d}]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const msg = () => !$('#msgbox').hidden, shut = async () => { await wait(550); if (msg()) $('#msg').click(); await wait(30); }, n = () => D.log().filter(e => e.raw).length;
  E.restart(); await shut(); ok(!msg(), '點訊息就關閉'); ok(document.activeElement !== i, '沒有自動叫出鍵盤');
  at('pointerdown', ...mid('left')); ok(E.S.moving && E.S.dir === 'left', '按下就走'); await wait(400); at('pointerup', ...mid('left')); ok(!E.S.moving, '按住後放開就停');
  at('pointerdown', ...mid('right')); at('pointerup', ...mid('right')); ok(E.S.moving, '輕點會一直走'); await wait(60); at('pointerdown', ...mid('right')); at('pointerup', ...mid('right')); ok(!E.S.moving, '再點一次停下');
  at('pointerdown', ...mid('left')); at('pointermove', ...mid('down')); ok(E.S.moving && E.S.dir === 'down', '手指滑動就轉向'); at('pointerup', ...mid('down')); ok(!E.S.moving, '滑動後放開就停');
  i.focus(); ok(D.paused(), '打字時暫停'); i.value = '看櫃台'; let c = n(); $('#send').click(); await wait(130); ok(n() === c + 1 && i.value === '' && msg() && document.activeElement !== i, '送出後收起鍵盤、顯示回應');
  await shut(); i.focus(); i.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true })); i.value = '看店規'; c = n(); $('#send').click(); await wait(130); ok(n() === c + 1, '選字到一半按送出，字不會掉');
  await shut(); i.value = 'ㄎㄢˋ'; c = n(); $('#send').click(); await wait(130); ok(n() === c && msg() && i.value === '', '不能選字的注音：不送出，請玩家重打');
  await shut(); i.focus(); i.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true })); i.value = 'ㄎㄢˋ'; c = n(); $('#send').click(); await wait(130); ok(n() === c && !msg() && !$('#tip').hidden && i.value === 'ㄎㄢˋ' && document.activeElement === i, '選字中按送出：留著候選字並提示'); i.value = '看'; i.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true })); ok($('#tip').hidden, '選好字後提示消失'); i.value = ''; i.blur();
  await shut(); i.focus(); i.value = '看冷藏庫'; c = n(); const k = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }); i.dispatchEvent(k); await wait(130); ok(n() === c + 1, '螢幕鍵盤的送出鍵');
  await shut(); $('#t-prev').click(); ok(i.value === '看冷藏庫' && document.activeElement !== i, '上一句'); i.value = '半句話'; at('pointerdown', ...mid('left')); ok(E.S.moving && !D.paused(), '框裡有字也能走路'); at('pointerup', ...mid('left')); E.stop(); ok(i.value === '半句話', '沒送出的字還在'); i.value = '';
  await shut(); $('[data-cmd="看四周"]').click(); ok(msg(), '常用指令');
  await shut(); at('pointerdown', ...mid('right')); at('pointerup', ...mid('right')); await wait(30); at('pointerdown', ...mid('right')); ok(E.S.moving, '走路中改成按住，不會停'); await wait(250); at('pointerup', ...mid('right')); ok(!E.S.moving, '再放開才停');
  at('pointerdown', ...mid('left'), 1); await wait(30); at('pointerdown', ...mid('right'), 2); await wait(200); at('pointerup', ...mid('left'), 1); ok(E.S.moving && E.S.dir === 'right', '兩隻拇指輪流按，以新的為準'); at('pointerup', ...mid('right'), 2); ok(!E.S.moving, '第二指放開就停');
  at('pointerdown', ...mid('left')); window.dispatchEvent(new Event('blur')); ok(!E.S.moving && D.paused(), '切走時停下並暫停'); document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); ok(!D.paused(), '點一下就繼續');
  i.value = '草稿'; i.dispatchEvent(new Event('input', { bubbles: true })); $('#t-prev').click(); await wait(80); ok(i.value !== '草稿' && D.paused(), '叫出上一句時暫停'); for (let k = 0; k < 60 && i.value !== '草稿'; k++) $('#t-prev').click(); ok(i.value === '草稿', '一直點會回到草稿'); i.value = ''; at('pointerdown', ...mid('left')); at('pointerup', ...mid('left')); E.stop();
  i.focus(); i.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true })); i.blur(); if (!document.hasFocus()) i.dispatchEvent(new Event('blur')); await wait(150); ok(!D.paused(), '選字到一半離開，不會一直暫停');
  { const real = E.S.room; $('[data-cmd="物品"]').click(); await wait(700); E.S.room = 'scan'; const f = JSON.stringify(E.S.f), had = msg(); at('pointerdown', ...mid('left')); at('pointerup', ...mid('left')); ok(had && !msg() && !E.S.moving && JSON.stringify(E.S.f) === f, '隧道裡用方向鍵關訊息不算動'); E.S.room = real; }
  E.restart(); await shut(); $('#b-help').click(); await wait(60); ok(!$('#dialog').hidden && !/Enter|Tab|Esc/.test($('#dialog').innerText), '說明沒有電腦按鍵'); { const b = $('#dialog [data-k]'); b.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })); ok(!$('#dialog').hidden, '剛跳出的視窗不會被連點關掉'); b.click(); } ok($('#dialog').hidden, '關閉說明');
  const small = [...document.querySelectorAll('button')].filter(b => b.offsetParent && (b.offsetHeight < 38 || b.offsetWidth < 40)).map(b => b.textContent); ok(!small.length, '按鈕夠大 ' + small); ok(document.documentElement.scrollWidth <= innerWidth, '沒有左右捲動');
  return R.join('\n');
})()
