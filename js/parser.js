// 中文指令辨識：正規化 → 詞庫長詞優先 → 依句型填入角色。填不進去就反問，不猜。
// 回傳 {status, act, target, tool, dest, source, person, topic, quote, unk, rest}
// status：ok｜neg｜question｜noun｜verbOnly 由遊戲判斷｜extra｜twoVerbs｜unknownNoun｜unknown｜yes｜no
(function () {
  const VARIANT = {};
  ('臺台檯台枱台裏裡着著启啟啓啟门門开開关關机機热熱鸡雞柜櫃炉爐员員单單规規应應饮飲锅鍋卫衛动動后後说說话話问問对對给給从從进進丢丟读讀叶葉欢歡临臨监監视視里裡来來个個这這过過帮幫离離躲躲库庫' +
   '检檢查查时時钟鐘货貨架架电電长長广廣气氣聼聽听聽贩販妳你汽氣')
    .match(/../gu).forEach(p => { VARIANT[p[0]] = p[1]; });
  const normalize = s => [...s.normalize('NFKC').toLowerCase().replace(/\s+/g, '')].map(c => VARIANT[c] || c).join('');

  const dict = new Map(); let maxLen = 1;
  const add = (list, tok) => list.split(' ').forEach(w => {
    w = normalize(w); if (!w) return;
    if (!dict.has(w)) dict.set(w, { ...tok, w });
    maxLen = Math.max(maxLen, w.length);
  });
  for (const id in GN.NOUNS) add(GN.NOUNS[id], { k: 'N', id });
  for (const id in GN.VERBS) add(GN.VERBS[id], { k: 'V', id });
  for (const id in GN.WEAK) add(GN.WEAK[id], { k: 'V', id, weak: true });
  for (const k in GN.FUNC) add(GN.FUNC[k], { k });

  function tokenize(s) {
    const out = []; let i = 0;
    while (i < s.length) {
      let hit = null;
      for (let n = Math.min(maxLen, s.length - i); n > 0 && !hit; n--) hit = dict.get(s.slice(i, i + n));
      if (hit) { out.push({ ...hit, at: i }); i += hit.w.length; continue; }
      const last = out[out.length - 1];
      if (last && last.k === 'U') last.w += s[i]; else out.push({ k: 'U', w: s[i], at: i });
      i++;
    }
    return out;
  }

  const PERSON = new Set(['guard', 'manager', 'self', 'coworker', 'cart', 'robot', 'auntie', 'vendor', 'dealer', 'ceo', 'oldme', 'worm']);
  const nounAlt = [...dict].filter(([, t]) => t.k === 'N' && PERSON.has(t.id)).map(([w]) => w)
    .concat('他', '她', '它', '牠', '祂').sort((a, b) => b.length - a.length).join('|');
  const LEAD = '(?:請|我要|我想|我|大聲地?|小聲地?|有禮貌地?|禮貌地?|趕快|快|先|再|就|馬上|繼續|試著)*';
  const SPEECH = new RegExp(`^${LEAD}(?:(?:跟|對著?|向|和|朝著?)(${nounAlt}|大家|所有人|全站|客人們?|麥克風))?${LEAD}(?:(?:說出|說|講|大喊|喊出|喊|回答|回應|唸出|大叫|叫道)(${nounAlt})?|(?:告訴|回答|回)(${nounAlt}))(?:一聲|一下|一句|出)?[:「『"'“,，]*(.+?)[」』"'”!！。]*$`);
  const GREET = /歡迎(光|來|蒞|$|您|你|[!！,，。])/;

  function speech(s, raw) {
    // 「歡迎」前面有否定或疑問，就不是在招呼客人
    const w0 = s.indexOf('歡迎');
    if (w0 >= 0) {
      const before = s.slice(0, w0).replace(/對不起|不好意思/g, '').split(/[，,。!?；;]/).pop();
      if (/不|別|拒絕|勿|沒|休想|懶得/.test(before)) return { status: 'neg' };
      if (/為什麼|為何|怎麼|是不是|該不該|什麼時候/.test(before) || (/說|喊|講/.test(before) && /嗎[?]?$/.test(s))) return { status: 'question' };
    }
    if (/^(我|店員|到底|現在)*(該|要|應該|可以|能)*(怎麼)?(說|講|回答|回|喊)(什麼|啥)/.test(s) || /^(我要?)?(什麼是|說出?|講出?|喊)?(標準話術|店員話術|話術)(是什麼|是啥|呢)?[?]?$/.test(s)
      || /不會玩|不知道|看不懂|不懂|不曉得|卡住|卡關|^救命|怎麼過關/.test(s)) return { status: 'ok', act: 'help' };
    if (/^(說明|講話|說話|回到|回去|說說)/.test(s)) return null;
    const m = SPEECH.exec(s);
    if (m && !/^(話|明|什麼)/.test(m[4])) {
      const w = m[1] || m[2] || m[3], q = m[4].replace(/[?!。]+$/, '');
      // 「回答警衛」「再說一次」「唸出店規」都還沒說出內容，不能算開口
      if (dict.get(q)?.id === 'rules' || /^店規/.test(q)) return { status: 'ok', act: 'read', target: 'rules' };
      if (PERSON.has(dict.get(q)?.id) && !m[1] || /^([他她它牠]|問題|一次|錯了?|(標準|店員)?話術|(他|它)的問題)$/.test(q)) return { status: 'ok', act: 'help' };
      return { status: 'ok', act: 'say', person: !w || !dict.get(w) && !/^[他她它牠祂]$/.test(w) || !PERSON.has(dict.get(w)?.id) && !/^[他她它牠祂]$/.test(w) ? null : /^[他她它牠祂]$/.test(w) ? '#person' : dict.get(w).id, quote: m[4] };
    }
    if (GREET.test(s) && !/^(看|讀|唸|念|檢查|不|別|先不|先別)/.test(s)) return { status: 'ok', act: 'say', person: null, quote: s };
    if (/^(你好(?![兇凶可厲慢煩帥吵笨])|您好|哈囉|嗨|hello|hi|早安|晚安|謝謝|對不起|不好意思|再見)/.test(s)) return { status: 'ok', act: 'say', person: null, quote: s };
    return null;
  }

  // 切出下一個動作：標點、然後／再、或同句第二個明確動詞
  function parse(raw) {
    let s = normalize(raw);
    const base = { raw, norm: s };
    // 敘述、感想、轉述都不是指令（差點按到紅鈕、我怕按到、手滑按了、小陳叫我按）
    // 只看第一個子句；後面還有指令就照做
    s = s.replace(/插(上|入|進)?電池/, '裝電池');
    if (/^(說|回答|講)錯(話)?(了)?(會|就)/.test(s)) return { ...base, status: 'narrate' };
    s = s.replace(/^(不管了|管他的|管他|不管啦)[,，]*/, '');
    if (!/^(說|大喊|喊|廣播|跟|對|向|和|告訴|問|回答)/.test(s) && !/[「『"“]|歡迎|什麼|怎麼|怎樣|嗎|好不好|幹嘛|救命|[?]/.test(s)) {
      const told = c => /差點|差一點|好險|假裝|說過|^離.+遠|的(是|人是|都是)?(笨蛋|白痴|傻瓜)|起來(很|一定|好(?!了|好|嗎|不))|叫我(?!們)./.test(c)
        || /^(我|剛剛|剛才|剛|現在|還好|幸好|有點|很|好)*(怕|害怕|擔心|手滑|不小心|還好|幸好)/.test(c) || /^(我|你)?(剛剛|剛才|剛)[^的]*(了|過|到)[^的]*$/.test(c)
        || /^(我)?(忘記|忘了)(.+(就|了)|$)/.test(c);
      const cl = s.split(/[,，。!;；]/).filter(Boolean); let n = 0;
      while (n < cl.length && told(cl[n])) n++;
      if (n && n === cl.length) return { ...base, status: 'narrate' };
      if (n) s = cl.slice(n).join(',');
    }
    if (/(要|該)(怎麼)?(說|講)(什麼|啥)[?]?$/.test(s)) return { ...base, status: 'ok', act: 'help' };
    if (/(是|有)(要)?(幹嘛|做什麼|幹什麼|什麼用|做啥)/.test(s) && !/^(我|現在|接下來)/.test(s)) { const n = tokenize(s).find(x => x.k === 'N'); if (n) return { ...base, status: 'ok', act: 'look', target: n.id }; }
    if (/^(請問)?(這裡|這邊|這|我|我們|現在)*(是|在)(哪|哪裡|哪邊|什麼地方|幾樓)(裡)?(啊|呀|呢|啦)?[?]?$|^現在幾樓/.test(s)) return { ...base, status: 'ok', act: 'look', target: 'store' };
    if (/前(要|該|需要|得)(先)?(做|幹)(什麼|嘛|啥)/.test(s)) return { ...base, status: 'ok', act: 'help' };
    if (/^(警衛|店長|小陳|大哥|客人|先生|小姐|老闆|機器人|那個|喂|欸|嘿|,)+(你好|您好|哈囉|嗨|晚安)[!。]?$/.test(s)) return { ...base, status: 'ok', act: 'say', person: null, quote: s };
    { const g = /^(?:拿|把)?(?:給)(他|它|她|警衛|小陳|店長|對方)(?:看一下|看看|看)(.+)$/.exec(s) || null; if (g) s = `把${g[2]}給${g[1]}`; }
    { const b = /^(?:把)?(?:那個|這個|那塊|這塊)?(.+?)(?:借我|借一下|我要了|我收下了)(?:一下|用一下|用用|用)?[啦喔啊!。]*$/.exec(s); if (b && dict.get(b[1])?.k === 'N') s = '拿' + b[1]; }
    if (!s) return { ...base, status: 'empty' };
    if (/^(對|是|是的|是啊|是呀|對對|對對對|對呀|是的沒錯|好|好啊|好的|好呀|嗯|嗯嗯|要|可以|對啊|沒錯|確定|yes|y|ok)[!。]?$/.test(s)) return { ...base, status: 'yes' };
    if (/^(不|不要|不是|不用|算了|取消|否|no|n|不對)[!。]?$/.test(s)) return { ...base, status: 'no' };
    const whole = dict.get(s.replace(/[!?。.,]+$/, ''));
    if (whole && whole.k === 'V' && ['misread', 'quit', 'help', 'inv', 'exit'].includes(whole.id)) return { ...base, status: 'ok', act: whole.id };
    const sp = speech(s, raw);
    if (sp) return { ...base, ...sp };

    // 對警衛喊話，不是取消指令
    if (/^(拜託)?(不要|別|不准|不可以)(對我)?(開槍|射|殺)/.test(s) || /^(等等|等一下)?[,，]?(不要|別)(開槍|射|殺).*我(是|只是)/.test(s)) return { ...base, status: 'ok', act: 'say', person: null, quote: s };
    if (/給.*(一拳|一腳|一巴掌)/.test(s) && !/不|別/.test(s)) { const n = tokenize(s).find(t => t.k === 'N'); if (n) return { ...base, status: 'ok', act: 'attack', target: n.id }; }
    const S1 = s.replace(/(.)\1看/g, '$1').replace(/(摸|按|搖|聞|聽|推)一\1/g, '$1'); // 搖搖看、按一按
    base.cmd = s;
    const parts = []; let buf = '';
    for (const c of S1) { if ('，,。!；;、\n'.includes(c)) { parts.push(buf); buf = ''; } else buf += c; }
    parts.push(buf);
    const segs = [];
    parts.filter(Boolean).forEach(p => {
      let cur = [];
      const flush = () => { if (cur.length) segs.push(cur); cur = []; };
      tokenize(p).forEach(t => { if (t.k === 'CONJ' || (t.w === '先' && cur.some(c => c.k === 'NEG') && cur.some(c => c.k === 'V'))) flush(); else cur.push({ ...t, src: p }); });
      flush();
    });
    if (!segs.length) return { ...base, status: 'unknown', unk: s };
    // 後半只有名詞（拿蛋、飲料）就併回前一段；前半只有語氣詞或稱呼就略過
    const acts = segs.reduce((a, g) => {
      const v = g.some(t => t.k === 'V' || t.k === 'NEG' || t.k === 'YONG' || t.k === 'GEI' || (t.k === 'DAO' && /進|入/.test(t.w)));
      if (a.length && (!v || !a[a.length - 1].v)) { const l = a[a.length - 1]; l.t = l.t.concat(g); l.v = l.v || v; } else a.push({ t: g, v });
      return a;
    }, []);
    if (acts.length > 1 && acts[0].t.some(x => x.id === 'tired') && acts[0].t.filter(x => x.k === 'V').length === 1) acts.shift();
    const first = one(acts[0].t);
    let rest = acts.slice(1).map(a => a.t.map(t => t.w).join('')).join('，');
    if (first.rest) rest = first.rest + (rest ? '，' + rest : '');
    // 任何一段出現否定，整句先不執行，避免只做到一半
    // 問句或沒有動作可以取消時，「不」不是否定指令（咖啡機怎麼不會動、是不是壞了）
    if (first.status === 'neg' && acts.length === 1) {
      const toks = acts[0].t, at = toks.findIndex(t => t.k === 'NEG'), q = /是不是|怎麼|為什麼|為何|[?嗎]$/.test(s);
      const n = toks.find(t => t.k === 'N');
      if (q && n) return { ...base, status: 'ok', act: 'look', target: n.id };
      if (q) return { ...base, status: 'question' };
      if (n && !toks.slice(at).some(t => ['V', 'YONG', 'GEI', 'BA', 'DAO'].includes(t.k)) && toks[at].w === '不') return { ...base, status: 'unknown', unk: s };
    }
    if (acts.slice(1).some(a => a.t.some(t => t.k === 'NEG'))) return { ...base, ...first, status: 'neg', rest: '' };
    const p = { ...base, ...first, rest };
    const isQ = /嗎[?]?$|[?]$/.test(s) || acts.some(a => a.t.some(t => t.k === 'Q'));
    if (isQ && rest && p.status === 'ok' && !['look', 'read', 'help', 'inv', 'talk', 'listen', 'say'].includes(p.act)) p.status = 'question';
    // 自我介紹是說話，不是指令
    if (/^我(只)?是來.+的[!。]?$/.test(s)) return { ...base, status: 'ok', act: 'say', person: null, quote: s };
    // 「需要發票嗎」是店員的問話，不是要看發票
    if (p.status === 'noun' && /^(請問|警衛|你|您)*(需要|要).*嗎[?]?$/.test(s)) return { ...base, status: 'question' };
    if (/^我(是|只是|叫|不是)/.test(s) && (['unknown', 'unknownNoun', 'noun', 'extra'].includes(p.status) || (p.act === 'talk' && p.person === 'self') || (p.status === 'neg' && !acts[0].t.some(t => t.k === 'V')))) return { ...base, status: 'ok', act: 'say', person: null, quote: s };
    // 只有名詞的問句（蛋是冷的嗎）：看那樣東西
    if (p.status === 'noun' && /什麼|啥|誰|嗎|怎麼|為什麼|哪|幾|多少|[?]/.test(s) && p.target[0] !== '#') { p.status = 'ok'; p.act = 'look'; p.unk = ''; }
    // 系統指令若還帶著別的東西（重新開始微波爐），先確認
    if (p.status === 'ok' && ['save', 'load', 'undo', 'restart'].includes(p.act) && (p.target || p.tool || p.dest || p.source || p.person || p.unk)) p.status = 'sysConfirm';
    if (p.status === 'unknownNoun') p.guess = fuzzy(p.unk);
    return p;
  }

  // 三字以上只錯一個字，而且只有一種可能，才拿來反問
  function fuzzy(u) {
    if ([...u].length < 3) return null;
    const ids = new Set();
    for (const [w, d] of dict) if (d.k === 'N' && w.length === u.length && [...w].filter((c, i) => c !== u[i]).length === 1) ids.add(d.id);
    return ids.size === 1 ? [...ids][0] : null;
  }

  function one(tokens) {
    const us = tokens.filter(t => t.k === 'U'), unk = us.map(t => t.w).join('');
    let canned = false;
    tokens = tokens.map((x, i) => {
      if (x.w !== '咖啡' || !(/罐|瓶/.test(tokens[i - 1]?.w || '') || tokens.some(y => y.id === 'fridge'))) return x;
      canned = true; return { ...x, id: 'drink' };
    });
    // 「這顆蛋」就是「蛋」；單獨的「這個／它」才是代名詞
    const t = tokens.filter(x => x.k !== 'FILL' && x.k !== 'U').filter((x, i, a) => !(x.k === 'PRO' && /^[這那].?$/.test(x.w) && a[i + 1] && a[i + 1].k === 'N'));
    // 「包裹託運單」「商品清單」是一個東西，前面的名詞只是修飾
    for (let i = t.length - 1; i > 0; i--) if (t[i].k === 'N' && t[i - 1].k === 'N' && /^(收據|發票|帳單|託運單|單子|條碼|清單|菜單)$/.test(t[i].w)) t.splice(i - 1, 1);
    const same = us.length && us[0].src !== undefined && us[0].src === us[us.length - 1].src;
    const span = same ? us[0].src.slice(us[0].at, us[us.length - 1].at + us[us.length - 1].w.length) : unk;
    const r = { canned, unkText: span.length <= unk.length + 2 ? span : unk,  status: 'ok', act: null, target: null, tool: null, dest: null, source: null, person: null, topic: null, unk };
    if (t.some(x => x.k === 'NEG')) return { ...r, status: 'neg' };

    // 決定主要動詞
    const isN = x => x && (x.k === 'N' || x.k === 'PRO' || x.k === 'PROP');
    let vs = t.map((x, i) => ({ ...x, i })).filter(x => x.k === 'V');
    // 「放進去」「丟出去」的趨向詞不是動作
    if (vs.length > 1) vs = vs.filter((v, i) => !(i > 0 && v.weak && (v.id === 'enter' || v.id === 'exit')));
    let strong = vs.filter(v => !v.weak);
    // 「好累，打卡」「衝過去打警衛」「下班回家」：這些詞旁邊有別的動作時，只是語氣
    const airy = v => ['tired', 'shoo'].includes(v.id) || /^(回家|回家囉|回家吧|出發|走囉|起身|站起來|感應)$/.test(v.w), firm = strong.filter(v => !airy(v));
    if (firm.length) strong = firm;
    const cut = strong.find((v, i) => {
      if (!i) return false;
      const p = strong[i - 1];
      if (v.id === p.id || p.id === 'talk') return false;
      if (p.id === 'put' && (v.id === 'heat' || v.id === 'press')) return false;
      return t.slice(p.i + 1, v.i).some(isN) || t.slice(0, p.i).some(isN);
    });
    if (cut) { // 打開微波爐把蛋放進去 → 先做前半，後半原樣回報
      let c = cut.i;
      for (let j = cut.i - 1; j > strong[0].i; j--) {
        if (['BA', 'YONG', 'CONG', 'GEN'].includes(t[j].k) || (t[j].k === 'V' && t[j].weak)) { c = j; break; }
      }
      const at = tokens.indexOf(t[c]);
      const head = one(tokens.slice(0, at));
      const tail = t.slice(c);
      if (!tail.some(isN) && tail.every(x => x.k !== 'V' || ['look', 'listen'].includes(x.id))) return head; // 「按一下看看」的「看看」
      return { ...head, rest: tokens.slice(at).map(x => x.w).join('') };
    }
    // 打開冰箱拿飲料：後面的「拿」有自己的受詞，也是第二個動作
    if (strong.length === 1 && ['open', 'close', 'heat', 'read', 'look', 'press', 'enter', 'eat', 'drink'].includes(strong[0].id)) {
      const w = vs.find(v => v.weak && v.id === 'take' && v.i > strong[0].i && t.slice(strong[0].i + 1, v.i).some(isN) && t.slice(v.i + 1).some(isN));
      if (w) {
        const at = tokens.indexOf(t[w.i]);
        return { ...one(tokens.slice(0, at)), rest: tokens.slice(at).map(x => x.w).join('') };
      }
    }
    if (strong.length && strong[0].id === 'talk') strong = [strong[0]];
    let main = null;
    const ids = [...new Set(strong.map(v => v.id))];
    if (ids.length === 1) main = strong[0];
    else if (ids.length > 1) {
      if (ids.includes('put') && (ids.includes('heat') || ids.includes('press'))) main = { ...strong.find(v => v.id !== 'put'), id: 'heat' };
      else return { ...r, status: 'twoVerbs', words: strong.slice(0, 2).map(v => v.w) };
    } else {
      for (const id of ['take', 'heat', 'enter', 'exit', 'use', 'go']) { const f = vs.filter(v => v.id === id); if (f.length) { main = f[0]; break; } }
    }
    const has = k => t.some(x => x.k === k);
    if (!main || (main.weak && main.id === 'take' && has('GEI'))) {
      if (has('GEI')) main = { id: 'give', w: '給', i: main ? main.i : t.findIndex(x => x.k === 'GEI') };
      else if (t.some(x => x.k === 'DAO' && /進|入/.test(x.w))) main = { id: 'enter', w: '進', i: t.findIndex(x => x.k === 'DAO') };
      else if (has('YONG')) main = { id: 'use', w: '用', i: t.findIndex(x => x.k === 'YONG') };
    }

    // 逐詞決定每個物品的角色
    const got = { ba: [], tool: [], source: [], dest: [], person: [], obj: [], pre: [], carried: [], loc: [] };
    let expect = null, bound = null, lastSlot = null;
    t.forEach((x, i) => {
      const next = t[i + 1];
      if (x.k === 'V') { bound = x; expect = null; return; }
      if (x.k === 'BA') { expect = 'ba'; return; }
      if (x.k === 'YONG') { expect = main && main.id !== 'use' ? 'tool' : 'obj'; return; }
      if (x.k === 'CONG') { expect = 'source'; return; }
      if (x.k === 'DAO') { expect = bound || got.ba.length ? 'dest' : (main && main.id === 'enter' ? 'obj' : 'source'); return; }
      if (x.k === 'GEI') { expect = 'person'; return; }
      if (x.k === 'GEN') { expect = isN(t[i - 1]) && isN(next) && !(main && ['talk', 'say'].includes(main.id)) ? lastSlot : 'person'; return; }
      if (x.k === 'LI' || x.k === 'DE') {
        const after = t.slice(i + 1).find(y => y.k !== 'DE' && y.k !== 'LI');
        if (lastSlot && lastSlot !== 'dest' && got[lastSlot].length &&
            (isN(after) || (x.k === 'LI' && lastSlot === 'pre' && after && after.k === 'V'))) {
          const n = got[lastSlot].pop(); got.source.push(n); expect = lastSlot; 
        }
        return;
      }
      if (!isN(x)) return;
      const id = x.k === 'PRO' ? (/[罐瓶]$/.test(x.w) ? 'drink' : /顆$/.test(x.w) ? 'egg' : '#it') : x.k === 'PROP' ? '#person' : x.id;
      let slot = expect;
      if (!slot) {
        if (!bound) slot = 'pre';
        else if (main && bound.id === 'go' && main.id !== 'go') slot = main.id === 'take' && (got.ba.length || got.obj.length) ? 'dest' : 'loc'; // 把蛋拿去烤箱
        else if (bound.id === 'take' && main && main.id !== 'take') slot = 'carried';
        else if (bound.id === 'use' && main && main.id !== 'use') slot = 'tool';
        else slot = 'obj';
      }
      got[slot].push(id); lastSlot = slot; expect = null;
    });

    if (!main) {
      const all = Object.values(got).flat();
      if (has('Q') && !all.length) return { ...r, status: 'question' };
      if (all.length) return { ...r, status: 'noun', target: all[all.length - 1] };
      return { ...r, status: 'unknown', unk: unk || tokens.map(x => x.w).join('') };
    }
    r.act = main.id; r.verb = main.w;
    const pull = (...slots) => { for (const s of slots) if (got[s].length) return got[s].shift(); return null; };
    r.source = pull('source', 'loc');
    const moving = ['put', 'throw', 'give'].includes(r.act);
    if (r.act === 'talk') {
      r.person = pull('person'); 
      const o = [...got.obj, ...got.pre, ...got.ba];
      if (!r.person) { const k = o.findIndex(n => PERSON.has(n) || n === '#person'); if (k >= 0) r.person = o.splice(k, 1)[0]; }
      if (r.person === 'manager') got.tool = got.tool.filter(n => n !== 'manager'); // 用對講機跟店長說話
      r.topic = o.shift() || r.source; r.source = null;
      if (!r.person && r.topic && /^(問|叫)/.test(main.w)) { r.person = null; }
      got.obj = []; got.pre = []; got.ba = [];
    } else if (moving) {
      r.target = pull('ba', 'carried', 'tool', 'pre');
      r.dest = pull('dest', 'person');
      if (r.target && !r.dest) r.dest = pull('obj');
      if (!r.target) r.target = pull('obj');
      if (!r.dest) r.dest = pull('obj');
      if (r.act === 'give' && r.dest && !r.target && !PERSON.has(r.dest) && r.dest !== '#person') { r.target = r.dest; r.dest = null; }
      if (r.act === 'give' && !r.dest && (PERSON.has(r.target) || r.target === '#person')) { r.dest = r.target; r.target = null; }
    } else if (r.act === 'heat') {
      r.target = pull('ba', 'carried', 'obj');
      r.tool = pull('tool', 'dest', 'pre', 'obj');
      if (!r.target && r.tool && r.tool !== 'microwave') { r.target = r.tool; r.tool = r.source; r.source = null; }
      if (r.target === 'microwave' && !r.tool) { r.tool = 'microwave'; r.target = null; }
      if (!r.target && r.source && r.source !== 'microwave') { r.target = r.source; r.source = null; }
    } else {
      if (r.act === 'take' && got.pre.length && got.obj.length && !r.source) r.source = got.pre.shift();
      if ((r.act === 'eat' || r.act === 'drink') && got.carried.length) r.viaTake = true;
      if (r.act === 'eat' || r.act === 'drink') { // 給警衛吃、請警衛喝
        for (const s of ['person', 'pre']) {
          const k = got[s].findIndex(n => n === 'guard' || n === 'manager' || n === '#person');
          if (k >= 0 && Object.values(got).flat().length > 1) { r.act = 'give'; r.dest = got[s].splice(k, 1)[0]; break; }
        }
      }
      r.target = pull('ba', 'obj', 'pre', 'carried', 'dest', 'person');
      r.tool = pull('tool');
      if (r.act === 'attack' && !r.tool) r.tool = pull('carried');
      if (!r.target && r.tool) { r.target = r.tool; r.tool = null; }
      if (!r.target && r.source) { r.target = r.act === 'take' ? null : r.source; if (r.target) r.source = null; }
      if (['take', 'open', 'close', 'move', 'climb', 'use', 'go', 'fix', 'sit', 'scan', 'buckle'].includes(r.act)) r.dest = pull('dest');
      if (['exit', 'wait', 'punch', 'go', 'enter', 'clean', 'buy', 'press', 'look', 'use'].includes(r.act)) { got.pre = []; got.dest = []; }
    }
    if (r.act === 'look' && r.target === '#it' && r.source) { r.target = r.source; r.source = null; }
    const left = Object.values(got).flat().filter(n => n !== r.target && n !== r.source);
    if (has('Q') && !['look', 'read', 'help', 'inv', 'talk', 'listen'].includes(r.act)) return { ...r, status: 'question' };
    if (left.length) return { ...r, status: 'extra', extra: left };
    const none = !r.target && !r.tool && !r.dest && !r.source && !r.person && !r.topic;
    if (none && unk.length >= 1 && !['wait', 'quit', 'scold', 'help', 'sing', 'sleep', 'exit', 'punch', 'pray', 'call', 'inv', 'undo', 'save', 'load', 'restart', 'jump', 'misread', 'score', 'reports', 'toilet', 'phone', 'thirsty', 'hungry', 'dance', 'do', 'shoo', 'bribe', 'tired', 'climb', 'sit', 'buckle', 'launch', 'coin'].includes(r.act)) return { ...r, status: 'unknownNoun' };
    return r;
  }

  GN.normalize = normalize; GN.tokenize = tokenize; GN.parse = parse; GN.PERSON = PERSON;
})();
