// 後三幕的規則與台詞：退貨星 5 景、夜市小行星 5 景、母艦 5 景。放在 rooms.js 之後載入。
// 每景：cmds 是 [句型, 動作代號, 反問時的名稱]；does 是「動詞 名詞」→ 動作代號；fns 是動作本身。
// 句型只在乾淨的句子上生效（沒有否定、疑問、假設、轉述），其他句子交給一般的指令辨識。
(function () {
  const rx = s => new RegExp(GN.normalize(s));
  // 動詞和名詞前後順序都收：「丟氣泡紙」「把氣泡紙丟過去」
  const vn = (v, n) => `(${v}).*(${n})|(${n}).*(${v})`;
  const nearly = (S, k, x, y) => { S[k] = x; if (y) S.y = y; S.moving = false; };
  // 致死動作：第一次只警告；第二次句子要乾淨，否則反問
  const risky = (c, k, warn, q) => { const f = c.S.f; if (!f['w_' + k]) { f['w_' + k] = 1; c.t(warn); if (/嗎？/.test(warn)) c.again(); return; } if (c.sure(q)) c.die(k); };
  // 可疑句：像感想、轉述、別人的事，或句子裡有一大段用不到的字。可疑就反問，不直接照做
  const CHAT = /免(?!費)|真(?!人|的要|正)|難怪|據說|聽說|傳說|假設|如果|要是|難道|原來|小時候|昨[天晚]|夢[到見]|每[次天年]|總是|向來|從來都|一直(?!走|線)|最(?!後|上|下|右|左)|[違犯]法|有人|別人|大家|人家|早知道|真想|哈哈|懷疑|覺得|感覺|好像|起來(很|像|都|也|一定)|長得像|比.+(還|更)|都(在|被|是|會|有|叫|死|愛|遲|笑|拿著|搶|先|要|把|瘋|收集|騙)|被|也(是|會|在|有|想|都)|才(?!能)|會(怎|被|死|變|噴|胖|動|倒|不會|哭)|就(好了|完|會|變|算|是要)|好(可|難|貴|俗|臭|醜|酷|慘|便宜|辛苦|看)|太(?=.+了)|違反|幼稚|丟臉|麻煩死|討厭|專用|退流行|過分|鬧鐘|為什麼|怎樣|誰|味道|公德心|沒辦法|^(他|她|有人|同事|人家)說|好(?!了|好|的|啦|吧|喔|嗎|拿|貼|收|躺|多|幾|辣)[^,，了!]{1,2}$|嗎$|吧[?]?$(?<!(店|商|走|飛|吃|喝|換|拿|給你|開始|戰|來|去|好)吧[?]?)/;
  const WHO = /^(那個|這個|那隻|牆上那個|牆上的)?(膠帶蟲|蟲+|小退|司機|店長|執行長(?!室|那)|馬上到|老闆娘?|阿姨|阿財|警衛|警察|機器人|老先生|管委會|員工(?!證)|客人|店員|公司|主管|人(?!家)|老鼠|賊|狗|隔壁.{0,2}|對面|他們|我(媽|爸|朋友|女兒|兒子|同學|們全家))(?![,，]|的|給我|來一|我|娘|$|你好|您好)/;
  const THEM = /^(?=[前後旁隔對那另])(前面|後面|旁邊|隔壁|對面)?(的)?(那|另)?(一)?(個|位(?=在)|位|些|台|隻|邊|箱|件)?(的)?((?<=位)(?=在)|人|小姐|先生|阿伯|阿姨|客人|包裹|箱子|箱|貨物?|餐車|店員|小孩|司機)(?!的|,|，|$)/;
  const KNOWN = /店員|警察|指出|交出|跟|和|24小時|二十四小時|八點五十九分?|上的|老先生|聽到|聲音|破|趁|玩|趕|計程車|熊貓|親收|那捲|這捲|貼紙|樓上|公司|嘴巴|開始|長針|跟|比對|時間|分針|指針|出示|核對|接過|驗證|掃描|資料|總共|一共|大口|小口|收取|點火|瓦斯|油門|背膠|額頭|胸[口前]|肚子|臉上|背上|頭上|衣服|手掌|兩步|旁邊|前面|附近|位置|一點|一格|一[步口塊份碗盤只隻捲台大排]|一分鐘|幾|客人|先生|小姐|老師|謝謝|您好|你好|不好意思|對不起|拜託|少年仔|頭家|注意|筷子|湯匙|玻璃|紅光|螢幕|原因|理由|本人|相片|名字|工作|晚餐|宵夜|便當|餐點?|吃的|食物|外[送賣]員?|到了?|整|正|近|遠|外|往|新|舊|冰|涼|辣|元|塊|錢|圓|\d|[a-z:]|[一二三四五六七八九十零百]/g;
  const doubt = (q, lit = '') => {
    q = GN.normalize(q || ''); if (CHAT.test(q) || WHO.test(q) || THEM.test(q)) return true;
    const m = /^(.*[^我你他她它牠])的([^的]{1,6})$/.exec(q); // 「躺在輸送帶上的箱子」是名詞，不是動作
    if (m && /^(蟲+|箱子|包裹|貨物?|車子?|機器人|警衛|人|電話|照片|椅子|都|歲月|故鄉|歌|店員|感覺|餐車|司機|站牌|客人|老闆|攤|機器$|工作|店長|聲音|手勢|小孩|勇者)/.test(m[2]) && /[上坐躺爬走進逃跑闖打踢推撕找要接吃溜飛發開揮招攔喝套丟收調對印補]/.test(m[1])) return true;
    const left = GN.tokenize(q.replace(KNOWN, '')).filter(t => t.k === 'U').map(t => t.w).join('').replace(/[^\u4e00-\u9fff]/g, '');
    return [...left].filter(ch => !lit.includes(ch)).length >= 2;
  };
  GN.doubt = doubt;
  const TAKE = '拿|撿|取|帶走|收下|抱|撕|借|領|要一張|來一張', GIVE = '給|交|遞|拿出|出示|亮|掏|退|放|秀';

  function room(id, d) {
    const cmds = (d.cmds || []).map(([s, fn, lab, text]) => [rx(s), fn, lab, text]);
    const say = d.say || ((c, q) => c.t(`你說：「${q.slice(0, 20)}」。沒有人回答。`));
    if (d.see) d.see = d.see.map(([a, b]) => [rx(a), b]);
    d.fns['#'] = (c, p) => c.t(p.text);
    GN.ROOMS[id] = {
      on: {}, block: () => [], bound: [6, 80, 153, 162], alias: {}, ...d, say,
      raw(c, s, p) {
        if (/^(我要?)?(出示|亮出|秀出?)(我的)?(員工證|證件|識別證)$/.test(s) && !cmds.some(k => k[0].test(s)) && (d.does || {})['give idcard']) return { status: 'ok', act: 'do', fn: d.does['give idcard'], said: 1 };
        if (d.first && p.status !== 'empty') { const f = d.free(c, s, p); if (f) return f; } // 帶「不」的句子也可能是正解
        if (d.see && (['look', 'read', 'touch', 'search'].includes(p.act) || /^(看|讀|檢查|摸)/.test(s)) && p.status !== 'neg') for (const e of d.see) { const text = e[0].test(s) && (typeof e[1] === 'function' ? e[1](c) : e[1]); if (text) return { status: 'ok', act: 'do', fn: '#', text, said: 1 }; }
        s = s.replace(/^(老闆娘?|阿姨|阿財|阿伯|老先生|司機|警衛|小退)[,，]?(?=(請|麻煩)?(我(要|想)|給我|來一|證件|借|停|等))/, '');
        if (['narrate', 'neg', 'yes', 'no', 'empty', 'sysConfirm'].includes(p.status)) return null;
        const talkish = p.act === 'say' && /^(說|跟|對|向|告訴|大喊|喊|回答|問)/.test(s);
        if (!talkish && !(['look', 'read'].includes(p.act) && /(給|讓|借).*(看|檢查)|貼|翻.*拖鞋|瞄準.*[丟套]/.test(s) && !/^(看|給我)/.test(s) ? false : ['look', 'read', 'help', 'inv', 'save', 'load', 'undo', 'restart', 'misread', 'score', 'reports'].includes(p.act))) {
          const parts = s.split(/[,，。!;；]|然後|接著|再(?!來|見)/).filter(Boolean);
          // 「拿出圈圈，丟向瓶子」「走到時鐘前，把時間調回去」：前半只是準備動作，合起來看
          if (parts.length === 2 && /^(先)?(走|靠近|拿出|拿起|掏出|撕開|夾)/.test(parts[0]) && !cmds.some(k => k[0].test(parts[0]) && !/^(拿|夾|掏)/.test(parts[0])) && cmds.some(k => k[0].test(parts[1]) || k[0].test(parts.join('')))) parts.splice(0, 2, cmds.some(k => k[0].test(parts.join(''))) ? parts.join('') : parts[1]);
          for (let i = 0; i < parts.length; i++) {
            const hit = cmds.find(k => k[0].test(parts[i]));
            if (!hit) continue;
            if (i && p.rest && p.status === 'ok') break; // 前面還有別的動作，照順序來
            const calm = c.plain(parts[i]), only = c.plain(parts[i], true);
            if (hit[3] && calm) return { status: 'ok', act: 'do', fn: '#', text: hit[3], said: 1 };
            if (calm || only) return { status: 'ok', act: 'do', fn: hit[1], lab: hit[2], part: parts[i], doubt: !calm || doubt(parts[i], hit[0].source), rest: parts.slice(i + 1).filter(x => !hit[0].test(x)).join('，') };
            break;
          }
        }
        return d.free ? d.free(c, s, p) : null;
      },
      tick(c, dt) {
        const S = c.S; if (d.step && d.step(c, dt) === true) return;
        if (S.dead || !S.moving || S.room !== id) return;
        const e = (d.exits || {})[S.dir]; if (!e) return;
        if ((S.dir === 'right' && S.x > 151) || (S.dir === 'left' && S.x < 8)) {
          if (e.stop) { const why = e.stop(c); if (why) { S.moving = false; if (typeof why === 'string') c.t(why); return; } }
          c.go(e.to, S.dir === 'right' ? 14 : 146, e.y || 124, S.dir);
        }
      }
    };
  }

  // ═════════ 第二幕　退貨星 ═════════
  room('crash', {
    act: 2, name: '退貨星・墜落地', block: () => [[14, 74, 66, 108]], person: 'self',
    alias: { ship: 'pod', package: 'heap', crates: 'heap', box: 'heap', sign: 'roadsign', store: 'store', seat: 'pod', window: 'sky' },
    spot: () => ({ wrap: [58, 118, 30, 18], pod: [44, 114, 40, 14], roadsign: [122, 92, 24, 20] }),
    exits: { right: { to: 'dune' } },
    see: [['保證書', '「保固三十年」。後面被撕掉了。'], ['山', '遠方的山，仔細看全是紙箱。每一箱都貼著「退回」。'], ['沙', '沙子。仔細看，是撕碎的保證書。'], ['語音|好評', '語音：「感謝搭乘。給個五星好評。」你決定下班再評。']],
    enter: '退貨星。整顆星球都是別人不要的東西。\n逃生艙一頭栽進沙裡，艙門旁掉出一大捲氣泡紙。\n右邊立著一塊路標，再過去是一望無際的紙箱沙漠。',
    look: {
      store: c => c.t('退貨星的沙漠。左邊是你的逃生艙，已經不能飛了。' + (c.S.f.gotWrap ? '' : '\n艙門旁有一大捲氣泡紙。') + '\n右邊有一塊路標，路往右走。'),
      pod: c => c.t('逃生艙插在沙裡，像一顆沒剝乾淨的蛋。語音還在說：「感謝搭乘。給個五星好評。」'),
      wrap: c => c.t(c.S.inv.wrap ? '一大捲氣泡紙，每一顆都還沒被捏過。很難忍住。' : c.S.f.gotWrap ? '氣泡紙已經給沙地裡的那位了。' : '艙裡的緩衝材料，一大捲氣泡紙，每一顆都是飽的。全宇宙沒有人抗拒得了。'),
      roadsign: c => c.t('路標寫著：\n「退貨星。本星恕不退貨。」\n「客服中心，往右。沙地有膠帶蟲，請放輕腳步。牠討厭腳步聲，喜歡啵啵聲。」'),
      heap: c => c.t('遠方的山，仔細看全是紙箱。每一箱都貼著「退回」。'), sky: c => c.t('天空是牛皮紙袋的顏色。'),
      worm: c => c.t('路標說牠在右邊的沙地裡。這裡看不到。')
    },
    cmds: [['(撿|拿|拼|收集).{0,4}保證書', '#', '試試看', '你撿起一片保證書，上面寫著「不」。你把它放回去。'], [vn(TAKE + '|收集|塞', '氣泡|泡泡紙|緩衝材|那(一)?(大)?捲'), 'wrap', '拿氣泡紙'], ['(包|裹).*自己', 'wrapme', '用氣泡紙包自己'], [vn('捏|壓|按|玩|戳', '氣泡|泡泡'), 'pop', '捏氣泡紙'], ['[五一1-5]顆?星|好評', 'stars', '給評價']],
    does: { 'take wrap': 'wrap', 'press wrap': 'pop', 'touch wrap': 'pop', 'launch *': 'dead', 'enter pod': 'dead', 'sit pod': 'dead', 'fix pod': 'dead', 'use pod': 'dead', 'use wrap': 'pop' },
    fns: {
      wrap(c) { const S = c.S; if (S.f.gotWrap) return c.t(S.inv.wrap ? '氣泡紙已經在你身上了。' : '那捲已經用掉了。'); if (!c.reach('wrap')) return; S.inv.wrap = S.f.gotWrap = 1; c.point('wrap'); c.t('你抱起氣泡紙。它發出很小的一聲「啵」。你很專業，只捏了一顆。'); },
      pop: c => c.t(c.S.f.gotWrap && !c.S.inv.wrap ? '你已經沒有氣泡紙了。' : '啵。\n……啵。\n你決定停在這裡，不然今天就過完了。'),
      wrapme: c => c.t(c.S.f.gotWrap && !c.S.inv.wrap ? '你已經沒有氣泡紙了。' : '你把自己包了一圈。很安全，但是走不動。你把它捲了回去。'), stars: c => c.t('你給了五顆星。語音：「感謝您。您是第一位活著評分的乘客。」'),
      dead: c => c.t('逃生艙是單程的。票價十元，你不能要求太多。')
    }, noun: { wrap: 'take' },
    help: c => c.S.f.gotWrap ? '往右走，去找客服中心。路標上有寫沙地的事。' : '先看看路標。艙門旁的東西也別浪費。'
  });

  room('dune', {
    act: 2, name: '退貨沙丘', person: 'worm', block: () => [[112, 74, 156, 104]],
    alias: { package: 'heap', crates: 'heap', box: 'heap', shelf: 'heap', sign: 'heap', cart: 'worm' },
    spot: () => ({ worm: [66, 120, 62, 50], heap: [130, 114, 28, 16], slipper: [130, 114, 28, 16] }),
    exits: { left: { to: 'crash' }, right: { to: 'kiosk' } },
    see: [['標籤|退貨原因', '標籤寫著：「太大」「太小」「剛剛好，但心情不好」。'], ['沙(?!蟲)', '沙地上一條長長的隆起。沙子底下有東西，跟著腳步聲轉彎。'], ['牌子|路標', '這裡沒有牌子。路標在左邊，逃生艙那裡。'], ['看.*膠帶$', '那不是普通的膠帶。那是膠帶蟲的背。']],
    enter: '退貨沙丘。沙地上有一條長長的隆起，正在慢慢移動。\n沙地對面是一堆退貨，最上面插著一隻拖鞋。',
    look: {
      store: c => c.t('中間是一大片沙地。' + (c.S.f.worm ? '膠帶蟲抱著氣泡紙，一顆一顆地捏，非常專心。' : '沙子底下有東西在動，跟著你的腳步聲轉彎。') + '\n右上方是一堆退貨' + (c.S.f.gotSlipper ? '。' : '，上面插著一隻拖鞋。')),
      worm: c => c.t(c.S.f.worm ? '膠帶蟲沉浸在氣泡紙裡。啵。啵。牠現在什麼都聽不見。' : '膠帶蟲，一捲會動的封箱膠帶，身體比電梯還長。\n路標說牠討厭腳步聲，喜歡啵啵聲。'),
      floor: c => c.t(c.S.f.worm ? '沙地平靜下來了。' : '沙地上一條長長的隆起，停在你前面，好像在聽。'),
      heap: c => c.t('一座退貨小山。標籤寫著各種退貨原因：「太大」「太小」「剛剛好，但心情不好」。' + (c.S.f.gotSlipper ? '' : '\n最上面插著一隻左腳的拖鞋。')),
      slipper: c => c.t(c.S.inv.slipper ? '一隻左腳的藍白拖，條碼貼紙還在。右腳不知去向。' : c.S.f.gotSlipper ? '拖鞋已經交給客服了。' : '一隻左腳的藍白拖，全新，條碼貼紙還在。'),
      wrap: c => c.t(c.S.inv.wrap ? '一大捲氣泡紙，每一顆都是飽的。' : c.S.f.worm ? '膠帶蟲抱著它，不要去搶。' : '逃生艙旁邊有一捲。')
    },
    cmds: [['(包|綁|套|穿).*(腳|鞋底|氣泡|泡泡)|(腳|鞋底).*(包|綁)', '#', '試試看', '你想了一下：腳上包著氣泡紙，每一步都會啵一聲。牠只會更愛你。\n還是整捲給牠比較好。'], ['(拿|撕|撿|收).{0,3}膠帶(?!蟲)', '#', '試試看', '那捲膠帶有自己的意見。牠會動。'], ['跺腳|踏步|踩腳', '#', '試試看', '你輕輕跺了一下。沙地裡的隆起馬上轉過來。你把腳收回去。'], ['^(保持)?安靜$|^不出聲$', '#', '試試看', '你很安靜。但是沙子會把每一個腳步聲都告訴牠。'], ['(拿|撿|取|拔)(起|走)?(那隻|這隻)?脫鞋', 'slipper', '拿拖鞋'], [vn('丟|扔|放|給|拋|餵|滾|鋪|投|擺|送|引|吸引', '氣泡紙|泡泡紙|氣泡'), 'bait', '把氣泡紙丟到沙地'], ['捏.*(氣泡|泡泡).*(讓|給|吸引|引)|(氣泡|泡泡).*(讓|給|吸引|引).*(牠|蟲)', 'bait', '把氣泡紙丟給膠帶蟲'], ['^(我|要|啵)*(捏|壓|戳|踩|玩|擠|按|弄破).*(氣泡|泡泡)', 'pop', '捏氣泡紙'], [vn(TAKE + '|拔|抽|翻', '拖鞋|托鞋|藍白拖|鞋子|那隻鞋|的鞋') + '|^我?要(那|這)?隻?(藍白)?拖鞋$', 'slipper', '拿拖鞋'], ['(打|攻擊|踢|殺|踹|揍).{0,3}(蟲|膠帶)|[把將].*蟲.*(打|踢|殺|踹)', 'fight', '打膠帶蟲'], ['脫鞋|脫掉鞋|踮|輕輕|放輕|躡手|慢慢走|小步|悄悄', 'tiptoe', '踮腳走過去'], ['^(餵|引開|引誘|吸引)(膠帶)?蟲子?$|(讓|給).*蟲.*(捏|玩)', 'bait', '把氣泡紙丟給膠帶蟲']],
    does: { 'throw wrap': 'bait', 'put wrap': 'bait', 'give wrap': 'bait', 'use wrap': 'bait', 'drop wrap': 'bait', 'press wrap': 'pop', 'take slipper': 'slipper', 'attack worm': 'fight', 'lure *': 'lure', 'talk *': 'chat', 'search heap': 'slipper', 'wear slipper': 'wear', 'scan slipper': 'scan', 'go worm': 'lure' }, noun: { slipper: 'take' },
    fns: {
      bait(c) { const S = c.S; if (S.f.worm) return c.t('牠已經有一捲了。'); if (!S.inv.wrap) return c.t('你手上沒有氣泡紙。逃生艙旁邊掉了一大捲。'); if (!c.reach('worm')) return; S.inv.wrap = 0; S.f.worm = 1; c.point('worm'); c.sfx('point'); c.t('你把氣泡紙滾進沙地。\n沙子炸開，膠帶蟲衝出來，張開大嘴……然後停住了。\n啵。\n啵啵。\n牠把自己捲成一團，一顆一顆慢慢捏。沙地可以走了。'); },
      pop: c => c.t(c.S.inv.wrap ? '啵。\n沙地裡的隆起立刻轉向你手上的氣泡紙，好像很羨慕。\n牠想要的，是整捲。' : '你手上沒有氣泡紙。'),
      slipper(c) { const S = c.S; if (S.f.gotSlipper) return c.t(S.inv.slipper ? '拖鞋已經在你身上了。' : '拖鞋已經交給客服了。'); if (!c.reach('slipper')) return; S.inv.slipper = S.f.gotSlipper = 1; c.point('slipper'); c.t('你拔起那隻左腳的藍白拖。條碼貼紙還在，發票不見了。\n你有點同情它。'); },
      fight: c => risky(c, 'tape', '你要打一捲比電梯還長的膠帶？牠的隆起停了下來，好像聽見了。', '真的要跟膠帶蟲打架嗎？'),
      lure: c => c.t(c.S.f.worm ? '牠已經很忙了。' : '牠討厭腳步聲，喜歡啵啵聲。你需要一個一直啵啵響的東西。'),
      chat: c => c.t('膠帶蟲：「嘶——（撕膠帶的聲音）」'), tiptoe: c => c.t(c.S.f.worm ? '不用踮腳了，牠現在什麼都聽不見。' : '你把腳步放到最輕。沙地裡的隆起還是轉了過來。牠的耳朵很好。\n再輕也沒用，要讓牠忙別的事才行。'), wear: c => c.t(!c.S.inv.slipper ? '你低頭看了看自己的鞋。大夜班標準配備，走路很大聲。' : '你穿上左腳的拖鞋走了兩步，開始往右偏。你決定還是拿著。'),
      scan: c => c.t(c.S.inv.slipper ? '嗶。「藍白拖，左腳。無發票，無法受理退貨。」\n要有一台能補發票的機器。' : '你手上沒有拖鞋。')
    },
    step(c) {
      const S = c.S; if (S.f.worm || !S.moving || S.x < 48 || S.x > 106) return;
      if (!S.f.w_tape) { S.f.w_tape = 1; nearly(S, 'x', S.x > 80 ? 107 : 44); c.sfx('warn'); c.save(); c.t('你一腳踩下去，沙地裡的隆起猛然轉向你。你趕緊退回來。\n膠帶蟲聽見腳步聲了。再走一次，牠一定會撲上來。'); return true; }
      c.die('tape'); return true;
    },
    help: c => !c.S.f.worm ? (c.S.inv.wrap ? '膠帶蟲喜歡啵啵聲。你手上就有一捲會啵啵響的東西。' : '膠帶蟲喜歡啵啵聲。逃生艙旁邊有東西會啵啵響。') : !c.S.f.gotSlipper ? '要跟客服打交道，手上得有一件要退的東西。退貨堆上就有一隻拖鞋。' : '往右走，去找能補發票的地方。'
  });

  room('kiosk', {
    act: 2, name: '自助服務區', block: () => [[50, 74, 78, 92], [102, 74, 146, 96]], person: 'kiosk',
    alias: { waybill: 'invoice', register: 'kiosk', console: 'kiosk', guard: 'kiosk', panel: 'kiosk', package: 'heap', microwave: 'crusher', door: 'crusher', punchcard: 'invoice', slot: 'kiosk', monitor: 'kiosk' },
    spot: () => ({ kiosk: [64, 98, 22, 16], crusher: [124, 102, 26, 14], invoice: [64, 98, 22, 16] }),
    exits: { left: { to: 'dune' }, right: { to: 'desk' } },
    see: [['條碼|貼紙', c => c.S.inv.slipper ? '條碼貼紙在拖鞋上，印得很清楚。機器應該讀得到。' : ''], ['說明', '螢幕寫著：「遺失發票？請刷商品條碼。」說明到此為止。'], ['客服中心', '右邊那棟燈還亮著的房子。你已經聽得到「您好，請問要辦理退貨嗎」。']],
    enter: '自助服務區。兩台機器站在沙漠裡，都還有電。\n左邊那台寫著「自助補發票」，右邊那台寫著「瑕疵品回收」。\n右邊過去就是客服中心。',
    look: {
      store: c => c.t('左邊是補發票機，右邊是瑕疵品回收口。往右走是客服中心，往左走是沙丘。'),
      kiosk: c => c.t('補發票機，螢幕寫著：「遺失發票？請刷商品條碼。」\n下面有一塊玻璃，亮著紅光。' + (c.S.inv.slipper || c.S.f.gotInv ? '' : '\n你需要一件貼著條碼的退貨商品。')),
      crusher: c => c.t('瑕疵品回收口，一個很大的洞，裡面有兩片很厚的鐵板。\n標語：「投入前請確認。投入後也來不及了。」'),
      invoice: c => c.t(c.S.inv.invoice ? '補發的發票：藍白拖（左腳）一隻，售價 49 元。' : c.S.f.gotInv ? '發票已經交給客服了。' : '你沒有發票。這台機器可以補一張。'),
      slipper: c => c.t(c.S.inv.slipper ? '左腳的藍白拖。條碼貼紙朝外。' : '你手上沒有拖鞋。'), heap: c => c.t('被退貨的補發票機零件。它們沒有發票。')
    },
    cmds: [['(刷|掃描?|感應)(一下)?.{0,3}(員工證|證件|識別證|自己|臉|我|掃描器|手$)', '#', '試試看', '嗶。「查無此商品。」\n機器要的是退貨商品的條碼。'], ['^(我要)?(跳|爬|走|躺|坐|鑽)?進去$', 'into', '進回收口'], ['按.*發票', 'print', '補發票'], [vn('刷|掃|感應|嗶|照', '拖鞋|藍白拖|條碼|鞋|商品'), 'print', '刷拖鞋的條碼'], ['(補|印|列印|申請).*發票|^(我要)?開(一張)?發票|[把將]發票.*(印|補)', 'print', '補發票'], ['(躲開|避開|遠離|離開).*(回收|洞)|(回收口?|洞口?)的?(旁|前面|附近|外)', 'away', '離回收口遠一點'], ['(把|將)(自己|我).*(回收|洞)', 'crush', '進回收口'], ['(丟|扔|投|塞|放|倒).*(回收|洞|鐵板)|(回收|洞).*(丟|扔|投|塞)|(丟掉?|扔掉?).*(拖鞋|藍白拖)|(拖鞋|藍白拖).*(丟|扔)', 'waste', '把東西丟進回收口'], [vn('放|貼|對|湊|拿|給', '拖鞋|托鞋|藍白拖|條碼'), 'print', '把拖鞋放上機器'], ['(跳|爬|鑽|走|坐|進|躲[進到入在]).*(回收|洞|鐵板|壓縮)', 'crush', '進回收口'], ['^(拿|領|取|撕)(走|起|下)?發票$', 'print', '拿發票']],
    does: { 'scan *': 'print', 'scan slipper': 'print', 'scan kiosk': 'print', 'scan invoice': 'print', 'use scanner': 'print', 'use kiosk': 'print', 'climb *': 'crush0', 'use slipper': 'print', 'put slipper': 'print', 'press kiosk': 'print', 'take invoice': 'print', 'give slipper': 'print', 'buy *': 'chat', 'enter crusher': 'crush', 'climb crusher': 'crush', 'sit crusher': 'crush', 'use crusher': 'crushlook', 'press crusher': 'crushlook', 'talk *': 'chat', 'attack kiosk': 'kick' },
    fns: {
      print(c) { const S = c.S; if (S.f.gotInv) return c.t(S.inv.invoice ? '螢幕寫著：「一件商品限補一張。」發票已經在你身上了。' : '發票已經交給客服了。'); if (!S.inv.slipper) return c.t('螢幕寫著：「請刷商品條碼。」\n你手上沒有退貨商品。沙丘的退貨堆上有一隻拖鞋。'); if (!c.reach('kiosk')) return; S.inv.invoice = S.f.gotInv = 1; c.point('invoice'); c.sfx('chime'); c.t('嗶。\n機器想了很久，吐出一張發票：「藍白拖（左腳）一隻，49 元。」\n什麼都是 49 元。你開始懷疑這個宇宙。'); },
      crush: c => risky(c, 'crush', '你把頭探進去看了一眼。兩片鐵板也看了你一眼。\n上面寫著：「瑕疵品專用。」你不想知道它的標準。', '真的要進瑕疵品回收口嗎？'),
      into(c) { if (c.S.x > 98) return this.crush(c); c.t('要進去哪裡？右邊那個洞是瑕疵品回收口。客服中心要再往右走。'); },
      crush0(c) { if (c.S.x > 98) return this.crush(c); c.t('你爬不上去。店規第十五條：請勿攀爬。'); }, crushlook: c => c.t('它不需要按鈕。東西進去，它就會動。你的東西都還有用，先不要。'), waste: c => c.t('等等，你身上的東西都還有用。丟進去就真的沒了。你決定留著。'), away: c => c.t('你離那個洞遠了一點。這是你今晚最好的決定。'),
      chat: c => c.t('補發票機：「請刷商品條碼。請刷商品條碼。」'), kick: c => c.t('你拍了機器一下。它說：「拍打不會比較快。」')
    },
    say: (c, q) => c.t('補發票機：「請刷商品條碼。」'),
    help: c => !c.S.f.gotSlipper ? '機器要刷商品條碼。沙丘的退貨堆上有一隻拖鞋。' : !c.S.f.gotInv ? '用掃描器刷一下拖鞋的條碼。' : '發票有了。往右走，去客服中心退貨。'
  });

  const deskNeed = f => !f.rGoods && !f.rInv ? '商品和發票' : !f.rGoods ? '商品' : !f.rInv ? '發票' : !f.rWhy ? '退貨原因' : '';
  const deskStep = c => { const f = c.S.f, n = deskNeed(f); if (n && n !== '退貨原因') return c.t(`小退：「收到。還缺${n}。」`); if (n) return c.t('小退：「商品，有。發票，有。最後一題：請說明退貨原因。」\n（直接打出你的原因就好。）'); };
  room('desk', {
    act: 2, name: '客服中心', person: 'robot', block: () => [[70, 74, 146, 106]],
    alias: { guard: 'robot', waybill: 'invoice', manager: 'robot', coworker: 'robot', counter: 'robot', console: 'robot', rules: 'notice', sign: 'notice', punchcard: 'invoice', board: 'notice', broadcast: 'notice', monitor: 'notice' },
    spot: () => ({ robot: [104, 114, 44, 18] }),
    exits: { left: { to: 'kiosk' }, right: { to: 'stop', stop: c => c.S.f.bot ? '' : '客服中心的閘門關著。小退：「請先完成您的退貨手續。請先完成您的退貨手續。」' } },
    see: [['牆', '牆上貼著退貨須知，還有一個停住的鐘。'], ['燈|天花板|天空', '日光燈壞了一半。亮的那一半在閃。'], ['表格|表單', '不用填表格。小退會一個字一個字登錄。'], ['電話', '櫃台上的電話，只能撥給真人。旁邊的骨頭看起來撥過。'], ['鈴$', '服務鈴被按壞了。看得出來有人很急。'], ['椅', '椅子上坐著一具很有耐心的骨頭，手裡握著 4 號。'], ['鐘|時間', '牆上的鐘停在三十年前。小退：「上班時間，請勿看鐘。」'], ['職員', '職員只有一位，就是小退。']],
    enter: '客服中心。櫃台後面坐著一台很舊的客服機器人，名牌寫著「小退」。\n它的頭不停地轉：「您好，請問要辦理退貨嗎？您好，請問要辦理退貨嗎？」\n它卡在這句話，看起來已經卡了很多年。',
    look: {
      store: c => c.t('櫃台、抽號機，和一台客服機器人。右邊有一道閘門' + (c.S.f.bot ? '，已經打開了。' : '，關著。') + '\n牆上貼著退貨須知。'),
      robot: c => c.t(c.S.f.bot ? '小退的眼睛亮著，很久沒有這麼清醒了。' : '小退，客服機器人，出廠三十年。它要辦完一件退貨，才能跳到下一句話。' + `\n螢幕寫著：「還缺：${deskNeed(c.S.f)}。」`),
      ticket: c => c.t('抽號機顯示：目前叫號 3，你的號碼 88888。'), bones: c => c.t('一具很有耐心的骨頭，坐得很端正，手裡握著 4 號。'),
      notice: c => c.t('《退貨須知》\n一、請備妥商品。\n二、請備妥發票。\n三、請說明退貨原因。\n四、如需轉接真人，預估等候時間：三十一年。'),
      invoice: c => c.t(c.S.inv.invoice ? '補發的發票：藍白拖（左腳）一隻，49 元。' : c.S.f.rInv ? '發票在小退手上。' : '你沒有發票。左邊的自助服務區可以補。'), slipper: c => c.t(c.S.inv.slipper ? '左腳的藍白拖。該退掉了。' : c.S.f.rGoods ? '拖鞋在櫃台上，看起來鬆了一口氣。' : '你手上沒有拖鞋。'),
      door: c => c.t(c.S.f.bot ? '閘門開了，往右走。' : '閘門關著。小退要先辦完一件退貨。')
    },
    cmds: [['(開|推|撞|踢|打開).{0,3}(閘門|門)|(閘門|門)(打開|推開)', 'gate', '開閘門'], ['^(我要)?(罵|譙|投訴|抱怨|客訴(?!專線)).*', '#', '試試看', '小退：「您的意見已登錄。滿意度調查排在三十一年後。」'], ['轉接(?!這|的|了|等)|(找|叫|要|換|接).*(真人|主管)|客訴專線', 'hold', '轉接真人'], ['(丟掉|撕|扔).*(發票|拖鞋)', 'keep', '丟掉它'], ['(拖鞋|商品).*發票|發票.*(拖鞋|商品)', 'start', '交出拖鞋和發票'], ['退.{0,4}(拖鞋|商品|鞋)|(拖鞋|商品|鞋).{0,3}退|^(東西|兩樣|全部|都).*(給你|帶來|帶齊|在這)|^(都)?給你$', 'start', '辦退貨'], [vn(GIVE + '|丟|拿|退|這是', '拖鞋|托鞋|藍白拖|商品|鞋子'), 'goods', '交出拖鞋'], [vn(GIVE + '|丟|拿|附上|這是|在這', '發票') + '|^發票$', 'inv', '交出發票'], ['^(把)?(東西|它們?|兩樣)(都|全部)?(放|擺|交|拿)(到|在|上|給|去)?.{0,4}(櫃[台檯]|桌|小退|機器人|他).{0,2}$', 'start', '交件'], ['抽號|號碼牌|骨頭', 'ticket', '抽號碼牌'], ['^(我|想|要|我要|來|來辦|辦理?|申請|可以|幫我|請|麻煩)*退貨', 'start', '辦退貨']], noun: { slipper: 'give' },
    does: { 'give slipper': 'goods', 'put slipper': 'goods', 'use slipper': 'goods', 'give invoice': 'inv', 'put invoice': 'inv', 'use invoice': 'inv', 'talk *': 'chat', 'use robot': 'start', 'give idcard': 'noid', 'give pay': 'nopay', 'attack robot': 'hit', 'fix robot': 'fix', 'press robot': 'start', 'call *': 'hold', 'wait *': 'waitq', 'scan slipper': 'goods' },
    fns: {
      gate: c => c.t(c.S.f.bot ? '閘門已經開了，往右走。' : '閘門關得很緊。小退：「請先完成您的退貨手續。」'),
      chat(c) { if (c.S.f.bot || !c.S.inv.slipper && !c.S.inv.invoice) return this.start(c); c.t(`小退：「您好，請問要辦理退貨嗎？」它的手伸出來，停在半空中。\n「請交出${c.S.inv.slipper && c.S.inv.invoice ? '商品和發票' : c.S.inv.slipper ? '商品' : '發票'}。」`); },
      whyask: c => c.t('小退：「表格我來寫。請您說出退貨原因。」\n（直接打出你的原因就好，例如「只有一隻」。）'),
      start(c) { const f = c.S.f; if (f.bot) return c.t('小退：「往右走就是接駁站。那個……謝謝您。」'); if (c.near('robot') && (c.S.inv.slipper || c.S.inv.invoice)) { if (c.S.inv.slipper) this.goods(c); if (c.S.inv.invoice) this.inv(c); return; } c.t(`小退：「您好，請問要辦理退貨嗎？請備妥商品、發票，並說明退貨原因。」\n「目前還缺：${deskNeed(f)}。」`); },
      goods(c) { const S = c.S; if (S.f.rGoods) return c.t('拖鞋已經在櫃台上了。'); if (!S.inv.slipper) return c.t('你手上沒有要退的東西。沙丘的退貨堆上有一隻拖鞋。'); if (!c.reach('robot')) return; S.inv.slipper = 0; S.f.rGoods = 1; c.t('你把拖鞋放上櫃台。小退的頭停止轉動：「商品……收到。」'); deskStep(c); },
      inv(c) { const S = c.S; if (S.f.rInv) return c.t('發票已經交了。'); if (!S.inv.invoice) return c.t('你沒有發票。左邊的自助服務區可以補。'); if (!c.reach('robot')) return; S.inv.invoice = 0; S.f.rInv = 1; c.t('小退把發票看了三遍：「是真的。已經三十年沒有人帶發票來了。」'); deskStep(c); },
      why(c, p) {
        const S = c.S, q = String(p.quote || '').replace(/^(因為|原因是|原因|理由是|理由|說|退貨原因是?|:)+/, '').slice(0, 24); S.f.rWhy = S.f.bot = 1; c.point('refund'); c.sfx('chime');
        c.t(`小退一字一字登錄：「退貨原因：${q}。」\n${/一隻|左腳|右腳|單隻|只有/.test(q) ? '「合理。非常合理。」' : /不喜歡|不想|不要|後悔|心情/.test(q) ? '「這是本星第一名的理由。」' : /太大|太小|尺寸|不合/.test(q) ? '「建議您下次先量腳。」' : /壞|破|爛|斷/.test(q) ? '「它被丟在沙漠裡。可以理解。」' : /錯/.test(q) ? '「承認錯誤的顧客，您是第一位。」' : /貴|錢/.test(q) ? '「49 元。這個宇宙什麼都是 49 元。」' : '「我聽不太懂，但規定只說要有原因。」'}\n喀。它的頭正了過來，眼睛亮起綠燈：「退貨完成。這是我三十年來辦完的第一件。」\n「您要離開這裡嗎？接駁車站在右邊，閘門開了。車不會自己停，您要讓司機看到您。」`);
      },
      hold: c => risky(c, 'hold', '小退：「轉接真人，預估等候時間三十一年。等候期間請勿離開座位。確定要轉接嗎？」\n旁邊的椅子上，坐著一具很有耐心的骨頭。', '真的要等三十一年嗎？'),
      keep: c => c.t('這個還有用。沒有它，小退永遠辦不完這一件。你決定留著。'), ticket: c => c.t('抽號機顯示：目前叫號 3，你的號碼 88888。\n旁邊的椅子上坐著一具骨頭，手裡握著 4 號。'),
      noid: c => c.t('小退看了看員工證：「照片與本人不符。沒關係，退貨不用證件，取貨才要。」'), nopay: c => c.t('小退：「退貨不收錢。取貨才收。」'), hit: c => c.t('你拍了小退一下。它跳到下一句，又跳了回來。只差一點。'), fix: c => c.t('它沒有壞，它只是在等一件辦得完的事。你懂那種感覺。'), waitq: c => c.t('抽號機顯示：目前叫號 3，你的號碼 88888。')
    },
    free(c, s, p) { // 小退問原因時，任何一句話都算
      const f = c.S.f;
      if (/^(我要|我想|想|請|幫我)*(找|叫|換|接|要)(到)?(真人|主管)/.test(s) && !/[?]|嗎|不|沒/.test(s) && p.status !== 'neg') return { status: 'ok', act: 'do', fn: 'hold', lab: '轉接真人', doubt: doubt(s, '來') };
      if (/發票/.test(s) && /拖鞋|商品/.test(s) && /在這|給|交|拿/.test(s) && c.plain(s) && !doubt(s)) return { status: 'ok', act: 'do', fn: 'start', said: 1 };
      if (/^這(就)?是我?(要退)?的?(發票|拖鞋|商品)$/.test(s) && deskNeed(f) !== '退貨原因') return { status: 'ok', act: 'do', fn: 'start', said: 1 };
      if (/^(出示|拿出|亮出|秀).*(員工證|證件)$/.test(s)) return { status: 'ok', act: 'do', fn: 'noid', said: 1 };
      if (deskNeed(f) !== '退貨原因' || !c.near('robot')) return null;
      if (/填.*表|^(寫|說|說明|填寫?|告訴他?)(退貨)?(原因|理由)$|^(我)?(要|想)?(辦理?)?退貨$|^(交|給|拿)(出)?(拖鞋|發票)$/.test(s)) return { status: 'ok', act: 'do', fn: 'whyask', said: 1 };
      const lame = /(了|過|錯|痛|壞)$|^(我)?不知道$|^沒(有)?(為什麼|原因)$|後悔|怎麼穿/.test(s) && !/^(看|讀|拿走?了?發票)/.test(s);
      if (!lame && ['look', 'read', 'help', 'inv', 'go', 'exit', 'save', 'load', 'undo', 'restart', 'misread', 'score', 'reports', 'take', 'attack', 'talk'].includes(p.act) || p.status === 'empty' || !lame && /[?]|嗎$|什麼|怎麼/.test(s)) return null;
      return { status: 'ok', act: 'do', fn: 'why', quote: p.act === 'say' ? p.quote : p.raw.trim(), said: 1 };
    },
    first: true,
    say(c, q) { if (deskNeed(c.S.f) === '退貨原因' && !c.S.f.bot) { if (!c.reach('robot')) return; return this.fns.why(c, { quote: q }); } if (/真人|主管/.test(q)) return this.fns.hold(c); if (/退|給|交|商品|發票|拖鞋|在這|帶/.test(q)) return this.fns.start(c); this.fns.chat(c); },
    help: c => c.S.f.bot ? '往右走就是接駁站。' : !c.S.f.gotSlipper ? '小退要辦完一件退貨。先去沙丘找一件商品。' : !c.S.f.gotInv ? '你有商品，還缺發票。左邊的機器可以補。' : deskNeed(c.S.f) === '退貨原因' ? '隨便說一個退貨原因，例如「只有一隻」。' : '把拖鞋和發票交給小退。'
  });

  room('stop', {
    act: 2, name: '接駁站', person: 'robot', block: () => [[10, 74, 52, 100]],
    alias: { cart: 'bus', ship: 'bus', sign: 'busstop', guard: 'robot', roadsign: 'busstop', rules: 'busstop', board: 'busstop', seat: 'bench', sofa: 'bench', pod: 'bus' },
    spot: () => ({}),
    exits: { left: { to: 'desk' } },
    see: [['天空|月亮', '紫色的天空，一顆很大的月亮。上面也有人在等車。'], ['時[間刻]表|班次', '站牌沒有時刻表，只寫著：「隨招隨停。不招不停。」'], ['刻字|椅背|字$', '椅背刻著：「我等了三班，它都沒停。」下面有人回：「你要招手啊。」'], ['候車亭', '候車亭的廣告寫著：「今天招手了嗎？」'], ['煞車', '煞車痕很長，都從站牌後面才開始。司機很晚才決定要停。'], ['看(一下)?路$', '很直的馬路，上面有很多煞車痕。']],
    enter: '接駁站。一支站牌，一張長椅，一條很直的路。\n一台接駁車從左邊開過來，沒有減速，又從右邊開走了。\n過了一會兒，它又來了。',
    look: {
      store: c => c.t('左邊是候車亭和長椅。下面是馬路。接駁車一直繞圈，經過時從不減速。站牌上有字。'),
      busstop: c => c.t('站牌寫著：\n「往夜市小行星。隨招隨停。不招不停。」\n「候車請勿站在馬路上。司機趕時間。」'), bus: c => c.t('一台很舊的太空接駁車，前面寫著「夜市」。司機戴著墨鏡，看著很遠的地方。\n你不表示一下，他不會停。'),
      bench: c => c.t('長椅上有人刻字：「我等了三班，它都沒停。」下面有人回：「你要招手啊。」'), road: c => c.t('很直的馬路，上面有很多煞車痕。都在站牌後面才開始。'), robot: c => c.t('小退在客服中心的窗戶後面，舉起一隻手，上下揮。')
    },
    cmds: [['^(大喊|大叫|喊叫?|吹口哨|吹哨子?|叫司機.*)$', 'chat', '大喊'], ['舉.*牌|寫.*牌子', '#', '試試看', '你沒有牌子。不過舉起手臂這個方向是對的。'], ['(出示|拿出|亮出?|秀出?).*(員工證|證件)', '#', '試試看', '司機看了一眼照片，踩了油門。\n他要看的不是證件，是你想搭車的樣子。'], ['^(我要)?(罵|譙).*', '#', '試試看', '你罵了司機一頓。車窗關著，他對你點了點頭，開走了。'], ['招手(?!貓|停)|揮手|攔車|招車|攔下|招一下|攔接駁|揮揮手|舉手(?!發問)|伸手(?!牌|要)|伸出手|[把舉].{0,2}手.{0,2}舉|舉起手|揮一揮|攔公車|叫車|把車攔|揮動|揮舞|擺手|比手勢|招呼.*車|招.{0,2}車|拇指|搭便車', 'wave', '招手'], ['停車|等一下|等等|等我', 'chat', '叫司機停車'], ['(?!)', 'wave', '招手'], ['(馬路|路|車)(的)?(旁|邊|外)', 'side', '站在路邊'], ['(走|站|跑|衝|躺|坐|擋|跳)(在|到|去|上|進|下|過|住)*.{0,2}(馬路|路中間|路上)|(站|擋|衝|跑)(在|到|去|住)*.{0,3}車(子)?前面?$', 'road', '站到馬路上'], [vn('追|上|搭|坐', '接駁車|公車|車'), 'board', '上車']],
    does: { 'take bus': 'board', 'enter bus': 'board', 'sit bus': 'board', 'go bus': 'board', 'talk *': 'chat', 'wait *': 'waitb', 'sit bench': 'bench', 'sit *': 'bench', 'attack bus': 'chat', 'jump *': 'jump', 'dance *': 'jump', 'call bus': 'wave', 'touch bus': 'board' },
    fns: {
      wave(c) { c.point('bus'); c.sfx('chime'); c.t('你伸出手，上下揮了揮。\n接駁車發出很長的煞車聲，停在你面前。司機：「要早點招啊。」'); c.next(3); },
      board: c => c.t('車子咻一聲開過去。它沒有停，因為沒有人叫它停。站牌上有寫。'), chat: c => c.t('你對著車子大喊。車窗關著，司機在聽演歌。他看得到你，但聽不到你。'),
      waitb: c => c.t('你乖乖地等。一班過去了。又一班過去了。它們都沒有停。'), bench: c => c.t('你坐了一下。椅背刻著：「你要招手啊。」你站了起來。'), jump: c => c.t('你跳了兩下。司機在後照鏡裡看了你一眼。快了，再像是要搭車一點。'),
      side: c => c.t('你站在路邊，很安全。車子也很安全地開過去了，沒有停。'), road: c => risky(c, 'bus', '你往馬路踏了一步，接駁車貼著你的鼻子開過去。\n站牌寫了：請勿站在馬路上。', '真的要站到馬路上嗎？')
    },
    say: (c, q) => /停車|等一下|等等|等我|司機|停/.test(q) ? c.t('車窗關著，司機聽不到。他只看得到。') : c.t('你的聲音被引擎聲蓋過去了。'),
    step(c, dt) {
      const S = c.S; S.f.busT = ((S.f.busT || 0) + dt) % 6;
      if (S.y > 134 && S.moving) { if (!S.f.w_bus) { S.f.w_bus = 1; S.y = 130; S.moving = false; c.sfx('warn'); c.save(); c.t('叭——！\n接駁車貼著你的鼻子開過去。你跳回路邊。\n站牌寫了：請勿站在馬路上。再站一次，它不會閃你。'); return true; } if (S.y > 140) { c.die('bus'); return true; } }
    },
    help: () => '站牌寫「隨招隨停，不招不停」。想想你平常怎麼搭公車。'
  });

  // ═════════ 第三幕　夜市小行星 ═════════
  const stamps = S => (S.f.s1 || 0) + (S.f.s2 || 0) + (S.f.s3 || 0);
  const stamp = (c, k, pt) => { c.S.f[k] = 1; c.point(pt); c.sfx('point'); const n = stamps(c.S); c.t(`集點卡蓋上第 ${n} 個章。${n === 3 ? '\n三點集滿了！卡片背面寫著：「可至二手車行兌換交通工具一台。」往右走到底。' : ''}`); };
  const needCard = c => { if (c.S.inv.card) return true; c.t((c.S.room === 'tofu' ? '老闆娘' : '老闆') + '拿起印章，左看右看：「你的集點卡呢？沒有卡，我蓋在哪裡？」\n入口的管委會阿姨有發。'); return false; };
  const cardLook = c => c.t(c.S.inv.card ? `夜市集點卡，蓋了 ${stamps(c.S)} 個章：燈謎${c.S.f.s1 ? '○' : '×'}、套圈圈${c.S.f.s2 ? '○' : '×'}、臭豆腐${c.S.f.s3 ? '○' : '×'}。\n集滿三點，換交通工具一台。` : c.S.f.ship ? '集點卡已經換成餐車了。' : '你沒有集點卡。入口的管委會阿姨有發。');

  room('night', {
    act: 3, name: '夜市入口', person: 'auntie', block: () => [[16, 74, 54, 98], [96, 74, 150, 104]],
    alias: { punchcard: 'card', manager: 'vendor', guard: 'auntie', sign: 'riddle', light: 'riddle', idcard: 'idcard', coworker: 'auntie', waybill: 'card', rules: 'riddle', counter: 'vendor', board: 'riddle' },
    spot: () => ({ auntie: [36, 108, 30, 16], card: [36, 108, 30, 16], vendor: [122, 114, 34, 18], riddle: [122, 114, 34, 18] }),
    exits: { right: { to: 'toss' } },
    see: [['瓶蓋', '踩扁的瓶蓋，上面印著「再來一瓶」。過期三年。'], ['地圖', '這裡沒有地圖。整顆星球只有一條街。'], ['獎品', '獎品在右邊的套圈圈攤。'], ['街$|街道', '一條街，從頭亮到尾。攤子都在右邊。'], ['頭髮|捲髮', '阿姨的捲髮很有份量，風吹不動。'], ['背心', '紅背心，前面寫「秩序」，後面寫「也是秩序」。'], ['鬍子', '鬍子很長，尾端打了一個結，用來記得今天幾號。'], ['招牌|攤子|攤位', '招牌一塊疊一塊，每一塊都說自己是創始店。右邊還有套圈圈和臭豆腐。'], ['天空|星星', '永遠是晚上八點的天空。星星比燈泡暗一點。']],
    enter: '夜市小行星。整顆星球只有一條街，永遠是晚上八點。\n左邊是管委會的服務台，坐著一位燙捲髮的阿姨。右邊是燈謎攤，掛著一盞紅燈籠。\n街往右邊延伸。',
    look: {
      store: c => c.t('左邊是管委會阿姨，右邊是燈謎攤。街往右走還有別的攤子。' + (c.S.inv.card ? '' : '\n阿姨面前放著一疊集點卡。')),
      auntie: c => c.t('管委會阿姨，背心寫著「秩序」。面前有一疊集點卡。'), vendor: c => c.t('燈謎攤老闆，留著長鬍子，一直摸。燈籠上寫著謎題。'), card: cardLook,
      riddle: c => c.t(c.S.f.s1 ? '燈籠上的謎題：「永遠亮著燈，從來不打烊。什麼都有賣，就是沒有床。」\n答案是超商。你猜對了。' : '紅燈籠上寫著：\n「永遠亮著燈，從來不打烊。\n什麼都有賣，就是沒有床。」\n（猜一種店。直接打出答案。）')
    },
    cmds: [['(撿|拿).{0,4}瓶蓋', '#', '試試看', '「再來一瓶」，過期三年。你把它放回去。'], ['^(我)?(要)?猜$|^(我)?猜不(出來|到)(啦|了)?$', 'ask', '猜燈謎'], ['(給|告訴)我(答案|謎底)', '#', '試試看', '老闆：「答案不賣，也不送。」他看了看你的制服，摸摸鬍子，「你真的不知道？」'], ['^(上車|搭車|開車)$', '#', '試試看', '接駁車已經開走了。要離開這裡，得去街尾的車行換一台。'], ['(撕掉?|丟掉?|扔掉?).*卡', 'keepcard', '丟掉集點卡'], ['(稱讚|讚美|誇).*|頭髮.*(美|漂亮|好看)', 'praise', '稱讚阿姨'], [vn('(?<!了)拿|撿|領|取|要|給我|借|來一', '集點卡|及點卡|卡片|(?<![遊用門電提])卡(?!在|住|關|到)') + '|集點$|(抽|拿|給我|來)一張$|那疊', 'card', '拿集點卡']],
    does: { 'take card': 'card', 'talk auntie': 'card', 'talk vendor': 'ask', 'talk *': 'card', 'use card': 'cardinfo', 'give card': 'cardinfo', 'take riddle': 'keep', 'attack auntie': 'hit', 'buy *': 'shop', 'give pay': 'nopay' },
    fns: {
      shop(c) { if (c.S.x > 86) return this.ask(c); c.t('阿姨：「買東西往右邊走。我這裡只有秩序。」'); },
      card(c, p) { const S = c.S; if (p && (p.person === 'vendor' || p.target === 'vendor')) return this.ask(c); if (S.x > 86 && !(p && (p.person === 'auntie' || /卡/.test(p.norm || '')))) return this.ask(c); if (S.inv.card) return c.t('阿姨：「一個人一張啦。去玩，去吃，集滿三點，去車行換一台車。」'); if (!c.reach('auntie')) return; S.inv.card = 1; c.point('card'); c.t('阿姨塞給你一張集點卡：「少年仔，三個攤位，燈謎、套圈圈、臭豆腐。集滿三點，去後面的車行換一台車。」\n「最近有穿紅衣服的機器人在查證件，你自己小心。」'); },
      ask: c => c.t(c.S.f.s1 ? '老闆：「答對過了，換別攤。」' : '老闆摸著鬍子：「題目在燈籠上。猜一種店。猜對蓋章，猜錯再猜。」'), cardinfo: cardLook, praise: c => c.t(c.S.x > 86 ? '老闆摸鬍子的速度變快了。' : '阿姨摸了摸頭髮：「三個月才燙一次啦。」她看起來很高興，但是章還是要你自己集。'), keepcard: c => c.t(c.S.inv.card ? '一人只有一張。你決定留著。' : '你還沒有集點卡。'), keep: c => c.t('老闆：「燈籠不能帶走，答案可以。」'), hit: c => c.t('阿姨看了你一眼。你立刻道歉。'), nopay: c => c.t('阿姨：「集點卡免費啦。那錢你收好，49 元很難湊得剛剛好。」'),
      answer(c, p) { const S = c.S; if (S.f.s1) return c.t('老闆：「答對過了，換別攤。」'); if (!c.reach('vendor')) return; if (!needCard(c)) return; c.t('老闆的鬍子停了：「超商。對。」\n「我這題出了二十年，每個人都答錯。你怎麼會知道？」\n你低頭看了看自己的制服。'); stamp(c, 's1', 'riddle'); },
      wrong: (c, p) => { if (!c.reach('vendor')) return; c.t(`老闆搖頭：「『${String(p.quote || '').slice(0, 10)}』？${/醫院|旅館|飯店|賓館/.test(p.quote) ? '那邊有床。' : /加油站|網咖|警察局/.test(p.quote) ? '那邊買不到茶葉蛋。' : '那邊晚上會關門。'}」\n「再想想。你可能比誰都熟。」`); }
    },
    free(c, s, p) {
      if (/^(請問)?(可以|能不能|能|可不可以).*(給|拿|要|領).*(卡|一張).*(嗎|[?])/.test(s) && c.S.x < 86) return { status: 'ok', act: 'do', fn: 'card', said: 1 };
      if (['help', 'inv', 'take', 'exit'].includes(p.act) || ['look', 'read'].includes(p.act) && /看|讀|找|是什麼|檢查/.test(s) || p.act === 'go' && !/(說|答|猜)/.test(s)) return null;
      if (/^(我)?(要|想)?放棄(了)?$/.test(s) && c.S.x > 86) return { status: 'ok', act: 'do', fn: '#', text: '老闆：「放棄也可以，章就沒有了。」他看了看你的制服，摸摸鬍子，「你真的不知道？」', said: 1 };
      if (/^(我要)?猜(燈謎|謎語|謎題)$/.test(s)) return { status: 'ok', act: 'do', fn: 'ask', said: 1 };
      // 整句就是答案才算；提到超商的閒聊先問清楚
      const STORE = '(24小時|二十四小時)?(統一|便利)?超商|(24小時|二十四小時)?(的)?便利商[店電]|便利店|便利超商|ok便利店|ok超商|7.?11(便利商店)?|7-?eleven|小[七7]|全家(便利商店)?|萊爾富|24小時商店|二十四小時商店|我們店|我(們)?的店|我(們)?(工作|上班)的(地方|店|那種店)';
      const a = (p.act === 'say' ? GN.normalize(p.quote || '') : s).split(/[,，]/).filter(x => !/^(因為|我知道|老闆|走)/.test(x)).join('').replace(/因為.*$/, '').replace(/^(答案|謎底|我猜|猜|說|回答|應該|一定|可能|該不會|就|是不是|是|:|:)+/, '').replace(/^(永不打烊|不打烊|從不打烊|不會關門|24小時|開著燈|永遠亮著燈)(營業)?的/, '').replace(/^(回答|說)/, '');
      if (new RegExp(`^(${STORE})(吧|嗎|啦|啊|嘛|喔|呀|對嗎|對吧|對不對)*[?!。]*$`).test(a)) return { status: 'ok', act: 'do', fn: 'answer', said: 1 };
      if (c.S.f.s1) return null;
      if (p.status !== 'neg' && !/不|沒|去|回|想|在哪/.test(a) && /超商|便利商店/.test(a) && a.length < 14) return { status: 'ok', act: 'do', fn: 'answer', lab: '回答超商', doubt: 1 };
      if (/猜不/.test(s)) return { status: 'ok', act: 'do', fn: 'ask', said: 1 };
      if (!/超商|便利/.test(a) && /^(我猜|猜|答案|謎底)/.test(s) && a && !/謎|燈|什麼/.test(a) || /^.{0,6}(店|超市|市場|醫院|加油站|網咖|旅館|飯店|賭場|警察局|夜市|百貨公司|大賣場|餐廳|銀行)$/.test(a) && a.length < 8) return { status: 'ok', act: 'do', fn: 'wrong', quote: a, said: 1 };
      return null;
    }, first: true,
    say: (c, q) => /卡/.test(q) && !/不/.test(q) && c.S.x < 86 ? c.S.f && GN.ROOMS.night.fns.card(c) : c.S.x < 80 ? c.t('阿姨：「好啦好啦，去玩啦。」') : c.t('老闆：「這不是答案。題目在燈籠上，猜一種店。」'),
    help: c => !c.S.inv.card ? '先跟左邊的阿姨拿一張集點卡。' : !c.S.f.s1 ? '看看燈籠上的謎題。永遠不打烊、什麼都有賣……你在那裡站了三年。' : '這裡的章蓋到了。往右走，還有別的攤子。'
  });

  room('toss', {
    act: 3, name: '套圈圈', person: 'vendor', block: S => [[24, 74, 136, S.f.rope ? 98 : 122]],
    alias: { manager: 'vendor', guard: 'vendor', punchcard: 'card', drink: 'soda', sign: 'tossrule', rules: 'tossrule', shelf: 'soda', money: 'pay', floor: 'rope', board: 'tossrule', slot: 'soda' },
    spot: S => ({ rope: [80, S.f.rope ? 104 : 128, 60, 22], ring: [80, S.f.rope ? 104 : 128, 60, 24], vendor: [80, S.f.rope ? 104 : 128, 64, 24], soda: [80, S.f.rope ? 104 : 128, 60, 24] }),
    exits: { left: { to: 'night' }, right: { to: 'tofu' } },
    see: [['瓜子', '瓜子殼堆成一座小山。老闆今天很閒。'], ['彈珠$', '每個瓶子裡都有一顆彈珠，叮叮響。'], ['招牌|攤子', '招牌寫著：「套中就送。至今沒送過。」']],
    enter: '套圈圈攤。獎品是遠遠一排彈珠汽水，圈圈比瓶子大不了多少。\n地上拉著一條紅繩子，繩子到瓶子的距離，大概有半顆小行星。\n老闆蹺著腳：「第一次玩免費，後面記帳。」',
    look: {
      store: c => c.t('後面是一排彈珠汽水，前面是紅繩子' + (c.S.f.rope ? '，已經被你搬到瓶子前面了。' : '，離瓶子很遠。') + '\n柱子上貼著遊戲規則。左邊是入口，右邊有很濃的臭豆腐味。'),
      tossrule: c => c.t('《遊戲規則》\n一、腳不得超過繩子。\n二、套中即得獎，並蓋一章。\n三、繩子的位置，本攤沒有意見。'), rope: c => c.t(c.S.f.rope ? '繩子就在瓶子前面。規則沒有說不行。' : '一條紅繩子，隨便放在地上，兩頭都沒有綁。\n規則只說腳不能超過它。'),
      ring: c => c.t('竹圈圈，輕得像沒有重量，風一吹就偏。'), soda: c => c.t(c.S.inv.soda ? '一瓶冰的彈珠汽水，瓶子裡的彈珠叮叮響。很解辣。' : c.S.f.s2 ? '獎品還有很多，但一人限一瓶。' : c.S.f.rope ? '一排彈珠汽水，就在繩子前面。伸手就到。' : '一排彈珠汽水，離繩子很遠。'), vendor: c => c.t(c.S.f.s2 ? '老闆蹲在地上量繩子的長度，準備拿鐵釘。' : '老闆蹺著腳嗑瓜子，完全不擔心有人會套中。'), card: cardLook
    },
    cmds: [['(繩|線).*(往|向)(後|回|外)|(往|向)後.*(繩|線)', 'ropeback', '把繩子往後搬'], ['(丟|扔|投).{0,4}(員工證|證件|掃描器|老闆|集點卡|錢)|把(員工證|證件|集點卡).*丟', '#', '試試看', '老闆：「只能丟圈圈。」你把東西收好。'], [vn('搬|移|推|拉|拖|挪|動|弄|往前|靠近|踢|拿|撿|放|換|改|調|擺', '繩|紅線|那條線|這條線|地上的線|(?<![視底曲光路])線(?!上|電)'), 'rope', '搬繩子'], [vn('丟|扔|套|投|拋|甩|玩|射|放', '(?<![眼友])圈|瓶|汽水') + '|^(我要|開始|再)*(丟|套|玩|投)(一次|看看|吧|遊戲|一局)*$|再來一次|^來一局$|瞄準.*[丟套]', 'toss', '丟圈圈'], ['(跨|走|跳|超)過.*(繩|線)|跨過去', 'cross', '跨過繩子'], ['(剪|割|切|燒|咬)斷?.*繩|作弊|耍詐', 'cheat', '作弊'], [vn('偷|拿|搶', '汽水|瓶子|獎品'), 'steal', '拿汽水']],
    does: { 'move rope': 'rope', 'take rope': 'rope', 'put rope': 'rope', 'throw ring': 'toss', 'throw *': 'toss', 'use ring': 'toss', 'take ring': 'ringtake', 'take soda': 'steal', 'talk *': 'chat', 'drink soda': 'later', 'buy *': 'buy', 'give pay': 'buy', 'attack vendor': 'chat', 'jump *': 'cross' },
    fns: {
      rope(c) { const S = c.S; if (S.f.rope) return c.t('再搬就要套到老闆了。'); if (!c.reach('rope')) return; S.f.rope = 1; S.y = Math.min(S.y, 128); c.t('你撿起繩子，往前走，放在瓶子正前方。\n老闆瓜子掉了一地：「你……規則上……」\n他自己看了三遍規則：「……沒有寫不行。」'); },
      toss(c) { const S = c.S; if (S.f.s2) return c.t('老闆：「一人限中一次。拜託。」'); if (!c.reach('ring')) return; if (!S.f.rope) { S.f.miss = (S.f.miss || 0) + 1; return c.t(['圈圈飛出去，在空中轉彎，套住了老闆的腳。「不算。」', '圈圈飛得很漂亮，落在隔壁攤的臭豆腐上。', '圈圈根本沒飛到一半。這個距離，套中才有鬼。\n問題好像不是手，是繩子。'][Math.min(2, S.f.miss - 1)]); } if (!needCard(c)) return; S.inv.soda = 1; c.t('你手一伸，把圈圈輕輕放在瓶口上。噹。\n老闆咬著牙，把一瓶冰的彈珠汽水遞給你：「下次我把繩子釘死。」'); stamp(c, 's2', 'ring'); },
      ropeback: c => c.t(c.S.f.rope ? '好不容易才搬過來的。' : '再往後，就要從隔壁星球丟了。老闆很贊成。'),
      cheat: c => c.t('老闆：「規則寫三條，沒寫的都可以。寫了的不行。剪繩子要賠。」\n你又看了一次那三條規則。'),
      cross: c => c.t('老闆：「腳！腳不能過繩子！」你縮了回來。\n規則只管腳和繩子，沒有管別的。'), steal: c => c.t(c.S.f.s2 ? '老闆：「一人限一瓶。」' : '老闆：「要用套的，不能用拿的。」'), ringtake: c => c.t('圈圈在你手上了。直接丟就好。'), later: c => c.t(c.S.inv.soda ? '你決定先留著。右邊那個臭豆腐味，聞起來就很辣。' : '還沒有套到。'),
      chat: c => c.t(c.S.f.s2 ? '老闆：「你是第一個套中的。也是最後一個。」' : '老闆：「規則貼在柱子上，看清楚。腳不要過繩子就好，其他隨便你。」'), buy: c => c.t('老闆：「第一次免費。獎品不賣，要套。」')
    },
    first: true, free: (c, s) => /^(我)?(要)?趁.{0,8}(不|沒).{0,4}(搬|移|推|拉|挪|動|拿|把).*(繩|線)/.test(s) && !/[?]|嗎/.test(s) ? { status: 'ok', act: 'do', fn: 'rope', said: 1 } : null,
    say: (c, q) => c.t('老闆：「有話用圈圈說。」'),
    help: c => c.S.f.s2 ? '這裡的章蓋到了。右邊是臭豆腐攤。' : c.S.f.rope ? (c.S.inv.card ? '現在很近了，丟圈圈吧。' : '先去左邊跟阿姨拿集點卡。') : '看看柱子上的規則。它說繩子的位置，本攤沒有意見。'
  });

  room('tofu', {
    act: 3, name: '臭豆腐攤', person: 'vendor', block: () => [[34, 74, 128, 108]],
    alias: { manager: 'vendor', guard: 'vendor', punchcard: 'card', drink: 'soda', sign: 'challenge', rules: 'challenge', board: 'challenge', pot: 'stinky', slot: 'stinky', counter: 'vendor' },
    spot: () => ({ stinky: [82, 116, 52, 16], vendor: [82, 116, 52, 16] }),
    exits: { left: { to: 'toss' }, right: { to: 'alley' } },
    see: [['頭髮|頭頂', c => c.S.f.hot ? '你的頭髮在冒煙。快喝冰的！' : '你的頭髮還在。先記住它現在的樣子。'], ['黑印|人形|黑的', '牆上有一片人形的黑印，姿勢很痛苦。他沒有自備飲料。'], ['辣椒', '辣椒裝在鉛盒裡。'], ['夾子', '鈦合金的夾子，已經換過三支。'], ['火$|瓦斯', '火開得很大。瓦斯桶躲在最遠的角落。'], ['筷子', '筷子融化了一半。它盡力了。'], ['面罩', '焊接用的面罩，玻璃是黑的。她說這樣才看得清楚火候。'], ['招牌', '招牌寫著「宇宙辣」，漆已經起泡。'], ['油鍋|鍋子?$', '油鍋紅得發亮，冒出來的泡泡看起來在求救。']],
    enter: '臭豆腐攤。招牌寫著「宇宙辣」，鍋子上方的空氣在扭曲。\n老闆娘戴著焊接面罩：「挑戰吃完一塊，蓋章。吃不完，也算你勇敢。」',
    look: {
      store: c => c.S.f.hot ? c.t('你的頭髮在冒煙，看什麼都是紅的。快喝冰的！') : c.t('一口紅得發亮的油鍋，一位戴面罩的老闆娘，一張挑戰告示。左邊是套圈圈，右邊是一條暗巷。'), stinky: c => c.t('一塊臭豆腐，紅色的，會發光。旁邊的筷子已經融化一半。'),
      challenge: c => c.t('《宇宙辣挑戰》\n吃完一塊，蓋一章。\n「本攤不提供飲料。請自備冰的。上一位沒有自備，牆上那片黑的就是他。」'), vendor: c => c.t('老闆娘戴著焊接面罩，手上的夾子是鈦合金的。'), soda: c => c.t(c.S.inv.soda ? '冰的彈珠汽水，正好解辣。' : '你沒有冰飲料。套圈圈的獎品就是汽水。'), wall: c => c.t('牆上有一片人形的黑印，姿勢很痛苦。'), card: cardLook
    },
    cmds: [['^(我要)?(不|小|中|微|大|特)辣(就好)?$', '#', '試試看', '老闆娘：「只有一種辣。宇宙辣。」'], [vn('吃|咬|嚐|吞|塞|挑戰|參加|試吃|來一?[塊份]|點一?[塊份]|給我一?[塊份]|要一?[塊份]|夾', '臭豆|豆腐|一塊|一口|宇宙辣|挑戰') + '|^(我要|開始|接受|參加|來)*挑戰(吧|看看)?$|^給我一?[塊份]$|^(我要)?吃$|^開吃$|^來一?[塊份]$', 'eat', '吃臭豆腐'], [vn('喝|灌|開|用', '汽水|沙士|飲料|彈珠') + '|^(我要|快|趕快)?喝(掉|水|冰的|點冰的)?$|^解辣$', 'drink', '喝汽水']],
    does: { 'eat *': 'eatany', 'eat stinky': 'eat', 'take stinky': 'eat', 'buy *': 'eat', 'drink *': 'drink', 'drink soda': 'drink', 'use soda': 'drink', 'open soda': 'drink', 'talk *': 'chat', 'take soda': 'drink', 'smell *': 'smell' },
    fns: {
      eat(c) { const S = c.S; if (S.f.s3) return c.t('你的舌頭替你拒絕了。'); if (S.f.hot) return c.t('你嘴裡已經有一塊了！快喝點冰的！'); if (!c.reach('stinky')) return; if (!S.inv.soda && !S.inv.drink) return risky(c, 'fire', '老闆娘按住你的手：「你沒帶冰飲料？告示看一下。」\n牆上那片人形的黑印，好像在搖頭。', '沒有冰飲料，真的要吃嗎？'); if (!needCard(c)) return; S.f.hot = 12; S.moving = false; c.sfx('warn'); c.t('你一口吞下去。\n一秒，沒事。兩秒，沒事。\n第三秒，你看見了宇宙的誕生。你的頭髮開始冒煙！快喝點冰的！'); },
      drink(c) { const S = c.S, k = S.inv.soda ? 'soda' : S.inv.drink ? 'drink' : null; if (!k) return c.t('你沒有冰飲料。套圈圈的獎品就是汽水。'); if (!S.f.hot) return c.t(S.f.s3 ? '已經不辣了，留著吧。' : '先留著。你等一下會很需要它。'); S.inv[k] = 0; S.f.hot = 0; c.t('你把冰飲料整瓶灌下去。嘶——\n耳朵冒出兩道白煙，像蒸汽火車進站。\n老闆娘掀開面罩，第一次露出笑容：「有前途。」'); stamp(c, 's3', 'spicy'); },
      scream: c => c.t('你張開嘴，噴出一道火，把告示的邊邊燒焦了。\n老闆娘：「吐出來不算喔。快喝冰的！」'),
      eatany(c, p) { const k = p && p.target; if (k === 'soda' || k === 'drink') return this.drink(c); if (k && k !== 'stinky') return c.t('現在不是吃那個的時候。老闆娘在看你。'); this.eat(c); },
      chat: c => c.t(c.S.f.s3 ? '老闆娘：「右邊那條巷子有機器人在查證件。你長得不像壞人，也不像照片。」' : '老闆娘：「吃一塊，蓋一章。先問你，有帶冰的嗎？」'), smell: c => c.t('你的鼻子請了三天假。')
    },
    step(c, dt) { const S = c.S; if (S.f.hot > 0) { S.f.hot -= dt; if (S.f.hot <= 0) { S.f.hot = 0; c.die('fire'); return true; } if (S.moving && (S.x < 12 || S.x > 148)) { S.moving = false; } } },
    first: true,
    free: (c, s) => c.S.f.hot && /滅火|哈氣|吹氣|搧|大叫|尖叫|啊{2}|吐|好辣|救命/.test(s) && !/[汽氣]水|飲料|沙士|喝|冰/.test(s) ? { status: 'ok', act: 'do', fn: 'scream', said: 1 } : c.S.f.hot && /[汽氣]水|飲料|沙士|喝|冰的/.test(s) && !/聽說|叫我|早知道|我媽|隔壁|不|別|沒|會|店長|[?]|如果|要是|為什麼|什麼|嗎|^那|的客人|的人|^看/.test(s) ? { status: 'ok', act: 'do', fn: 'drink', said: 1 } : null,
    say: (c, q) => c.S.f.hot ? c.t('你一開口就噴出一道火。快喝點冰的！') : c.t('老闆娘：「用吃的，不要用說的。」'),
    help: c => c.S.f.s3 ? '往右走是暗巷，過去就是二手車行。' : c.S.f.hot ? '喝汽水！快！' : !c.S.inv.card ? '老闆娘要在集點卡上蓋章。先去入口跟阿姨拿一張卡。' : c.S.inv.soda || c.S.inv.drink ? '你有冰飲料，可以挑戰了。吃臭豆腐，然後馬上喝。' : '先準備冰的飲料。套圈圈的獎品就是汽水。'
  });

  room('alley', {
    act: 3, name: '暗巷', person: 'guard', alias: { rules: 'poster', board: 'poster', camera: 'poster', sign: 'poster', robot: 'guard', self: 'self', mic: 'guard' },
    spot: () => ({ poster: [42, 88, 26, 14] }), block: () => [],
    exits: { left: { to: 'tofu' }, right: { to: 'lot' } },
    see: [['紅衣服|紅色', '紅衣服的是永不遲的警衛。阿姨提醒過你。'], ['車行|燈光', '右邊巷口的燈光就是二手車行。'], ['巷', '一條窄巷，左邊是臭豆腐味，右邊是車行的燈光。'], ['招牌', '招牌都背對著這條巷子。這裡沒有人想被看見。'], ['照片$', '警衛手上的照片，跟你員工證上的是同一張。看起來有六十歲。']],
    enter: '暗巷。牆上貼著一張很大的通緝海報。\n巷子中間站著一個永不遲的警衛，看到你就舉起手：「臨檢。」',
    look: {
      store: c => c.t('一條窄巷。左邊牆上有一張通緝海報' + (c.S.f.idok ? '，警衛靠在牆邊，還在找照片上的人。' : '，警衛擋在巷子中間。') + '右邊透出車行的燈光。'),
      poster: c => c.t('《通緝》賴大業，大夜班店員。遺失包裹經手人。\n用的是你員工證上的照片。照片裡的人滿臉皺紋，眼神渙散，看起來有六十歲。\n那天你剛值完三個大夜班。'), guard: c => c.t(c.S.f.idok ? '警衛盯著海報，再盯著路人，非常認真。' : '警衛拿著一張通緝照片，挨個比對。胸口螢幕寫著：「只認照片，不認人。」')
    },
    cmds: [[vn('給|交|遞|拿(?!去|著)|出示|出事|亮(?!晶)|掏|秀|顯示|讓', '員工證|證件|識別證|身分證|工作證') + '|^(接受|配合)?(臨檢|檢查)$', 'show', '出示員工證'], ['臉|口罩|裝老|假裝|易容|低頭|裝作|躲起來|裝死', 'hide', '遮住臉'], ['硬闖|闖過|衝過|逃跑|快跑|繞過|溜過|跑過|^跑$', 'run', '硬闖'], [vn('撕|拿|扯', '海報|通緝'), 'tear', '撕海報'], [vn('打|攻擊|踢|揍|推', '警衛|機器人'), 'run', '打警衛']],
    does: { 'give idcard': 'show', 'use idcard': 'show', 'touch idcard': 'show', 'take idcard': 'show', 'talk *': 'chat', 'shoo *': 'chat', 'take poster': 'tear', 'attack guard': 'run', 'move guard': 'run', 'scan idcard': 'show', 'bribe *': 'bribe', 'give pay': 'bribe', 'throw idcard': 'show', 'wear idcard': 'show' }, noun: { idcard: 'give' }, first: true,
    free: (c, s, p) => /^這(就)?是我的?(員工證|證件|識別證)$/.test(s) ? { status: 'ok', act: 'do', fn: 'show', said: 1 } : /不是(賴大業|他|她|我|照片|海報)/.test(s) && !/[?]|嗎/.test(s) ? { status: 'ok', act: 'do', fn: 'deny', said: 1 } : null,
    fns: {
      show(c) { const S = c.S; if (S.f.idok) return c.t('警衛：「查過了。你不是他。」'); S.f.idok = 1; S.f.chk = 1; c.point('photo'); c.sfx('chime'); c.t('你硬著頭皮遞出員工證。\n警衛看看照片，看看你，再看看照片。\n「照片與本人不符。」它把證件還給你，「你不是賴大業。放行。」\n你不知道該高興還是難過。那張照片真的這麼老嗎？'); },
      run: c => risky(c, 'wanted', '你的腳才動了一下，警衛的槍口就跟著動了一下：「臨檢期間請勿移動。請出示證件。」', '真的要硬來嗎？'), deny: c => c.t(c.S.f.idok ? '警衛：「我知道。查過了。」' : '警衛：「口說無憑，請出示證件。」'), hide: c => c.t(c.S.f.idok ? '不用躲了。它認的是照片，不是你。' : '警衛湊近看了看：「請勿遮擋。請出示證件。本公司只認照片。」'), tear: c => c.t('你想撕，但膠水是永不遲的，貼得比什麼都牢。'), bribe: c => c.t('警衛：「賄賂警衛，加一條。」它很有禮貌地沒有記下來。請出示證件就好。'),
      chat: c => c.t(c.S.f.idok ? '警衛：「看到這個人請通報。大約六十歲，看起來很累。」' : '警衛：「臨檢。請出示證件。本公司只認照片，不認人。」')
    },
    say: (c, q) => c.S.f.idok ? c.t('警衛：「慢走。看到照片上的人請通報。」') : c.t(/不是|不認識|路過/.test(q) ? '警衛：「口說無憑，請出示證件。」' : '警衛：「請出示證件。」'),
    step(c) { const S = c.S; if (S.f.idok || !S.moving || S.x < 70) return; S.x = 68; S.moving = false; c.save(); c.t('警衛伸手擋住你：「臨檢。請出示證件。」\n海報上就是你的照片。你口袋裡的員工證，也是同一張照片。'); return true; },
    help: c => c.S.f.idok ? '往右走就是車行。' : '警衛只認照片，不認人。看看海報上那張照片，像你嗎？'
  });

  room('lot', {
    act: 3, name: '二手車行', person: 'dealer', block: () => [[14, 74, 48, 98], [64, 74, 150, 110]],
    alias: { manager: 'dealer', guard: 'dealer', ship: 'truck', cart: 'truck', pod: 'truck', punchcard: 'card', bus: 'truck', waybill: 'card', launchbtn: 'truck', panel: 'truck', sign: 'pricetag', rules: 'pricetag', slot: 'dealer', board: 'pricetag' },
    spot: () => ({ dealer: [32, 106, 30, 16], truck: [106, 118, 50, 16], awning: [106, 118, 50, 16] }),
    exits: { left: { to: 'alley' } },
    see: [['照片$', c => c.S.f.ship ? '駕駛座旁邊的照片，前任車主笑得很開心。起飛前拍的。' : ''], ['擋風玻璃', '擋風玻璃上的價格牌：「集點卡三點，或現金八百萬。不收 49 元，每個人都問。」'], ['貼紙|提醒', '駕駛座貼著：「起飛前請收遮雨棚。上一任車主沒收。」'], ['點火|按鈕', '點火鈕很大一顆，跟瓦斯爐的一模一樣。'], ['牙籤', '牙籤一直在左邊。他從來不換邊。'], ['瓦斯', '瓦斯是滿的。這是這台車唯一全新的東西。'], ['母艦', '外面那個白白的、很大的就是永不遲母艦。你要開這台餐車過去。'], ['看(一下)?(那艘|這艘)?船$', '餐車太空船，煎台還有油光。引擎靠瓦斯推動。'], ['遺照|前任|車主', '前任車主笑得很開心。照片是起飛前拍的。'], ['儀表板|紅字', '儀表板上最大的一顆燈，標著「遮雨棚」。'], ['方向盤', '方向盤油油的，還有一點蔥花。'], ['招牌', '招牌寫著：「阿財車行。不退不換。」']],
    enter: '二手車行。唯一的一台，是退役的餐車太空船，側面還撐著紅白條紋的遮雨棚。\n老闆阿財叼著牙籤走過來：「識貨。只有這一台。」',
    look: {
      store: c => c.t('阿財站在左邊。右邊是一台餐車太空船，遮雨棚' + (c.S.f.fold ? '收好了。' : '還撐開著。') + (c.S.f.ship ? '\n鑰匙已經在你手上。' : '')), dealer: c => c.t('阿財，牙籤換邊的時候表示要殺價，但他從來不換邊。'),
      truck: c => c.t(`餐車太空船，煎台還有油光。引擎靠瓦斯推動。\n駕駛座貼著：「起飛前請收遮雨棚。上一任車主沒收。」` + (c.S.f.ship ? '' : '\n擋風玻璃上有價格牌。')), awning: c => c.t(c.S.f.fold ? '遮雨棚收得整整齊齊。' : '紅白條紋的遮雨棚，整片撐開，像翅膀。它不是翅膀。'), pricetag: c => c.t('價格牌：「集點卡三點，或現金八百萬。不收 49 元，每個人都問。」'), card: cardLook
    },
    cmds: [['殺價|討價還價|講價|便宜|打折|算我', '#', '試試看', '阿財的牙籤沒有換邊。「三點，或八百萬。」'], ['(付|給|拿出?).{0,4}(49|四十九)(元|塊)?', 'nopay', '付 49 元'], ['插(上)?鑰匙|用鑰匙|鑰匙.*(發動|開|啟動)', 'fly', '開餐車起飛'], ['(給|交|換|兌換|拿出|秀|出示|買).{0,4}(集點卡|點數|卡片|餐車|鑰匙)|(集點卡|點數|卡片?).{0,3}(給|交|換|兌換)|用(集點卡|點數|卡)|^(我)?(想|要)*(跟.{2,3})?(換|買|兌換|要)(這|那)?(一)?(台|艘)?(車子?|船|餐車|太空船|交通工具.*)?$|^給卡$|集滿了|用三點|三點.*(蓋|集|都|換(?!班))|集(滿|到|齊|好)(了)?三點|^我?要這(一)?台$', 'trade', '用集點卡換餐車'], [vn('收|折(?!價)|摺|捲|關(?!我)|放下(?!來)|合|疊|拆', '[遮雨陽]+[棚篷蓬]|[棚篷]子|帳篷|棚|紅白條紋|翅膀'), 'fold', '收遮雨棚'], ['(起飛|出發|上車|發動引?擎?|開車|升空)(之|以)?[前後]|上車睡', 'precheck', '檢查餐車'], ['^(要|我要)*(飛|飛走|飛上去|飛去.*|啟動|發車|走吧|啟動引擎|前往母艦|去母艦|按點火.*)$|發動|點火|起飛|開車|出發|開走|駕駛|發射|開(餐車|太空船|船)|上(餐車|車|船)|坐(上|進)|踩油門|開瓦斯', 'fly', '開餐車起飛']],
    does: { 'give card': 'trade', 'use card': 'trade', 'buy *': 'trade', 'buy truck': 'trade', 'talk *': 'chat', 'take truck': 'fly', 'enter truck': 'fly', 'sit truck': 'fly', 'sit *': 'fly', 'use truck': 'fly', 'launch *': 'fly', 'press truck': 'fly', 'open truck': 'fly', 'climb truck': 'fly', 'close awning': 'fold', 'take awning': 'fold', 'move awning': 'fold', 'use awning': 'fold', 'clean awning': 'fold', 'drop awning': 'fold', 'open awning': 'open', 'give pay': 'nopay', 'heat *': 'fly', 'go truck': 'fly' },
    free: (c, s, p) => /^(看|檢查|拿)(一下)?(餐車的)?鑰匙$/.test(s) ? { status: 'ok', act: 'do', fn: 'key', said: 1 } : null,
    fns: {
      trade(c) { const S = c.S; if (S.f.ship) return c.t('餐車已經是你的了。阿財不收回。'); if (!S.inv.card) return c.t('阿財：「集點卡呢？三點，換這台。」\n入口的阿姨有發卡。'); const n = stamps(S); if (n < 3) return c.t(`阿財看了看卡：「才 ${n} 點。要三點。」\n還缺：${[!S.f.s1 && '燈謎', !S.f.s2 && '套圈圈', !S.f.s3 && '臭豆腐'].filter(Boolean).join('、')}。`); if (!c.reach('dealer')) return; S.inv.card = 0; S.f.ship = 1; c.point('ship'); c.sfx('point'); c.t('阿財對著燈光檢查三個章，把鑰匙丟給你：「成交。不退不換。」\n「母艦就在外面那個白白的。你去那邊幹嘛？……算了，我不想知道。」\n「起飛前遮雨棚記得收。」'); },
      fold(c) { const S = c.S; if (!S.f.ship) return c.t('阿財：「還沒買，不要亂摸。」'); if (S.f.fold) return c.t('已經收好了。'); if (!c.reach('awning')) return; S.f.fold = 1; c.sfx('click'); c.t('你把遮雨棚搖下來，摺好，扣緊。三年的打烊經驗，雖然你們店從來不打烊。'); },
      precheck: c => c.t(c.S.f.fold ? '你繞了餐車一圈。瓦斯夠，棚子收了，煎台還有油光。可以起飛了。' : '你繞了餐車一圈。瓦斯夠，煎台還有油光……遮雨棚還撐著。'), key: c => c.t(c.S.f.ship ? '餐車的鑰匙，掛著一個小小的鍋鏟吊飾。' : '鑰匙在阿財手上，他轉了一圈又一圈。'),
      open: c => c.t(c.S.f.fold ? '好不容易才收好的。' : '它已經開得很大了。該擔心的是收起來。'),
      fly(c) { const S = c.S; if (!S.f.ship) return c.t('阿財：「先付帳。集點卡三點。」'); if (!c.reach('truck')) return; if (!S.f.fold) return risky(c, 'awning', '你坐上駕駛座，手放在點火鈕上。儀表板亮起紅字：「遮雨棚未收。」\n旁邊貼著前任車主的遺照。', '遮雨棚還開著，真的要起飛嗎？'); c.point('fly'); c.sfx('win'); c.next(4); },
      chat: c => c.t(c.S.f.ship ? '阿財：「不退不換喔。遮雨棚收好再飛。」' : '阿財：「集點卡三點，換這台。現金也可以，八百萬。」'), nopay: c => c.t('阿財：「49 元？每個人都問。不收。」')
    },
    say: (c, q) => /再見|掰|謝/.test(q) ? c.t('阿財揮了揮手：「飛慢一點。保固到門口為止。」') : c.t('阿財：「講價喔？沒有在講的。」'),
    help: c => !c.S.f.ship ? (stamps(c.S) < 3 ? '要集滿三點：燈謎、套圈圈、臭豆腐。' : '把集點卡給阿財。') : !c.S.f.fold ? '駕駛座貼了一張提醒。先收遮雨棚。' : '可以起飛了。'
  });

  // ═════════ 第四幕　永不遲母艦 ═════════
  room('bay', {
    act: 4, name: '母艦・卸貨區', person: 'guard', block: () => [[8, 74, 62, 104]],
    alias: { ship: 'mothership', cart: 'truck', robot: 'guard', sign: 'bayrule', rules: 'bayrule', monitor: 'guard', board: 'bayrule', pod: 'truck' },
    spot: () => ({ guard: [112, 118, 60, 50] }),
    exits: { right: { to: 'label' } },
    see: [['肚子', '機器人沒有肚子。但那裡一直發出很長的警示音。'], ['臭豆腐|宵夜|煎台', '餐車裡還有一份臭豆腐，熱的。聞得到的人都會餓，聞不到的也會。'], ['螢幕', '胸口螢幕寫著：「加班中。晚餐：未送達。已遲到四小時。」']],
    enter: '永不遲母艦的卸貨區，又白又亮，像冷藏庫。\n餐車才停好，一個警衛就走過來：「非本公司車輛。請說明來意。」\n它的肚子發出一聲長長的警示音。',
    look: {
      store: c => c.t('左邊是你的餐車，還有臭豆腐味。右邊的門通往貼標站' + (c.S.f.deliv ? '，警衛讓開了。' : '，警衛擋在門口。') + '牆上有一張公告。'), truck: c => c.t('餐車的煎台還是熱的。側面寫著「宵夜外送」，是前任車主留下的。'),
      guard: c => c.t(c.S.f.deliv ? '警衛在找湯匙。' : '警衛盯著你的餐車。胸口螢幕寫著：「加班中。晚餐：未送達。已遲到四小時。」'), door: c => c.t(c.S.f.deliv ? '門開著，往右走就是貼標站。' : '通往貼標站的門。警衛站在門口，肚子一直叫。'), mothership: c => c.t('永不遲母艦。從裡面看，它只是一座很大的倉庫。'), bayrule: c => c.t('《門禁須知》\n推銷、傳教、應徵，一律驅離。\n外送請直接上樓。')
    },
    cmds: [['(按|敲|開|推|打開).{0,3}門鈴?|^(我要)?(走)?進(去|門)$', 'gate', '進門'], ['衝進|硬衝', 'push', '硬闖'], ['(拿|端)(起|走)?(一份|那份)?臭豆腐$', '#', '試試看', '臭豆腐先放在煎台上，還是熱的。警衛的鏡頭一直跟著你的手。\n它想知道你是來做什麼的。'], ['外[送賣]|送(餐|便當|宵夜|晚餐|飯|吃的|食物)|foodpanda|ubereats|你的(晚餐|餐點?(?![具車])|便當)|您的餐點|點的餐|^(晚餐|便當|宵夜)(來了|到了)?$|^吃飯了$', 'deliver', '說是外送'], [vn('給|交|遞|送|端|拿出', '餐點|便當|臭豆腐|茶葉蛋|宵夜|晚餐|吃的|食物'), 'deliver', '送上晚餐'], ['(臭豆腐|餐點?|便當|晚餐|宵夜|外[送賣]).{0,3}(到了|來了|好了|送到)|有人點|[叫點訂]的(餐|外|晚|宵)|請.*吃', 'deliver', '說是外送'], ['(做|煮|炸|煎)', 'cook', '做宵夜'], ['應徵|傳教|推銷|拉保險|賣(東西|保險)', 'spiel', '說明來意'], ['(送|取|載)貨', 'cargo', '送貨'], ['硬闖|衝過|闖過|繞過|溜進', 'push', '硬闖']],
    does: { 'talk *': 'chat', 'shoo *': 'push', 'attack guard': 'push', 'move guard': 'push', 'give egg': 'deliver', 'give idcard': 'noid', 'give pay': 'nopay', 'bribe *': 'nopay', 'talk ship': 'chat' },
    fns: {
      gate: c => c.t(c.S.f.deliv ? '門開著，往右走。' : '警衛擋在門口：「請先說明來意。」它的肚子響了一聲。'),
      deliver(c) { const S = c.S; if (S.f.deliv) return c.t('警衛：「請直接上樓。湯匙呢？」'); if (!c.reach('guard')) return; S.f.deliv = 1; c.point('deliver'); c.sfx('chime'); c.t('你站直身體：「您好，外送。」\n警衛的紅燈變成綠燈：「四小時了。」它的聲音有點抖，「請進。直接上樓。」\n你從餐車裡端出一份臭豆腐給它。它說它不會哭，它沒有那個功能。'); },
      push: c => risky(c, 'spam', '警衛一步都沒讓：「推銷一律驅離。驅離的方式是從氣閘。」\n它再問一次：「請說明來意。」', '真的要硬闖嗎？'), chat: c => c.t(c.S.f.deliv ? '警衛：「請直接上樓。」' : '警衛：「請說明來意。推銷、傳教、應徵，一律驅離。」\n它的肚子又響了一聲。（直接打出你要說的話。）'),
      hungry: c => c.t(c.S.f.deliv ? '警衛：「不餓了。」它的燈是綠的。' : '警衛：「本機沒有飢餓功能。」它的肚子叫了一聲，「……晚餐已遲到四小時。」'),
      spiel: (c, p) => GN.ROOMS.bay.say(c, p.part || p.norm),
      cook: c => c.t('你回頭看了看餐車的煎台。還是熱的，臭豆腐也還有。\n警衛的鏡頭跟著你轉過去：「請說明來意。」'), cargo: c => c.t('警衛：「貨物請走輸送帶。人員請說明來意。」\n它停了一下：「……貨物裡有吃的嗎？」'),
      noid: c => c.t('警衛：「照片與本人不符。請不要拿別人的證件。說明來意就好。」'), nopay: c => c.t('警衛：「錢不能吃。」')
    },
    say(c, q) { const S = c.S; const n = GN.normalize(q); if (/[他它牠].*(嗎|[?])$/.test(n) && !S.f.deliv) return this.fns.chat(c); if (/店員|超商/.test(n) && !S.f.deliv && !/送/.test(n)) return c.t('警衛：「店員不會出現在這裡。」它看了看餐車，「除非是來送東西的。」'); if (/外[送賣]|送(餐|便當|宵夜|晚餐|飯|吃|食|臭豆腐|茶葉蛋|蛋餅)|foodpanda|ubereats|(餐點?|便當|宵夜|晚餐|臭豆腐|食物|吃的).{0,3}(到了|來了|給你|送到|好了)|^(晚餐|便當|宵夜|臭豆腐|你的(晚餐|餐點?|便當))$/.test(n) && !/不|沒|討厭/.test(n) && !doubt(n)) return this.fns.deliver(c); if (/(送|取|載)貨/.test(n)) return this.fns.cargo(c); if (S.f.deliv) return c.t('警衛嘴裡都是臭豆腐：「嗯嗯。」'); if (!c.reach('guard')) return; if (/你好|您好|哈囉|嗨/.test(q) && q.length < 6) return this.fns.chat(c); S.f.spam = (S.f.spam || 0) + 1; if (S.f.spam >= 4) return c.die('spam'); c.t(`警衛：「『${q.slice(0, 12)}』？判定為推銷。」\n${S.f.spam === 1 ? '「請重新說明來意。」它又看了一眼你的餐車。' : S.f.spam === 2 ? '「再說一次。」它的肚子在叫。螢幕上寫著：「晚餐：未送達。」' : '「最後一次機會。」它的手放上了氣閘開關。'}`); },
    first: true, free: (c, s) => /^有人(點|叫|訂)(了)?(外|臭|宵|晚|便|餐)/.test(s) ? { status: 'ok', act: 'do', fn: 'deliver', said: 1 } : /餓/.test(s) ? { status: 'ok', act: 'do', fn: 'hungry', said: 1 } : /^我(是)?來(?!.*(外|送|餐|飯|吃))/.test(s) && !c.S.f.deliv ? { status: 'ok', act: 'do', fn: 'spiel', part: s, said: 1 } : null,
    unknown: (c, s) => !c.S.f.deliv && /^(我|你|請|讓|來)/.test(s) ? { status: 'ok', act: 'do', fn: 'chat', said: 1 } : null,
    step(c) { const S = c.S; if (S.f.deliv || !S.moving || S.x < 104) return; S.x = 102; S.moving = false; c.save(); c.t('警衛擋住你：「請說明來意。」\n它的眼睛一直飄向你的餐車。'); return true; },
    help: c => c.S.f.deliv ? '往右走，去貼標站。' : '看看警衛胸口的螢幕。它在等一樣東西，而你剛好開著餐車來。'
  });

  const TAGS = { gold: ['金色', '「執行長室親收」'], red: ['紅色', '「銷毀」'], blue: ['藍色', '「退回寄件人」'] };
  const hue = s => /金色|黃色|金單|黃單|金的|^(拿|選|要)?金的?$|執行長|親收/.test(s) ? 'gold' : /紅色|紅單|紅的|^(拿|選|要)?紅的?$|銷毀/.test(s) ? 'red' : /藍色|藍單|藍的|^(拿|選|要)?藍的?$|退回|退貨/.test(s) ? 'blue' : null;
  room('label', {
    act: 4, name: '貼標站', person: 'self', block: () => [[8, 74, 152, 100]],
    alias: { drink: 'tag', waybill: 'tag', package: 'convey', sign: 'tagrule', rules: 'tagrule', cart: 'convey', crates: 'convey', board: 'tagrule', punchcard: 'tag', seat: 'convey', shelf: 'tag', scanner: 'scanner' },
    spot: () => ({ tag: [44, 112, 36, 16], convey: [116, 112, 38, 16] }),
    exits: { left: { to: 'bay' }, right: { to: 'label', stop: () => '右邊是牆。要往上走，只能靠輸送帶。' } },
    see: [['自己|身上|胸口', c => c.S.f.worn ? `你胸口貼著${TAGS[c.S.f.tag][0]}託運單，寫著${TAGS[c.S.f.tag][1]}。` : ''], ['膠', '託運單背面的膠，貼什麼都很牢。包括人。'], ['樓梯|電梯', '沒有樓梯，也沒有電梯。人和貨走同一條路。'], ['壓平機|壓縮機|壓縮', '牆上的洞裡有壓縮機。它只處理沒有單子的東西。'], ['說明', '牆上的作業規範：「有單的才是貨，貨才能上輸送帶。無單物品，一律壓縮。」'], ['機器', '這裡最接近機器的，是那條從不停的輸送帶。']],
    enter: '貼標站。左邊牆上掛著三捲託運單：金色、紅色、藍色。\n右邊是一條輸送帶，貨物一件一件被送進牆上的洞裡。\n整層樓沒有電梯，也沒有樓梯。永不遲認為，人和貨應該走同一條路。',
    look: {
      store: c => c.t('左邊是三捲託運單，右邊是輸送帶。牆上有一張作業規範。' + (c.S.f.tag ? `\n你${c.S.f.worn ? '身上貼著' : '手上拿著'}${TAGS[c.S.f.tag][0]}託運單，寫著${TAGS[c.S.f.tag][1]}。` : '')),
      tag: c => c.t((c.S.f.tag ? `你${c.S.f.worn ? '身上貼著' : '手上拿著'}${TAGS[c.S.f.tag][0]}託運單，寫著${TAGS[c.S.f.tag][1]}。\n牆上` : '') + '三捲託運單：\n金色：「執行長室親收」。\n紅色：「銷毀」。\n藍色：「退回寄件人」。\n背面都有膠，貼什麼都很牢。'), tagrule: c => c.t('《作業規範》\n一、有單的才是貨，貨才能上輸送帶。\n二、無單物品，一律壓縮。\n三、不問內容，只看單子。'), crusher: c => c.t('牆上的洞，剛好可以過一件貨物，或一個很累的人。上面寫著：「無單物品，一律壓縮。」'), convey: c => c.t('輸送帶穩穩往前，把貨物送進牆上的洞。洞的上面寫著：「無單物品，一律壓縮。」'), wall: c => c.t('三捲託運單，和一張作業規範。')
    },
    cmds: [['(寫|填|改).{0,3}(地址|單子|託運單|收件人)', '#', '試試看', '單子上的地址都印好了，不用寫。挑一張你要去的地方。'], ['(貼|黏).*(警衛|箱子|牆|輸送帶|貨物|包裹|機器)', 'notme', '貼別的東西'], [vn('貼|黏', '身上|自己|我|胸|頭|背|臉|制服|託運單|單子|標籤') + '|^(貼|黏)(上|起來|上去|好)?$|(貼|黏).*(衣服|肚子|胸|背)', 'stick', '把託運單貼在身上'], [vn('撕掉|撕下來|拿掉|換', '身上|託運單|單子|標籤'), 'peel', '撕掉身上的託運單'], [vn('拿|撕|取|選|抽|要|用|換|領', '[託托拖]運單|單子|標籤|貼紙|[金紅藍黃]色|[金紅藍黃]單|[金紅藍黃]的|執行長[室那]'), 'take', '拿託運單'], ['(輸送帶|洞口?)的?(旁|前|後|附近|邊)', 'beside', '走近輸送帶'], ['((?<![牆世晚早身子])上|坐|躺|爬|跳|站|趴|進|搭|鑽|踏|送|放|到).{0,5}((輸送|傳送|運輸)帶|帶子|履帶|洞)|^(我要|再)*(躺|坐|趴|跳|爬|站)?(上去|下|好)$|^跟著貨物走$', 'ride', '上輸送帶']],
    does: { 'take tag': 'take', 'stick *': 'stick', 'stick tag': 'stick', 'put tag': 'stick', 'use tag': 'stick', 'wear tag': 'stick', 'sit *': 'ride', 'climb *': 'ride', 'enter convey': 'ride', 'go convey': 'ride', 'use convey': 'ride', 'sleep *': 'ride', 'press convey': 'nobtn', 'take convey': 'ride', 'enter *': 'ride' },
    fns: {
      take(c, p) { const S = c.S, h = hue((p && p.norm) || ''); if (S.f.worn && !h) return c.t('你身上已經貼了一張。想換就先說「撕掉託運單」。'); if (!c.reach('tag')) return false; if (!h) { c.t('有三種：金色、紅色、藍色。你要拿哪一種？（例如「拿金色託運單」）'); return false; } S.f.tag = h; S.f.worn = 0; S.inv.tag = 1; c.t(`你撕下一張${TAGS[h][0]}託運單，上面寫著${TAGS[h][1]}。`); return true; },
      stick(c, p) { const S = c.S, h = hue((p && p.norm) || ''); if (h && h !== S.f.tag && this.take(c, p) !== true) return; if (!S.f.tag) return c.t('你手上沒有託運單。左邊牆上有三捲：金色、紅色、藍色。'); if (S.f.worn) return c.t(`你身上已經貼著${TAGS[S.f.tag][0]}託運單了。`); S.f.worn = 1; S.inv.tag = 0; c.t(`你把${TAGS[S.f.tag][0]}託運單貼在胸口，剛好蓋住名牌。\n現在，你是一件貨物了。老實說，差別不大。`); },
      peel(c, p) { const S = c.S; if (hue(p.norm || '') && hue(p.norm) !== S.f.tag) return this.take(c, p); if (!S.f.worn) return c.t('你身上沒有貼託運單。'); S.f.worn = 0; S.f.tag = null; c.t('你撕掉身上的託運單，順便撕掉幾根胸毛。'); },
      ride(c) {
        const S = c.S; if (!c.reach('convey')) return;
        if (!S.f.worn) return risky(c, 'squash', '你把一隻腳放上去。洞口亮起紅燈：「偵測到無單物品。準備壓縮。」\n你趕快把腳縮回來。', '你身上沒有單子，真的要上去嗎？');
        if (S.f.tag === 'red') return risky(c, 'shred', '你胸口的單子寫著「銷毀」。輸送帶的盡頭傳來很多刀片的聲音。', '單子寫的是銷毀，真的要上去嗎？');
        if (S.f.tag === 'blue') { S.f.worn = 0; S.f.tag = null; S.x = 20; S.y = 124; return c.t('輸送帶把你送進洞裡，轉了三個彎，又把你吐回門口。\n「退回寄件人。」你認真想了一下，你的寄件人是你媽。\n單子在路上掉了。'); }
        c.point('label'); c.S.f.seat = 1; c.S.f.scanT = 0; c.sfx('click'); c.go('scan', 80, 112, 'right'); c.S.f.seat = 1;
      }, beside: c => c.t('你走近看了看。貨物一件一件被送進洞裡，沒有一件回頭。'), looktag: (c, p) => { const h = hue(p.norm); if (h === c.S.f.tag) return c.t(`${TAGS[h][0]}託運單，${c.S.f.worn ? '貼在你胸口' : '在你手上'}，寫著${TAGS[h][1]}。`); c.t(`${TAGS[h][0]}的那捲，上面印著${TAGS[h][1]}。`); }, notme: c => c.t('這裡能貼的，只有你自己。'), nobtn: c => c.t('輸送帶沒有按鈕。它從來不停。')
    },
    free(c, s, p) {
      if (/^(看|讀|檢查)(一下)?.{0,2}(金|紅|藍|黃)(色|單)/.test(s)) return { status: 'ok', act: 'do', fn: 'looktag', said: 1 };
      return /^(我|要|選|拿|用|來|那張|這張|就)*([金紅藍黃](色|單)?|執行長室?)(的|單|那張|託運單|標籤|貼紙|吧|親收)*$/.test(s) && hue(s) ? { status: 'ok', act: 'do', fn: 'take', said: 1 } : null;
    },
    help: c => !c.S.f.tag ? '有單的才是貨，貨才能上輸送帶。挑一張寫著你要去的地方的託運單。' : c.S.f.tag !== 'gold' ? '這張單子寫的不是你要去的地方。看清楚上面的字，換一張。' : !c.S.f.worn ? '把託運單貼在自己身上。' : c.S.f.tag === 'gold' ? '你是貨物了。上輸送帶吧。' : '這張單子寫的不是你要去的地方。撕掉，換一張。'
  });

  const twitch = (c, how) => { const S = c.S; if (!S.f.w_alive) { S.f.w_alive = 1; S.f.scanT = 0; c.sfx('warn'); c.save(); return c.t(`${how}\n紅光立刻停在你身上：「偵測到移動。重新掃描。」\n「再次移動，將判定為活體，依活體流程處理。」\n你決定當一個稱職的箱子。`); } c.die('alive'); };
  room('scan', {
    act: 4, name: '分揀隧道', person: 'self', first: true,
    free(c, s, p) {
      if (/[?]|嗎|怎|為什麼|會不會/.test(s)) return null;
      if (/^(我)?(要|想)?(亂)?動(一下|一動|來動去|動看)?$/.test(s)) return { status: 'ok', act: 'do', fn: 'move', said: 1 };
      const chat = /最|不可能|好像|聽說|動產|店長|隔壁|可以|做不到|丟臉|因為|時候/.test(s);
      if (!chat && /保持|靜止|屏住|不(要|可以|能)?(再)?(亂|說|出|呼|講)?(動|話|聲|吸)|別(亂)?動|安靜|閉.*眼|屏息|停止呼吸|忍耐|定格|木頭人|裝(睡|死)|[等讓].*(掃|完|結束|離開|過去)|什麼(都)?不做|假裝|躺[平著好]|乖乖|靜靜|不動|閉氣|憋氣|^(繼續)?等(待|一下|等)?$|^我(只)?是(個|一個)?(箱子|貨物|雜貨)/.test(s)) return { status: 'ok', act: 'do', fn: 'still', said: 1 };
      if (!['look', 'read', 'help', 'inv', 'say', 'go'].includes(p.act) && (doubt(s) || /一跳|心[跳臟]|眼皮/.test(s) || !/^(我|要|想|快|先|就|站|坐|爬|跳|唱|揮|逃|打|離|下|大|伸|拿|摸|推|動|翻|起|看|罵)/.test(s))) return { status: 'ok', act: 'do', fn: 'think', said: 1 };
      return null;
    },
    alias: { waybill: 'tag', camera: 'scanlight', light: 'scanlight', scanner: 'scanlight', cart: 'convey', package: 'convey', guard: 'scanlight', monitor: 'scanlight', sign: 'scanlight', rules: 'scanlight' },
    spot: () => ({}), lockText: '',
    key(c) { twitch(c, '你動了一下。'); },
    see: [['機器', '頭頂上只有一道紅光。它在找會動的東西。']],
    enter: '你躺在輸送帶上，被送進一條隧道。\n一道紅光從頭頂掃過來：「內容物檢查中。貨物不會動。會動的不是貨物。」\n（這一次，什麼都不要按。關掉這個訊息，等它掃完。）',
    look: { store: c => c.t('隧道很暗，一道紅光正在掃描你。牆上寫著：「活體貨件，依活體流程處理。」你不想知道那是什麼流程。'), scanlight: c => c.t('紅光慢慢掃過去。它在找會動的東西。'), convey: c => c.t('左邊是一箱襪子，右邊是一箱泡麵。它們表現得比你好。'), tag: c => c.t('金色託運單還牢牢貼在你胸口。') },
    cmds: [['^(我)?(要)?(裝死|憋氣|躺好|靜止|忍住|屏住呼吸|閉氣|當箱子|裝成箱子|假裝(是)?(箱子|貨物))', 'still', '躺好'], ['唱歌|跳舞|^(我要?)?跳|揮手|爬|起來|站起|逃|打噴嚏|坐起|離開|下去', 'move', '動一下']],
    does: { 'wait *': 'still', 'sleep *': 'still', 'jump *': 'move', 'exit *': 'move', 'dance *': 'move', 'sing *': 'move', 'climb *': 'move', 'sit *': 'move', 'attack *': 'move', 'move *': 'move', 'touch *': 'move', 'take *': 'move', 'go *': 'move', 'launch *': 'move', 'scold *': 'move', 'talk *': 'move', 'call *': 'move' },
    fns: { think: c => c.t('你只在心裡想，嘴巴沒有動。這樣就對了。'), still(c) { c.S.f.scanT = 7; c.t('你閉氣，一動也不動。大夜班教會你的，就是把自己當成店裡的一部分。'); }, move(c) { twitch(c, '你才剛抬起手。'); } },
    say: (c, q) => doubt(q) ? GN.ROOMS.scan.fns.think(c) : twitch(c, '你開口了。箱子不會說話。'),
    step(c, dt) {
      const S = c.S; S.f.seat = 1; S.f.scanT = (S.f.scanT || 0) + dt; if (S.f.scanT < 7) return true;
      S.f.seat = 0; c.point('still'); c.sfx('chime'); c.t('「內容物：一名疲倦的店員……修正：雜貨一件。通過。」\n輸送帶把你送上十樓，倒在地毯上。'); c.go('time', 16, 124, 'right'); return true;
    },
    help: () => '什麼都不要做。貨物不會動。'
  });

  room('time', {
    act: 4, name: '時間倉庫', person: 'self', block: () => [[8, 74, 78, 96], [112, 74, 132, 84]],
    alias: { drink: 'jar', shelf: 'jar', package: 'jar', rack: 'jar', sign: 'lateRule', rules: 'lateRule', board: 'lateRule', panel: 'lateRule', guard: 'jar', elevator: 'door', monitor: 'clock' },
    spot: () => ({ clock: [96, 92, 24, 16], jar: [44, 104, 40, 14], door: [140, 110, 24, 34] }),
    exits: { right: { to: 'boss', y: 128, stop: c => {
      const S = c.S; if (S.f.clockok) return '';
      if (!S.f.w_late) { S.f.w_late = 1; S.x = 142; c.sfx('warn'); c.save(); return '你伸手推門，地板晃了一下。門上的螢幕亮了：「現在時間 09:01。你遲到了一分鐘。」\n「遲到者請原地等候處分。」\n你發現腳下的地板有一條縫，趕快退開。'; } c.die('late'); return true;
    } } },
    see: [['標籤', '標籤寫著星球的名字。其中一張寫著「鹿港七號，大夜班，三年」。'], ['鹿港', '最小的那一罐，寫著「鹿港七號，大夜班，三年」。罐子裡的光轉得很慢，像凌晨三點。'], ['紅線', '紅線從左邊畫到右邊，很直。這艘船上沒有東西敢歪。'], ['警衛|機器人', '這裡沒有警衛。那個鐘比警衛有用。'], ['機器', '這裡沒有別的機器，只有牆上的鐘和門上的螢幕。'], ['螢幕', '門上的螢幕寫著現在時間，和牆上的鐘一模一樣。它只相信那個鐘。'], ['指針|分針|指紋', '指針很鬆，上面全是指紋。看來常常有人調它。'], ['縫', '門前的地板有一條很整齊的縫。縫裡吹上來的風很涼。']],
    enter: '時間倉庫。架上擺滿玻璃罐，每一罐裡都有光在轉，標籤寫著星球的名字。\n原來這就是「永不遲」的祕密。他們沒有比較快，他們只是偷了別人的時間。\n右邊是執行長室的門，門邊掛著一個時鐘。',
    look: {
      store: c => c.t('左邊是一架子的時間罐。牆上有一個時鐘，' + (c.S.f.clockok ? '指著九點整。' : '指著九點零一分。') + '右邊是執行長室的門，門上有一張出勤規定。'), jar: c => c.t('每一罐都是一顆星球被偷走的時間。其中一罐很小，寫著「鹿港七號，大夜班，三年」。\n難怪你一直覺得時間不見了。罐子鎖得很緊，要用包裹裡的機器才打得開。'),
      clock: c => c.t(c.S.f.clockok ? '九點整。在這艘船上，它說了算。' : '掛鐘指著九點零一分。指針很鬆，上面全是指紋，看來常常有人調它。\n下面一行小字：「本公司以此鐘為準。」'), lateRule: c => c.t('《出勤規定》\n上班時間：九點整。遲到一分鐘，視同永遠遲到，處分立即執行。\n時間以牆上的鐘為準。'), door: c => c.t('執行長室。門上的螢幕寫著：「準時者入內。」腳下的地板有一條很整齊的縫。')
    },
    cmds: [['(調|撥|轉|改|設).{0,8}下班', 'wrongtime', '把時鐘調到下班時間'], ['(調|撥|轉|改|設).*(八點五十九|8點59|8:59)', 'set', '調時鐘'], ['(?!.*鬧鐘)(?=.*([一二兩三四五六七八十]點|(?<!\\d)([1-8]|1[0-2])(點|:)))(?!.*(九點|9點|09:|回))(調|撥|轉|改|設)', 'wrongtime', '把時鐘調到別的時間'], ['(時?鐘|時間|指針).*(調|撥|轉)快|(調|撥|轉)快.*(鐘|時間)', 'wrongtime', '把時鐘調快'], ['(推|撥|轉|調)回?到?(十二|12)', 'set', '調時鐘'], ['(?!.*鬧鐘)(調|撥|轉(?!行|換)|改(?!變一)|倒轉|校正|修正|修改|弄|設(?!計)|(?<![運感行活自])動|移|按(?!時)|推(?!測)).{0,4}(時[鐘鍾]|鐘|指針|時間|分針)|[把將讓].*(鐘|時間|指針|分針).*(調|撥|轉|改|回|倒|弄|推)|(鐘|時間|指針)(調|撥|轉|改|往回|倒轉|倒退)(到|回|成|慢|一|$)|(調|撥|改|轉|設)(回|到|成|慢|往回).*(點|9:|09:|分鐘)|往回.*(撥|轉|調)|撥慢|^(九點|9點)整?$|^[校對]時$', 'set', '調時鐘'], [vn('搖|打開|開|打破|砸|拿|偷|轉開|敲', '罐'), 'jar', '開罐子'], ['打卡', 'punch', '打卡']],
    does: { 'move clock': 'set', 'fix clock': 'set', 'touch clock': 'set', 'use clock': 'set', 'press clock': 'set', 'put clock': 'set', 'open clock': 'set', 'take clock': 'noclock', 'attack clock': 'noclock', 'open jar': 'jar', 'take jar': 'jar', 'attack jar': 'jar', 'open door': 'door', 'press door': 'door', 'punch *': 'punch', 'wait *': 'later' },
    fns: {
      set(c) { const S = c.S; if (S.f.clockok) return c.t('九點整，不要再動了。'); if (!c.near('clock')) return c.t('時鐘在牆上，離你太遠。走近一點再試。'); S.f.clockok = 1; c.point('clock'); c.sfx('click'); c.t('你把分針往回撥了一格。九點整。\n門上的螢幕想了一下：「現在時間 09:00。準時。請進。」\n店長每次查勤前也是這樣做的。'); },
      wrongtime(c) { if (c.S.f.clockok) return c.t('九點整，不要再動了。'); if (!c.near('clock')) return c.t('時鐘在牆上，離你太遠。走近一點再試。'); c.t('你把指針轉到別的地方。門上的螢幕立刻寫著：「你遲到得更多了。」你趕快轉回來。\n規定上寫的上班時間，是九點整。'); },
      jar: c => c.t('蓋子紋絲不動。標籤寫著：「須以時間壓縮機開啟。」那台機器就在執行長手上。'), noclock: c => c.t('不用拿下來，也不用打它。它的指針本來就很鬆。'), door: c => c.t(c.S.f.clockok ? '門開了，往右走。' : '門上的螢幕寫著：「09:01。遲到。」用推的只會更糟。'), punch: c => c.t('這裡沒有打卡鐘，只有牆上那個時鐘。大家都看它。'), later: c => c.t('你等了一下。九點零一分變成……還是九點零一分。這個鐘不太走。')
    },
    first: true,
    free: (c, s, p) => /(倒退|倒轉|倒回|往回|退回|後退)/.test(s) && /鐘|時間/.test(s) && c.plain(s) && !doubt(s) ? { status: 'ok', act: 'do', fn: 'set', said: 1 } : null,
    help: c => c.S.f.clockok ? '準時了。往右走進執行長室。' : '門只認牆上的鐘。那個鐘的指針很鬆。'
  });

  const RULE = /(照片|相片|證件照?|員工證|本人|長相|臉).*(不符|不對(?!勁)|不相符|不像|不一樣|不同|不吻合|不合|對不上|不是(我|他|你|本人|同一)|差(很|太)多)|(不符|不相符|不像|不一樣|不是|不吻合|不合|非).*(照片|本人|證件|同一|賴大業)|^(說)?(不符合?|不相符|不像|不一樣|不吻合|(這|他)?(根本|明明)?不是(我|你|本人)(啦|喔|啊|吧|耶)?|(這)?不是同一個人|差(太|很)多了?|長得不(一樣|像))[!。]?$|人(根本|明明)?不是[我你](啊|啦|吧)?$|不得交付|不能交付|不能領|不能給你|店規第?(十一|11)條?|第(十一|11)條/;
  const chatty = q => doubt(q.replace(/照片[上裡]的人/, '照片').replace(/差太多了?/, '不符'), '照片相符合不像吻同差很太多長得跟根據店規交付取領樣') || /會怎|兒子|女兒|價錢|薪水|老闆|地位|好了$/.test(q);
  room('boss', {
    act: 4, name: '執行長室', person: S => S.f.ph ? 'oldme' : 'ceo', block: () => [[56, 74, 104, 112], [118, 74, 152, 104]],
    alias: { manager: 'ceo', guard: 'guard', rules: 'pickup', console: 'pickup', monitor: 'pickup', register: 'pickup', panel: 'pickup', counter: 'pickup', crates: 'package', sign: 'pickup', self: 'self', waybill: 'package', door: 'sky', window: 'sky', ship: 'sky', board: 'pickup', money: 'pay', jar: 'package', coworker: 'oldme' },
    spot: () => ({}),
    exits: {},
    see: [['手錶|秒針', c => c.S.f.ph ? '三支秒針都停了。他第一次不知道現在幾點。' : ''], ['螢幕|機器$', '取貨機的螢幕寫著：\n「一、須本人持證件取貨。二、證件照片與本人不符，不得交付。三、須付清 49 元。」'], ['裂縫|縫', c => c.S.f.ph ? '空氣裡的裂縫還開著一點。那一頭是三十年後的凌晨三點。' : ''], ['壓縮機', '時間壓縮機就在包裹裡。箱子還沒拆，取貨機鎖著它。'], ['門$', '門在你身後鎖上了。客人還沒服務完。'], ['手錶|秒針', '三支秒針，各走各的。他說這樣才有急迫感。'], ['咖啡', '咖啡漬乾了，底下的名字看得出來：賴大業。']],
    enter: '執行長室。桌上放著那件包裹，旁邊是一台取貨機。\n一個西裝筆挺的人看著手錶轉過身來：「馬上到。那是我的名字，也是我的承諾。」\n「賴大業先生，收件人就是你。機器說，須本人持證件取貨。把員工證交給我，簽個名，這台時間壓縮機就歸我了。」',
    look: {
      store: c => c.t(c.S.f.ph ? '包裹還在桌上。執行長臉色發青。桌子前面站著一位老先生，' + (c.S.f.ph === 1 ? '手上拿著證件，等你服務。' : '證件核對好了，正在掏錢包。') : '桌上有那件包裹和一台取貨機。執行長馬上到先生伸著手，等你交出員工證。'),
      ceo: c => c.t(c.S.f.ph ? '馬上到一直看手錶。手錶停了。' : '馬上到，永不遲執行長。他的手錶有三支秒針。他這輩子沒有等過任何人，也沒有付過運費。'), package: c => c.t('託運單上的咖啡漬乾了，看得出全名：\n收件人「賴大業」。取件日期：三十年後的今天。\n寄件人也是「賴大業」。應付：49 元。'),
      pickup: c => c.t('取貨機的螢幕寫著：\n「一、須本人持證件取貨。二、證件照片與本人不符，不得交付。三、須付清 49 元。」\n跟你們店規第十一條一模一樣。它用的就是你們店的系統。\n「請經手人確認：證件與本人是否相符？」'), idcard: (c, p) => c.S.f.ph === 1 ? (chatty(p.norm || '') || /[?]|不|沒/.test(p.norm || '') ? c.t('老先生的證件就放在桌上，等你核對。') : GN.ROOMS.boss.fns.check(c)) : c.t(c.S.f.ph ? '你的員工證。照片裡的人六十歲上下，眼神已經放棄了……你慢慢抬起頭，看向那位老先生。' : '你的員工證。照片裡的人看起來有六十歲，一點都不像你。一路上看過的人都這麼說。'),
      oldme: c => c.t(c.S.f.ph ? '一位六十歲左右的老先生，青綠色的舊制服，眼神很累，很眼熟。' : '這裡沒有別人。'), guard: c => c.t('執行長身後站著兩個警衛。它們很守規矩。'), pay: c => c.t('你口袋裡有 49 元，是店裡的錢，要入帳的。'), sky: c => c.t('窗外是鹿港七號，還包著氣泡紙。')
    },
    cmds: [['(打開|開|推|敲).{0,3}門', 'leave', '開門'], 
      [RULE.source + '|拒絕(交付|交件)', 'refuse', '說照片與本人不符'],
      ['(看|檢查|[核合]對|檢?查(?!無)|比對|確認|對照?|驗證?(?!碼)|出示|掃描|接過|收下|拿起?|麻煩).{0,6}(證件|照片|員工證|身[分份]|資料|本人)|[把證].*證件?.*(看|核對|檢查|拿起)|證件.*(看|核對|檢查|借)|雙證件|^(核對|驗證|檢查一下)$', 'check', '核對證件'],
      [vn('(?<![免用])收|付|算(?!我)|(跟|向).*要|結|總共|一共', '錢|帳(?!真)|賬|49|四十九|四九|款|(?<!公)元|現金|費'), 'charge', '收 49 元'], ['^(幫.{1,3})?結[帳賬]|刷條碼|掃描包裹|^收(錢|費|款|銀)|打收銀機', 'charge', '結帳'],
      [vn(GIVE, '員工證|證件|識別證'), 'giveid', '把員工證交給執行長'], ['簽名|簽字|簽收|簽下去', 'sign', '簽名'], [vn('打|攻擊|揍|踢', '執行長|馬上到|他|警衛'), 'hit', '打執行長'], [vn('拿|搶|偷|抱|領|取', '包裹|箱子|機器|壓縮機'), 'grab', '拿包裹'], [vn('給|交', '包裹|箱子|機器|壓縮機'), 'hand', '交出包裹']
    ],
    does: { 'give idcard': 'giveid', 'use idcard': 'giveid', 'give pay': 'pay', 'use pay': 'pay', 'put pay': 'pay', 'take package': 'grab', 'open package': 'grab', 'give package': 'hand', 'scan *': 'charge', 'scan package': 'charge', 'scan idcard': 'check', 'buy *': 'charge', 'talk *': 'chat', 'attack *': 'hit', 'attack ceo': 'hit', 'attack package': 'grab', 'use pickup': 'chat', 'press pickup': 'chat', 'take pay': 'charge', 'take idcard': 'check', 'take money': 'charge', 'exit *': 'leave' },
    fns: {
      refuse(c) {
        const S = c.S; if (S.f.ph) return c.t(S.f.ph === 1 ? '老先生笑了笑，把證件往前推：「不然，你核對看看？」' : '照片已經核對過了。該收錢了。'); S.f.ph = 1; c.point('refuse'); c.sfx('win');
        c.t('你站直身體，用練了三年的語氣說：「不好意思，證件照片與本人不符，不得交付。」\n取貨機掃了你的臉，再掃員工證：「相似度百分之十二。拒絕交付。」\n馬上到大叫：「那我買！四百三十億！」取貨機：「應付 49 元，恕不溢收。且您不是本人。」\n這時，空氣裂開一條縫，一位老先生走了出來，慢慢把證件放在桌上：\n「不好意思，我來取貨。敝姓賴。」');
      },
      giveid(c) { const S = c.S; if (S.f.ph) return this.check(c); risky(c, 'signed', '你把手伸進口袋，摸到那張員工證。馬上到的手已經伸到你面前。\n交出去，他就能替你取貨。你忽然想起一路上每個人看到這張照片時說的話。', '真的要把員工證交給執行長嗎？'); },
      sign(c) { if (c.S.f.ph) return c.t(c.S.f.ph === 1 ? '要簽名的不是你，是取貨的人。先核對證件。' : '老先生已經簽好了，字跡跟你一模一樣。只差收錢。'); this.giveid(c); },
      check(c) {
        const S = c.S; if (!S.f.ph) return c.t('你拿出員工證看了看。照片裡的人滿臉皺紋，看起來有六十歲，一點都不像你。\n取貨機在等你說：證件與本人是否相符？');
        if (S.f.ph > 1) return c.t('核對過了，是本人。還沒收錢。'); S.f.ph = 2; c.point('match'); c.sfx('chime');
        c.t('你接過證件。是同一張員工證，邊角磨得發白。\n你看看照片，看看老先生，再看看照片。皺紋、眼神、那種值完三個大夜班的疲倦，一模一樣。\n「照片與本人……相符。」\n老先生：「我花了三十年，才長得像那張照片。」\n取貨機：「身分確認。應付 49 元，請收款。」');
      },
      charge(c) {
        const S = c.S; if (!S.f.ph) return c.t('馬上到：「付錢？我們公司都是月結九十天。」\n取貨機：「須本人持證件。」先解決證件的問題。');
        if (S.f.ph === 1) return c.t('老先生點點頭：「付錢沒問題。不過店規不是說，要先核對證件嗎？」');
        S.f.ph = 3; c.point('charge'); c.sfx('point'); c.t('「一共是 49 元。」\n老先生數出四枚十元和九枚一元，剛剛好。\n嗶。「取貨完成。」'); c.win();
      },
      nope: c => c.t('馬上到：「由不得你。除非有規定。」\n取貨機：「請經手人說明不得交付之理由。」'), who: c => c.t('老先生：「你每天刷牙的時候都看得到我。只是還要三十年。」'),
      nobody: c => c.t('這裡只有執行長、兩個警衛，和你。'), nomatch: c => c.t('取貨機掃了掃你的臉：「相似度百分之十二。請經手人再看一次照片。」\n馬上到清了清喉嚨：「機器有誤差。」'),
      pay: c => c.t(c.S.f.ph ? '要付錢的是取貨的人，不是你。跟老先生收錢就好。' : '你掏出 49 元，又放了回去。那是店裡的錢，要入帳的。拿公款領包裹，店長會追到世界盡頭。'),
      grab: c => c.t(c.S.f.ph ? '客人在等。照規矩來：核對證件，收 49 元。' : '包裹被取貨機鎖住了。取貨機：「未完成取貨手續。」\n要搶也沒用，這台機器只認規則。跟你一樣。'), hand(c) { if (!c.S.f.ph) return this.giveid(c); c.t(c.S.f.ph === 1 ? '先照規矩來：核對證件，收 49 元，才能交給客人。' : '證件核對過了。先收 49 元，才能交給客人。'); },
      hit: c => c.t('你是店員，不是英雄。你唯一會的，是規則。取貨機上就寫著規則。'), leave: c => c.t('門在你身後鎖上了。客人還沒服務完，店員不能離開。'),
      chat(c, p) { const S = c.S; if (!S.f.ph) return c.t('馬上到：「你值了三年大夜班，有人謝過你嗎？交出證件，我給你準時下班的人生。」\n取貨機：「請經手人確認：證件照片與本人是否相符？」'); if (p && p.person === 'ceo') return c.t('馬上到：「不可能……我的時程表上沒有這個人……」'); c.t(S.f.ph === 1 ? '老先生：「我寄給自己的，怕弄丟，就寄到最可靠的店。照規矩來，先核對證件吧。」' : '老先生：「多少錢？我記得很清楚，不過你還是要說一次。」'); }
    },
    first: true,
    free(c, s, p) { // 直接打出店規、直接報價
      const f = c.S.f, last = s.split(/[,，。]|然後/).filter(Boolean).pop() || '';
      if (f.ph && /^(請問)?你是誰/.test(s)) return { status: 'ok', act: 'do', fn: 'who', said: 1 };
      if (f.ph === 1 && /^(確認|核對|檢查)(一下|是不是.*本人|是否.*本人)$|^(確認)?(是|就是|為)(他|你|您)?(本人)(沒錯|無誤)?$|^確認(無誤|相符|本人)$/.test(s)) return { status: 'ok', act: 'do', fn: 'check', said: 1 };
      if (p.status === 'question' || ['help', 'inv'].includes(p.act)) return null;
      if (/老先生/.test(s) && !f.ph) return { status: 'ok', act: 'do', fn: 'nobody', said: 1 };
      const q = (p.act === 'say' ? GN.normalize(p.quote || '') : s).replace(/^指出|^(跟|向|對|告訴|和)(取貨機|機器|執行長|馬上到|他|警衛)(說|講|回答)?[,，:：]?/, ''), seen = ['look', 'read'].includes(p.act);
      if (/(不想|不要|別|不敢|不)(說|講)/.test(s)) return null;
      if (!f.ph && /^(我)?(拒絕(簽名|交出(證件|員工證)?)?|不交|不給(你)?|不簽(名)?|休想|不要)$/.test(s)) return { status: 'ok', act: 'do', fn: 'nope', said: 1 };
      if (f.ph && RULE.test(q) && c.plain('。') && !seen && !/怎|[?]/.test(q)) return { status: 'ok', act: 'do', fn: 'refuse', said: 1 };
      const cl = q.split(/[,，。]/).filter(Boolean).find(x => RULE.test(x));
      if (!f.ph && cl && cl !== q && !seen && !/什麼|怎|嗎|[?]/.test(q)) return { status: 'ok', act: 'do', fn: 'refuse', lab: '說照片與本人不符', ...(chatty(cl) ? { doubt: 1 } : { said: 1 }) };
      if (!f.ph && RULE.test(q) && (!seen || RULE.test(last) && last !== s) && !/拿出|給(你|他|我)看|看一?下/.test(q)) return { status: 'ok', act: 'do', fn: 'refuse', lab: '說照片與本人不符', ...(chatty(seen ? last : q) ? { doubt: 1 } : { said: 1 }) };
      if (/^(說)?((證件|照片)(與|跟|和)?)?(本人)?(相符|符合|吻合|一樣|一模一樣)$|^(是|就是)(本人|同一(個)?人)$/.test(q)) return { status: 'ok', act: 'do', fn: f.ph ? 'check' : 'nomatch', said: 1 };
      if (f.ph && /老先生|他的|客人/.test(q) && /證件|照片|員工證/.test(q) && /看|要|借|拿|檢查/.test(q) && !/[?]|不|沒|別|嗎/.test(q) && !chatty(q)) return { status: 'ok', act: 'do', fn: 'check', said: 1 };
      if (seen) return null;
      if (f.ph === 2 && /^(我)?(要)?(給(?!我)|掏出?|拿出)(他)?(49|四十九)/.test(q)) return { status: 'ok', act: 'do', fn: 'pay', said: 1 };
      if (f.ph === 1 && /(核對|確認|檢查|掃描|驗證|對).{0,4}(證|照片|身[分份]|本人|資料)/.test(q) && !/不|沒|別/.test(q)) return { status: 'ok', act: 'do', fn: 'check', lab: '核對證件', ...(chatty(q) ? { doubt: 1 } : { said: 1 }) };
      if (f.ph === 2 && /(49|四十九|四九)(元|塊|圓|$|整)/.test(q) && p.status !== 'neg' && !/不|免|沒|別|口袋|又是|我出|欠/.test(q)) return { status: 'ok', act: 'do', fn: 'charge', lab: '收 49 元', ...(chatty(q) || !c.plain(q) ? { doubt: 1 } : { said: 1 }) };
      return null;
    },
    say(c, q, who) {
      const f = c.S.f; q = GN.normalize(q);
      if (/歡迎/.test(q)) return c.t(f.ph ? '老先生的眼睛亮了一下：「就是這句。三十年沒聽到了。」' : '馬上到：「少來這套。」兩個警衛卻站直了，差點鞠躬。');
      const odd = chatty(q) || /不|沒|免/.test(q);
      if (!f.ph) return RULE.test(q) && !chatty(q) ? this.fns.refuse(c) : c.t(/不要|不給|拒絕|休想|不行/.test(q) ? '馬上到：「由不得你。除非有規定。」\n取貨機：「請經手人說明不得交付之理由。」' : '馬上到看了看手錶：「說重點。證件。」');
      if (!odd && /證件|身[分份]|照片/.test(q) && (/出示|看|核對|給|借|檢查|確認|麻煩|請|符|一樣/.test(q) || q.length < 5) && !/^我/.test(q)) return this.fns.check(c); if (!odd && /49|四十九|結帳|付[錢款帳]|多少錢|應付|收您/.test(q)) return this.fns.charge(c); this.fns.chat(c, { person: who });
    },
    help: c => !c.S.f.ph ? '你打不過他，但規則可以。看看取貨機，再看看你的員工證。一路上大家都怎麼說那張照片？' : c.S.f.ph === 1 ? '客人來取貨了。店規第十一條：先核對證件。' : '最後一步：收 49 元。'
  });

  // ── 換幕、詞彙、分數、死法 ──
  GN.ACT_START = { 2: ['crash', 78, 126, 'right'], 3: ['night', 76, 128, 'right'], 4: ['bay', 72, 126, 'right'] };
  GN.ACT_NAMES = { 1: '大夜班', 2: '退貨星', 3: '夜市小行星', 4: '永不遲母艦' };
  const SKY = { dune: '天空是牛皮紙袋的顏色。', kiosk: '天空是牛皮紙袋的顏色。', toss: '永遠是晚上八點的天空。', tofu: '天空被油煙遮住了一半。', alley: '兩面牆中間，只看得到一條天空。', lot: '永遠是晚上八點的天空。那個白白的、很大的，是母艦。' };
  Object.entries(SKY).forEach(([r, x]) => { GN.ROOMS[r].look.sky = c => c.t(x); });
  GN.ACT_TXT = {
    2: { look: { floor: '沙子。仔細看，是撕碎的保證書。', money: '你口袋裡有 49 元，是店裡的錢。你自己的薪水：零元。', door: '這裡沒有門，只有左右兩個方向。', wall: '這裡沒有牆，只有紙箱堆成的地平線。', light: '兩顆太陽，其中一顆貼著「展示品」。', broadcast: '風聲裡夾著客服中心的等候音樂。', camera: '這裡沒有監視器。你有點不習慣。' }, say: { scold: '你罵了店長一頓。他聽不到，真舒服。', dance: '你跳了一小段早安操。沒有監視器，跳起來特別自在。', bribe: '你全身上下最值錢的是那 49 元，而且是店裡的錢。', listen: '風聲，還有遠處客服中心的等候音樂。', smell: '紙箱、膠帶，還有一點後悔的味道。', exit: '用方向鍵往左右兩邊走。', clean: '整顆星球都是退貨。你一個人掃不完。', quit: '辭職要一個月前提出。店長不在，規定還在。', punch: '打卡鐘在另一顆星球上。你還在加班。' } },
    3: { look: { floor: '地上有竹籤、瓜子殼，和一枚踩扁的瓶蓋。', money: '你口袋裡有 49 元，是店裡的錢。你自己的薪水：零元。', door: '這裡沒有門，整條街都是開著的。', wall: '牆上貼滿招牌，每一塊都說自己是創始店。', light: '一整排燈泡，照得像白天。', broadcast: '喇叭重複著：「來喔，裡面坐。」', camera: '這裡沒有監視器，只有阿姨。' }, say: { scold: '你罵了店長一頓。他聽不到，真舒服。', dance: '你跳了一小段早安操。沒有監視器，跳起來特別自在。', bribe: '你全身上下最值錢的是那 49 元，而且是店裡的錢。', listen: '喇叭重複著：「來喔，裡面坐。」', smell: '烤香腸、臭豆腐，還有一點瓦斯。', exit: '用方向鍵往左右兩邊走。', clean: '你撿起一根竹籤。老毛病了。', quit: '辭職要一個月前提出。店長不在，規定還在。', punch: '打卡鐘在另一顆星球上。你還在加班。', buy: '你只有 49 元，而且那是店裡的錢。' } },
    4: { look: { floor: '地板白得可以照出你的黑眼圈。', money: '你口袋裡有 49 元，是店裡的錢。你自己的薪水：零元。', wall: '白牆，紅線。每一條線都很直，讓人緊張。', light: '白光，沒有影子。這裡不允許有東西慢半拍。', broadcast: '廣播：「您的包裹比您更早到達。永不遲。」', camera: '監視器很多，每一台都戴著手錶。' }, say: { scold: '你罵了店長一頓。他聽不到，真舒服。', dance: '你跳了一小段早安操。十幾台監視器同時看了一下手錶。', bribe: '你全身上下最值錢的是那 49 元，而且是店裡的錢。', listen: '廣播：「您的包裹比您更早到達。永不遲。」', smell: '新紙箱和消毒水的味道。', exit: '用方向鍵往左右兩邊走。', clean: '這裡已經乾淨得不像話了。', quit: '辭職要一個月前提出。店長不在，規定還在。', wait: '你等了一會兒。這艘船上，只有你會等。' } }
  };
  Object.assign(GN.ROOM_PTS, { wrap: 3, worm: 6, slipper: 3, invoice: 5, refund: 8, bus: 5, card: 2, riddle: 6, ring: 6, spicy: 7, photo: 5, ship: 4, fly: 5, deliver: 4, label: 6, still: 4, clock: 5, refuse: 8, match: 4, charge: 4 });
  Object.assign(GN.ROOM_DEATHS, {
    tape: ['封箱處理', '膠帶蟲把你從頭包到腳，貼上「易碎」，再貼上「退回」。', '店長評語：「包得比你平常包的還好。」'],
    crush: ['瑕疵品回收', '鐵板很公平，不管你是哪一種瑕疵。', '店長評語：「它的標準其實沒有很高。」'],
    hold: ['轉接真人中', '三十一年後，電話接通了。對方說：「不好意思，這要找另一個部門。」', '店長評語：「等候音樂好聽嗎？那是我選的。」'],
    bus: ['候車不當', '接駁車沒有停。你也沒有招手。', '店長評語：「隨招隨停。你是哪個字看不懂？」'],
    fire: ['嘴巴起火', '你噴出一道完美的火焰，照亮了整條夜市。然後就熄了。', '店長評語：「叫你帶飲料。冷藏庫那麼大一間。」'],
    wanted: ['臨檢不配合', '警衛本來要放行的。它只是想看一下證件。', '店長評語：「照片那麼醜，你還怕被認出來？」'],
    awning: ['遮雨棚未收', '餐車起飛三秒後，遮雨棚決定往另一個方向飛。車頂跟著它走了。', '店長評語：「打烊第一件事就是收棚子。喔，我們不打烊。」'],
    spam: ['推銷驅離', '氣閘打開，你被請了出去。警衛還附上一張問卷。', '店長評語：「它在等晚餐，你跟它聊天？」'],
    shred: ['照單銷毀', '刀片很鋒利，單子也寫得很清楚。', '店長評語：「你有沒有在看字？紅色的耶。」'],
    squash: ['無單壓縮', '你被壓成一個很整齊的方塊，邊長三十公分，免運費。', '店長評語：「沒貼單子，我怎麼知道是誰的？」'],
    alive: ['活體流程', '活體流程的第一步，是讓它不再是活體。', '店長評語：「叫你站著不動，你平常不是很會嗎？」'],
    late: ['遲到處分', '地板打開了。你準時掉了下去。', '店長評語：「遲到一分鐘就這樣？……不錯，我考慮一下。」'],
    signed: ['代領包裹', '馬上到拿著你的證件領走包裹，按下開關。你的三十年，一秒就過去了。現在你長得很像照片了。', '店長評語：「店規第十一條，照片不像不能給。你自己貼的。」']
  });
  Object.assign(GN.ROOM_NAMES, { wrap: '氣泡紙', worm: '膠帶蟲', slipper: '拖鞋', heap: '退貨堆', roadsign: '路標', sky: '天空', kiosk: '補發票機', crusher: '回收口', invoice: '發票', robot: '小退', ticket: '抽號機', bones: '骨頭', notice: '退貨須知', bus: '接駁車', busstop: '站牌', bench: '長椅', road: '馬路', card: '集點卡', auntie: '阿姨', vendor: '老闆', riddle: '燈謎', rope: '繩子', ring: '圈圈', soda: '彈珠汽水', tossrule: '遊戲規則', stinky: '臭豆腐', challenge: '挑戰告示', poster: '通緝海報', dealer: '阿財', truck: '餐車', awning: '遮雨棚', pricetag: '價格牌', bayrule: '門禁須知', tag: '託運單', convey: '輸送帶', tagrule: '作業規範', scanlight: '紅光', jar: '時間罐', lateRule: '出勤規定', ceo: '執行長', oldme: '老先生', pickup: '取貨機', mothership: '母艦' });
})();
