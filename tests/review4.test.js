// 用獨立試玩者的句子檢查：合理說法的理解率、感想與轉述不可直接執行
{
  const run = (spec, q) => {
    const [r, x, y, f, i] = spec.split('|'), log = []; let dead = null, act = null, end = false;
    const e = GN.Engine({ say: s => log.push(s), onDeath: k => dead = k, onWin: () => end = true, onAct: a => act = a }), S = e.S;
    S.act = GN.ROOMS[r].act; S.room = r; S.x = +x; S.y = +y; S.seen[r] = 1; S.guard = 'customer'; Object.assign(S.inv, { idcard: 1, scanner: 1, pay: 1 }, JSON.parse(i || '{}')); Object.assign(S.f, JSON.parse(f || '{}'));
    const j = () => JSON.stringify([S.score, S.inv, { ...S.f, spam: 0, miss: 0 }, S.room]), b = j(); e.command(q);
    return { text: log.join(' / '), dead, act, end, changed: !!(dead || act || end) || j() !== b };
  };
  const V = globalThis.VERBOSE; let hit = 0, all = 0, bad = 0, tot = 0;
  for (const [name, spec, re, list] of GN.REVIEW.hear) { const qs = list.split('／'), miss = []; for (const q of qs) { const o = run(spec, q); all++; if (o.act !== null && re === '本幕完成' || o.end && re === '取貨完成' || new RegExp(re).test(o.text) || o.changed && re === '分揀隧道') hit++; else miss.push(q + ' → ' + (o.dead || o.text).slice(0, 48).replace(/\n/g, ' ')); } if (V) { print(`== ${name} ${qs.length - miss.length}/${qs.length}`); miss.forEach(m => print('   ' + m)); } }
  for (const [spec, list] of GN.REVIEW.calm) for (const q of list.split('／')) { tot++; const o = run(spec, q); if (o.changed && !(/rInv/.test(spec) && !o.dead)) /* 小退問原因時，任何話都算原因 */ { bad++; if (V) print(`! ${o.dead || (o.end ? '結局' : o.act ? '過幕' : '改變')} ${spec.split('|')[0]}：${q}`); } }
  print(`獨立試玩句：聽懂 ${hit}/${all}（${(hit / all * 100).toFixed(1)}%），誤執行 ${bad}/${tot}`);
  if (hit / all < (globalThis.MIN_HEAR || .95) || bad > (globalThis.MAX_BAD || 32)) globalThis.FAILED = 1;
}
