// 場景規則。不碰畫面，只改一個可以存成 JSON 的狀態 S，所以存檔、退回、測試都用同一份。
// 座標是 160×168 場景的「腳底」位置。
(function () {
  const RULES = ['一、客人進門，一律先喊「歡迎光臨」。不看對象，不看心情。',
    '三、帶殼蛋禁止微波。會爆。真的會爆。',
    '七、非顧客不得擋在門口。顧客則應入內選購。',
    '九、下班前必須打卡。未打卡者，視為自願奉獻。',
    '十一、取貨須本人持證件，並付清款項。證件照片與本人不符，不得交付。'];
  const DEATHS = {
    laser: ['體溫超標', '熱感應警衛把你當成「未冷卻商品」處理。你確實熟了。', '店長評語：「三十七度還敢靠近門口。體溫不會收一收嗎？」'],
    egg: ['茶葉蛋直擊', '蛋在你面前爆開。你的最後一眼，是一片飛得很快的蛋殼。', '店長評語：「店規第三條，我還特地寫了兩次會爆。」'],
    freeze: ['人體冷藏', '你在冷藏庫裡待得太久，變成了架上最安靜的一排商品。', '店長評語：「有效期限貼了沒？」'],
    speech: ['未依標準話術應對', '警衛判定你不是店員，也不是客人，於是把你列為「其他」。「其他」的處理方式是雷射。', '店長評語：「就四個字。我貼在牆上的，第一條。」'],
    can: ['鋁罐微波', '鋁罐在微波爐裡放了一場小型煙火。你站在特等席。', '店長評語：「那罐飲料二十五元，從你薪水扣。」']
  };
  const PTS = { rules: 5, waybill: 5, egg: 5, hide: 10, // 蒸氣或冷藏，二選一，只算一次
    welcome: 10, exit: 10, punch: 5 };
  const PTS_ALL = Object.assign({}, PTS, GN.ROOM_PTS); Object.assign(DEATHS, GN.ROOM_DEATHS);
  const MAX = Object.values(PTS_ALL).reduce((a, b) => a + b, 0); // 四幕總分
  // 要站近才能動手的地方
  const SPOT = {
    fridge: [22, 76, 18, 18], rack: [58, 76, 14, 18], rules: [80, 76, 14, 18], clock: [95, 76, 12, 18], door: [127, 80, 22, 18],
    coffee: [34, 116, 12, 26], microwave: [50, 116, 12, 26], pot: [68, 116, 12, 26], register: [87, 116, 14, 26], counter: [62, 116, 40, 26],
    shelf: [130, 144, 26, 18]
  };
  const WHERE = { egg: 'pot', drink: 'fridge', waybill: 'rack', punchcard: 'clock' };
  const NAME = {
    microwave: '微波爐', egg: '茶葉蛋', pot: '茶葉蛋鍋', fridge: '冷藏庫', drink: '飲料', coffee: '咖啡機', rules: '店規', guard: '警衛', door: '自動門',
    clock: '打卡鐘', punchcard: '出勤卡', register: '收銀機', counter: '櫃台', shelf: '貨架', rack: '包裹架', package: '包裹', waybill: '託運單', manager: '店長',
    broadcast: '廣播', camera: '監視器', company: '永不遲物流', steam: '蒸氣', eggshell: '蛋殼', light: '燈', floor: '地板', wall: '牆壁', money: '錢',
    pocket: '口袋', uniform: '制服', self: '自己', store: '四周'
  };
  Object.assign(NAME, GN.ROOM_NAMES);
  const VERB = {
    look: '看', read: '讀', take: '拿', use: '使用', heat: '加熱', put: '放', throw: '丟', attack: '攻擊', open: '打開', close: '關', press: '按', give: '給',
    eat: '吃', drink: '喝', buy: '買', touch: '摸', smell: '聞', clean: '清理', move: '推', peel: '剝', scan: '掃描', enter: '躲進', drop: '丟掉', wear: '穿脫', climb: '爬上', sit: '坐', buckle: '繫', launch: '發射', coin: '投幣', search: '翻找', shoo: '請人讓開', bribe: '賄賂', tired: '喊累', lure: '引開', stick: '貼', fix: '修', brew: '泡', chill: '冰敷', scan: '掃描', eat: '吃', drink: '喝'
  };
  // 右側櫃台與貨架的腳印，角色走不進去
  const BLOCK = [[25, 108, 101, 124], [108, 134, 152, 142]];
  const BOUND = [6, 75, 153, 164];

  function fresh() {
    return { v: 2, room: 'store', seen: {}, f: {}, x: 40, y: 88, dir: 'down', moving: false, score: 0, got: {}, inv: { egg: 0, drink: 0, waybill: 0, idcard: 0, coin: 0, sign: 0, battery: 0, scanner: 0, pay: 0, wrap: 0, slipper: 0, invoice: 0, card: 0, soda: 0, tag: 0 },
      mw: null, mwT: 0, steam: false, cold: 0, chills: 0, guard: 'post', gx: 117, gy: 72, strikes: 0, warned: false, punched: false,
      it: null, won: false, dead: null, turns: 0 };
  }

  GN.Engine = function (opts = {}) {
    let S = fresh(), pending = null, undoS = null, sys = null, sceneS = JSON.stringify(S);
    const say = opts.say || (() => {}), sfx = opts.sfx || (() => {}), onDeath = opts.onDeath || (() => {}), onWin = opts.onWin || (() => {}), onRoom = opts.onRoom || (() => {}), onAct = opts.onAct || (() => {});
    let out = [];
    const t = s => { out.push(s); };
    const near = id => { const p = (S.room === 'store' ? SPOT : GN.ROOMS[S.room].spot(S))[id]; return !p || (Math.abs(S.x - p[0]) <= p[2] && Math.abs(S.y - p[1]) <= p[3]); };
    const point = k => { if (!S.got[k]) { S.got[k] = 1; S.score += PTS_ALL[k]; sfx('point'); } };
    const flush = () => { const s = out.join('\n'); out = []; if (s) say(s); return s; };
    const ask = (act, need, q, more = {}) => { pending = { act, need, ...more }; t(q); };
    // 站在揀貨車道上、車隨時會撞來時，不更新退回點
    const inLane = () => S.room === 'hall' && !S.f.sign && S.y > 104 && S.y < 140;
    const mark = () => { if ((!S.mw || !S.mwT) && !inLane()) undoS = JSON.stringify({ ...S, moving: false }); };
    const die = k => { out = []; S.dead = k; S.moving = false; pending = null; sfx(k === 'laser' || k === 'speech' ? 'laser' : 'die'); onDeath(k, DEATHS[k]); };
    const far = id => { t(`${NAME[id]}離你太遠，走近一點再試。`); return false; };
    const hidden = () => S.steam || S.cold > 0;
    // ── 換景 ──
    const go = (room, x, y, dir) => {
      if (S.room === 'store') { S.cold = 0; S.warned = false; if (S.mwT) { if (S.mw === 'egg') { S.steam = true; point('hide'); } S.mwT = 0; S.mw = null; t('你剛走出去，店裡就「砰」的一聲。明天早班會恨你。'); } }
      S.room = room; S.x = x; S.y = y; S.dir = dir; S.moving = false; S.it = null; pending = null;
      if (!S.seen[room]) { S.seen[room] = 1; if (room !== 'store') t(GN.ROOMS[room].enter); }
      sceneS = undoS = JSON.stringify(S); onRoom(room);
    };
    // 換幕：前一幕的東西只留下用得到的，座位解除，直接站到下一幕開頭
    const next = n => {
      const from = S.act || 1; S.act = n; S.f.seat = 0; S.won = false; S.guard = 'customer'; S.steam = false;
      for (const k of ['coin', 'sign', 'battery']) S.inv[k] = 0;
      const h = out; out = []; const a = GN.ACT_START[n]; go(...a); out = h; onAct(from, S);
    };
    const c = {
      get S() { return S; }, t, point, die, sfx, go, next, NAME, near,
      ask: (act, need, q, more) => ask(act, need, q, more),
      reach: id => near(id) || (S.f.seat ? true : far(id)), hold: id => hold(id), save: () => mark(),
      p: null, tokens: s => GN.tokenize(s),
      // 致死的動作：句子必須是乾淨的命令；有感想、假設、別人做的，就先問清楚
      sure(q) {
        const p = c.p || {}; if (p.sure || !p.norm) return true;
        const ok = new Set('一下 一次 我 我要 要 321 再 直接 用力 大力 就 吧 啦 去 來 個 一個 顆 先 趕快 趕緊 快 馬上 立刻 下去 起來 給我 了 喔 啊 請 一 開關 按鈕 那邊 這邊'.split(' '));
        const T = GN.tokenize(p.part || p.cmd || p.norm.replace(/^(不管了|管他的|管他|不管啦)[,，]*/, '')), clean = T.every((k, i) => (k.k === 'V' && k.id !== 'tired') || ['BA', 'DAO', 'DE', 'LI', 'YONG', 'PRO'].includes(k.k) || k.w === '再' || /^[囉嘍]$/.test(k.w) || (k.k === 'N' && !['guard', 'manager', 'coworker'].includes(k.id)) || (k.k === 'FILL' && (ok.has(k.w) || /[,.!。，]/.test(k.w)) && (k.w !== '了' || i === T.length - 1)));
        if (clean) return true;
        pending = { confirm: { ...p, status: 'ok', sure: 1, rest: '' } }; t(q + '（打「是」或「不是」）'); return false;
      },
      // 警告本身就在問「確定嗎？」時，下一句可以直接答「是」
      again: () => { if (c.p) pending = { confirm: { ...c.p, status: 'ok', sure: 1, rest: '' } }; },
      win: () => { S.won = true; S.moving = false; onWin(S); }
    };

    // ── 看 ──
    const LOOK = {
      store: () => t('鹿港七號太空站唯一的超商，全年無休，連被攻打也不休。\n後牆由左到右是冷藏庫、包裹架、店規、打卡鐘和自動門。\n中間櫃台上擺著咖啡機、微波爐、茶葉蛋鍋和收銀機。' + (S.guard === 'post' ? '\n門外站著一個熱感應警衛。' : S.guard === 'challenge' ? '\n熱感應警衛堵在門口，等你回答。' : '\n熱感應警衛正在貨架前挑洋芋片。') + (S.steam ? '\n整間店都是茶葉蛋味的蒸氣。' : '')),
      counter: () => t('櫃台上由左到右：中彈的咖啡機、微波爐、茶葉蛋鍋、收銀機。你在這後面站了三年，腳印都是你的。'),
      microwave: () => t(S.mwT ? `微波爐正在嗡嗡作響，裡面的${S.mw === 'drink' ? '鋁罐在冒火花' : '茶葉蛋在發抖'}。現在最好離遠一點。`
        : S.steam ? '微波爐的門歪在一邊，裡面全是蛋。它已經盡力了。'
        : '商用微波爐，接的是緊急電源，還能用。門上貼著紅字：「帶殼蛋禁止微波，後果自負。」' + (S.mw ? `\n裡面放著${NAME[S.mw]}。` : '')),
      pot: () => t('停電後，茶葉蛋鍋就涼了，一點蒸氣也沒有。平常它冒的蒸氣，大到從門口都看不見櫃台裡有沒有人。\n鍋裡還有很多顆茶葉蛋。'),
      egg: () => t(S.inv.egg ? '你手上的茶葉蛋冷冰冰的，殼上的裂紋很漂亮。要是能熱起來，應該會冒不少蒸氣。' : '鍋裡的茶葉蛋泡在冷掉的滷汁裡。沒有熱氣，看起來有點寂寞。'),
      fridge: () => t('走入式冷藏庫，門上寫著「攝氏四度」。剛才你就在裡面補飲料，才躲過一劫。\n架上是整排的罐裝飲料。人也進得去，只是不宜久留。'),
      drink: () => t(S.inv.drink ? '一罐冰的鋁罐沙士。' : '冷藏庫裡整排的罐裝飲料，你剛剛才補好。'),
      coffee: () => t('咖啡機中間有一個還在冒煙的洞。剛才它正在煮咖啡，警衛就朝它開了一槍。\n看來那傢伙看到熱的東西就打。'),
      rules: () => { t('《店員守則》（節錄）\n' + RULES.join('\n')); point('rules'); },
      guard: () => t(S.guard === 'customer' ? '警衛站在貨架前，很認真地比較兩包洋芋片。它現在是客人。'
        : S.guard === 'challenge' ? '警衛堵在門口，等你回答。它胸口的螢幕寫著：「身分不明。等待標準話術。」'
        : '永不遲物流的熱感應警衛。沒有眼睛，只有一顆紅色鏡頭，靠體溫找人。\n胸口螢幕寫著：「搜尋目標：店員，攝氏 37 度。」'),
      door: () => t(S.guard === 'customer' ? '自動門開著，外面就是走廊。沒有人擋著了。' : S.guard === 'challenge' ? '自動門開著，但警衛就堵在門口，等你回答。' : hidden() ? '自動門還有電，一靠近就會開。現在警衛感應不到你的體溫，是個好機會。' : '自動門還有電，一靠近就會開。問題是，門外的警衛也會看到你。'),
      clock: () => t(S.punched ? '你的出勤卡已經蓋好章了。這是今晚唯一順利的事。' : '打卡鐘。上面插著你的出勤卡，還沒打下班卡。現在是凌晨三點多。'),
      punchcard: () => LOOK.clock(),
      register: () => t('收銀機停在交班畫面，差額是負 49 元。你決定晚點再想這件事。'),
      shelf: () => t('洋芋片、泡麵和過期的《星際週刊》。封面標題是〈準時真的有那麼重要嗎？〉'),
      rack: () => t(S.inv.waybill ? '包裹架空了一格，灰塵留下一個方方的印子。' : '包裹架空了一格，永不遲的人就是搶走了這一件。格子裡還留著一張託運單。'),
      package: () => t('那件一直沒人領的包裹，被永不遲的士兵搶走了。你是經手人，弄丟要賠。架上可能還有單據。'),
      waybill: () => { t('託運單：\n收件人「賴＿＿」，後面被咖啡漬蓋住。\n取件方式：本人持證件領取。應付：49 元。\n經手人：賴大業。遺失賠償：四百三十億元。'); point('waybill'); if (!S.inv.waybill) t('（單子還在包裹架上。）'); },
      manager: () => t('店長不在。店長從來不在。你們靠櫃台上的對講機聯絡。'),
      broadcast: () => t('廣播重複著：「搜捕剩餘店員。目標特徵：攝氏三十七度。低於此溫度者，視為商品。」'),
      camera: () => t('監視器的紅燈亮著。店長平常只用它來看你有沒有坐下。'),
      company: () => t('永不遲物流：「宇宙必達，不接受解釋。」他們剛剛攻下了整座太空站，就為了一件包裹。'),
      steam: () => t(S.steam ? '蒸氣又濃又燙，充滿茶葉和八角的味道。熱感應鏡頭現在應該什麼都分不出來。' : '現在沒有蒸氣。茶葉蛋鍋停電以後就涼了。'),
      eggshell: () => t(S.steam ? '到處都是蛋殼。明天早班會恨你。' : '蛋殼還好好地包在蛋上。'),
      light: () => t('日光燈熄了，只剩緊急照明。有一支還在閃，它停電前就這樣。'),
      pocket: () => ACT.inv(),
      floor: () => t('你剛拖過的地板。'), wall: () => t('牆上有店規和打卡鐘。'),
      money: () => t('你口袋裡有薪水：零元。'),
      uniform: () => t('青綠色制服，名牌寫著「賴大業，為您服務」。'),
      self: () => t(S.cold > 0 ? '賴大業，大夜班店員。頭髮結了一層霜，摸起來跟冰飲料差不多。' : '賴大業，大夜班店員。沒有專長，體溫攝氏 37 度。'),
      it: () => t('你在看什麼？可以說清楚一點嗎？')
    };
    const look = id => (LOOK[id] || LOOK.store)();

    // ── 動作 ──
    const startMw = () => {
      S.mwT = 6; sfx('hum');
      t(S.mw === 'drink' ? '你按下開始。鋁罐立刻冒出藍色火花。這好像不太對。快離開！' : '你按下開始。微波爐嗡嗡作響，蛋殼發出細小的「喀、喀」聲。\n店規第三條說會爆。快離開微波爐！');
    };
    const usable = () => { if (S.steam) { t('微波爐已經報銷了。'); return false; } if (S.mwT) { t('微波爐已經在轉了。現在該做的是離開它！'); return false; } return near('microwave') || far('microwave'); };
    const heat = id => {
      if (S.steam && (!id || id === 'egg' || id === 'drink')) return t('微波爐已經報銷了，不過蒸氣已經夠多了。');
      if (!id && !S.mw) return ask('heat', 'target', '你要加熱什麼？');
      id = id || S.mw;
      if (id === 'coffee' || id === 'pot') return t('那台插的是一般電源，停電了。店裡只有微波爐接在緊急電源上。');
      if (id === 'self') return t('你已經 37 度了，這正是問題所在。');
      if (id === 'fridge') return t('加熱冷藏庫，店長會先加熱你。');
      if (id !== 'egg' && id !== 'drink') return t(`${NAME[id] || '那個'}不能微波。`);
      if (!usable()) return;
      if (S.mw !== id) {
        if (S.mw) return t(`微波爐裡已經有${NAME[S.mw]}了。`);
        if (!S.inv[id]) return t(`你手上沒有${NAME[id]}。`);
        S.inv[id] = 0; S.mw = id; t(`你把${NAME[id]}放進微波爐。`);
      }
      startMw();
    };
    const hold = id => { if (S.inv[id]) return true; t(id in S.inv ? `你手上沒有${NAME[id]}。` : `你沒辦法拿${NAME[id] || '那個'}來做這件事。`); return false; };
    const greet = q => /歡迎/.test(q);
    const speak = (q, person) => {
      if (S.room !== 'store' && person !== 'manager' && person !== 'self' && GN.ROOMS[S.room].say(c, q, person) !== false) return;
      if (person === 'manager') return t(S.room === 'store' ? '對講機沙沙響了一陣。店長：「不要占用頻道。有事看店規。」' : '對講機留在店裡的櫃台上。店長聽不到，這也不錯。');
      if (person === 'self') return t('你對自己說了幾句鼓勵的話。效果有限。');
      if (S.guard === 'challenge') {
        if (greet(q)) {
          S.guard = 'customer'; S.strikes = 0; S.y = Math.max(S.y, 86); point('welcome'); sfx('chime');
          return t(`你站直身體，用練了三年的語氣說：「歡迎光臨！」\n警衛的紅燈閃了兩下，變成綠色。「偵測到標準話術。切換為顧客模式。」\n「我……隨便看看。」它走進店裡。門口空出來了。`);
        }
        S.strikes++;
        if (S.strikes >= 3) return die('speech');
        return t(`警衛：「『${q.slice(0, 12)}』不是標準話術。」槍口抬高了一點。${S.strikes === 2 ? '\n「最後一次機會。店員都應該知道第一句話要說什麼。」' : '\n店員該說什麼，店規第一條應該有寫。'}`);
      }
      if (S.guard === 'customer') return t(greet(q) ? '警衛點點頭：「嗯，剛剛喊過了。」' : '警衛頭也不回：「我看看就好，謝謝。」');
      if (greet(q)) return t('你對著空蕩蕩的店喊了一聲。聲音很標準，可惜門關著，門外的警衛聽不見。');
      return t(person === 'guard' ? '隔著玻璃門，警衛聽不見。' : `你說：「${q.slice(0, 20)}」。沒有人回答。`);
    };

    const ACT = {
      look: p => p.target === 'store' || !p.target ? LOOK.store() : look(p.target),
      read: p => { const id = p.target || 'rules'; if (id === 'rules' || id === 'waybill') return look(id); if (id === 'shelf') return t('你翻了翻《星際週刊》。星座運勢寫著：「今晚不宜加班。」'); look(id); },
      take: p => {
        const id = p.target;
        if (!id) return ask('take', 'target', p.source ? `你要從${NAME[p.source]}拿什麼？` : '你要拿什麼？');
        if (p.canned) t('架上沒有咖啡，只有罐裝沙士。');
        if (id === 'coffee') return t('咖啡機中彈了，今晚沒有咖啡。');
        if (id === 'pocket' || id === 'self') return ACT.inv();
        if (p.dest && S.inv[id]) return ACT.put({ ...p, act: 'put', target: id });
        if (p.source && WHERE[id] && !(p.source === 'package' && id === 'waybill') && p.source !== WHERE[id] && !(p.source === 'counter' && id === 'egg') && !(p.source === 'microwave' && S.mw === id)) return t(`${NAME[p.source]}那裡沒有${NAME[id]}。`);
        if (id === 'egg' || id === 'drink') {
          if (S.inv[id]) return t(id === 'egg' ? '你已經拿著一顆了。一次一顆，這也是規定。' : '你已經拿著一罐了。');
          if (S.mw === id && p.source === 'microwave' && !near('microwave')) return far('microwave');
          if (S.mw === id && (p.source === 'microwave' || near('microwave') && !near(WHERE[id]))) {
            if (S.mwT) return void (c.sure('微波爐還在轉，真的要現在打開嗎？') && die(id === 'egg' ? 'egg' : 'can'));
            S.mw = null; S.inv[id] = 1; return t(`你把${NAME[id]}從微波爐拿出來。`);
          }
          if (!near(WHERE[id])) return far(WHERE[id]);
          S.inv[id] = 1; if (id === 'egg') point('egg');
          return t(id === 'egg' ? '你從鍋裡撈起一顆茶葉蛋。冷的，但蛋殼完整。' : '你從冷藏庫拿了一罐沙士。鋁罐，很冰。');
        }
        if (id === 'waybill') { if (S.inv.waybill) return t('託運單已經在你口袋裡了。'); if (!near('rack')) return far('rack'); S.inv.waybill = 1; t('你把託運單收進口袋。'); return look('waybill'); }
        if (id === 'punchcard') return t('出勤卡要留在打卡鐘上。你可以打卡。');
        if (id === 'package') return t('包裹已經被永不遲搶走了，只剩下架上的託運單。');
        if (id === 'rules') return t('店規用螺絲鎖在牆上。上一個想撕下它的人，現在是店長。');
        if (id === 'shelf') return t('拿商品要結帳，而你身上零元。');
        if (id === 'money') return t('收銀機已經少 49 元了，不要讓事情更複雜。');
        if (id === 'steam') return t('你抓了一把蒸氣。手濕了。');
        if (id === 'guard') return t('它比你重三倍，而且有槍。');
        t(`${NAME[id]}不是可以帶走的東西。`);
      },
      put: p => {
        if (!p.target) return ask('put', 'target', p.dest ? `你要把什麼放進${NAME[p.dest]}？` : '你要放什麼？', { dest: p.dest });
        if (!p.dest && /^放回/.test(p.verb || '')) p.dest = WHERE[p.target];
        if (!p.dest) { if (S.inv[p.target]) return ask('put', 'dest', `你要把${NAME[p.target]}放到哪裡？`, { target: p.target }); return hold(p.target); }
        if (p.dest === 'pocket' || p.dest === 'self') return hold(p.target) && t('已經帶在身上了。');
        if (p.target === 'self') return ACT.enter({ target: p.dest });
        if (p.dest === 'microwave') {
          if (p.target !== 'egg' && p.target !== 'drink') return t(`${NAME[p.target]}放不進微波爐。`);
          if (S.mw === p.target) return t(`${NAME[p.target]}已經在微波爐裡了。可以加熱它。`);
          if (!hold(p.target) || !usable()) return;
          if (S.mw) return t(`微波爐裡已經有${NAME[S.mw]}了。`);
          S.inv[p.target] = 0; S.mw = p.target; sfx('click');
          return t(`你把${NAME[p.target]}放進微波爐，關上門。還沒有開始加熱。`);
        }
        if (!hold(p.target)) return;
        if (WHERE[p.target] === p.dest) { if (!near(p.dest)) return far(p.dest); S.inv[p.target] = 0; return t(`你把${NAME[p.target]}放回${NAME[p.dest]}。`); }
        t(`把${NAME[p.target]}放到${NAME[p.dest]}沒什麼幫助，你決定先留著。`);
      },
      drop: p => p.target && hold(p.target) ? t('亂丟東西要自己掃。你決定先留著。') : p.target ? undefined : ask('drop', 'target', '你要丟掉什麼？'),
      heat: p => {
        if (p.tool && p.tool !== 'microwave') return t(`${NAME[p.tool]}不能拿來加熱。店裡只有微波爐還有電。`);
        heat(p.target);
      },
      press: p => S.steam && p.target === 'microwave' ? t('微波爐已經報銷了。') : p.target === 'manager' ? speak('喂？', 'manager') : p.target === 'pot' || p.target === 'coffee' ? t('沒有反應。那台插的是一般電源，停電了。店裡只有微波爐接在緊急電源上。') : p.target === 'microwave' || !p.target && near('microwave') ? (S.mw ? heat(null) : usable() && t('微波爐是空的。空轉會壞，店長會扣錢。')) : p.target === 'clock' ? ACT.punch() : p.target ? t(`${NAME[p.target]}沒有反應。`) : ask('press', 'target', '你要按什麼？'),
      use: p => {
        const id = p.target;
        if (!id) return ask('use', 'target', '你要用什麼？');
        if (id === 'microwave') return ACT.press(p);
        if (id === 'clock' || id === 'punchcard') return ACT.punch();
        if (id === 'fridge') return t('你想對冷藏庫做什麼？可以拿飲料，也可以躲進去。');
        if (id === 'door') return t('直接走過去就會開。');
        if (id === 'manager') return speak('喂？', 'manager');
        t(`我知道你想用${NAME[id]}，但不知道你想用它做什麼。`);
      },
      open: p => {
        if (p.target === 'manager') return t('對講機固定在櫃台上，一直開著。店長那頭有沒有開，就不知道了。');
        const id = p.target;
        if (!id) return ask('open', 'target', '你要打開什麼？');
        if (id === 'pocket') return ACT.inv();
        if (id === 'microwave') {
          if (!near('microwave')) return far('microwave');
          if (S.mwT) return void (c.sure('微波爐還在轉，真的要現在打開嗎？') && die(S.mw === 'drink' ? 'can' : 'egg'));
          return t(S.steam ? '門已經不在原來的位置了。' : S.mw ? `微波爐裡放著${NAME[S.mw]}。` : '你打開微波爐。裡面是空的，還算乾淨。你可以把東西放進去。');
        }
        if (id === 'fridge') return t('你打開冷藏庫，冷氣撲面而來。裡面有飲料，也有一個人可以躲的空間。');
        if (id === 'pot') return t('你掀開鍋蓋。滷汁是冷的，沒有蒸氣，但裡面有很多茶葉蛋。');
        if (id === 'door') return t('自動門會自動開，走近就好。這也是它危險的地方。');
        if (id === 'register') return t('收銀機彈開又關上，好像不想面對。');
        t(`${NAME[id]}打不開。`);
      },
      close: p => p.target === 'manager' ? t('對講機關不掉。店長就是看上這一點。') : p.target ? t(p.target === 'door' ? '自動門不歸你管。' : `${NAME[p.target]}維持現狀就好。`) : ask('close', 'target', '你要關什麼？'),
      throw: p => {
        if (!p.target) return ask('throw', 'target', '你要丟什麼？', { dest: p.dest });
        if (p.target === 'guard') return t('你丟不動它。如果要拿東西丟它，請說清楚丟什麼。');
        if (!hold(p.target)) return;
        if (!p.dest) return ask('throw', 'dest', `你要把${NAME[p.target]}丟向哪裡？`, { target: p.target });
        if (p.dest === 'microwave') return ACT.put(p);
        if (p.dest === 'guard' && S.guard === 'post') return t('中間隔著一道玻璃門，丟了只會彈回來。');
        if (p.dest === 'guard' && p.target === 'egg') { S.inv.egg = 0; return t('茶葉蛋在警衛頭上碎開。它說：「收到商品一件。」然後繼續做原本的事。\n鍋裡還有別顆。'); }
        t('你比劃了一下，還是把東西收好。');
      },
      attack: p => {
        if (!p.target) return ask('attack', 'target', '你要攻擊誰？');
        if (p.target === 'guard' && p.tool && S.inv[p.tool]) return ACT.throw({ target: p.tool, dest: 'guard' });
        t(p.target === 'guard' ? '你是店員，它是軍用機器人。你需要的是規則，不是拳頭。' : p.target === 'manager' ? '店長不在現場。真可惜。' : `${NAME[p.target]}沒有得罪你。而且弄壞要賠。`);
      },
      give: p => {
        if (!p.target) return ask('give', 'target', p.dest ? `你要給${NAME[p.dest]}什麼？` : '你要給什麼？', { dest: p.dest });
        if (!hold(p.target)) return;
        if (!p.dest) return ask('give', 'dest', '你要給誰？', { target: p.target });
        if (p.dest === 'guard') return t(S.guard === 'post' ? '玻璃門關著，遞不過去。' : S.guard === 'customer' ? '警衛：「我自己拿就好。」' : '警衛：「請先使用標準話術。」');
        t('對方沒有要收的意思。');
      },
      talk: p => {
        const who = p.person || (S.guard !== 'post' ? 'guard' : 'manager');
        const o = p.topic;
        if (who === 'guard' && S.guard === 'challenge') return t('警衛：「報上身分。請使用標準話術。」\n你可以直接打出想說的話，例如：說「……」。');
        if (who === 'guard' && S.guard === 'post') return t('隔著玻璃門，警衛聽不見。');
        if (who === 'guard') return t(o === 'package' || o === 'waybill' ? '警衛：「那件包裹送往母艦了。我現在是客人，不談公事。」' : '警衛：「洋芋片哪一種比較不鹹？」');
        if (who === 'self') return t('你跟自己聊了一下，雙方都很累。');
        if (o === 'guard' && S.guard === 'customer') return t('店長：「客人在看洋芋片？那你還不去站收銀台。」');
        if (S.steam && (o === 'microwave' || o === 'egg')) return t('店長：「監視器一片白。你是不是微波了帶殼蛋？」');
        t({ package: '店長：「你是經手人，弄丟要賠。單子上有寫金額。」', guard: '店長：「門口有人？那你喊歡迎光臨了沒？」', microwave: '店長：「不要微波帶殼蛋，會爆，整間店都是霧。」', egg: '店長：「不要微波帶殼蛋，會爆，整間店都是霧。」', rules: '店長：「店規貼在牆上，自己看。」', fridge: '店長：「不要躲在冷藏庫偷懶，你每次出來都冰得像商品。」' }[o] || '對講機沙沙作響。店長：「現在幾點了？有事看店規。」');
      },
      say: p => speak(p.quote, p.person),
      enter: p => {
        const id = p.target || 'fridge';
        if (id === 'door' || id === 'store') return t('走路請用方向鍵。');
        if (id === 'counter') return t('你蹲到櫃台後面。警衛看的是體溫，不是視線，櫃台擋不住熱。');
        if (id !== 'fridge') return t(`${NAME[id]}塞不下你。`);
        if (!near('fridge')) return far('fridge');
        if (S.cold > 0) return (c.sure('你還沒暖過來，真的要再躲進冷藏庫嗎？') && die('freeze'));
        S.cold = 30; S.chills++; sfx('cold');
        t('你躲進冷藏庫，直到睫毛結霜才出來。你現在的溫度跟飲料差不多。\n效果不會太久，而且短時間內最好別再進去。');
      },
      exit: p => t(p.target === 'fridge' ? '你已經在冷藏庫外面了。' : '出口在右後方的自動門，用方向鍵走過去。' + (S.guard === 'post' && !hidden() ? '不過門外的警衛會看到你的體溫。' : '')),
      go: p => t('走路請用方向鍵：按一下開始走，再按一次同方向停下。'),
      punch: () => { if (!near('clock')) return far('clock'); if (S.punched) return t('你已經打過卡了。'); S.punched = true; sfx('click'); point('punch'); t('喀嚓。凌晨三點二十二分，下班。加班費照例是一句「辛苦了」。'); },
      eat: p => { if (!p.target) return ask('eat', 'target', '你要吃什麼？'); if (p.viaTake && p.target === 'egg' && !S.inv.egg) { ACT.take(p); if (S.inv.egg) t('（吃的部分還沒做。）'); return; } if (p.target === 'egg') { if (!hold('egg')) return; S.inv.egg = 0; return t('你吃掉了茶葉蛋。冷的，但很入味。鍋裡還有。'); } t(p.target === 'shelf' ? '沒結帳不能吃。' : `${NAME[p.target]}不能吃。你沒那麼餓。`); },
      drink: p => { const id = p.target || 'drink'; if (p.viaTake && id === 'drink' && !S.inv.drink) { ACT.take(p); if (S.inv.drink) t('（喝的部分還沒做。）'); return; } if (id === 'coffee') return t('咖啡機中彈了，今晚沒有咖啡。'); if (p.canned) t('沒有罐裝咖啡，只有沙士。'); if (id === 'drink') { if (!hold('drink')) return; S.inv.drink = 0; return t('你喝光沙士，精神好了一點。冷藏庫裡還有。'); } if (id === 'pot') return t('冷滷汁？你還沒走投無路到那個地步。'); t(`${NAME[id]}不能喝。`); },
      buy: () => t('你是店員，結帳的人是你，被扣錢的人也是你。先不要。'),
      wait: () => t(S.mwT ? '現在不是發呆的時候！' : '你等了一會兒。沒有人來接班，從來沒有。'),
      listen: () => LOOK.broadcast(),
      smell: () => t(S.steam ? '茶葉、八角，還有一點燒焦味。' : '冷掉的滷汁和燒焦的咖啡。'),
      touch: p => !p.target ? ask('touch', 'target', '你要摸什麼？') : t(p.target === 'pot' || p.target === 'egg' ? '冷的。停電以後就涼了。' : p.target === 'self' ? '溫的，大約 37 度。' : `你摸了摸${NAME[p.target]}。確認過了，是真的。`),
      clean: () => t('世界末日了你還想打掃。店長會很感動，但不會加薪。'),
      sleep: () => t('你站著閉眼三秒。這是大夜班店員的正式睡眠。'),
      quit: () => t('店長從對講機傳來聲音：「辭職要一個月前提出。」'),
      scold: p => t(p.target === 'guard' && S.guard === 'challenge' ? '你在心裡罵了一句。它還在等你回答，這時候說出口不太好。' : p.target === 'guard' ? '你小聲罵了一句。它沒聽見，這樣最好。' : '你罵了店長一頓。對講機亮了：「我聽得到。」'),
      sing: () => t('你哼起店內廣告歌。三年了，它住在你腦子裡。'),
      pray: () => t('你向財神許願。財神說本店不收代收款以外的東西。'),
      call: () => t('對講機只能找到店長。店長：「報案請打總公司客服，服務時間是上班日。」'),
      jump: () => t('你跳了一下。拖過的地板有點滑。'),
      shoo: () => t(S.room === 'store' && S.guard !== 'customer' ? '你隔著玻璃請警衛讓開。它沒聽見，還好它沒聽見。' : '沒有人擋著你。擋著你的只有人生。'),
      bribe: () => t('你全身上下最值錢的是集點卡。'), tired: () => t('大夜班的累是有年資的。先逃出去再睡。'),
      climb: () => t('你爬不上去。店規第十五條：請勿攀爬。'), sit: () => t('大夜班沒有椅子。這是有原因的。'),
      search: p => p.target ? ACT.look(p) : ask('search', 'target', '你要翻什麼？'), coin: () => t('這裡沒有地方投幣。'),
      buckle: () => t('這裡沒有東西可以繫。'), launch: () => t('你還沒坐上任何可以發射的東西。'),
      move: p => p.target ? t(`${NAME[p.target]}一動也不動。它是固定的，就像你的薪水。`) : ask('move', 'target', '你要推什麼？'),
      scan: p => t(p.target === 'waybill' ? '嗶。「此件須由本人領取。」' : '嗶。查無此商品。'),
      peel: () => S.inv.egg ? t('剝了殼就不會爆了……等等，你為什麼會想到爆？你決定先留著殼。') : t('你手上沒有茶葉蛋。'),
      dance: () => t('你跳了一小段早安操。監視器的紅燈閃了一下。'),
      lure: () => t(S.guard === 'post' ? '好主意。它只認得熱，一顆蛋的熱度不夠，要是整間店都是熱氣就不一樣了。' : '它已經注意到你了，用說的比較快。'),
      stick: p => t(p.target === 'waybill' ? '你把託運單貼在胸口比了比。現在寄出去還太早，但這個點子值得記住。' : p.target ? '貼上去也沒有比較好看。' : '你要貼什麼？'),
      fix: p => t(p.target === 'coffee' ? '洞比零件還大。這不是店員修得好的。' : '維修要填三聯單，而且要等七個工作天。'),
      brew: p => t(!p.target || p.target === 'coffee' ? '咖啡機中彈了，今晚沒有咖啡。' : '沒有熱水，泡不了。'),
      chill: () => t('一罐飲料冰不了整個人。冷藏庫倒是整間都是攝氏四度。'),
      toilet: () => t('員工廁所在隔壁棟。大夜班的膀胱都是練過的。'),
      phone: () => t('上班滑手機扣五十。而且太空站沒有訊號。'),
      thirsty: () => t('冷藏庫裡有飲料。'), hungry: () => t('茶葉蛋鍋裡有蛋，涼的。'),
      restock: () => t('你剛才補好了。這是今晚唯一做完的工作。'),
      wear: () => t('制服不能脫。店規第二十二條，字很小那條。'),
      inv: () => { const a = Object.keys(S.inv).filter(k => S.inv[k]).map(k => NAME[k]); if (S.act === 3 && S.f.ship) a.push('餐車鑰匙'); t(a.length ? `你帶著：${a.join('、')}。` : '你手上什麼都沒有，跟你的存款一樣。'); },
      do: p => GN.ROOMS[S.room].fns[p.fn](c, p),
      score: () => t(`目前 ${S.score} 分，滿分 ${MAX} 分。你在第${'一二三四'[(S.act || 1) - 1]}幕。`),
      help: () => t(S.room !== 'store' ? GN.ROOMS[S.room].help(c) : S.mwT ? '先離開微波爐！用方向鍵走遠。' : S.guard === 'challenge' ? '警衛在等一句店員的標準話術。店規第一條寫得很清楚。' : S.guard === 'customer' ? '門口空了，走出去吧。離開前也可以想想店規第九條。'
        : hidden() ? '警衛現在感應不到你的體溫。趁現在走到自動門。' : S.inv.egg || S.mw ? '警衛靠熱來找人。如果整間店都是熱氣，它就分不出誰是誰。微波爐上的警告寫了什麼？'
        : '目標：從自動門離開。警衛靠體溫找人，看看店裡有什麼可以遮住或降低體溫。\n試試：看四周、讀店規、看茶葉蛋鍋、看冷藏庫。')
    };
    const SAFE = new Set(['toilet', 'phone', 'thirsty', 'hungry', 'dance', 'lure', 'look', 'read', 'inv', 'score', 'help', 'listen', 'smell', 'go', 'exit']);

    function negReply() { return ['好，不做。你最擅長的就是不做。', '收到，什麼都沒做。店長會以為你在偷懶。', '好，先不要。'][S.turns % 3]; }

    // 同一個詞在不同場景指不同的東西
    const alias = p => {
      const m = S.room === 'store' ? GN.STORE_ALIAS : GN.ROOMS[S.room].alias, q = { ...p };
      if (S.room === 'depot' && /紙箱|箱堆/.test(p.norm || '') && !near('box') && near('stack')) for (const k of ['target', 'dest', 'source']) if (q[k] === 'package' || q[k] === 'crates') q[k] = 'stack';
      for (const k of ['target', 'tool', 'dest', 'source', 'person', 'topic', 'guess']) if (q[k] && Object.hasOwn(m, q[k]) && (!(k !== 'person' && S.inv[q[k]]) || (S.act > 1 && !(q[k] === 'drink' && !S.inv.soda)))) q[k] = m[q[k]];
      return q;
    };
    const here = id => S.room === 'store' ? id in LOOK : id in GN.ROOMS[S.room].look || S.inv[id] || ['manager', 'self', 'uniform', 'pocket', 'floor', 'wall', 'light', 'company', 'money', 'waybill', 'broadcast', 'camera'].includes(id);
    const ITEM_LOOK = { sign: '黃色的「小心地滑」警示牌。', battery: '一顆跟便當盒一樣大的電池，還有電。', scanner: '你用了三年的條碼掃描器，還有電。', idcard: '你的員工證。照片裡的你滿臉皺紋，看起來有六十歲，眼神已經放棄了。', coin: '一枚十元硬幣，黏黏的。', pay: '49 元，剛好。要入帳的。', wrap: '一大捲氣泡紙，每一顆都是飽的。', slipper: '一隻左腳的藍白拖，條碼貼紙還在。', invoice: '補發的發票：藍白拖（左腳）一隻，49 元。', soda: '一瓶冰的彈珠汽水。很解辣。', card: '夜市集點卡。集滿三點，換交通工具一台。', tag: '一張有膠的託運單。' };
    const ROOM_LOOK = { floor: '地板。大夜班的人看過最多的東西。', wall: '太空站的牆，青綠色，跟你的制服一樣。', light: '緊急照明。整座站都在省電。', broadcast: '廣播重複著：「搜捕剩餘店員。目標特徵：攝氏三十七度。」', camera: '監視器的紅燈亮著。', self: '賴大業，大夜班店員。沒有專長，但店規背得很熟。', egg: '一顆冷掉的茶葉蛋，殼上的裂紋很漂亮。', drink: '一罐冰的鋁罐沙士。', manager: '店長不在。店長從來不在。' };
    // 店外的動作：先問這一景，再用共用回應
    function roomAct(p) {
      const R = GN.ROOMS[S.room], h = R.on[p.act];
      if (h && h(c, p) !== false) return;
      if (p.act === 'do') return ACT.do(p);
      const A = GN.ACT_TXT[R.act];
      if (R.does) { const who = p.act === 'talk' ? p.person : p.target, f = (who && R.does[`${p.act} ${who}`]) || (p.act === 'put' && p.dest && R.does[`${p.act} ${p.dest}`]) || (who !== 'manager' && !(p.act === 'talk' && who === 'self') && R.does[`${p.act} *`]); if (f) return R.fns[f](c, p); }
      if (A && A.say[p.act] && (!p.target || ['scold', 'dance', 'bribe'].includes(p.act) || p.act === 'smell' || p.act === 'quit')) return t(A.say[p.act]);
      const id = p.target, nope = x => t(`這裡沒有${NAME[x] || '那個'}。`);
      if (p.act === 'look' || p.act === 'read' || p.act === 'search') {
        if (!id || id === 'store') return R.look.store(c);
        if (R.look[id]) return R.look[id](c, p);
        if (A && A.look[id]) return t(A.look[id]);
        if (ROOM_LOOK[id]) return id === 'egg' || id === 'drink' ? (S.inv[id] ? t(ROOM_LOOK[id]) : nope(id)) : t(ROOM_LOOK[id]);
        if (S.inv[id] && ITEM_LOOK[id]) return t(ITEM_LOOK[id]);
        if (id === 'waybill' && !S.inv.waybill) return nope(id);
        if (['waybill', 'uniform', 'pocket', 'money', 'company'].includes(id)) return LOOK[id]();
        return nope(id);
      }
      if (['say', 'help', 'inv', 'score', 'go', 'shoo', 'bribe', 'tired', 'quit', 'scold', 'sing', 'pray', 'phone', 'dance', 'toilet', 'sleep', 'climb', 'sit', 'coin', 'buckle', 'launch'].includes(p.act)) return p.act === 'go' && id && !here(id) ? t('走路請用方向鍵。') : ACT[p.act](p);
      if ((p.target === 'soda' || p.target === 'drink' && S.inv.soda && !S.inv.drink) && ['drink', 'drop', 'open', 'throw'].includes(p.act)) return t(S.inv.soda ? S.f.s3 ? '你決定先留著。' : '你決定先留著。總覺得等一下會很辣。' : '你沒有汽水。');
      if (p.act === 'eat' || p.act === 'drink') { const k = id || (p.act === 'drink' ? 'drink' : 'egg'); if (k !== 'egg' && k !== 'drink') return here(k) ? t(`${NAME[k]}不能${p.act === 'eat' ? '吃' : '喝'}。`) : nope(k); if (!hold(k)) return; S.inv[k] = 0; return t(k === 'egg' ? '你吃掉了茶葉蛋。冷的，但很入味。' : '你喝光沙士，精神好了一點。'); }
      for (const k of ['target', 'dest', 'tool', 'source']) if (p[k] && !here(p[k])) return nope(p[k]);
      const v = VERB[p.act] || p.verb;
      switch (p.act) {
        case 'take': return !id ? ask('take', 'target', '你要拿什麼？') : S.inv[id] ? t(`${NAME[id]}已經在你身上了。`) : t(id === 'waybill' ? '託運單還在店裡的包裹架上。' : `${NAME[id]}不是可以帶走的東西。`);
        case 'put': case 'throw': case 'give': case 'use': case 'drop': case 'stick':
          if (!id) return ask(p.act, 'target', `你要${v}什麼？`, { dest: p.dest });
          if (!(id in S.inv)) return t(p.act === 'use' ? `我知道你想用${NAME[id]}，但不知道你想用它做什麼。` : `你沒辦法拿${NAME[id]}來做這件事。`);
          if (!hold(id)) return;
          if (['put', 'throw', 'give'].includes(p.act) && !p.dest) return ask(p.act, 'dest', p.act === 'give' ? '你要給誰？' : `你要把${NAME[id]}${v}到哪裡？`, { target: id });
          return t(p.act === 'use' ? `${NAME[id]}在這裡用不上。` : p.act === 'give' ? '對方沒有要收的意思。' : `這樣做沒什麼幫助，你決定先留著${NAME[id]}。`);
        case 'open': case 'close': case 'press': case 'move': case 'fix': case 'attack': case 'touch': case 'heat': case 'enter': case 'wear': case 'peel': case 'brew':
          if (id === 'door' && (p.act === 'open' || p.act === 'close' || p.act === 'press')) return t('不用動手，走過去就會進出。');
          if (!id) return p.act === 'wear' ? ACT.wear() : p.act === 'brew' ? t('這裡沒有熱水。') : ask(p.act, 'target', `你要${v}什麼？`);
          return t({ open: `${NAME[id]}打不開。`, close: `${NAME[id]}維持現狀就好。`, press: `${NAME[id]}沒有反應。`, move: `${NAME[id]}一動也不動。`, fix: '維修要填三聯單，而且要等七個工作天。', attack: `${NAME[id]}沒有得罪你。而且弄壞要賠。`, touch: `你摸了摸${NAME[id]}。確認過了，是真的。`, heat: '這裡沒有微波爐。', enter: `${NAME[id]}塞不下你。`, wear: '制服不能脫。店規第二十二條，字很小那條。', peel: '這個剝不開。', brew: '這裡沒有熱水。' }[p.act]);
        case 'talk': return p.person === 'manager' ? speak('喂？', 'manager') : t('這裡沒有人跟你說話。');
        case 'call': return t('對講機留在店裡。而且報案要等上班日。');
        case 'exit': return t('用方向鍵走到門口就會離開。');
        case 'wait': return t('你等了一會兒。沒有人來接班，從來沒有。');
        case 'listen': return t(A ? A.look.broadcast : ROOM_LOOK.broadcast); case 'smell': return t('灰塵、紙箱，還有一點茶葉蛋的味道。那是你。');
        case 'buy': return t('這裡沒有東西賣。'); case 'punch': return t('打卡鐘在店裡。'); case 'scan': return S.inv.scanner ? t('嗶。查無此商品。') : t('你手上沒有掃描器。');
        case 'jump': return t('你跳了一下。沒有人看到，很好。'); case 'clean': return t('世界末日了你還想打掃。店長會很感動，但不會加薪。');
        case 'thirsty': case 'hungry': return t('忍一忍。活著下班就有宵夜。'); case 'lure': return t('要引開誰，得先想清楚他在乎什麼。'); case 'restock': return t('這裡沒有貨架要補。你有點失落。'); case 'chill': return t('這裡沒有冰的東西。');
      }
      t('這個在這裡行不通。');
    }

    // 感想、假設、轉述、別人做的事：先反問，不直接照做
    const musing = s => /聽說|要是|如果|萬一|希望|拒絕|討厭|才怪|開玩笑|應該|大概|常常|上次|以前|需要|夢想|這兩個字|會(?!員|議)|才(下班|打烊)|就(好了|慘|自由|完|能)|之後(就|我|店長)|路上|的(人|手|時候)|是(我|店長|他)|要(員工證|梯子|.*(個月|天|年))|(?<!接)過(?!去|來|分|關)|好(可惜|刺激|玩|吃|笑|恐怖|痛|慘|浪費|辣|貴|累|臭|怕|可怕|麻煩|奇怪|丟臉|噁心|可愛|重|危險|想|難)|很(?!快)|太.+了|推到.+痛|躲到|^(小陳|店長)說|^(小陳|店長)[^,，說]*[推躲拿投按坐睡放打問]/.test(s);
    // 沒有否定、疑問、假設、延後，才讓各景的捷徑規則接手
    const plain = (s, loose) => (loose || !musing(s.replace(/會不會|應該是|接過/g, ''))) && !/[?]|不|別|沒|勿|嗎|什麼|怎|為何|誰|哪|幹嘛|是不是|忘|如果|假如|萬一|等一下|等等|等會|之前|難道|避免|禁止|放棄|取消|剛剛|剛才|差點/.test(s.replace(/不好意思|對不起|不久|識別|特別|分別/g, ''));
    c.plain = plain;
    const LATE = new Set('wrap worm slipper heap roadsign sky kiosk crusher invoice robot ticket bones notice bus busstop bench road card auntie vendor riddle rope ring soda tossrule stinky challenge poster dealer truck awning pricetag bayrule convey tagrule scanlight jar lateRule ceo oldme pickup'.split(' '));
    function run(p) {
      p = alias(p);
      // 第一幕提到後面才有的東西，不要先說破
      if ((S.act || 1) < 2 && ['ok', 'noun', 'extra', 'question'].includes(p.status) && !['say', 'talk'].includes(p.act) && LATE.has(p.target) && !(S.room !== 'store' && p.target in GN.ROOMS[S.room].look)) { pending = null; return t(p.target === 'heap' ? '退貨要找客服中心。這間店只負責收錢。' : '這裡沒有那個東西。'); }
      if (p.verb === '推開' && GN.PERSON.has(p.target)) p = { ...p, act: 'move' };
      // 店裡沒有的東西（面板、最上層）只是修飾，留下店裡有的那一樣
      if (S.room === 'store' && (p.status === 'extra' || (p.status === 'ok' && p.source && p.target && !(p.target in LOOK)))) {
        const own = [...new Set([p.target, p.source, p.dest, p.tool, ...(p.extra || [])].filter(x => x && (x in LOOK || S.inv[x])))];
        if (own.length === 1) p = { ...p, status: 'ok', target: own[0], source: null, dest: null, tool: null, extra: null };
      }
      const R = S.room !== 'store' && GN.ROOMS[S.room];
      if (R) {
        const forced = R.raw && R.raw(c, p.norm || '', p) || (['unknown', 'unknownNoun'].includes(p.status) && R.unknown && R.unknown(c, p.norm || ''));
        if (forced) { pending = null; return doIt({ ...p, target: null, dest: null, tool: null, source: null, person: null, unk: '', rest: '', ...forced }); }
        // 句子裡有好幾樣東西，但這一景的這個動作只可能對其中一樣
        const pick = p.status === 'extra' && R.prefer && R.prefer[p.act], all = pick ? [p.target, p.dest, p.tool, p.source, ...p.extra].map(x => alias({ target: x }).target) : [];
        const hit = pick && (pick.find(x => all.includes(x) && near(x)) || pick.find(x => all.includes(x)));
        if (hit) { pending = null; return doIt({ ...p, status: 'ok', target: hit, dest: null, tool: null, source: null }); }
        if (p.status === 'noun' && R.noun && R.noun[p.target] && !pending && GN.tokenize(p.norm || '').every(k => ['N', 'FILL', 'DAO'].includes(k.k) && !/剛|會|有/.test(k.w))) return doIt({ ...p, status: 'ok', act: R.noun[p.target], unk: '', person: R.noun[p.target] === 'talk' ? p.target : p.person });
      }
      // 剛才反問缺了什麼：只打名詞就補上
      if (pending) {
        const q = pending; pending = null;
        if (q.confirm) { if (p.status === 'yes') return doIt({ ...q.confirm, unk: '' }); if (p.status === 'no') return t('好，沒有做。'); }
        else if (q.need && p.status === 'no') return t('好，先不做。');
        else if (q.need && p.status === 'yes') { pending = q; return t(q.need === 'dest' ? '要對哪裡，或是對誰？' : '是什麼東西？說出名字就好。'); }
        else if (q.need && p.status === 'noun') {
          const c = { act: q.act, target: q.target, dest: q.dest, unk: '' };
          if (q.act === 'give' && q.need === 'target' && GN.PERSON.has(p.target)) c.dest = p.target; else c[q.need] = p.target;
          return doIt(c);
        }
        // 「放蛋」→「放進微波爐」：帶方向的回答也算在回答去處；「放飲料」則是改口
        else if (q.need === 'dest' && p.status === 'ok' && !p.unk && (p.act === q.act || p.act === 'put') && (!p.target || !p.dest)) {
          const d = p.dest || p.target;
          if (d && !S.inv[d] && (/[進入到向給在]$/.test(p.verb || '') || p.dest || ['microwave', 'guard', 'manager'].includes(d))) return doIt({ act: q.act, target: q.target, dest: d, unk: '' });
        }
        else if (q.noun && p.status === 'ok' && !p.unk && p.act !== 'say') {
          if (!p.target) p = { ...p, target: q.noun };
          else if (['put', 'throw', 'give'].includes(p.act) && !p.dest && /[進入到向給在]$/.test(p.verb || '')) p = { ...p, dest: p.target, target: q.noun };
        }
      }
      // 盤問時，只有明確說出口的話才算回答；聽不懂的指令不扣機會
      if (S.guard === 'challenge' && p.status === 'question') return ACT.help();
      if (S.guard === 'challenge' && p.status === 'unknown') return t(`我看不懂「${p.raw.trim().slice(0, 16)}」。想對警衛說話，請打：說「……」。`);
      switch (p.status) {
        case 'empty': return;
        case 'neg': t(negReply()); if (p.rest) t(`「${p.rest}」也沒有做，想做請再打一次。`); return;
        case 'narrate': return t('我當你在自言自語，所以什麼都沒做。\n想做的話，直接打動作就好。');
        case 'yes': case 'no': return t('我沒有在問你問題。想做什麼可以直接說。');
        case 'sysConfirm': pending = { confirm: { act: p.act, unk: '' } }; return t(`你是要${{ save: '存檔', load: '讀取存檔', undo: '讓遊戲退回上一個動作', restart: '重新開始整個遊戲' }[p.act]}嗎？（打「是」或「不是」）`);
        case 'question':
          if (['exit', 'enter', 'lure'].includes(p.act)) return ACT.help();
          if (p.act && p.target && ACT[p.act] && !/怎麼|為什麼|為何|如何/.test(p.norm)) { pending = { confirm: { ...p, status: 'ok', unk: '' } }; return t(`要試試「${label(p)}」嗎？（打「是」或「不是」）`); }
          return t('這要你自己試試看。想做什麼就直接打，例如「看四周」。真的卡住可以打「提示」。');
        case 'noun': if (p.target === 'pocket') return ACT.inv(); if (p.target[0] === '#') return t('你說的「它」是指什麼？'); S.it = p.target; pending = { noun: p.target }; return t(`我知道${NAME[p.target] || '那個'}，但不懂你想對它做什麼。`);
        case 'extra': return t('你提到好幾樣東西，我不確定要對哪一個動手。一次說一樣就好。');
        case 'twoVerbs': return t(`你是想「${p.words[0]}」還是「${p.words[1]}」？一次說一個動作就好。`);
        case 'unknownNoun':
          if (p.guess) { pending = { confirm: { ...p, status: 'ok', target: p.guess, unk: '' } }; return t(`你是說「${NAME[p.guess]}」嗎？（打「是」或「不是」）`); }
          return t(`我知道你想「${p.verb || VERB[p.act]}」，但看不懂「${p.unkText || p.unk}」是什麼。`);
        case 'unknown': return t(`我看不懂「${p.raw.trim().slice(0, 16)}」。試試「動作＋東西」，例如「看四周」。`);
      }
      doIt(p);
    }
    const label = p => p.lab ? p.lab : p.target === 'store' || p.target && p.target[0] === '#' ? VERB[p.act] || p.verb : p.target && p.dest ? `把${NAME[p.target] || '它'}${VERB[p.act] || p.verb}${p.act === 'put' ? '進' : '給'}${NAME[p.dest] || '對方'}` : (VERB[p.act] || p.verb || '') + (NAME[p.target] || (p.target ? '它' : ''));
    function doIt(p) {
      p = { ...p };
      for (const k of ['target', 'tool', 'dest', 'source', 'person', 'topic']) {
        if (p[k] === '#it') {
          let held = Object.keys(S.inv).filter(i => S.inv[i]);
          // 「把它放進微波爐」的「它」是手上的東西，不是剛看過的微波爐
          if (k === 'target' && ['put', 'throw', 'give', 'heat'].includes(p.act) && !(S.it in S.inv)) {
            if (p.act === 'heat' || p.dest === 'microwave' || S.it === 'microwave') held = held.filter(i => i !== 'waybill');
            S.it = held.length === 1 ? held[0] : !held.length && p.act === 'heat' && S.mw ? S.mw : null;
          }
          if (!S.it && held.length === 1) S.it = held[0]; if (!S.it) return t('你說的「它」是指什麼？'); p[k] = S.it; }
        if (p[k] === '#person') p[k] = S.act > 1 ? (typeof GN.ROOMS[S.room].person === 'function' ? GN.ROOMS[S.room].person(S) : GN.ROOMS[S.room].person) || 'guard' : S.room === 'rest' ? 'coworker' : S.room === 'hall' ? 'cart' : 'guard';
      }
      // 有一大段看不懂，又會改變狀況：先確認
      if (p.unk && [...p.unk].length >= 3 && !SAFE.has(p.act) && p.act !== 'say' && ACT[p.act]) {
        pending = { confirm: p };
        return t(`我看不懂「${p.unkText || p.unk}」。你是要「${label(p)}」嗎？（打「是」或「不是」）`);
      }
      if (['save', 'load', 'undo', 'restart', 'reports', 'misread'].includes(p.act)) { sys = p.act; if (p.rest) t(`（一次做一件事。後半句「${p.rest}」還沒做。）`); return; }
      if (!ACT[p.act]) return t('這個我不會。');
      if (p.act === 'put' && /換/.test(p.verb || '') && p.target !== 'battery') return t('現在這個就很好，不用換。');
      if (p.act === 'put' && /擋/.test(p.verb || '') && p.target && p.target !== 'sign') return t('你擋不住。你的體重是靠宵夜撐起來的，還不夠。');
      if (p.act === 'climb' && /站到/.test(p.verb || '') && S.room === 'store') return ACT.go(p);
      if (p.act === 'scan' && S.room === 'store' && p.target === 'clock') p.act = 'punch';
      c.p = p;
      if (!p.sure && !p.said && (p.cmd || p.doubt) && (p.doubt && p.act === 'do' || (!SAFE.has(p.act) || S.room !== 'store' && ['go', 'exit'].includes(p.act)) && !['say', 'talk', 'tired', 'scold', 'quit', 'pray'].includes(p.act) && (musing(p.cmd.replace(/^(我|真的|今天)*(好|很|超)?累(死|了|喔|啊)*[,，]?/, '')) || S.act > 1 && S.room !== 'store' && p.act !== 'do' && GN.doubt(p.cmd)))) { pending = { confirm: { ...p, sure: 1, doubt: 0, rest: '' } }; return t(`你是在說說而已，還是真的要「${label(p)}」？（真的要做就打「是」）`); }
      const old = undoS, snap = () => JSON.stringify({ ...S, it: 0, turns: 0, time: 0 }), before = snap();
      if (!SAFE.has(p.act)) mark();
      if (S.room === 'store') { const w = p.target && !(p.target in LOOK) && !S.inv[p.target] ? p.target : null; if (p.target && S.inv[p.target] && ITEM_LOOK[p.target] && ['look', 'read', 'take'].includes(p.act)) t(p.act === 'take' ? `${NAME[p.target]}已經在你身上了。` : ITEM_LOOK[p.target]); else if (w && p.act !== 'say') t(`這裡沒有${NAME[w] || '那個'}。`); else ACT[p.act](p); } else roomAct(p);
      if (!S.dead && snap() === before) undoS = old; // 沒改變任何事，就不佔用退回點
      if (p.target && NAME[p.target] && p.target !== 'store' && p.target !== 'self') S.it = p.target;
      if (p.rest && !S.dead) t(`（一次做一件事。後半句「${p.rest}」還沒做。）`);
    }

    const area = () => S.room === 'store' ? [BOUND, BLOCK] : [GN.ROOMS[S.room].bound, GN.ROOMS[S.room].block(S)];
    const blocked = (x, y, [B, K] = area()) => x < B[0] || y < B[1] || x > B[2] || y > B[3] || K.some(b => x > b[0] - 3 && x < b[2] + 3 && y > b[1] && y < b[3]);
    const E = {
      get S() { return S; }, get pending() { return pending; }, NAME, DEATHS, MAX, hidden,
      command(raw) { // 回傳 {parse, reply}
        const p = GN.parse(raw); S.turns++; S.moving = false; sys = null; run(p);
        const s = sys; if (s) { const reply = out.join('\n'); out = []; return { parse: p, reply, sys: s }; }
        return { parse: p, reply: flush(), sys: null };
      },
      key(dir) { if (S.dead || S.won) return; if (GN.ROOMS[S.room]?.key) { mark(); GN.ROOMS[S.room].key(c, dir); return void flush(); } if (S.f.seat) { t('你坐在逃生艙裡。想出來，請打「離開逃生艙」。'); return void flush(); } if (S.moving && S.dir === dir) S.moving = false; else { S.dir = dir; S.moving = true; } },
      stop() { S.moving = false; },
      tick(dt) { // 只有沒暫停時才會被呼叫
        if (S.dead || S.won) return;
        S.time = (S.time || 0) + dt;
        if (S.moving) {
          const [dx, dy] = { left: [-30, 0], right: [30, 0], up: [0, -24], down: [0, 24] }[S.dir];
          const nx = S.x + dx * dt, ny = S.y + dy * dt;
          if (blocked(nx, ny)) S.moving = false; else { S.x = nx; S.y = ny; }
        }
        if (S.room !== 'store') { GN.ROOMS[S.room].tick(c, dt); return void flush(); }
        if (S.guard === 'customer') {
          const step = 26 * dt, tx = 104, ty = 130;
          if (S.gy < ty) S.gy = Math.min(ty, S.gy + step); else if (S.gx > tx) S.gx = Math.max(tx, S.gx - step);
        }
        if (S.mwT > 0) {
          S.mwT -= dt;
          if (S.mwT <= 0) {
            S.mwT = 0; const was = S.mw; S.mw = null;
            const close = Math.abs(S.x - 50) < 24 && S.y > 88 && S.y < 146;
            sfx('boom');
            if (close) return die(was === 'egg' ? 'egg' : 'can');
            if (was === 'egg') { S.steam = true; S.moving = false; point('hide'); t('砰！\n茶葉蛋炸開，微波爐的門飛了出去。滾燙的蒸氣一下子灌滿整間店，連自動門都看不清楚。\n' + (S.guard === 'post' ? '門外的警衛左右轉頭：「熱源……到處都是熱源。」' : S.guard === 'challenge' ? '警衛的鏡頭轉了兩圈：「熱源過多。仍在等待標準話術。」' : '警衛從貨架前抬起頭：「貴店的氣氛很特別。」')); mark(); }
            else { S.moving = false; t('一陣煙火之後，鋁罐安靜了。微波爐居然還活著。幸好你站得夠遠。'); }
          }
        }
        if (S.cold > 0) { S.cold -= dt; if (S.cold <= 0) { S.cold = 0; if (S.guard === 'post' && !S.steam) S.moving = false, t('你頭髮上的霜融了。體溫回到 37 度。'); } }
        const inX = S.x > 106 && S.x < 148;
        if (S.guard === 'post') {
          if (!hidden() && S.x > 98 && S.y < 104 && !S.warned) { S.warned = true; S.moving = false; S.y = Math.max(S.y, 90); mark(); sfx('warn'); t('門外的紅色鏡頭轉了過來。「偵測到微弱熱源。」\n再靠近門口，它一定會發現你。' + (S.mwT ? '先離微波爐遠一點，等一下再說。' : '')); }
          else if (S.x < 92 || S.y > 110) S.warned = false;
          if (inX && S.y < 88) {
            if (!hidden()) return die('laser');
            S.moving = false; S.guard = 'challenge'; S.gx = 127; mark(); sfx('chime');
            if (S.cold > 0 && !S.steam) point('hide');
            t(`自動門開了。警衛的鏡頭從你身上掃過去。「${S.steam ? '熱源過多，無法辨識' : '低溫物體，疑似商品'}。」\n它堵在門口，忽然停下來：「但是，商品不會走路。報上身分。」`);
            undoS = JSON.stringify(S);
          }
        } else if (S.guard === 'challenge' && inX && S.y < 80 && S.moving && S.dir === 'up') { S.moving = false; t('警衛擋在門口，等你回答。'); }
        else if (S.guard === 'customer' && inX && S.y < 80) {
          point('exit'); go('hall', 60, 84, 'down');
        }
        flush();
      },
      undo(which) { // 回傳是否真的退回
        const flat = j => JSON.stringify({ ...JSON.parse(j), it: 0, turns: 0, time: 0, moving: false });
        if (which === 'cmd' && !S.dead && (!undoS || flat(undoS) === flat(JSON.stringify(S)))) return false;
        const s = which === 'scene' || !undoS ? sceneS : undoS; if (which === 'scene') undoS = null;
        S = JSON.parse(s); S.dead = null; pending = null; return true;
      },
      restart(keep) { undoS = !keep ? null : S.mwT ? undoS : JSON.stringify({ ...S, moving: false }); // 倒數中的狀態退回去會必死
        S = fresh(); sceneS = JSON.stringify(S); pending = null; },
      act: () => S.act || 1, dump: () => JSON.stringify({ s: { ...S, moving: false }, u: undoS, c: sceneS }),
      load(j) { const o = JSON.parse(j); const up = x => { const b = fresh(); return { ...b, ...x, v: 2, inv: { ...b.inv, ...x.inv } }; }; if (!o.s || !(o.s.v <= 2)) throw new Error('存檔格式不符');
        S = up(o.s); const done1 = S.won && S.room === 'pod'; undoS = JSON.stringify(o.u ? up(JSON.parse(o.u)) : S); sceneS = o.c || JSON.stringify(S.room === 'store' ? fresh() : S); pending = null; if (done1) next(2); }, // 舊版玩完第一幕的存檔，接著玩第二幕
      next, 
      SPOT, near, area, go,
      scene() { const keep = out; out = []; GN.ROOMS[S.room].look.store(c); const s = out.join('\n'); out = keep; return s; } // 重來這一景時，照目前狀態描述
    };
    return E;
  };
  GN.BLOCK = BLOCK;
})();
