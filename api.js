/* 訂購頁與後台共用：連線、日期、格式工具 */
(function () {
  const C = window.QCONFIG, KEY = 'qbao_shop_demo_orders';
  const local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const mode = C.API_URL ? 'live' : local ? 'demo' : 'off';   // off：公開網址但還沒接後端，不收單

  const pad = n => String(n).padStart(2, '0');
  const taipei = (d = new Date()) => new Date(d.getTime() + 8 * 3600e3);
  const today = (add = 0) => taipei(new Date(Date.now() + add * 864e5)).toISOString().slice(0, 10);
  const dateText = s => { const d = new Date(s + 'T00:00:00Z'); return isNaN(d) ? s : `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${'日一二三四五六'[d.getUTCDay()]}）`; };
  const money = n => '$' + Number(n || 0).toLocaleString('en-US');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const save = a => localStorage.setItem(KEY, JSON.stringify(a));

  async function demo(action, body) {
    await new Promise(r => setTimeout(r, 250));
    const all = load();
    if (action === 'order') {
      const o = body.order, t = taipei().toISOString(), pre = 'Q' + t.slice(2, 10).replace(/-/g, '');
      const id = pre + '-' + pad(all.filter(x => x.id.startsWith(pre)).length + 1);
      const total = C.PRODUCTS.reduce((s, p) => s + p.price * (o.items[p.id] || 0), 0);
      all.push({ ...o, id, total, created: t.slice(0, 16).replace('T', ' '), status: '新訂單', paid: false });
      save(all); return { id, total };
    }
    if (action === 'list') return { orders: all.reverse() };
    if (action === 'update') { Object.assign(all.find(o => o.id === body.id) || {}, body.patch); save(all); return {}; }
  }

  async function call(action, body = {}) {
    if (mode === 'demo') return demo(action, body);
    if (mode === 'off') throw new Error('線上訂購還沒開放，請先用 LINE 預約');
    let res;
    try {
      // 用純文字送出，Google Apps Script 才不會擋跨網域預檢
      const r = await fetch(C.API_URL, { method: 'POST', body: JSON.stringify({ action, ...body }), signal: AbortSignal.timeout(30000) });
      res = await r.json();
    } catch { throw new Error('連線沒有成功，請檢查網路後再試一次'); }
    if (!res.ok) { const e = new Error(res.error || '發生錯誤，請再試一次'); e.code = res.code; throw e; }
    return res;
  }
  window.QAPI = { mode, call, today, dateText, money, esc, saveDemo: save };
})();
