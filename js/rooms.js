// 第一幕後七景的規則與台詞（超商在 engine.js）。
// 每景：enter 進場文字、bound/block 可走範圍、spot 物品位置、look 看、on 動作（回傳 false 表示交給共用回應）、tick、help。
// c 是引擎給的工具：c.S 狀態、c.t 說話、c.go 換景、c.point 得分、c.die 死亡、c.reach 檢查距離。旗標都放在 S.f。
(function () {
  // 還缺什麼：提示共用
  const stopped = S => S.f.sign && Math.abs((S.f.cart || 0) - 42) < 1;
  const lack = S => !S.f.gotId ? '員工證還在休息室，你自己的置物櫃裡。B2 要感應它。' : !S.f.gotScanner ? '出門前想想還缺什麼工具。倉庫下層架上有一支條碼掃描器，碼頭可能用得到。' : !S.f.gotCoin ? '逃生艙是投幣式的，要十元。休息室的沙發吃過很多人的零錢。' : '';
  const SHUT = /打烊|關門|關店|結束營業|營業(時間)?(到|結束)/, NOSHUT = s => /(別|不|沒|未|取消|勿|假裝|停止)[^，。,!]*(打烊|關門|關店|結束營業)/.test(s.replace(/不好意思|對不起|不久/g, ''));
  const mine = p => !p.target || ['chips', 'guard', 'scanner', 'self', 'pay', 'money', 'store', 'floor'].includes(p.target);
  const TOPIC_XC = {
    package: '小陳：「那件包裹？我聽他們說裝上母艦了。你是經手人對不對？……節哀。」',
    guard: '小陳：「他們很守規矩，只是守的是他們的規矩。你用客人的話跟他們講，他們會聽。」',
    cart: '小陳：「揀貨車看到沒貼單的就收走。可是它很怕被客訴，看到警示牌一定停。」',
    elevator: '小陳：「電梯的電池被我拔去……沒有，是店長收走的。倉庫高架上還有一顆。」',
    battery: '小陳：「倉庫架子最上面。踩箱子拿，不要抽最下面那箱，我抽過。」',
    pod: '小陳：「逃生艙在碼頭旁邊。那是投幣式的，一次十元。對，逃生也要錢。」',
    coin: '小陳：「我口袋只有發票。你翻過沙發沒有？那張沙發吃過很多人的零錢。」',
    idcard: '小陳：「你的員工證？在你自己的櫃子啊。照片看起來像六十歲，你不肯戴的那張。」',
    board: '小陳：「打烊廣播？我們又不打烊。不過聽說全宇宙的客人，聽到那句都會去排隊結帳。」',
    manager: '小陳：「店長？他剛剛問我能不能提早上班。站都被占領了耶。」',
    self: '小陳：「我六點才上班。現在出去算加班，而且沒有加班費。」'
  };

  GN.ROOMS = {
    // ───────── 走廊 ─────────
    hall: {
      name: '走廊', bound: [6, 77, 157, 162], block: () => [[126, 70, 162, 103]],
      raw: (c, s) => c.S.inv.sign && c.plain(s) && /牌/.test(s) ? (/舉|亮出|給.*看/.test(s) ? { status: 'ok', act: 'touch', target: 'sign', quote: 'raise' } : /(丟|扔).*(前|地)|^(丟|扔)(警示)?牌/.test(s) ? { status: 'ok', act: 'put', target: 'sign' } : null) : null,
      alias: { shelf: 'crates', package: 'crates', box: 'crates' }, prefer: { put: ['sign', 'battery'], use: ['sign', 'battery'], drop: ['sign'], fix: ['panel'] },
      spot: () => ({ panel: [104, 84, 24, 18], elevator: [104, 84, 24, 18], breakdoor: [20, 84, 16, 16], crates: [120, 104, 26, 20] }),
      enter: '太空站主走廊。地上一長串包裹拖過的痕跡，一路通到電梯。\n後牆由左到右是休息室、超商和電梯，右邊盡頭是倉庫。\n走廊中央，一台自動揀貨車來回巡邏。',
      look: {
        store: c => c.t('太空站主走廊。後牆由左到右是員工休息室、超商自動門和貨運電梯。右邊盡頭通往倉庫。\n' + (c.S.f.sign ? (stopped(c.S) ? '揀貨車停在「小心地滑」的牌子前，不敢動。' : '揀貨車看到牌子，放慢了動作，不敢再撞人。') : '走廊中央有一台揀貨車來回巡邏，靠牆走比較安全。') + (c.S.f.closed ? '\n十二個警衛在超商門口排隊，每個手上都拿著一樣東西。' : '')),
        cart: c => c.t(c.S.f.sign && !stopped(c.S) ? '揀貨車看到牌子，正小心翼翼地繞一圈。螢幕寫著：「地面濕滑，禮讓行人。」' : c.S.f.sign ? '揀貨車停在牌子前，螢幕寫著：「偵測到濕滑地面。為避免客訴，暫停作業。」' : '永不遲的自動揀貨車。它邊走邊掃描地面，螢幕寫著：「無單貨件，一律回收。」\n車身貼了一張公司守則：「看到警示牌必須停車。違者自行負擔客訴。」'),
        elevator: c => c.t(c.S.f.power ? '貨運電梯亮著燈，門開著。' : '貨運電梯沒有電，門半開著。旁邊的控制面板是黑的，電池槽空空的。'),
        panel: c => c.t(c.S.f.power ? '面板亮著綠燈，電池裝得很牢。' : '電梯的控制面板。電池槽是空的，標籤寫著：「緊急用電池放在倉庫高架。店長 留」'),
        door: c => c.t('走廊上有三道門：左邊是休息室，中間是超商，右邊是電梯。走過去就會進門。'),
        breakdoor: c => c.t('門上貼著：「休息室。休息請勿超過規定時間。規定時間：無。」'),
        crates: c => c.t('一堆被翻倒的紙箱擋住了靠牆的路。要去倉庫，得從走廊中間繞過去。'),
        window: c => c.t('窗外停著永不遲的母艦，白得像剛拆封的冰箱。'), ship: c => c.t('窗外停著永不遲的母艦，白得像剛拆封的冰箱。'),
        floor: c => c.t('地上是包裹拖過的痕跡。其實不滑，但要是有人說滑，誰敢冒險？'),
        battery: c => c.t(c.S.f.power ? '電池裝在電梯面板裡，亮著綠燈。' : c.S.inv.battery ? '一顆跟便當盒一樣大的電池。電梯面板的電池槽正好是這個大小。' : '面板的電池槽是空的。標籤說電池在倉庫高架。'),
        guard: (c, p) => /機器人/.test(p.norm || '') && !c.S.f.closed ? GN.ROOMS.hall.look.cart(c) : c.t(c.S.f.closed ? '十二個警衛排成一列。最前面那個在問：「請問有集點嗎？」' : '走廊上沒有警衛，只有揀貨車。'),
        sign: c => c.t(c.S.f.sign ? '「小心地滑」。揀貨車對它深信不疑。' : c.S.inv.sign ? '黃色的「小心地滑」警示牌。拿在手上就很有權威。' : '這裡沒有警示牌。你記得休息室的拖把旁邊有一塊。'),
        depot: c => c.t('倉庫在右邊盡頭。要從走廊中間繞過去。')
      },
      say: (c, q) => c.t(c.S.f.closed ? '排隊的警衛回頭看你：「請不要插隊。」' : '揀貨車：「語音內容並非託運單號。」'),
      on: {
        shoo: c => c.t(c.S.f.sign ? '揀貨車已經在禮讓你了。' : '揀貨車：「請出示託運單號。」它不聽人話，只聽守則。'), bribe: c => c.t('揀貨車沒有口袋。這是它最大的優點。'),
        put: (c, p) => {
          if (p.target === 'sign') {
            if (c.S.f.sign) return c.t('牌子已經放好了。'); if (!c.hold('sign')) return;
            c.S.inv.sign = 0; c.S.f.sign = 1; c.point('sign'); c.sfx('click');
            return c.t('你把「小心地滑」端正地擺在走廊中央。\n揀貨車的燈轉成黃色：「偵測到濕滑地面。為避免客訴，禮讓行人。」\n地板其實是乾的。現在可以放心走過去了。');
          }
          if (p.target === 'battery') return p.dest === 'floor' ? c.t('這是整座站最後一顆電池。你決定抱著它。') : GN.ROOMS.hall.power(c);
          return false;
        },
        drop: (c, p) => p.target === 'sign' ? GN.ROOMS.hall.on.put(c, p) : false,
        use: (c, p) => p.target === 'sign' ? GN.ROOMS.hall.on.put(c, { target: 'sign' }) : p.target === 'battery' ? GN.ROOMS.hall.power(c) : p.target === 'elevator' ? c.t(c.S.f.power ? '電梯門開著，直接走進去。' : '電梯沒有電。') : false,
        fix: (c, p) => !p.target || p.target === 'elevator' || p.target === 'panel' ? (c.S.f.power ? c.t('已經修好了。') : c.S.inv.battery ? GN.ROOMS.hall.power(c) : c.t('缺一顆電池。面板上的標籤說，倉庫高架上有。')) : false,
        press: (c, p) => !p.target || p.target === 'elevator' || p.target === 'panel' ? c.t(c.S.f.power ? '門開著，直接走進去。' : '沒有反應。電池槽是空的。') : false,
        touch: (c, p) => p.quote === 'raise' ? c.t('你把牌子舉高。揀貨車只看地面，沒有發現。\n放在地上試試。') : false,
        open: (c, p) => p.target === 'panel' && c.S.inv.battery ? GN.ROOMS.hall.power(c) : p.target === 'elevator' || p.target === 'panel' ? c.t(c.S.f.power ? '電梯門已經開著，走進去就好。' : '扳不開。電池槽是空的，門沒有電。') : p.target === 'door' || p.target === 'breakdoor' ? c.t('走過去就會開。') : p.target === 'crates' ? c.t('箱子裡全是退貨單。') : false,
        take: (c, p) => {
          if (p.target === 'sign' && c.S.f.sign) { if (c.S.f.signed) return c.t('你伸手，揀貨車的引擎就響了一聲。你決定讓牌子留著。'); return c.t('收走牌子，揀貨車就會動起來。你決定留著它。'); }
          if (p.target === 'cart') return c.t('通常是它拿走別人。'); return false;
        },
        move: (c, p) => p.target === 'crates' ? c.t('太重了，搬完天都亮了。太空站沒有天亮，所以是真的搬不完。') : p.target === 'cart' ? c.t('你推不動它，它倒是推得動你。') : false,
        stick: (c, p) => p.target === 'waybill' ? c.t(c.S.inv.waybill ? '你把託運單貼在胸口比了比。揀貨車的燈亮了一下：「目的地：母艦。」你趕緊撕下來。現在還不是時候。' : '你手上沒有託運單。') : false,
        attack: (c, p) => p.target === 'cart' ? c.t('你踢了輪胎一腳。它記下了你的員工編號。') : false,
        enter: (c, p) => ['elevator', 'door', 'breakdoor'].includes(p.target) ? c.t('用方向鍵走過去就會進門。') : false,
        talk: (c, p) => p.person === 'cart' || p.topic === 'cart' ? c.t('揀貨車：「請出示託運單號。」') : false,
        lure: c => c.t('它不追人，它只照路線走。能讓它停下來的，只有它自己的守則。')
      },
      power(c) {
        if (c.S.f.power) return c.t('面板已經有電了。');
        if (!c.hold('battery')) return; if (!c.reach('panel')) return;
        c.S.inv.battery = 0; c.S.f.power = 1; c.point('power'); c.sfx('chime');
        c.t('你把電池推進電池槽。面板亮起綠燈，電梯「叮」的一聲打開門。\n電梯廣播：「歡迎搭乘。本電梯不保證準時。」');
      },
      help: c => c.S.f.closed ? lack(c.S) || '警衛都去排隊了。搭電梯到 B2 碼頭，逃生艙就在那裡。' : c.S.f.power ? '電梯有電了。走進去看看能到哪幾層。'
        : c.S.inv.battery ? '你有電池，電梯面板缺電池。' : c.S.inv.sign ? '揀貨車的守則說，看到警示牌必須停車。你手上正好有一塊。' : c.S.f.sign ? '牌子擺好了，揀貨車不會撞你。從走廊中間往右走，就到倉庫。電池在那裡。' : '電梯沒有電，電池在倉庫。要去倉庫得穿過揀貨車的路線，先看看揀貨車，或到休息室找東西。',
      tick(c, dt) {
        const S = c.S, f = S.f;
        if (f.cart === undefined) f.cart = -30;
        const stop = 42, was = f.cart;
        let nx = was + 34 * dt; if (nx > 190) nx = -40;
        if (f.sign && was <= stop && nx > stop) nx = stop;
        if (f.sign && S.y > 104 && S.y < 140 && S.x - nx > 0 && S.x - nx < 30) nx = was; // 有牌子就禮讓行人
        f.cart = nx; const run = nx !== was;
        if (!f.cartWarn && S.y > 101) { f.cartWarn = 1; S.y = 99; S.moving = false; c.sfx('warn'); c.save(); return c.t(f.sign ? '揀貨車看到牌子，不敢再撞人。你可以放心過去。' : '揀貨車的掃描燈掃過你的鞋尖：「無單貨件，準備回收。」\n你趕緊縮回牆邊。不要讓它碰到你。'); }
        if (run && !f.sign && Math.abs(S.x - nx) < 15 && Math.abs(S.y - 122) < 12) return c.die('shipped');
        if (S.y < 79 && S.moving && S.dir === 'up') {
          if (S.x > 10 && S.x < 31) return c.go('rest', 80, 154, 'up');
          if (S.x > 48 && S.x < 74) { if (f.closed) { S.y = 82; S.moving = false; return c.t('門口排了十二個警衛，等著結帳。你現在進去，就得幫每一個人刷條碼。'); } return c.go('store', 127, 86, 'down'); }
          if (S.x > 90 && S.x < 118) { if (!f.power) { S.y = 82; S.moving = false; return c.t('電梯門半開著，裡面一片漆黑。旁邊的面板沒有電，電池槽是空的。'); } f.floor = 1; return c.go('lift', 80, 138, 'up'); }
        }
        if (S.x > 153 && S.dir === 'right' && S.moving && S.y > 103) return c.go('depot', 14, 128, 'right');
      }
    },

    // ───────── 休息室 ─────────
    rest: {
      name: '休息室', bound: [6, 81, 153, 164], block: () => [[111, 92, 152, 110]],
      alias: { rules: 'board', rack: 'locker', uniform: 'uniform', fridge: 'locker', self: 'self' },
      prefer: { look: ['sofa', 'locker'], search: ['sofa', 'locker'], take: ['coin', 'sign', 'idcard'] },
      spot: () => ({ locker: [32, 86, 28, 16], coworker: [32, 86, 28, 16], idcard: [32, 86, 28, 16], coin: [131, 112, 28, 22], board: [76, 86, 18, 16], sign: [101, 86, 14, 16], mop: [101, 86, 14, 16], sofa: [131, 112, 28, 22] }),
      enter: '員工休息室。一排置物櫃、一張公告、一支拖把，還有一張吃過很多人零錢的沙發。\n最右邊的置物櫃在發抖。',
      look: {
        store: c => c.t('員工休息室。左邊是三個置物櫃，中間貼著公告，旁邊有拖把和水桶' + (c.S.f.gotSign ? '' : '，還立著一塊黃色警示牌') + '。右邊是沙發。\n從下方的門可以回走廊。'),
        locker: c => c.t('三個置物櫃。第一個是你的，貼著「賴大業」。第二個是店長的，鎖著，積了三年灰塵。\n第三個在發抖，門縫裡露出一截制服。'),
        coworker: c => c.t('第三個櫃子裡躲著早班工讀生小陳。從門縫看得到一隻眼睛，和半包餅乾。'),
        board: c => { c.t('公告：\n《打烊廣播詞》「各位貴賓，本店即將打烊，請盡速結帳。」\n下面有人用鉛筆寫：「我們全年無休，這張是要貼給誰看？」'); c.point('board'); },
        sign: c => c.t(c.S.inv.sign ? '黃色的「小心地滑」警示牌。拿在手上就很有權威。' : c.S.f.gotSign ? '拖把旁邊空了一塊。牌子被你拿走了。' : '黃色的「小心地滑」警示牌。店規說，看到它的人都要停下來。'),
        mop: c => c.t('你和這支拖把共事三年。它的升遷比你快，去年換了新的頭。'),
        sofa: c => c.t(c.S.f.gotCoin ? '沙發的縫裡只剩餅乾屑。' : '一張塌下去的沙發。每個人坐過都說零錢變少了。坐墊的縫很深。'),
        door: c => c.t('下方的門通往走廊。'), coin: c => c.t(c.S.inv.coin ? '一枚十元硬幣，黏黏的。' : '你沒看到硬幣。這種東西通常會掉進縫裡。'),
        idcard: c => c.t(c.S.inv.idcard ? '你的員工證。照片是大夜班第三天拍的，眼神已經放棄了。' : '你的員工證放在自己的置物櫃裡。'),
        guard: c => c.t('這裡沒有警衛。小陳很希望保持這樣。')
      },
      noun: { coworker: 'talk' },
      raw: (c, s) => /不|別|沒要/.test(s.replace(/有沒有/g, '')) ? null : /牆上/.test(s) && /看|讀|什麼|寫/.test(s) && !/撕|拿|牌/.test(s) ? { status: 'ok', act: 'read', quote: 'board' } : /沙發|坐墊/.test(s) && /伸|翻|找|摸|掏|搜|挖|有沒有|看.*(錢|硬幣|底下|縫)/.test(s) && c.plain(s.replace(/有沒有/g, '')) ? { status: 'ok', act: 'search', target: 'sofa' } : null,
      say: (c, q, who) => who === 'coworker' || !who ? c.t(/歡迎光臨/.test(q) ? '小陳在櫃子裡反射動作地跟著喊：「歡迎光臨！」然後摀住了嘴。' : '小陳小聲說：「噓！我不在這裡。」') : false,
      on: {
        read: (c, p) => p.quote === 'board' ? GN.ROOMS.rest.look.board(c) : false,
        look: (c, p) => p.target === 'sofa' && /錢|縫|底下|下面|硬幣|搜|檢查|調查|找/.test(p.norm || '') && c.near('sofa') || ['coin', 'money'].includes(p.target) && /找|搜|翻/.test(p.norm || '') && c.near('sofa') ? GN.ROOMS.rest.sofa(c) : false,
        shoo: c => c.t('小陳在櫃子裡說：「我沒有擋路，我在櫃子裡。」'), bribe: c => c.t('小陳：「有宵夜的話可以談。」'),
        take: (c, p) => {
          if (p.target === 'sign') { if (c.S.inv.sign) return c.t('你已經拿著了。'); if (c.S.f.gotSign) return c.t('牌子已經在走廊上了。'); if (!c.reach('sign')) return; c.S.inv.sign = 1; c.S.f.gotSign = 1; c.sfx('click'); return c.t('你拿起「小心地滑」警示牌。店規說，看到它的人都要停下來。'); }
          if (p.target === 'idcard' || p.target === 'locker') return GN.ROOMS.rest.id(c);
          if (p.target === 'coin' || (p.source === 'sofa' && !p.target)) return GN.ROOMS.rest.sofa(c);
          if (p.target === 'mop') return c.t('拖把太長，帶著它走不進電梯。它也不想加班。');
          if (p.target === 'board') return c.t('你不用帶走，記住那句話就好：「本店即將打烊，請盡速結帳。」'); return false;
        },
        open: (c, p) => {
          if (p.target === 'coworker') return c.reach('coworker') && c.t('你拉開第三個櫃子。小陳看著你，慢慢把門關回去：「六點，我六點才上班。」');
          if (/店長|第二/.test(p.norm || '')) return c.t('店長的櫃子鎖著，積了三年灰塵。鑰匙在店長那裡，店長在別的地方。');
          if (/小陳|第三/.test(p.norm || '')) return GN.ROOMS.rest.on.open(c, { target: 'coworker' });
          if (p.target === 'locker') return c.S.f.gotId ? c.reach('locker') && c.t('你的櫃子空了。店長的鎖著。第三個櫃子裡的小陳說：「有人。」') : GN.ROOMS.rest.id(c);
          if (p.target === 'sofa') return GN.ROOMS.rest.sofa(c); return false;
        },
        press: (c, p) => p.target === 'locker' || p.target === 'coworker' ? c.t('你敲了敲。裡面的人說：「沒有人。」') : false,
        attack: (c, p) => p.target === 'locker' || p.target === 'coworker' ? c.t('你敲了敲第三個櫃子。裡面的人說：「沒有人。」') : false,
        search: (c, p) => p.target === 'sofa' ? GN.ROOMS.rest.sofa(c) : p.target === 'locker' ? GN.ROOMS.rest.on.open(c, p) : false,
        touch: (c, p) => p.target === 'sofa' ? GN.ROOMS.rest.sofa(c) : false,
        move: (c, p) => p.target === 'sign' ? GN.ROOMS.rest.on.take(c, p) : p.target === 'sofa' ? GN.ROOMS.rest.sofa(c) : false,
        sit: c => GN.ROOMS.rest.nap(c), sleep: c => GN.ROOMS.rest.nap(c),
        enter: (c, p) => p.target === 'locker' || p.target === 'coworker' ? c.t('小陳：「這格滿了。」') : p.target === 'sofa' ? GN.ROOMS.rest.nap(c) : p.target === 'door' ? c.t('從下方的門走出去就是走廊。') : false,
        clean: c => c.t('你拖了兩下地。現在地板真的滑了，牌子卻要拿去別的地方用。'),
        talk: (c, p) => {
          if (p.person === 'manager') return false; if (!c.reach('coworker')) return;
          c.t(['battery', 'elevator'].includes(p.topic) && c.S.f.gotBattery ? (c.S.f.power ? '小陳：「我聽到電梯叮了一聲。你真的修好了？」' : '小陳：「你拿到電池了？裝到走廊的電梯面板上就行。」') : p.topic === 'coin' && c.S.f.gotCoin ? '小陳：「你翻到了？那張沙發終於吐錢了。」' : p.topic === 'idcard' && c.S.f.gotId ? '小陳：「你戴上了。照片真的很醜。」' : TOPIC_XC[p.topic] || '小陳從門縫說：「我六點才上班，現在不算在場。你要逃就快逃。」\n可以問他：揀貨車、電梯、電池、員工證、硬幣、逃生艙、公告。');
        },
        call: (c, p) => p.target === 'coworker' || p.person === 'coworker' ? GN.ROOMS.rest.on.talk(c, {}) : false,
        give: (c, p) => p.dest === 'coworker' ? (p.target === 'egg' && c.S.inv.egg ? (c.S.inv.egg = 0, c.t('門縫伸出一隻手，把茶葉蛋收了進去。「謝謝。這算宵夜津貼嗎？」')) : p.target === 'drink' && c.S.inv.drink ? (c.S.inv.drink = 0, c.t('門縫伸出一隻手，把沙士收了進去。「你人真好，你一定會活下來。」')) : c.t('小陳：「不用了，我怕要簽收。」')) : false
      },
      id(c) { if (c.S.f.gotId) return c.t('員工證已經在你身上了。'); if (!c.reach('locker')) return; c.S.inv.idcard = 1; c.S.f.gotId = 1; c.point('idcard'); c.t('你打開自己的置物櫃。裡面有一把雨傘和你的員工證。太空站不下雨，你只拿了員工證。'); },
      sofa(c) { if (!c.reach('sofa')) return; if (c.S.f.gotCoin) return c.t('沙發縫裡只剩餅乾屑。'); c.S.inv.coin = 1; c.S.f.gotCoin = 1; c.point('coin'); c.t('你把手伸進沙發縫，摸到餅乾屑、筆蓋，還有一枚十元硬幣。\n這是你今晚唯一的收入。'); },
      nap(c) { if (!c.reach('sofa')) return; if (!c.S.f.napWarn) { c.S.f.napWarn = 1; return c.t('你坐下來。沙發很軟，你的眼皮很重。\n走廊傳來警衛的腳步聲：「搜查休息室。」你猛然跳起來。\n再坐一次，你一定會睡著。'); } if (!c.sure('你真的要在這裡睡嗎？')) return; c.die('nap'); },
      help: c => !c.S.f.gotSign ? '拖把旁邊的警示牌也許能讓某台車停下來。櫃子和沙發也可以看看。' : !c.S.f.gotId ? '你的置物櫃還沒打開。電梯可能會要你感應員工證。' : !c.S.f.gotCoin ? '大家都說沙發會吃零錢。翻翻看坐墊。' : '該拿的都拿了。公告上的廣播詞記一下，也可以跟櫃子裡的小陳聊聊。',
      tick(c) { const S = c.S; if (S.y > 161 && S.dir === 'down' && S.moving) return c.go('hall', 20, 84, 'down'); }
    },

    // ───────── 倉庫 ─────────
    depot: {
      name: '倉庫', bound: [6, 81, 153, 162], block: S => [[18, 80, 48, 98], S.f.box ? [108, 80, 132, 93] : [68, 112, 92, 122]],
      alias: { package: 'box', rack: 'shelf', crates: 'stack', b2: 'stack', top: 'shelf', crate: 'box' }, prefer: { move: ['stack', 'box'], put: ['box'], take: ['battery', 'scanner', 'stack'], climb: ['box'], use: ['box'] },
      spot: S => ({ battery: [120, 92, 20, 16], shelf: [100, 88, 46, 16], box: S.f.box ? [120, 92, 22, 16] : [80, 118, 24, 18], stack: [34, 102, 28, 18], scanner: [68, 88, 16, 16] }),
      enter: '倉庫。後面是一整排高架，最上層有一顆大電池，發著微弱的綠光。\n左邊堆著一大疊紙箱，中間有一個附輪子的空箱。',
      look: {
        store: c => c.t('倉庫。後牆是高架，' + (c.S.f.gotBattery ? '最上層空了。' : '最上層放著一顆大電池。') + (c.S.f.gotScanner ? '' : '下層擺著一支條碼掃描器。') + '\n左邊是一疊歪歪的紙箱，' + (c.S.f.box ? '高架下停著附輪子的箱子。' : '中間有一個附輪子的空箱。') + '\n從左邊可以回走廊。'),
        battery: c => c.t(c.S.inv.battery ? '一顆跟便當盒一樣大的電池，還有電。' : c.S.f.gotBattery ? '電池已經裝在電梯面板上了。' : c.S.f.box ? '電池在最上層。踩著箱子就拿得到。' : '電池在最上層，你跳起來還差一個箱子的高度。'),
        shelf: c => c.t('高架上層' + (c.S.f.gotBattery ? '空了' : '有一顆電池') + '，下層' + (c.S.f.gotScanner ? (c.S.f.gotBattery ? '也空了' : '空了') : '有一支條碼掃描器') + '。架子上貼著：「請使用梯子。梯子請洽店長。店長請勿打擾。」'),
        scanner: c => c.t(c.S.inv.scanner ? '你用了三年的條碼掃描器，還有電。有它，走到哪裡都是櫃台。' : c.S.f.gotScanner ? '掃描器在你身上。' : '一支手持條碼掃描器，放在下層架上。'),
        box: c => c.t(c.S.f.box ? '附輪子的箱子停在高架下，剛好可以踩。' : '附輪子的空箱，側面寫著「耐重，可踩」。推得動。'),
        stack: c => c.t('一疊紙箱，歪向走道。最下面那箱貼著：「勿抽。上次抽的人還在下面。」'),
        door: c => c.t('左邊通往走廊。'), guard: c => c.t('這裡沒有警衛，只有紙箱。')
      },
      raw: (c, s) => /槍/.test(s) && !/掃|條碼/.test(s) && (c.plain(s) || !/拿|撿|取/.test(s)) ? { status: 'ok', act: /拿|撿|取/.test(s) ? 'take' : 'look', quote: 'gun' } : null,
      say: (c, q) => c.t('回音說了一樣的話，語氣比你有自信。'),
      on: {
        move: (c, p) => {
          if (p.target === 'stack') return GN.ROOMS.depot.pull(c);
          if (p.target && p.target !== 'box') return false;
          if (c.S.f.box) return c.t('箱子已經在高架下了，位置剛好。'); if (!c.reach('box')) return;
          c.S.f.box = 1; c.sfx('hum'); c.S.x = Math.min(c.S.x, 100); if (c.S.y < 98) c.S.y = 98; c.t('你把箱子推到高架下，喀的一聲卡住。高度剛好可以踩上去拿電池。');
        },
        climb: (c, p) => {
          if (p.target === 'stack') return c.t('整疊都在晃。你決定活久一點。');
          if (!c.S.f.box) return c.t(p.target === 'shelf' ? '架子太滑，爬不上去。要是有東西可以墊腳就好了。' : '踩上去了，但這裡搆不到任何東西。先把箱子推到高架下吧。');
          if (!c.reach('battery')) return; if (c.S.f.gotBattery) return c.t('你爬上去看了看。上層已經空了。'); return GN.ROOMS.depot.bat(c);
        },
        jump: (c, p) => c.S.f.gotBattery ? false : c.t('你跳了一下，指尖離電池還差一個箱子的高度。'),
        look: (c, p) => p.quote === 'gun' ? c.t('那不是槍，是條碼掃描器。大夜班唯一的武器。') : false,
        scan: (c, p) => c.S.inv.scanner ? false : c.t('你手上沒有掃描器。下層架上有一支。'),
        take: (c, p) => {
          if (p.quote === 'gun') p.target = 'scanner';
          if (p.target === 'battery') { if (c.S.inv.battery) return c.t('電池已經在你身上了。'); if (c.S.f.gotBattery) return c.t('電池已經裝在電梯上了。'); if (!c.reach('battery')) return; if (!c.S.f.box) return c.t('太高了，差一個箱子的高度。旁邊有沒有可以墊腳的東西？'); return GN.ROOMS.depot.bat(c); }
          if (p.target === 'scanner') { if (c.S.f.gotScanner) return c.t('掃描器已經在你身上了。'); if (!c.reach('scanner')) return; c.S.inv.scanner = 1; c.S.f.gotScanner = 1; c.point('scanner'); return c.t('你拿起條碼掃描器，對空氣嗶了一聲。安心多了。'); }
          if (p.target === 'stack') return GN.ROOMS.depot.pull(c);
          if (p.target === 'box') return c.t('箱子太大，抱不走，不過它有輪子，可以推。'); return false;
        },
        open: (c, p) => p.target === 'box' ? c.t('空的。連緩衝材都被回收了。') : p.target === 'stack' ? c.t('最上面那箱全是「感謝您的耐心等候」貼紙。你沒有動下面的。') : false,
        put: (c, p) => p.target === 'box' ? GN.ROOMS.depot.on.move(c, { target: 'box' }) : false,
        use: (c, p) => p.target === 'box' ? (c.S.f.box ? GN.ROOMS.depot.on.climb(c, p) : c.t('可以推它，也可以踩它。看你要用在哪裡。')) : false,
        attack: (c, p) => p.target === 'stack' ? GN.ROOMS.depot.pull(c) : false,
        enter: (c, p) => p.target === 'box' ? c.t('你蹲進箱子裡，覺得很有安全感。可惜事情還沒解決，你又站了起來。') : false
      },
      bat(c) { c.S.inv.battery = 1; c.S.f.gotBattery = 1; c.point('battery'); c.t('你踩上箱子，把電池抱了下來。它跟便當盒一樣大，也跟便當盒一樣，標籤寫著「請盡速使用」。'); },
      pull(c) { if (!c.reach('stack')) return; if (!c.S.f.stackWarn) { c.S.f.stackWarn = 1; return c.t('你碰了一下，整疊紙箱往你這邊歪了五度。\n貼紙寫著：「勿抽。」再動一次，它們就會倒下來。'); } if (!c.sure('你真的要動那疊紙箱嗎？')) return; c.die('crate'); },
      help: c => !c.S.f.gotBattery ? (c.S.f.box ? '箱子已經在高架下了。站上去拿電池。' : '電池太高。那個附輪子的空箱推得動，也踩得上去。') : !c.S.f.gotScanner ? '下層架上還有一支條碼掃描器。店員出門，總要帶工具。' : c.S.f.power ? '這裡沒事了，回走廊搭電梯吧。' : '這裡沒事了。電池可以裝到電梯的面板上。',
      tick(c) { const S = c.S; if (S.x < 8 && S.dir === 'left' && S.moving) return c.go('hall', 150, 146, 'left'); }
    },

    // ───────── 電梯 ─────────
    lift: {
      name: '電梯', bound: [52, 108, 108, 150], block: () => [], spot: () => ({}),
      alias: { door: 'door', elevator: 'store', monitor: 'panel', guard: 'guard' },
      enter: '貨運電梯。面板上有三顆按鈕：1F 走廊、B1 監控室、B2 碼頭。\n打「按 B1」就會移動，往下走可以出電梯。',
      look: {
        store: c => c.t(`貨運電梯。面板上有 1F、B1、B2 三顆按鈕，現在在 ${{ 1: '1F 走廊', 2: 'B1 監控室', 3: 'B2 碼頭' }[c.S.f.floor]}。往下走就會出去。`),
        panel: c => c.t('1F 走廊\nB1 監控室\nB2 碼頭（管制樓層，請感應員工證）\n面板下方的小螢幕：' + (c.S.f.closed ? (c.S.f.paid ? '「B2：無人候補。」' : '「B2：客人一名。」') : '「B2：警衛十二名。祝您有美好的一天。」')),
        f1: c => c.t('1F：走廊。'), b1: c => c.t('B1：監控室。整個站的廣播和監視器都在那裡。'), b2: c => c.t('B2：碼頭，管制樓層。' + (c.S.f.closed ? '警衛都去排隊了，只剩一位客人。' : '螢幕顯示：警衛十二名。')),
        door: c => c.t('門開著。往下走就會出去。'), guard: c => c.t(c.S.f.closed ? '警衛都去排隊了。' : '螢幕上說，B2 有十二名警衛。'),
        idcard: c => c.t(c.S.inv.idcard ? '感應器是綠的，看來它認得你的醜照片。' : '你沒帶員工證。應該在休息室，你自己的置物櫃裡。')
      },
      say: (c, q) => c.t('電梯廣播：「請勿在電梯內大聲喧嘩。」'),
      noun: { f1: 'press', b1: 'press', b2: 'press' },
      raw: (c, s) => /b1|b2|1f|監控室|碼頭|走廊/.test(s) ? (/^(b1|b2|1f).*(會|什麼|嗎|有|是|多少|危險|哪)/.test(s) && !/按|去|到|搭/.test(s) ? { status: 'ok', act: 'look', quote: s.slice(0, 2) } : null) : /下樓|上樓|往[上下]一層/.test(s) && c.plain(s) ? { status: 'ok', act: 'press' } : /樓下|樓上/.test(s) ? { status: 'ok', act: 'look', target: 'panel' } : null,
      on: {
        look: (c, p) => p.quote && { b1: 1, b2: 1, '1f': 1 }[p.quote] ? GN.ROOMS.lift.look[p.quote === '1f' ? 'f1' : p.quote](c) : false,
        open: (c, p) => p.target === 'door' || p.target === 'store' ? c.t('電梯門一直開著。往下走就會出去。') : false, close: (c, p) => p.target === 'door' || p.target === 'store' ? c.t('電梯門自己會關。它只聽樓層按鈕的。') : false,
        press: (c, p) => {
          const n = { f1: 1, b1: 2, b2: 3 }[p.target]; if (!n) return !p.target || p.target === 'panel' ? c.ask('press', 'target', '你要按哪一層？1F、B1，還是 B2？') : false;
          if (c.S.f.floor === n) return c.t('你已經在這一層了。往下走就會出去。');
          if (n === 3) {
            if (!c.S.inv.idcard) return c.t('「B2 為管制樓層，請感應員工證。」\n你摸了摸口袋。員工證應該還在休息室，你自己的置物櫃裡。');
            if (!c.S.f.closed) {
              if (!c.S.f.crowdWarn) { c.S.f.crowdWarn = 1; return c.t('嗶。員工證通過。門一打開，十二顆紅色鏡頭同時轉過來。\n你用這輩子最快的速度按了關門鍵。\n得先想辦法讓他們離開碼頭。B1 監控室也許有辦法。'); }
              if (!c.sure('十二個警衛還在下面。真的要去 B2 嗎？')) return;
              return c.die('crowd');
            }
            c.t('嗶。員工證通過。');
          }
          c.S.f.floor = n; c.sfx('chime'); c.t(`電梯晃了一下，停在 ${['', '1F 走廊', 'B1 監控室', 'B2 碼頭'][n]}。往下走就會出去。`);
        },
        go: (c, p) => { const n = p.target || p.dest; return ['f1', 'b1', 'b2'].includes(n) ? GN.ROOMS.lift.on.press(c, { target: n }) : c.t('往下走就會出電梯。想換樓層，請按 1F、B1 或 B2。'); },
        use: (c, p) => ['f1', 'b1', 'b2', 'panel'].includes(p.target) ? GN.ROOMS.lift.on.press(c, p) : p.target === 'idcard' ? (c.hold('idcard') ? GN.ROOMS.lift.on.press(c, { target: 'b2' }) : undefined) : false,
        scan: (c, p) => !p.target || p.target === 'idcard' ? GN.ROOMS.lift.on.use(c, { target: 'idcard' }) : false,
        punch: c => GN.ROOMS.lift.on.use(c, { target: 'idcard' }),
        exit: c => c.t('往下走就會出電梯。'), enter: (c, p) => ['f1', 'b1', 'b2'].includes(p.target) ? GN.ROOMS.lift.on.press(c, p) : c.t('你已經在電梯裡了。'),
        wait: c => c.t('電梯音樂循環了兩次。沒有人按按鈕，所以它也沒有動。'), listen: c => c.t('電梯音樂是店內廣告歌的慢板。你逃不掉的。'),
        jump: c => c.t('電梯晃了一下。面板亮起：「請勿測試本電梯。」')
      },
      help: c => c.S.f.floor === 3 ? '到碼頭了。往下走就會出電梯。' : c.S.f.closed ? lack(c.S) || '十二個警衛都離開碼頭了。按 B2。' : c.S.f.floor === 2 ? '監控室到了。往下走就會出電梯。' : 'B2 碼頭有十二名警衛。先到 B1 監控室看看。',
      tick(c) { const S = c.S; if (S.y > 147 && S.dir === 'down' && S.moving) return S.f.floor === 1 ? c.go('hall', 104, 84, 'down') : S.f.floor === 2 ? c.go('ctrl', 24, 86, 'down') : c.go('dock', 24, 86, 'down'); }
    },

    // ───────── 監控室 ─────────
    ctrl: {
      name: '監控室', bound: [6, 78, 153, 162], block: () => [[58, 98, 128, 116]],
      prefer: { use: ['mic'], press: ['redbtn'] }, alias: { camera: 'monitor', broadcast: 'mic', button: 'redbtn', pot: 'console', register: 'console', window: 'monitor', rules: 'console', ship: 'ship' },
      spot: () => ({ console: [93, 107, 50, 28], mic: [93, 107, 50, 28], redbtn: [146, 88, 14, 18], monitor: [93, 100, 70, 40] }),
      enter: '監控室。一整面螢幕照出太空站的每個角落，控制台上立著一支麥克風。\n牆上有一顆很大的紅色按鈕，大得讓人很想按。',
      look: {
        store: c => c.t('監控室。後牆是監視螢幕，中間的控制台上有全站廣播用的麥克風，右邊牆上有一顆紅色按鈕。\n左上方是電梯。'),
        monitor: c => c.t(c.S.f.paid ? '螢幕上，超商門口還在排隊。碼頭那個警衛坐在旁邊吃洋芋片，逃生艙的入口沒有人擋。' : c.S.f.closed ? '螢幕上，超商門口排了十二個警衛，手上各拿一件商品。碼頭空空的，只剩一個警衛抱著洋芋片，在逃生艙門口轉來轉去。' : '螢幕上是 B2 碼頭：十二個警衛站得整整齊齊，那件包裹剛剛被送上母艦。\n逃生艙就在他們背後。得讓他們全部自願離開。'),
        console: c => c.t('控制台大部分的燈都是紅的，只有「全站廣播」是綠的。旁邊立著一支麥克風。'),
        mic: c => c.t('全站廣播用的麥克風，綠燈亮著。你對它說什麼，整個站都聽得到。\n想廣播，直接打：說「……」。'),
        redbtn: c => c.t('很大的紅色按鈕。旁邊的小字：「外門。按下前，請先確認自己在裡面。」\n你仔細看了一下。這間就是外面那一間。'),
        guard: c => c.t(c.S.f.closed ? '十二個警衛在超商門口排隊，隊伍很整齊。' : '十二個警衛守在碼頭。他們跟門口那個是同一型，聽到標準話術就會照做。'),
        package: c => c.t('螢幕重播著：你經手的那件包裹，被放進母艦最深的貨艙。'), ship: c => c.t('母艦的貨艙門正在關上。那件包裹就在裡面。'), pod: c => c.t('逃生艙在碼頭右邊。'),
        door: c => c.t('左上方是電梯。')
      },
      // 有「打烊」又不是問句或否定，就當作對著麥克風說的
      raw: (c, s) => {
        if (/(跟|對|和|向)(店長|對講機)/.test(s) || !c.plain(s)) return null;
        if (/^(我要?|直接|用力|再)*(按|壓|戳|拍)(下|一下|一次)*(那顆|那個|這顆)?紅(色)?(的|大)*(按鈕|鈕)?(一下|下去|吧)*$/.test(s)) return { status: 'ok', act: 'press', target: 'redbtn', sure: 1 };
        if (/^(看|讀|找|回|去)|公告|廣播詞|句子|紅/.test(s)) return null;
        const q = /^(?:我|要|來|就|用|對著?|拿|麥克風|全站|廣播|開始)*(?:廣播|麥克風)(?:(?:說|喊|講|宣布|[:,，])+(.{2,})|(.*(?:打烊|結帳|關店|歡迎).*))$/.exec(s);
        if (q) return { status: 'ok', act: 'say', quote: q[1] || q[2] };
        return /打烊|關店|結束營業|(要|店)關門|^(請|各位|貴賓|盡速|趕快|,)*結帳/.test(s) ? { status: 'ok', act: 'say', quote: s } : null;
      },
      unknown: (c, s) => c.S.f.mic ? { status: 'ok', act: 'say', quote: s } : null,
      noun: { mic: 'use' },
      say: (c, q, who) => {
        if (who === 'manager') return false; if (!c.reach('mic')) return; c.S.f.mic = 0;
        if (NOSHUT(q)) return c.t('「' + q.slice(0, 16) + '」傳遍全站。碼頭的警衛點點頭：「那就不急。」');
        if (SHUT.test(q) || /結帳/.test(q)) {
          if (c.S.f.closed) return c.t('再催就沒禮貌了。');
          if (!SHUT.test(q)) return c.t('「請結帳」傳遍全站。警衛們看了看空空的雙手，沒有動。\n他們不急。店又還沒有要關。');
          c.S.f.closed = 1; c.point('close'); c.sfx('chime');
          return c.t('你的聲音傳遍全站：「本店即將打烊，請盡速結帳。」\n碼頭的十二個警衛同時愣住。「打烊？」「可是我什麼都還沒買。」\n他們拔腿就跑，衝上樓，在超商門口排成一列。\n全年無休三年，這句話第一次派上用場。');
        }
        if (/歡迎/.test(q)) return c.t('「歡迎光臨」傳遍全站。碼頭的警衛一個個亮起綠燈：「我隨便看看。」\n他們開始逛碼頭的紙箱，一點也沒有要走的意思。\n客人不會自己走，除非店要關門了。');
        c.t(`「${q.slice(0, 16)}」傳遍全站。碼頭的警衛抬頭聽了一下，又站回原位。\n要讓客人離開，店員有一句專用的話。休息室的公告上好像有。`);
      },
      on: {
        read: (c, p) => p.target !== 'board' ? false : c.S.got.board ? GN.ROOMS.ctrl.say(c, '各位貴賓，本店即將打烊，請盡速結帳') : c.t('你想不起來那句話怎麼說。休息室的公告上有寫。'),
        press: (c, p) => { if (p.target === 'redbtn') { if (!c.reach('redbtn')) return; if (!c.S.f.redWarn) { c.S.f.redWarn = 1; return c.t('你的手指停在按鈕上方一公分。\n小字寫著：「外門。按下前，請先確認自己在裡面。」\n你確認了一下。你不在裡面。再按下去，後果自負。'); } if (!c.sure('你真的要按紅色按鈕嗎？')) return; return c.die('vacuum'); } if (!p.target) return c.ask('press', 'target', '你要按什麼？這裡有控制台，還有一顆紅色按鈕。'); if (p.target === 'console' || p.target === 'mic') return GN.ROOMS.ctrl.on.use(c, { target: 'mic' }); return false; },
        use: (c, p) => { if (p.target === 'mic' || p.target === 'console') { if (!c.reach('mic')) return; c.S.f.mic = 1; return c.t('你打開麥克風，全站的喇叭沙沙作響。\n要廣播什麼？直接打出你要說的話。'); } if (p.target === 'redbtn') return GN.ROOMS.ctrl.on.press(c, p); return false; },
        open: (c, p) => ['mic', 'console'].includes(p.target) ? GN.ROOMS.ctrl.on.use(c, { target: 'mic' }) : false,
        take: (c, p) => p.target === 'mic' ? GN.ROOMS.ctrl.on.use(c, p) : false,
        touch: (c, p) => p.target === 'redbtn' ? c.t('你摸了摸按鈕的邊緣。很有誘惑力。') : false,
        talk: (c, p) => p.person === 'manager' ? false : GN.ROOMS.ctrl.on.use(c, { target: 'mic' }),
        listen: c => c.t(c.S.f.closed ? '喇叭傳來十二個警衛的聲音：「請問排隊是從這裡開始嗎？」' : '喇叭重複著永不遲的廣播：「搜捕剩餘店員。」'),
        lure: c => c.t('好主意。全站廣播可以讓碼頭的警衛聽見你。要說什麼，客人才會離開？'),
        exit: c => c.t('電梯在左上方。')
      },
      help: c => c.S.f.closed ? lack(c.S) || '警衛都去排隊了。搭電梯到 B2 碼頭。' : c.S.got.board ? '你看過休息室的打烊廣播詞。對著麥克風說出來。' : '警衛聽得懂店員的標準話術。什麼話能讓客人離開？休息室的公告上有一句從來沒用過的。',
      tick(c) { const S = c.S; if (S.y < 80 && S.x > 12 && S.x < 38 && S.dir === 'up' && S.moving) return c.go('lift', 80, 138, 'up'); }
    },

    // ───────── 碼頭 ─────────
    dock: {
      name: '碼頭', bound: [6, 78, 157, 162], block: S => S.f.paid ? [[124, 70, 162, 98], [124, 138, 162, 170]] : [[118, 70, 162, 170]],
      alias: { shelf: 'chips', package: 'crates', window: 'ship', box: 'crates' }, prefer: { scan: ['chips'], buy: ['chips'], clean: ['chips'], use: ['scanner'], give: ['chips'] },
      spot: () => ({ guard: [118, 118, 30, 34], chips: [118, 118, 30, 34], crates: [110, 100, 60, 50] }),
      enter: '碼頭。大窗外，母艦的引擎亮了起來。那件包裹就在上面。\n右邊是逃生艙的入口，但門口站著一個警衛，抱著一包洋芋片，走來走去。\n是你店裡的那位客人。',
      look: {
        store: c => c.t('碼頭空蕩蕩的，只剩紙箱和窗外的母艦。左上方是電梯。\n' + (c.S.f.paid ? '右邊的逃生艙入口沒有人擋了。' : '右邊的逃生艙入口前，站著抱洋芋片的警衛。')),
        guard: c => c.t(c.S.f.paid ? '警衛站在旁邊，很珍惜地一片一片吃。胸口螢幕寫著：「顧客滿意度：滿分。」' : '就是在店裡挑洋芋片的那個警衛。它聽到打烊廣播，趕著結帳，卻找不到櫃台。\n胸口螢幕寫著：「未結帳商品一件。不得離開。」'),
        chips: c => c.t(c.S.f.paid ? '洋芋片剩半包了。' : '海苔口味，49 元。警衛把條碼朝外拿著，等人來刷。'),
        ship: c => c.t('母艦白得像剛拆封的冰箱，船身寫著：「宇宙必達，不接受解釋。」\n你經手的包裹就在裡面，賠償金額是四百三十億元。'),
        crates: c => c.t('永不遲留下的紙箱，每一箱都貼著「急件」。'), door: c => c.t('左上方是電梯，右邊是逃生艙入口。'), pod: c => c.t('逃生艙入口在右邊。'),
        money: c => c.t(c.S.inv.pay ? '49 元，四枚十元和九枚一元，剛好。這是你三年來收過最乾脆的一筆。' : '你口袋裡有薪水：零元。'), pay: c => c.t(c.S.inv.pay ? '49 元，剛好。' : '你還沒收到錢。')
      },
      say: (c, q) => {
        if (!c.reach('guard')) return;
        if (/謝謝|感謝|再來|慢走/.test(q)) { if (c.S.f.paid) { if (!c.S.got.thanks) { c.point('thanks'); return c.t('你九十度鞠躬：「謝謝光臨，歡迎再來！」\n警衛的綠燈閃了好幾下：「從來沒有人跟我說過這句話。」'); } return c.t('警衛：「你已經謝過了。服務真好。」'); } return c.t('警衛：「可是我還沒有結帳。」'); }
        if (/^(警衛|大哥|客人)*(你好|您好|嗨|哈囉|晚安)|(你好|您好|哈囉)[!。]?$/.test(q)) return GN.ROOMS.dock.on.talk(c, {});
        if (/不.*結帳/.test(q)) return c.t('警衛的眼睛暗了一格：「可是我排好久了。」');
        if (/歡迎/.test(q)) return c.t('警衛：「你在店裡喊過了。我現在需要的是櫃台。」');
        if (/結帳|這邊請|幫您|幫你|49|四十九/.test(q) && !c.S.f.paid) return GN.ROOMS.dock.pay(c);
        c.t(c.S.f.paid ? '警衛嘴裡都是洋芋片：「嗯嗯。」' : '警衛：「請問哪裡可以結帳？我不能帶著沒付錢的東西離開，那是犯法的。」');
      },
      raw: (c, s) => { const z = s.replace(/好不好|好嗎|可以|嗎$/g, ''); return !c.plain(z) || /你要/.test(s) ? null : /幫(你|您|他|它|她|警衛|客人)*(結帳|算錢|算帳)|掃描器.*(對|掃|刷)/.test(z) ? { status: 'ok', act: 'buy' } : /^(歡迎再來|感謝|慢走|謝謝|下次再來)[^的]*$/.test(z) ? { status: 'ok', act: 'say', quote: s } : null; },
      on: {
        buy: (c, p) => mine(p) ? GN.ROOMS.dock.pay(c) : c.t('嗶。查無此商品。等著結帳的是警衛手上那包洋芋片。'), scan: (c, p) => mine(p) ? GN.ROOMS.dock.pay(c) : c.t(c.S.inv.scanner ? '嗶。查無此商品。等著結帳的是警衛手上那包洋芋片。' : '你手上沒有掃描器。'),
        shoo: c => c.t(c.S.f.paid ? '路已經讓出來了，往右走就是逃生艙。' : '你往前擠，警衛一動也不動：「對不起，我在排隊等結帳。」\n它重三百公斤。要讓它離開，得先完成交易。'), bribe: c => c.t('警衛：「我是來付錢的，不是來收錢的。」'),
        clean: (c, p) => p.target === 'chips' || p.target === 'guard' ? GN.ROOMS.dock.pay(c) : false,
        use: (c, p) => p.target === 'scanner' ? GN.ROOMS.dock.pay(c) : false,
        take: (c, p) => p.target === 'chips' ? c.t(c.S.f.paid ? '警衛把洋芋片抱得更緊了。' : '警衛：「我先拿的。」') : p.target === 'money' || p.target === 'pay' ? c.t(c.S.inv.pay ? '49 元已經在你口袋裡了。' : '要先幫它結帳。') : false,
        talk: (c, p) => p.person === 'manager' ? false : c.reach('guard') && c.t(c.S.f.paid ? '警衛：「原來付錢買東西是這種感覺。我以前都是用搶的。」' : p.topic === 'pod' ? '警衛：「逃生艙？你請便。可是我擋在這裡等結帳，不能走開，隊伍會跑掉。」' : p.topic === 'package' || p.topic === 'ship' ? '警衛：「那件包裹今晚出貨，收件人不詳。我現在是客人，不談公事。」' : '警衛：「廣播說要打烊了，樓上排了十二個人，我插不進去。」\n「你是店員吧？這裡可以結帳嗎？」'),
        attack: (c, p) => p.target === 'guard' ? c.t('打客人？店規裡沒有這一條，因為沒有人需要寫。') : false,
        give: (c, p) => p.dest === 'guard' ? c.t(p.target === 'scanner' ? '警衛：「我是客人，刷條碼是你的工作。」' : p.target === 'idcard' ? '警衛看了看員工證，又看了看你：「照片與本人不符。沒關係，我只是要結帳。」' : '警衛：「不用贈品，我只想結帳。」') : false,
        move: (c, p) => p.target === 'guard' ? c.t('它重三百公斤，而且在排隊。隊伍是神聖的。') : false,
        lure: c => c.t(c.S.f.paid ? '它已經讓開了。' : '它不會走的，它在等結帳。'), exit: c => c.t('左上方是電梯，右邊是逃生艙。'),
        enter: (c, p) => p.target === 'pod' ? c.t(c.S.f.paid ? '往右走就到了。' : '警衛擋著入口，在等結帳。') : false
      },
      pay(c) {
        if (c.S.f.paid) return c.t('它已經結過帳了，發票也給了。'); if (!c.reach('guard')) return;
        if (!c.S.inv.scanner) return c.t('警衛立刻把洋芋片遞過來，條碼朝上。\n你伸手去拿掃描器，才發現身上沒有。倉庫的架上應該有一支。');
        c.S.f.paid = 1; c.S.inv.pay = 1; c.S.gx = 134; c.S.gy = 118; c.point('pay'); c.sfx('point');
        c.t('嗶。「海苔洋芋片一包，49 元。需要袋子嗎？」\n警衛從胸口的抽屜數出 49 元，一枚都沒少。「不用袋子，謝謝。」\n它抱著洋芋片讓到旁邊，紅色鏡頭濕濕的。那可能是冷卻液。');
      },
      help: c => !c.S.f.paid ? (c.S.inv.scanner ? '這位客人只想結帳。你有掃描器，你就是櫃台。' : '這位客人只想結帳，但你沒有條碼掃描器。倉庫的架上有一支。') : '往右走就是逃生艙。走之前，店員對結完帳的客人都會說一句話。',
      tick(c, dt) {
        const S = c.S;
        if (!S.f.paid) { S.gx = 134; S.gy = 118; } else if (S.gy > 106 || S.gx > 112) { S.gx = Math.max(112, S.gx - 24 * dt); if (S.gx <= 112) S.gy = Math.max(106, S.gy - 24 * dt); }
        if (S.y < 80 && S.x > 12 && S.x < 38 && S.dir === 'up' && S.moving) return c.go('lift', 80, 138, 'up');
        if (S.x > 153 && S.dir === 'right' && S.moving) return c.go('pod', 14, 126, 'right');
      }
    },

    // ───────── 逃生艙 ─────────
    pod: {
      name: '逃生艙室', bound: [6, 81, 153, 162], block: () => [[70, 80, 130, 116]],
      alias: { door: 'pod', elevator: 'pod', panel: 'panel', money: 'coin', console: 'panel', redbtn: 'launchbtn' }, prefer: { put: ['coin'], throw: ['coin'], use: ['coin', 'belt'], buckle: ['belt'], press: ['launchbtn'], launch: ['pod'] },
      spot: () => ({ pod: [98, 122, 44, 20], slot: [98, 122, 44, 20], seat: [98, 122, 44, 20], panel: [98, 122, 44, 20] }),
      enter: '逃生艙室。只剩一艘逃生艙，蛋形的，跟一台扭蛋機長得很像。\n門邊有一個投幣孔，寫著：「逃生一次十元，恕不找零。」',
      look: {
        store: c => c.t(c.S.f.seat ? '你坐在逃生艙裡。面前有一顆發射鈕，肩膀旁邊有安全帶。' + (c.S.f.belt ? '安全帶繫好了。' : '安全帶還沒繫。') : '逃生艙室。中間是唯一一艘逃生艙，' + (c.S.f.coin ? '艙門開著。' : '艙門關著，旁邊有投幣孔。') + '左邊可以回碼頭。'),
        pod: c => c.t(c.S.f.coin ? '艙門開著，裡面有一張座椅、一條安全帶和一顆發射鈕。' : '蛋形的逃生艙，艙門關著。說明寫著：\n一、投幣。二、入座。三、繫安全帶。四、發射。\n「順序錯誤，恕不負責。」'),
        slot: c => c.t(c.S.f.coin ? '硬幣已經被吃掉了。它沒有找零。' : '投幣孔，只收十元硬幣。旁邊有人刻字：「站長，這樣真的合法嗎？」'),
        panel: c => c.t('面板上只有一個目的地：「退貨星」。其他選項都貼著「缺貨中」。'), launchbtn: c => c.t('發射鈕，上面寫著：「請先繫好安全帶。真的。」'),
        seat: c => c.t('座椅很小，像兒童安全座椅。'), belt: c => c.t(c.S.f.belt ? '安全帶繫好了，有點緊。' : '安全帶。標語寫著：「不繫，就不用買回程票了。」'),
        coin: c => c.t(c.S.inv.coin ? '一枚十元硬幣，黏黏的，剛好夠你逃命。' : c.S.f.coin ? '硬幣已經投進去了。' : c.S.inv.pay ? '你有剛收的 49 元，但那是店裡的錢，要入帳。你需要自己的十元。' : '你身上沒有硬幣。休息室的沙發吃過很多人的零錢。'),
        pay: c => c.t('49 元是店裡的錢，要入帳的。'), window: c => c.t('窗外是一大片星星。'), ship: c => c.t('母艦正在離開。'), guard: c => c.t('警衛在外面吃洋芋片。')
      },
      noun: { launchbtn: 'press' },
      raw: (c, s) => /^(我要?|就)*不(繫|綁|扣)(上)?安全帶(就|直接|也要?|,)*(發射|起飛|出發)(了|吧|啦|喔|囉)*$/.test(s) ? { status: 'ok', act: 'launch' } : /^不(繫|綁|扣).*(怎樣|怎麼樣|會死)/.test(s) ? { status: 'ok', act: 'look', target: 'belt' } : /多少錢|要錢/.test(s) ? { status: 'ok', act: 'look', target: 'slot' } : /收到的錢|警衛的錢|剛收的/.test(s) ? { status: 'ok', act: 'look', target: 'pay' } : null,
      lock: S => !!S.f.seat,
      say: (c, q) => c.t('艙內語音：「本艙為自助式，恕不聊天。」'),
      on: {
        coin: c => GN.ROOMS.pod.coin(c),
        put: (c, p) => p.target === 'coin' ? GN.ROOMS.pod.coin(c) : p.target === 'pay' ? c.t('49 元是店裡的錢，要入帳的。你需要自己的十元。') : false,
        throw: (c, p) => p.target === 'coin' ? GN.ROOMS.pod.coin(c) : false, give: (c, p) => p.target === 'coin' ? GN.ROOMS.pod.coin(c) : false, buy: (c, p) => !p.target || ['coin', 'pod', 'slot'].includes(p.target) ? GN.ROOMS.pod.coin(c) : false,
        use: (c, p) => ['coin', 'slot'].includes(p.target) ? GN.ROOMS.pod.coin(c) : p.target === 'belt' ? GN.ROOMS.pod.buckle(c) : p.target === 'pod' || p.target === 'seat' ? GN.ROOMS.pod.sit(c) : ['launchbtn', 'panel'].includes(p.target) ? GN.ROOMS.pod.go(c) : false,
        sit: c => GN.ROOMS.pod.sit(c), enter: (c, p) => !p.target || ['pod', 'seat'].includes(p.target) ? GN.ROOMS.pod.sit(c) : false, climb: (c, p) => /出/.test(p.norm || '') ? GN.ROOMS.pod.on.exit(c) : GN.ROOMS.pod.sit(c),
        go: (c, p) => ['pod', 'seat'].includes(p.target || p.dest) ? GN.ROOMS.pod.sit(c) : false,
        open: (c, p) => p.target === 'pod' ? c.t(c.S.f.coin ? '艙門已經開著。' : '打不開。「逃生一次十元。」') : p.target === 'belt' ? GN.ROOMS.pod.unbuckle(c) : false,
        close: (c, p) => p.target === 'pod' ? c.t('發射時會自動關門。它只有這點貼心。') : false,
        buckle: c => GN.ROOMS.pod.buckle(c), wear: (c, p) => p.target === 'belt' ? (/脫/.test(p.verb || '') ? GN.ROOMS.pod.unbuckle(c) : GN.ROOMS.pod.buckle(c)) : false, take: (c, p) => p.target === 'belt' ? /取下|拿掉|拿下|解/.test(p.norm || '') ? GN.ROOMS.pod.unbuckle(c) : GN.ROOMS.pod.buckle(c) : p.target === 'coin' && c.S.f.coin ? c.t('它不找零，也不退幣。') : false,
        move: (c, p) => p.target === 'belt' ? GN.ROOMS.pod.buckle(c) : false,
        press: (c, p) => ['launchbtn', 'panel', 'pod'].includes(p.target) || !p.target ? GN.ROOMS.pod.go(c) : false, launch: c => GN.ROOMS.pod.go(c),
        exit: c => { if (!c.S.f.seat) return c.t('要離開太空站，就搭逃生艙。左邊可以回碼頭。'); const was = c.S.f.belt; c.S.f.seat = 0; c.S.f.belt = 0; c.S.x = 98; c.S.y = 120; c.S.dir = 'down'; c.t(was ? '你解開安全帶，爬出逃生艙。' : '你爬出逃生艙。'); },
        attack: (c, p) => ['pod', 'slot'].includes(p.target) ? c.t('你踢了投幣孔一腳。它說：「請勿踢打，逃生次數將重新計算。」') : false
      },
      coin(c) { if (c.S.f.coin) return c.t('已經投過了，門開著。'); if (!c.S.inv.coin) return c.t(c.S.inv.pay ? '你有 49 元，但那是店裡的錢，要入帳的。\n你需要自己的十元。休息室的沙發吃過很多人的零錢。' : '你身上沒有十元硬幣。休息室的沙發吃過很多人的零錢。'); if (!c.reach('slot')) return; c.S.inv.coin = 0; c.S.f.coin = 1; c.sfx('chime'); c.t('噹啷。投幣孔吞掉你今晚唯一的收入。\n艙門打開：「感謝您選擇逃生。請入座。」'); },
      sit(c) { if (c.S.f.seat) return c.t('你已經坐好了。'); if (!c.S.f.coin) return c.t('艙門關著。「逃生一次十元，請投幣。」'); if (!c.reach('pod')) return; c.S.f.seat = 1; c.S.moving = false; c.sfx('click'); c.t('你縮進座椅，膝蓋頂到下巴。面前是一顆發射鈕，肩膀旁邊是安全帶。'); },
      buckle(c) { if (!c.S.f.seat) return c.t('要先坐進逃生艙。'); if (c.S.f.belt) return c.t('已經繫好了。'); c.S.f.belt = 1; c.sfx('click'); c.t('喀。安全帶繫好了，緊得像上一位乘客是一顆蛋。'); },
      unbuckle(c) { if (!c.S.f.belt) return c.t('安全帶沒有繫。'); c.S.f.belt = 0; c.t('你解開安全帶。'); },
      go(c) {
        if (!c.S.f.coin) return c.t('沒有反應。「逃生一次十元，請投幣。」'); if (!c.S.f.seat) return c.t('你人還在外面。先坐進去。');
        if (!c.S.f.belt) { if (!c.S.f.beltWarn) { c.S.f.beltWarn = 1; return c.t('「安全帶未繫。確定要發射嗎？」\n按鈕旁的標語寫著：「不繫，就不用買回程票了。」'); } if (!/^(我要?|就)*不(繫|綁|扣)/.test((c.p && c.p.norm) || '') && !c.sure('安全帶還沒繫。真的要發射嗎？')) return; return c.die('belt'); }
        if (!c.sure('要發射了嗎？')) return;
        c.point('launch'); c.sfx('win'); c.next(2);
      },
      help: c => !c.S.f.coin ? (c.S.inv.coin ? '把十元投進投幣孔。' : '逃生要十元。休息室的沙發吃過很多人的零錢。') : !c.S.f.seat ? '艙門開了，坐進去。' : !c.S.f.belt ? '說明第三步：繫安全帶。' : '都準備好了，發射吧。',
      tick(c) { const S = c.S; if (S.x < 8 && S.dir === 'left' && S.moving) return c.go('dock', 148, 118, 'left'); }
    }
  };
  // 店外才有的東西：在店裡提到時回答「這裡沒有」
  GN.STORE_ALIAS = { crusher: 'coffee', cart: 'door', ship: 'door', idcard: 'uniform', locker: 'rack', sign: 'rules', mic: 'broadcast', crates: 'package', crate: 'package', monitor: 'camera', chips: 'shelf', pay: 'money', coin: 'money', board: 'rules' };
  GN.ROOM_PTS = { board: 3, idcard: 3, coin: 4, sign: 5, battery: 5, power: 5, close: 8, scanner: 2, pay: 7, thanks: 3, launch: 5 };
  GN.ROOM_DEATHS = {
    shipped: ['無單寄出', '揀貨車把你裝箱、封口、貼上「易碎」。它一向很準時。', '店長評語：「寄件地址寫店裡就好，不要寫我。」'],
    nap: ['上班睡覺', '你在沙發上睡著了。警衛很體貼，等你打呼才開槍。', '店長評語：「監視器都有錄到。」'],
    crate: ['紙箱山崩', '最下面那箱抽出來了，上面的四十七箱也跟著下來。', '店長評語：「你下面那位，是上一任的大夜班。」'],
    crowd: ['人潮管制不當', '電梯門打開，十二道雷射同時打招呼。', '店長評語：「客人這麼多，你怎麼沒有開第二櫃台？」'],
    vacuum: ['擅開外門', '外門打開，監控室和你一起通風。你終於下班了，朝四面八方。', '店長評語：「按鈕旁邊有字。你們年輕人都不看字。」'],
    belt: ['未繫安全帶', '逃生艙準時出發，你慢了半秒。', '店長評語：「標語是我想的。押韻的那版被退件了。」']
  };
  GN.ROOM_NAMES = { depot: '倉庫', sign: '警示牌', cart: '揀貨車', elevator: '電梯', panel: '面板', top: '最上層', breakdoor: '休息室的門', crates: '紙箱堆', window: '窗戶', ship: '母艦', locker: '置物櫃', coworker: '小陳', board: '公告', mop: '拖把', sofa: '沙發', coin: '十元硬幣', idcard: '員工證', battery: '電池', box: '空箱', stack: '那疊紙箱', scanner: '掃描器', f1: '1F', b1: 'B1', b2: 'B2', console: '控制台', monitor: '監視螢幕', mic: '麥克風', redbtn: '紅色按鈕', chips: '洋芋片', pay: '49 元', pod: '逃生艙', slot: '投幣孔', seat: '座椅', belt: '安全帶', launchbtn: '發射鈕' };
})();
