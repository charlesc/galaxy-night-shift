// 鍵盤、輸入法、訊息框、聲音、存檔與試玩紀錄。
(function () {
  const $ = id => document.getElementById(id);
  const input = $('cmd'), msg = $('msg'), screen = $('screen'), dlg = $('dialog');
  // 寫不進 localStorage 的鍵改放記憶體，關掉頁面就會消失
  const mem = {};
  const store = {
    get(k, d) { if (k in mem) return JSON.parse(mem[k]); try { return JSON.parse(localStorage.getItem('gns.' + k)) ?? d; } catch { return d; } },
    set(k, v) { const j = JSON.stringify(v); try { localStorage.setItem('gns.' + k, j); delete mem[k]; return true; } catch { mem[k] = j; return false; } }
  };

  // 觸控裝置：不自動叫出螢幕鍵盤，改用畫面上的方向鍵。網址加 #touch 可以在電腦上試。
  // hw：觸控裝置接了實體鍵盤，輸入方式就跟電腦一樣
  let touch = matchMedia('(pointer: coarse)').matches || location.hash === '#touch', hw = false, recalled = false, away = false;
  const soft = () => touch && !hw;

  // ── 聲音：單音方波 ──
  let ac = null, muted = store.get('muted', false);
  const TUNE = { chime: [[659, .13], [784, .13], [587, .26]], point: [[988, .06], [1319, .12]], laser: [[1800, .04], [1500, .04], [1200, .04], [900, .04], [600, .06], [0, .2], [330, .15], [262, .15], [196, .15], [131, .4]], door: [[300, .05], [340, .05], [380, .05]], step: [[160, .02]], die: [[330, .15], [262, .15], [196, .15], [131, .4]], boom: [[90, .08], [60, .1], [45, .3]], hum: [[120, .5]], cold: [[1200, .05], [900, .05], [1400, .1]], warn: [[440, .1], [0, .05], [440, .1]], click: [[700, .03]], win: [[523, .12], [659, .12], [784, .12], [659, .12], [1047, .4]] };
  function sfx(k) {
    onSfx(k);
    if (muted || !ac || !TUNE[k] || (touch && ac.state !== 'running')) return; // 來電或切到背景時不要積著，回來才一次播完
    let at = Math.max(ac.currentTime, sfx.next || 0);
    for (const [f, d] of TUNE[k]) { if (f) { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'square'; o.frequency.value = f; v.gain.value = .04; o.connect(v).connect(ac.destination); o.start(at); o.stop(at + d); } at += d; }
    sfx.next = at;
  }
  const wakeAudio = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch {} };

  // ── 試玩紀錄 ──
  const t0 = Date.now(); const session = Math.random().toString(36).slice(2, 8); let seq = 0, usedIme = false, compEnd = 0, lastId = null, savable = true;
  const readLog = () => store.get('log', []);
  // 每次都重讀再寫回，兩個分頁同時開也不會互相覆蓋
  const note = o => { const id = session + '-' + (++seq); savable = store.set('log', [...readLog(), { id, sec: +((Date.now() - t0) / 1000).toFixed(1), ...o }].slice(-3000)); if (o.raw) lastId = id; };

  // ── 遊戲與暫停狀態 ──
  let stuck = 0, stuckAt = -1e9, reviving = false;
  let modal = 'none'; // none｜msg｜dialog
  let composing = false, imeKeyAt = 0, shownAt = 0;
  const E = GN.Engine({ say: s => after(() => showMsg(s)), sfx, onDeath: (k, d) => { playFx('d_' + k, 1700); after(() => showDeath(k, d)); }, onWin: S => { playFx('finale', 6500); after(() => showWin(S)); }, onAct: n => { playFx(['', 'launch', 'busride', 'takeoff'][n], 5200); after(() => showAct(n)); }, onRoom: r => { note({ ev: 'room', room: r, score: E.S.score }); } });
  const art = GN.Art($('scene'));
  const typing = () => soft() ? recalled || document.activeElement === input : composing || input.value.trim() !== '' || performance.now() - imeKeyAt < 500 || performance.now() - stuckAt < 2500; // 注音卡住時玩家打不出字，先不讓時間走
  // ── 演出：播放時暫停遊戲，播完才顯示訊息 ──
  let fx = null, queue = [];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function playFx(k, ms, more) { fx = { k, p: 0, ms: calm ? 250 : ms, at: performance.now(), ...more }; }
  function onSfx(k) {
    if (k === 'boom') playFx('boom', 1500, { egg: E.S.mw !== 'drink' && lastMw === 'egg' });
    else if (k === 'cold') playFx('cold', 1700);
    else if (k === 'chime' && E.S.guard === 'challenge') playFx('door', 900);
  }
  let lastMw = null;
  const after = fn => { if (fx) queue.push(fn); else fn(); };
  function stepFx(now) {
    if (!fx) { lastMw = E.S.mw; return; }
    fx.p = Math.min(1, (now - fx.at) / fx.ms);
    if (fx.p < 1 || composing) return; // 正在選字時先不跳出視窗，否則會打斷輸入法
    const dead = E.S.dead; if (!dead) fx = null; // 死亡的最後一格留在通報單後面
    const q = queue; queue = []; q.forEach(f => f());
    if (q.length && modal === 'msg' && typing()) sticky = true;
  }
  const paused = () => !!fx || modal !== 'none' || typing() || document.hidden || (touch ? away : !document.hasFocus());

  let sticky = false, lastKeyAt = -1e9; // sticky：演出中先打了字，播完的訊息要留到按 Enter
  function showMsg(s) { if (modal === 'dialog') return; sticky = false; msg.textContent = s; $('msgbox').hidden = false; modal = 'msg'; shownAt = performance.now(); }
  function closeMsg() { if (modal === 'msg') { $('msgbox').hidden = true; modal = 'none'; } }
  // 按鍵事件還沒結束就搬動焦點，會讓 macOS 注音斷線（按鍵直接變成注音符號），所以一律等事件結束再搬
  const refocus = () => soft() || setTimeout(() => { if (!reviving && modal !== 'dialog' && document.activeElement !== input) input.focus({ preventScroll: true }); }, 0);
  const inert = on => { $('line').inert = on; document.querySelector('nav').inert = on; };
  // keep：玩家打到一半按了工具列，關閉後把字放回去
  let draft = '';
  function openDialog(html, onKey, keep) { if (touch) { html = html.replace(/(<button data-k="[^"]*">)(?:Enter|Esc|[12YN])　/g, '$1'); input.blur(); } if (modal !== 'dialog') draft = keep ? input.value : ''; closeMsg(); dlg.innerHTML = html; dlg.scrollTop = 0; const h = dlg.querySelector('h2'); h.id = 'dlgtitle'; dlg.hidden = false; modal = 'dialog'; setTimeout(() => { if (modal !== 'dialog') return; inert(true); if (!dlg.contains(document.activeElement)) dlg.focus({ preventScroll: true }); }, 0); dlg.onKey = onKey; shownAt = performance.now(); clearInput(); composing = false; imeKeyAt = 0; }
  function closeDialog() { dlg.hidden = true; dlg.onKey = null; modal = 'none'; inert(false); if (draft) input.value = draft; draft = ''; refocus(); }
  function clearInput() { if (input.value) input.value = ''; }
  const focus = () => { if (soft() || modal === 'dialog') return; if (!(document.activeElement && document.activeElement.tagName === 'TEXTAREA')) input.focus({ preventScroll: true }); };

  function showDeath(k, [title, how, boss]) {
    const got = store.get('deaths', {}); got[k] = (got[k] || 0) + 1; store.set('deaths', got); note({ ev: 'death', kind: k });
    openDialog(`<h2>職災通報單</h2><p class="case">第 ${Object.keys(got).length} 種，共 ${Object.keys(E.DEATHS).length} 種</p><dl><dt>當事人</dt><dd>賴大業（大夜班）</dd><dt>事由</dt><dd>${title}</dd><dt>經過</dt><dd>${how}</dd></dl><p class="boss">${boss}</p>
      <div class="btns"><button data-k="1">1　退回犯錯前</button><button data-k="2">2　重來這一景</button></div>`,
      key => { if (key === '1' || key === 'Enter') { E.undo('cmd'); fx = null; closeDialog(); } else if (key === '2') { E.undo('scene'); fx = null; closeDialog(); if (E.S.room === 'store') intro(); else showMsg(E.scene()); } }, true);
  }
  const deathsGot = () => Object.keys(store.get('deaths', {})).length, tally = () => `<p class="score">得分 ${E.S.score}／${E.MAX}　職災通報單 ${deathsGot()}／${Object.keys(E.DEATHS).length}</p>`;
  const NUM = '零一二三四';
  // 幕間：回顧上一幕，按 Enter 進下一幕
  const ACT_END = {
    1: S => `<p>逃生艙飛出鹿港七號。整座太空站被包上氣泡紙，貼上「急件」，拖在母艦後面。</p><p>店長來電：「賠償金四百三十億，分三萬年扣。包裹追回來就一筆勾銷。」</p><p>${S.inv.waybill ? '你口袋裡有託運單和剛收的 49 元。' : '你口袋裡有剛收的 49 元。託運單還在店裡，但你記得收件人姓賴。'}艙內語音說：「即將抵達：退貨星。本星恕不退貨。」${S.punched ? '' : '<br>你忘了打卡。店規第九條：今晚視為自願奉獻。'}</p>`,
    2: () => '<p>接駁車離開退貨星。小退站在窗邊揮手，一直揮到看不見為止。它終於學會了下一句話：「歡迎再來。」</p><p>司機把演歌轉大聲：「夜市喔？那邊什麼都換得到。船也換得到。」</p>',
    3: () => '<p>餐車噴著瓦斯火焰衝出夜市，鍋鏟在後面叮叮噹噹。</p><p>前方，母艦白得像剛拆封的冰箱。它後面拖著一座包滿氣泡紙的太空站。你認得那個招牌，燈還亮著。</p><p>你忽然有點擔心，沒有人補飲料。</p>'
  };
  function showAct(n) {
    note({ ev: 'act', act: n, score: E.S.score, sec: Math.round(E.S.time || 0) });
    openDialog(`<h2>第${NUM[n]}幕　${GN.ACT_NAMES[n]}　完</h2>${ACT_END[n](E.S)}${tally()}<div class="btns"><button data-k="Enter">Enter　第${NUM[n + 1]}幕　${GN.ACT_NAMES[n + 1]}</button></div>`,
      key => { if (key === 'Enter') { closeDialog(); showMsg(GN.ROOMS[E.S.room].enter); } });
  }
  function showWin(S) {
    note({ ev: 'win', score: S.score, sec: Math.round(S.time || 0) });
    openDialog(`<h2>銀河大夜班　全劇終</h2><p>三十年後的你拆開包裹，按下「退貨」鈕。被偷走的時間，全部寄回原來的星球。馬上到這輩子第一次遲到。你告訴他，店裡缺一個大夜班。</p>
      <p>老先生走進裂縫前回頭：「證件照不要重拍。以後用得到。」</p>
      <p>鹿港七號的時間也退回來了。${S.punched ? '你打過的卡也是。' : ''}你站在櫃台後面，凌晨三點十七分，離下班還有兩小時四十三分鐘。</p><p>叮咚。門開了。你抬起頭。</p>${tally()}
      <div class="btns"><button data-k="y">Y　歡迎光臨</button><button data-k="n">N　看試玩紀錄</button></div>`,
      key => { if (key === 'y') { closeDialog(); E.restart(); intro(); } else if (key === 'n') showLog('謝謝你玩到最後。可以把下面的紀錄複製給作者。'); });
  }
  function intro(more = '') {
    showMsg('鹿港七號太空站，凌晨三點十七分。\n你是超商大夜班店員賴大業。永不遲物流攻進太空站時，你正在冷藏庫補飲料，沒有人發現你。\n（砰！）門外的警衛朝正在煮咖啡的咖啡機開了一槍：「熱源確認。已消除。」\n你得從右後方的自動門出去。' + more);
  }
  function showHelp() {
    openDialog(touch ? `<h2>操作說明</h2><ul><li>方向鍵：按住就走，放開就停。輕點一下會一直走，再點一次停下。</li><li>點「＞」那一行叫出鍵盤，打中文後按「送出」。例如「看四周」「拿茶葉蛋」「跟店長聊包裹」。打字時遊戲會暫停。</li><li>「看四周」「物品」「提示」可以直接點。「上一句」會叫出之前的指令，再點就更早一句，改好再送出。卡住了就點「提示」。</li><li>也可以打「存檔」「讀檔」「復原」「重新開始」。</li><li>遊戲理解錯了，就打「你誤會了」，會記進試玩紀錄。</li></ul><div class="btns"><button data-k="Enter">Enter　回到遊戲</button></div>` : `<h2>操作說明</h2><ul><li>方向鍵：按一下開始走，再按一次同方向停下。</li><li>叫出之前的指令：按 Tab（或 F3），再按就更早一句。框裡有字時，也可以按上下鍵切換。改好再按 Enter。</li><li>注音如果打不出國字，遊戲會自動重新連接輸入法；還是不行，就切到英文再切回來。</li><li>直接打中文，按 Enter 送出。例如「看四周」「拿茶葉蛋」「跟店長聊包裹」。</li><li>打字時遊戲會暫停；按 Esc 清空就繼續。只用鍵盤時，按 Shift+Tab 可以走到下方按鈕。</li><li>卡住了就打「提示」。也可以打「物品」「存檔」「讀檔」「復原」「重新開始」。</li><li>遊戲理解錯了，就打「你誤會了」，會記進試玩紀錄。</li></ul><div class="btns"><button data-k="Enter">Enter　回到遊戲</button></div>`,
      key => { if (key === 'Enter' || key === 'Escape') closeDialog(); }, true);
  }
  function showReports(more = '') {
    const got = store.get('deaths', {});
    openDialog(`<h2>職災通報單收藏</h2><ul>${Object.entries(E.DEATHS).map(([k, d]) => `<li>${got[k] ? `${d[0]}（${got[k]} 次）` : '尚未發生'}</li>`).join('')}</ul><p id="repmore"></p><div class="btns"><button data-k="Enter">Enter　回到遊戲</button></div>`, key => { if (key === 'Enter' || key === 'Escape') closeDialog(); }, true);
    $('repmore').textContent = more;
  }
  function stats() {
    const c = readLog().filter(e => e.raw), bad = c.filter(e => ['unknown', 'unknownNoun'].includes(e.status)), wrong = c.filter(e => e.mark === '理解錯'), early = c.filter(e => e.mark === '誤送出');
    const ask = c.filter(e => ['extra', 'twoVerbs', 'noun', 'sysConfirm', 'question'].includes(e.status));
    return `指令 ${c.length} 句｜看不懂 ${bad.length}｜反問 ${ask.length}｜標記理解錯 ${wrong.length}｜標記誤送出 ${early.length}`;
  }
  const exportText = () => [`銀河大夜班 試玩紀錄`, `瀏覽器：${navigator.userAgent}`, stats(), ...readLog().map(e => JSON.stringify(e))].join('\n');
  function showLog(lead) {
    const over = E.S.won;
    openDialog(`<h2>試玩紀錄</h2><p>${lead || '只存在這台瀏覽器，不會自動傳出去。'}${savable ? '' : '這個瀏覽器無法保存紀錄，請在關閉頁面前複製。'}</p><p class="stats"></p><textarea id="logtext" readonly aria-label="試玩紀錄內容"></textarea><div class="btns"><button id="copylog">複製全部紀錄</button><button id="clearlog">清除紀錄</button><button data-k="Escape">${over ? 'Esc　再玩一次' : 'Esc　回到遊戲'}</button></div>`,
      key => { if (key === 'Escape') { closeDialog(); if (over) { E.restart(); intro(); } } }, true);
    dlg.querySelector('.stats').textContent = stats(); const ta = $('logtext'); ta.value = exportText();
    $('copylog').onclick = async () => { try { await navigator.clipboard.writeText(ta.value); $('copylog').textContent = '已複製'; } catch { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); let ok = false; try { ok = touch && document.execCommand('copy'); } catch {} $('copylog').textContent = ok ? '已複製' : touch ? '請長按文字來複製' : '請按 ⌘C 或 Ctrl+C'; } };
    let sure = false;
    $('clearlog').onclick = () => { if (!sure) { sure = true; $('clearlog').textContent = '再按一次就清除'; return; } store.set('log', []); lastId = null; ta.value = exportText(); dlg.querySelector('.stats').textContent = stats(); $('clearlog').textContent = '已清除'; };
  }
  function markLast(kind, more = '') { const all = readLog(), e = lastId && all.find(x => x.id === lastId); if (!e) return showMsg('還沒有可以標記的句子。'); e.mark = kind; store.set('log', all); showMsg(`已把「${e.raw}」記成「${kind}」。謝謝，這對調整指令很有用。${more}`); }

  // ── 指令記錄 ──
  let hist = store.get('hist', []), hi = hist.length, unsent = '';
  function remember(v) { if (hist[hist.length - 1] !== v) hist = [...hist, v].slice(-50); store.set('hist', hist); hi = hist.length; unsent = ''; }
  function recall(d) {
    if (composing || modal === 'dialog' || fx) return;
    if (!hist.length) return showMsg('還沒有打過指令。');
    if (hi >= hist.length) unsent = input.value;
    hi = Math.max(0, Math.min(hist.length, hi + d));
    const v = hi >= hist.length ? unsent : hist[hi];
    input.value = v; if (!soft()) input.setSelectionRange(v.length, v.length); if (v) beginTyping(); refocus();
  }

  // ── 注音卡住時自動重接：注音符號不經過組字就直接落進輸入框，表示輸入法和輸入框斷線了 ──
  const RAW = /[\u3105-\u312F\u31A0-\u31BF]/, RAWS = /[\u3105-\u312F\u31A0-\u31BF\u02CA\u02C7\u02CB\u02D9]/g;
  // 整句看起來是沒組成的注音才擋；「ㄟ，你好」「ㄏㄏ」是玩家故意打的
  const isRaw = w => rawness(w.replace(/([\u3105-\u312F])\1+/g, ''));
  const rawness = v => (/[\u02CA\u02C7\u02CB\u02D9]/.test(v) || /[\u3105-\u312F\u31A0-\u31BF]{2}/.test(v) || (RAW.test(v) && !v.replace(RAWS, '').trim()));
  // 等按鍵事件結束，再放開輸入框 80 毫秒、重新取得焦點，讓系統重建輸入法連線
  function reviveIme() {
    if (touch || reviving) return; reviving = true;
    stuck++; stuckAt = performance.now(); if (stuck === 1 || stuck % 5 === 0) note({ ev: 'imeStuck', n: stuck });
    setTimeout(() => {
      const keep = input.value.replace(RAWS, ''); composing = false; imeKeyAt = 0; input.blur(); input.value = keep;
      setTimeout(() => { reviving = false; if (modal !== 'dialog') input.focus({ preventScroll: true }); }, 80);
    }, 0);
  }

  function submit(raw, chip) {
    if (/^(重複|重複上一句|重複上一個指令|再做一次|again|g)$/i.test(raw) && hist.length) raw = hist[hist.length - 1];
    if (!chip) remember(raw); // 常用指令鈕不佔「上一句」
    const gap = compEnd ? Math.round(performance.now() - compEnd) : null;
    const pos = [Math.round(E.S.x), Math.round(E.S.y)], ctx = E.S.guard, wasPending = !!E.pending;
    const { parse: p, reply, sys } = E.command(raw);
    if (sys === 'misread') { usedIme = false; compEnd = 0; note({ ev: 'misread', text: raw }); return markLast('理解錯', p.target || p.unk || p.rest ? '\n剛才想做的事還沒做，請再打一次。' : ''); }
    const roles = {}; for (const k of ['target', 'tool', 'dest', 'source', 'person', 'topic', 'quote', 'unk', 'rest']) if (p[k]) roles[k] = p[k];
    note({ raw, status: p.status, act: p.act || undefined, ...roles, reply: (sys ? '〔系統〕' + sys : reply).slice(0, 60), pos, ctx, answering: wasPending || undefined, ime: usedIme || undefined, enterGapMs: usedIme ? gap : undefined });
    usedIme = false; compEnd = 0;
    if (!sys) return;
    const more = reply ? '\n' + reply : '';
    if (sys === 'save') showMsg((E.S.mwT ? '微波爐正在倒數，先離開它再存檔。' : store.set('save', E.dump()) ? '進度已存檔。只存在這台瀏覽器裡。' : '這個瀏覽器不允許存檔，進度只會留到關閉頁面為止。') + more);
    if (sys === 'load') { const j = store.get('save', null); let m = '還沒有存檔。'; if (j) try { E.load(j); m = '已讀檔。'; } catch { m = '這份存檔不能用了。'; } showMsg(m + more); }
    if (sys === 'undo') showMsg((E.undo('cmd') ? '已退回上一個動作之前。' : '沒有可以退回的動作。') + more);
    if (sys === 'restart') { E.restart(true); intro(more); }
    if (sys === 'reports') showReports(reply);
  }

  // ── 輸入：輸入框永遠保持焦點，組字中的按鍵一律交給輸入法 ──
  const scroll = (el, key) => {
    const d = { ArrowDown: 40, ArrowUp: -40, PageDown: el.clientHeight * .9, PageUp: -el.clientHeight * .9, End: 1e6, Home: -1e6 }[key];
    if (!d || el.scrollHeight <= el.clientHeight + 2) return false;
    const was = el.scrollTop; el.scrollTop += d; return el.scrollTop !== was;
  };
  const DIR = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
  input.addEventListener('compositionstart', () => { composing = true; usedIme = true; beginTyping(); });
  input.addEventListener('compositionend', () => { composing = false; imeKeyAt = 0; compEnd = performance.now(); });
  input.addEventListener('input', e => {
    imeKeyAt = 0; hi = hist.length; if (input.value && (!soft() || document.activeElement === input)) beginTyping(); // 自己改過的字算新草稿
    if (!touch && !composing && !e.isComposing && e.inputType === 'insertText' && e.data && RAW.test(e.data) && performance.now() - lastKeyAt < 120) reviveIme(); // 剛按過鍵才算，貼上和語音輸入不算
    else if (/[\u4e00-\u9fff]/.test(e.data || '')) stuck = 0;
  });
  function beginTyping() { E.stop(); if (!sticky) closeMsg(); }
  window.addEventListener('keydown', e => {
    if (touch && !hw && document.activeElement !== input && modal !== 'dialog' && !e.target.closest('button,textarea')) hw = true; // 螢幕鍵盤只會送到輸入框，其他地方收到的按鍵都來自實體鍵盤
    const idle = performance.now() - lastKeyAt; lastKeyAt = performance.now();
    wakeAudio();
    if (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ' || (e.key === 'Tab' && modal !== 'dialog'))) return;
    if (e.target.tagName === 'TEXTAREA' && e.key !== 'Escape' && e.key !== 'Tab') return;
    if (modal === 'dialog') {
      if (e.key === 'Tab') { // 焦點留在對話框裡
        const f = [...dlg.querySelectorAll('button,textarea')], i = f.indexOf(document.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (scroll(dlg, e.key)) { e.preventDefault(); return; }
      e.preventDefault();
      if (performance.now() - shownAt < 350 || e.repeat || (E.S.dead && idle < 600)) return; // 連續打字中不當成選項
      // 用鍵位判斷，注音或拼音模式下按 1、2、Y、N 也有效
      const k = /^(Digit|Numpad)\d$/.test(e.code) ? e.code.slice(-1) : /^Key/.test(e.code) ? e.code[3].toLowerCase() : e.code === 'NumpadEnter' ? 'Enter' : e.key;
      if (dlg.onKey) dlg.onKey(k);
      return;
    }
    const arrow = DIR[e.key];
    // Safari 會在 compositionend 之後才送出選字用的 Enter，此時 isComposing 已是 false，但 keyCode 仍是 229
    if (e.isComposing || composing || (e.keyCode === 229 && !(arrow && !input.value))) {
      if (!composing && !input.value && e.key !== 'Enter' && e.key !== 'Escape') { imeKeyAt = performance.now(); beginTyping(); }
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if ((e.key === 'Tab' && !e.shiftKey && e.target === input) || e.key === 'F3') { e.preventDefault(); recall(-1); return; }
    if (fx) { if (e.key === 'Enter' || arrow || e.key === ' ' || e.key === 'Escape') e.preventDefault(); return; } // 演出中先不收指令，字照樣可以打
    if (e.key === 'Enter') {
      e.preventDefault(); if (e.repeat) return;
      if (soft() && e.target === input) { send(); return; }
      if (modal === 'msg' && input.value.trim()) { if (performance.now() - shownAt > 250) closeMsg(); return; } // 半句話還在，只關訊息
      const v = input.value.trim();
      if (v && isRaw(v)) { note({ ev: 'rawBopomofo', text: v }); reviveIme(); showMsg(touch ? '這些是注音符號，還沒變成國字，所以我沒有送出。\n請選好字，再按「送出」。' : '這些是注音符號，還沒變成國字，所以我沒有送出。\n輸入法正在重新連接，請再打一次。\n如果還是一樣，請先切到英文輸入，再切回注音。'); }
      else if (v) { clearInput(); submit(v); } else { clearInput(); if (performance.now() - shownAt > 250) closeMsg(); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); clearInput(); hi = hist.length; unsent = ''; usedIme = false; compEnd = 0; closeMsg(); return; }
    if (e.key === ' ' && !input.value.trim()) { e.preventDefault(); clearInput(); hi = hist.length; if (!e.repeat && performance.now() - shownAt > 250) closeMsg(); return; }
    if (arrow) {
      if (input.value.trim()) { if (arrow === 'up' || arrow === 'down') { e.preventDefault(); recall(arrow === 'up' ? -1 : 1); } return; } // 有字時左右移動游標、上下換指令，角色不動
      e.preventDefault(); clearInput(); hi = hist.length; unsent = '';
      if (modal === 'msg' && scroll($('msgbox'), e.key)) return;
      if (e.repeat) return;
      if (modal === 'msg') { if (performance.now() - shownAt < 500) return; closeMsg(); }
      E.key(arrow); return;
    }
    if (e.key.length === 1 && document.activeElement !== input) { e.preventDefault(); refocus(); } // 這一鍵只用來回到輸入框
  }, true);
  // 對話框開著時不讓字跑進輸入框
  input.addEventListener('beforeinput', e => { if (modal === 'dialog') e.preventDefault(); });
  input.addEventListener('blur', () => setTimeout(() => { if (!reviving && document.hasFocus() && document.activeElement === document.body) focus(); }, 0));
  let hadFocus = document.hasFocus(); setInterval(() => { hadFocus = document.hasFocus(); }, 200);
  document.addEventListener('pointerdown', e => { wakeAudio(); away = false; if (soft()) { if (!e.target.closest('#line,#touch,#dialog')) { recalled = false; input.blur(); } return; } const first = !hadFocus; const box = $('msgbox'); if (!e.target.closest('button,textarea,input')) { if (!e.target.closest('#msgbox,#dialog')) e.preventDefault(); focus(); if (first || (e.target.closest('#msgbox') && box.scrollHeight > box.clientHeight + 2)) return; if (modal === 'msg' && e.target.closest('#screen')) closeMsg(); } });
  dlg.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && dlg.onKey && !(touch && e.detail && performance.now() - shownAt < 600)) dlg.onKey(b.dataset.k); }); // 連點時不誤關剛跳出的視窗
  window.addEventListener('focus', () => { if (document.activeElement?.tagName !== 'BUTTON') focus(); });
  const tool = (id, fn) => { $(id).addEventListener('mousedown', e => e.preventDefault()); $(id).addEventListener('click', () => { if (modal === 'dialog' || fx) return; if (composing) { input.blur(); setTimeout(() => { fn(); refocus(); }, 60); return; } fn(); if (modal !== 'dialog') refocus(); }); };
  // ── 觸控：方向鍵、送出鍵、常用指令 ──
  // 選字到一半就離開輸入框：先收鍵盤，等輸入法把字定下來再做事
  function leaveInput(fn) { const was = composing; input.blur(); if (!was) return fn(false); setTimeout(() => { composing = false; imeKeyAt = 0; fn(true); }, 60); }
  let sentAt = -1e9;
  const pinyin = v => /[a-z]{2}|[a-z][ '][a-z]/i.test(v), tip = s => { $('tip').textContent = s || ''; $('tip').hidden = !s; };
  function send() {
    // 還沒選字：不收鍵盤，候選字才會留著（iPhone 一收鍵盤，注音就變成不能選的文字）
    if (composing && !fx && modal !== 'dialog' && (isRaw(input.value) || RAW.test(input.value) || pinyin(input.value))) return tip('還沒選字。請先點鍵盤上方的候選字，再按「送出」。');
    if (fx || modal === 'dialog' || performance.now() - sentAt < 200) return;
    sentAt = performance.now(); recalled = false;
    leaveInput(was => {
      if (fx || modal === 'dialog') return;
      const v = input.value.trim(); if (!v) return void (performance.now() - shownAt > 250 && closeMsg());
      if (isRaw(v)) { note({ ev: 'rawBopomofo', text: v }); input.value = input.value.replace(RAWS, ''); return showMsg('這些是注音符號，沒有變成國字，所以我沒有送出。\n請再打一次，並點鍵盤上方的候選字。'); }
      if (was && pinyin(v)) return showMsg('這些是拼音，沒有變成國字，所以我沒有送出。\n請再打一次，並點鍵盤上方的候選字。');
      closeMsg(); clearInput(); submit(v);
    });
  }
  const chips = [...$('chips').querySelectorAll('[data-cmd]')], usual = chips.map(b => b.dataset.cmd); let asking = false;
  // 反問時，前兩顆原地換成「是」「不是」，按鈕不會移位
  function showAsk(on) { if (on === asking) return; asking = on; ['是', '不是'].forEach((w, i) => { chips[i].textContent = chips[i].dataset.cmd = on ? w : usual[i]; chips[i].classList.toggle('ask', on); }); }
  let release = () => {};
  function enableTouch() {
    touch = true; document.documentElement.classList.add('touch');
    $('touch').hidden = $('send').hidden = false; $('more').textContent = '點一下繼續'; $('b-prev').hidden = $('b-touch').hidden = true;
    input.placeholder = '點這裡打字';
    document.addEventListener('click', wakeAudio, true); // iOS 要等手指放開才准出聲音
    input.addEventListener('focus', () => { recalled = false; if (soft()) E.stop(); });
    input.addEventListener('blur', () => { leftAt = performance.now(); setTimeout(fit, 900); setTimeout(() => { if (document.activeElement !== input) { composing = false; imeKeyAt = 0; tip(); if (isRaw(input.value)) input.value = input.value.replace(RAWS, ''); } }, 80); // 離開後注音就不能再選字，留著也沒用
      setTimeout(() => { if (soft() && document.activeElement !== input) scrollTo(0, 0); }, 300); }); // 鍵盤把頁面往上推，收起後回到原位
    input.addEventListener('beforeinput', e => { if (e.inputType === 'insertLineBreak' && soft()) { e.preventDefault(); if (!e.isComposing) send(); } }); // 有些 Android 鍵盤的送出鍵不送 Enter
    input.addEventListener('input', () => tip()); input.addEventListener('compositionend', () => tip());
    $('send').addEventListener('pointerdown', e => e.preventDefault());
    $('send').addEventListener('click', e => { e.preventDefault(); send(); });
    screen.addEventListener('click', e => { if (modal === 'msg' && !e.target.closest('#line') && performance.now() - shownAt > 250) closeMsg(); });
    // 翻到最早一句再點，就回到原本打的字
    $('t-prev').addEventListener('click', () => leaveInput(() => { recall(hi === 0 ? hist.length : -1); recalled = input.value !== ''; }));
    $('chips').addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (!b || fx || modal === 'dialog' || (modal === 'msg' && performance.now() - shownAt < 350)) return; const cmd = b.dataset.cmd; recalled = false; leaveInput(() => { closeMsg(); submit(cmd, true); }); });
    // 收起鍵盤但焦點還在輸入框時，讓遊戲繼續
    const vv = window.visualViewport; let low = false;
    if (vv) vv.addEventListener('resize', () => { if (document.activeElement !== input) { low = false; return; } if (vv.height < fitH * .8) low = true; else if (low && vv.height > fitH * .9) { low = false; if (!composing) input.blur(); } });

    // 按住就走、放開就停；輕點則一直走，再點一次停下。手指滑到別的方向就轉向，新按下的手指優先
    const pad = $('pad'), TAP = 180; let id = null, held = null, at = 0, was = false;
    const lit = d => pad.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.dir === d));
    const where = e => { const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; return Math.hypot(x, y) < .12 ? null : Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down'; };
    const still = () => E.S.f.seat || GN.ROOMS[E.S.room]?.key; // 隧道和逃生艙裡，按一下就算一個動作
    const press = d => {
      if (fx || modal === 'dialog') return false; recalled = false; if (composing) { composing = false; imeKeyAt = 0; } input.blur();
      if (modal === 'msg') {
        const box = $('msgbox'); if (performance.now() - shownAt < 500) return false;
        if (box.scrollTop + box.clientHeight < box.scrollHeight - 2) { box.scrollTop += box.clientHeight * .8; return false; }
        closeMsg(); if (still()) return false; // 這一下只關訊息，不算動
      }
      was = E.S.moving && E.S.dir === d; if (!was) E.key(d); return true;
    };
    pad.addEventListener('pointerdown', e => { const d = where(e); if (!d) return; e.preventDefault(); wakeAudio(); lit(d); id = e.pointerId; held = press(d) ? d : null; at = performance.now(); });
    pad.addEventListener('pointermove', e => { if (e.pointerId !== id || !held) return; const d = where(e); if (!d || d === held || modal !== 'none' || fx || still()) return; held = d; lit(d); at = -1e9; was = false; if (!(E.S.moving && E.S.dir === d)) E.key(d); });
    const up = e => { if (e.pointerId !== id) return; if (held && (was || performance.now() - at > TAP)) E.stop(); release(); };
    release = () => { lit(null); id = held = null; };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', e => { if (e.pointerId === id) { E.stop(); release(); } });
    pad.addEventListener('click', e => { const b = e.target.closest('[data-dir]'); if (b && e.detail === 0 && press(b.dataset.dir) && was) E.stop(); }); // 螢幕報讀器
    pad.addEventListener('contextmenu', e => e.preventDefault());
    // 來電、切換 App、拉下通知欄：停下並暫停，點一下再繼續
    const leave = () => { E.stop(); release(); away = true; };
    window.addEventListener('blur', leave); window.addEventListener('focus', () => { away = false; }); document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
  }
  tool('b-prev', () => recall(-1));
  tool('b-help', showHelp); tool('b-wrong', () => markLast('理解錯')); tool('b-early', () => markLast('誤送出')); tool('b-log', () => showLog()); tool('b-reports', () => showReports());
  const mute = () => { $('b-sound').textContent = muted ? '聲音：關' : '聲音：開'; }; tool('b-sound', () => { muted = !muted; store.set('muted', muted); mute(); }); mute();

  // ── 畫面 ──
  let fitW = 0, fitH = innerHeight, leftAt = -1e9;
  function fit() {
    const dpr = window.devicePixelRatio || 1, wide = touch && innerWidth > innerHeight;
    if (touch && innerWidth === fitW && (document.activeElement === input || performance.now() - leftAt < 800)) return; // 鍵盤跳出來或正在收起時，量到的高度不準
    fitW = innerWidth; fitH = innerHeight;
    document.documentElement.classList.toggle('wide', wide); document.documentElement.classList.toggle('compact', touch && !wide && innerHeight <= 680);
    const w = $('stage').clientWidth - (wide ? 236 : 0), h = touch ? innerHeight - (wide ? 28 : 330) : window.innerHeight - $('stage').getBoundingClientRect().top - window.scrollY - 64;
    let k = Math.min(w / 320, h / 212); k = Math.max(.9, touch ? k : Math.floor(k * dpr) / dpr); // 手機寬度有限，用滿整個畫面
    screen.style.setProperty('--k', k);
    // 像素字型只在 12 個實體像素的整數倍才清楚
    const snap = px => Math.max(1, Math.round(px * dpr / 12)) * 12 / dpr;
    let fs = snap(8.6 * k); while (fs < 15) fs += 12 / dpr;
    let ui = snap(16); while (ui < 15) ui += 12 / dpr;
    document.documentElement.style.setProperty('--fs', fs + 'px'); document.documentElement.style.setProperty('--ui', ui + 'px'); document.documentElement.style.setProperty('--h1', ui + 12 / dpr + 'px');
  }
  window.addEventListener('resize', fit); window.addEventListener('load', fit);
  if (touch) enableTouch(); else if (navigator.maxTouchPoints > 0) $('b-touch').hidden = false;
  $('b-touch').addEventListener('click', () => { enableTouch(); fit(); });
  fit();
  let last = performance.now(), shown = '';
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    stepFx(now);
    if (!paused()) E.tick(dt);
    art.draw(E.S, now / 1000, fx && calm ? { ...fx, p: 1 } : fx); // 減少動態：只顯示結束的畫面
    $('score').textContent = `${E.S.room === 'store' ? '超商' : GN.ROOMS[E.S.room].name}　${E.S.score}／${E.MAX} 分`; if (shown !== E.S.room) { shown = E.S.room; $('actname').textContent = `第${NUM[E.act()]}幕　${GN.ACT_NAMES[E.act()]}`; $('scene').setAttribute('aria-label', shown === 'store' ? '停電的太空站超商，中間是櫃台，右後方是自動門' : GN.ROOMS[shown].enter); }
    if (touch) showAsk(!!(E.pending && E.pending.confirm));
    const st = (touch ? away : !document.hasFocus()) ? '點一下畫面繼續' : performance.now() - stuckAt < 6000 ? (stuck > 2 ? '注音卡住了：請切到英文再切回來' : '輸入法已重新連接，請再打一次') : modal !== 'none' || fx ? '' : typing() ? (soft() ? '打字中，點畫面繼續' : '打字中，遊戲暫停') : paused() ? '點一下畫面繼續' : E.S.f.hot > 0 ? `嘴巴著火 ${Math.ceil(E.S.f.hot)} 秒` : E.S.room === 'scan' ? '掃描中，不要動' : E.S.mwT ? `微波爐 ${Math.ceil(E.S.mwT)} 秒` : E.S.room === 'store' && E.S.cold > 0 && E.S.guard === 'post' ? '體溫偏低' : '';
    if ($('state').textContent !== st) $('state').textContent = st;
    requestAnimationFrame(frame);
  }
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ save: E.dump() }));
  const start = d => { if (d && d.save) try { E.load(d.save); if (!E.S.dead && !E.S.won) { focus(); requestAnimationFrame(frame); return; } E.restart(); } catch {} intro(); focus(); requestAnimationFrame(frame); };
  GN.debug = { E, art, playFx, get fx() { return fx; }, set fx(v) { fx = v; }, log: readLog, paused };
  hot?.ready ? hot.ready(start) : start(hot?.data);
})();
