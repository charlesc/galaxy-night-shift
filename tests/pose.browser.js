// 檢查畫面用：把遊戲凍結在指定狀態與演出進度，例如 pose({steam:true}, 'boom', .5)
window.pose = (state = {}, k, p, extra) => { const D = GN.debug; if (!window.__p) { const o = D.art.draw; D.art.draw = (S, t, f) => window.__p ? o(...window.__p) : o(S, t, f); }
  const base = JSON.parse(D.E.dump()).s; window.__p = [{ ...base, inv: { egg: 0, drink: 0, waybill: 0 }, ...state }, 1.2, k ? { k, p, ...extra } : null]; document.getElementById('msgbox').hidden = true; };
