// 在遊戲頁面的主控台貼上執行：模擬輸入法事件順序（不能取代真人用注音實測）。
(async () => {
  const i = document.getElementById('cmd'), D = GN.debug, R = [];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const key = (key, code, comp = false) => { const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, isComposing: comp }); Object.defineProperty(e, 'keyCode', { value: code }); i.dispatchEvent(e); return e; };
  const comp = (t, d) => i.dispatchEvent(new CompositionEvent(t, { data: d, bubbles: true }));
  const text = v => { i.value = v; i.dispatchEvent(new InputEvent('input', { bubbles: true })); };
  const n = () => D.log().filter(e => e.raw).length;
  const ok = (c, m) => R.push((c ? '通過 ' : '失敗 ') + m);
  D.E.restart(); await wait(600); key('Escape', 27); await wait(50);
  for (const mode of ['Chrome', 'Safari']) {
    let c0 = n(); key('ArrowRight', 39); ok(D.E.S.moving, mode + ' 空白時方向鍵走路');
    key('Process', 229); ok(!D.E.S.moving && D.paused(), mode + ' 第一個注音鍵就停下並暫停');
    comp('compositionstart', ''); text('ㄎㄢ'); key('ArrowDown', 229, true); ok(!D.E.S.moving, mode + ' 選字時方向鍵不走路');
    text('看櫃台');
    if (mode === 'Chrome') { key('Enter', 229, true); comp('compositionend', '看櫃台'); }
    else { comp('compositionend', '看櫃台'); key('Enter', 229, false); }
    ok(n() === c0 && i.value === '看櫃台', mode + ' 選字的 Enter 不送出');
    key('ArrowLeft', 37); ok(!D.E.S.moving, mode + ' 未送出時方向鍵不走路');
    key('Enter', 13); ok(n() === c0 + 1 && i.value === '', mode + ' 再按 Enter 才送出');
    await wait(600); key('Enter', 13); await wait(50);
    key('Process', 229); comp('compositionstart', ''); text('ㄎ'); text(''); comp('compositionend', ''); ok(!D.paused() || !document.hasFocus(), mode + ' 取消組字後恢復');
  }
  // 注音卡住：注音符號沒有組字就直接落進來（insertText）
  const insert = d => { key(d, 0); i.value += d; i.dispatchEvent(new InputEvent('input', { bubbles: true, data: d, inputType: 'insertText' })); };
  let c1 = n(), blurs = 0; const onb = () => blurs++; i.addEventListener('blur', onb);
  i.focus(); i.value = '開'; insert('ㄑ'); ok(blurs === 0 && document.activeElement === i, '按鍵事件中不搬焦點'); await wait(30); ok(i.value === '開', '卡住時清掉注音、保留國字'); ok(document.activeElement !== i, '確實放開輸入框');
  await wait(200); ok(document.activeElement === i, '重接後焦點回到輸入框');
  i.value = '打開ㄇㄣˊ'; key('Enter', 13); ok(n() === c1, '注音符號不會被當成指令送出'); await wait(200); ok(i.value === '打開', '保留已打好的國字'); i.value = '';
  key('Escape', 27); await wait(300); i.value = '說ㄟ，你好'; key('Enter', 13); ok(n() === c1 + 1, '故意打的 ㄟ 可以送出'); await wait(700); key('Escape', 27); key('Escape', 27); await wait(100);
  comp('compositionstart', ''); i.value = 'ㄑㄧ'; i.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'ㄑㄧ', inputType: 'insertCompositionText', isComposing: true })); ok(i.value === 'ㄑㄧ', '正常組字不受影響'); comp('compositionend', ''); i.value = '';
  // 指令記錄
  for (const c of ['看櫃台', '看店規']) { i.value = c; key('Enter', 13); await wait(700); key('Escape', 27); await wait(60); }
  key('Tab', 9); ok(i.value === '看店規', 'Tab 叫出上一句'); key('Tab', 9); ok(i.value === '看櫃台', '再按 Tab 更早一句'); key('ArrowDown', 40); ok(i.value === '看店規' && !D.E.S.moving, '框裡有字時下鍵往回');
  c1 = n(); i.value = '看店規第九條'; key('Enter', 13); ok(n() === c1 + 1 && D.log().filter(e => e.raw).at(-1).raw === '看店規第九條', '叫出後可修改再送出'); await wait(700); key('Escape', 27); await wait(60);
  key('ArrowRight', 39); ok(D.E.S.moving, '清空後方向鍵照常走路'); key('ArrowRight', 39);
  key('Tab', 9); ok(i.value === '看店規第九條', '走路後 Tab 從最近一句開始'); i.value = ''; i.dispatchEvent(new InputEvent('input', { bubbles: true })); text('走過去'); key('ArrowUp', 38); ok(i.value === '看店規第九條', '改字後上鍵給最近一句'); key('ArrowDown', 40); ok(i.value === '走過去', '草稿不遺失');
  i.value = '通報單'; key('Enter', 13); ok(document.activeElement === i, '開對話框時按鍵事件中不搬焦點'); await wait(500); ok(document.activeElement === document.getElementById('dialog'), '對話框取得焦點'); document.querySelector('#dialog [data-k]').click(); await wait(60); ok(document.activeElement === i, '關閉後焦點回來'); key('Escape', 27);
  return R.join('\n');
})()
