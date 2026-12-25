/* ---------- Analisis keuangan dari jurnal ---------- */
let period = 'month';
function analysis(el) {
  const prefix = period === 'month' ? today().slice(0, 7) : period === 'year' ? today().slice(0, 4) : '';
  const a = analyze(inPeriod(prefix));
  const head = `<div class="head"><h1>Analisis keuangan</h1><select id="period" aria-label="Periode">${[['month', 'Bulan ini'], ['year', 'Tahun ini'], ['all', 'Semua']].map(([v, l]) => `<option value="${v}" ${v === period ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`;
  if (!a.count) el.innerHTML = head + '<div class="box muted">Belum ada trade pada periode ini. Isi jurnal dulu.</div>';
  else {
    const notes = [];
    if (a.count < 20) notes.push(`Baru ${a.count} trade, angka ini belum cukup untuk menyimpulkan kualitas strategi.`);
    notes.push(a.expectancy > 0 ? `Rata-rata tiap trade menghasilkan ${money(a.expectancy)}.` : `Rata-rata tiap trade merugi atau impas (${money(a.expectancy)}). Evaluasi entry dan stop loss.`);
    if (a.avgLoss > a.avgWin) notes.push('Rata-rata loss lebih besar dari rata-rata profit. Coba potong loss lebih cepat atau perbesar target.');
    const max = Math.max(...a.pairs.map((p) => Math.abs(p[1])), 1);
    el.innerHTML = head + `<div class="grid tiles">
      ${tile('Total PnL', money(a.total), cls(a.total))}${tile('Profit factor', a.profitFactor ?? '-')}${tile('Rata-rata profit', money(a.avgWin), 'up')}${tile('Rata-rata loss', money(-a.avgLoss), a.avgLoss ? 'down' : '')}
      ${tile('Expectancy per trade', money(a.expectancy), cls(a.expectancy))}${tile('Drawdown terbesar', money(-a.maxDD), a.maxDD ? 'down' : '')}
      ${tile('Hari terbaik', money(a.best[1]), cls(a.best[1]))}${tile('Hari terburuk', money(a.worst[1]), cls(a.worst[1]))}
      ${tile('Total Buy', money(a.buy), cls(a.buy))}${tile('Total Sell', money(a.sell), cls(a.sell))}</div>
      <h2>Hasil per pair</h2><div class="box">${a.pairs.map(([p, v]) => `<div class="bar"><span>${esc(p)}</span><i><b style="width:${(Math.abs(v) / max) * 100}%;background:var(--${v < 0 ? 'down' : 'up'})"></b></i><span class="${cls(v)}">${money(v)}</span></div>`).join('')}</div>
      <h2>Catatan</h2><div class="box">${notes.map((n) => `<p>${n}</p>`).join('')}<span class="muted">Profit factor = total profit dibagi total loss. Di atas 1 berarti profit lebih besar.</span></div>`;
  }
  $('#period', el).onchange = (e) => { period = e.target.value; render(); };
}
