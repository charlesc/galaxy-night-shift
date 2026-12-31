// 檢查畫面用：把各種狀態與演出排成一張總覽，蓋在頁面上。sheet(第幾頁)
window.sheet = page => {
  const base = JSON.parse(GN.debug.E.dump()).s, inv = { egg: 0, drink: 0, waybill: 0 }, C = { x: 117, y: 92, dir: 'up' }, W = { x: 60, y: 135, dir: 'right' };
  const L = [
    [['拿著蛋', { x: 66, y: 135, dir: 'right', inv: { ...inv, egg: 1 } }], ['拿飲料', { x: 66, y: 135, dir: 'down', inv: { ...inv, drink: 1 } }], ['向左', { ...W, dir: 'left', moving: true }], ['蛋在轉', { ...W, mw: 'egg', mwT: 3 }], ['蛋爆 .1', { ...W }, 'boom', .1, { egg: 1 }], ['蛋爆 .5', { ...W }, 'boom', .5, { egg: 1 }], ['蒸氣', { ...W, steam: true }], ['冷藏 .5', { x: 22, y: 80 }, 'cold', .5], ['冰過', { ...W, dir: 'down', cold: 20 }]],
    [['開門 .4', { ...C, y: 98, steam: true, guard: 'challenge' }, 'door', .4], ['盤問', { ...C, y: 98, steam: true, guard: 'challenge', gx: 127 }], ['當客人', { ...W, steam: true, guard: 'customer', gx: 118, gy: 98 }], ['雷射 .25', { ...C, x: 104, y: 96 }, 'd_laser', .25], ['雷射 .5', { ...C, x: 104, y: 96 }, 'd_laser', .5], ['雷射 1', { ...C, x: 104, y: 96 }, 'd_laser', 1], ['蛋死 1', { ...W, x: 60, y: 130, dir: 'down' }, 'd_egg', 1], ['罐死 .5', { ...W, y: 130, dir: 'down' }, 'd_can', .5], ['凍死 1', { x: 22, y: 80 }, 'd_freeze', 1]]][page];
  let d = document.getElementById('sheet'); if (!d) { d = document.createElement('div'); d.id = 'sheet'; d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#222;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;color:#fff;font:12px sans-serif'; document.body.append(d); }
  d.textContent = '';
  for (const [name, st, k, p, x] of L) { const f = document.createElement('div'), c = document.createElement('canvas'); c.width = 160; c.height = 168; c.style.cssText = 'width:100%;height:calc(100% - 16px);image-rendering:pixelated;display:block'; f.style.height = '33vh'; f.append(name, c); d.append(f); GN.Art(c).draw({ ...base, inv, ...st }, 1.2, k ? { k, p, ...x } : null); }
};
