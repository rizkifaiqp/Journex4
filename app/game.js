/* ---------- Mini game (uang virtual) ---------- */
let gameTab = 'guess', gameTimers = [];
const stopGame = () => { gameTimers.forEach(clearInterval); gameTimers = []; };
const coins = (n) => n.toLocaleString('id-ID') + ' cash';
const TRIVIA = [
  ['Apa fungsi stop loss?', ['Membatasi kerugian', 'Menambah leverage', 'Mengunci spread'], 'Posisi ditutup saat harga mencapai batas rugi. Saat gap, harga eksekusi bisa berbeda.'],
  ['Risk:reward 1:2 artinya?', ['Target profit 2 kali risiko', 'Risiko 2 kali target', 'Winrate 50%'], 'Risiko 1 bagian untuk target 2 bagian.'],
  ['Loss 50% butuh profit berapa agar balik modal?', ['100%', '50%', '75%'], 'Dari sisa 50, harus naik 50 lagi, yaitu 100%.'],
  ['Winrate 40% dengan RR 1:2, secara rata-rata hasilnya?', ['Masih positif', 'Pasti rugi', 'Selalu impas'], '0,4 x 2 - 0,6 = +0,2R per trade, sebelum biaya.'],
  ['XAUUSD adalah harga...', ['Emas dalam dolar AS', 'Perak dalam dolar AS', 'Minyak dalam dolar AS'], 'XAU adalah kode emas.'],
  ['Spread adalah...', ['Selisih harga bid dan ask', 'Biaya menginap posisi', 'Jarak ke take profit'], 'Spread adalah biaya saat masuk posisi.'],
  ['Posisi Sell untung saat harga...', ['Turun', 'Naik', 'Diam'], 'Sell berarti jual dulu, beli kembali lebih murah.'],
  ['1 lot standar EURUSD berisi...', ['100.000 EUR', '10.000 EUR', '1.000 EUR'], 'Lot mini 10.000 dan lot mikro 1.000.'],
  ['1 pip pada EURUSD sama dengan...', ['0,0001', '0,01', '0,1'], 'Angka desimal keempat.'],
  ['Leverage yang tinggi membuat...', ['Potensi untung dan rugi membesar', 'Risiko hilang', 'Winrate naik'], 'Leverage memungkinkan posisi lebih besar dari modal.'],
  ['Revenge trading adalah...', ['Entry emosional untuk membalas loss', 'Mengikuti tren', 'Menutup posisi di target'], 'Sebaiknya berhenti dulu setelah loss beruntun.'],
  ['FOMO dalam trading berarti...', ['Takut ketinggalan peluang', 'Takut profit', 'Menunggu konfirmasi'], 'FOMO sering membuat entry terlambat.'],
  ['Candle bullish artinya harga close...', ['Lebih tinggi dari open', 'Lebih rendah dari open', 'Sama dengan low'], 'Pembeli menutup harga di atas harga pembukaan.'],
  ['Area support adalah area tempat harga...', ['Cenderung tertahan saat turun', 'Cenderung tertahan saat naik', 'Tidak bisa ditembus'], 'Support bisa ditembus, jadi tetap pakai stop loss.']
];

function game(el) {
  if (!db.game) db.game = { cash: 10000, streak: 0, best: 0 };
  const g = db.game;
  el.innerHTML = `<div class="head"><h1>Mini game</h1><div class="row"><button data-g="guess" class="${gameTab === 'guess' ? 'primary' : ''}">Tebak arah harga</button><button data-g="trivia" class="${gameTab === 'trivia' ? 'primary' : ''}">Trivia trading</button></div></div>
    <div class="grid tiles"><div class="box"><small>Cash virtual</small><b class="accent" id="cash">${coins(g.cash)}</b></div><div class="box"><small>Menang beruntun</small><b id="streak">${g.streak}</b></div><div class="box"><small>Rekor beruntun</small><b id="best">${g.best}</b></div></div>
    <div id="play" class="box"></div><p class="muted">Grafik dibuat acak, bukan data pasar. Cash virtual tidak bernilai uang. <button id="resetGame">Ulang dari 10.000</button></p>`;
  $$('[data-g]', el).forEach((b) => (b.onclick = () => { gameTab = b.dataset.g; render(); }));
  $('#resetGame', el).onclick = () => { g.cash = 10000; g.streak = 0; persist(); render(); };
  (gameTab === 'guess' ? guessGame : triviaGame)($('#play', el), g);
}

const score = (g, win) => { g.streak = win ? g.streak + 1 : 0; g.best = Math.max(g.best, g.streak); };
const showScore = (g) => { $('#cash').textContent = coins(g.cash); $('#streak').textContent = g.streak; $('#best').textContent = g.best; };

function guessGame(el, g) {
  let price = 2000;
  const candles = Array.from({ length: 35 }, () => {
    const open = price, close = open + (Math.random() - 0.5) * 16;
    price = close;
    return { open, close, high: Math.max(open, close) + Math.random() * 5, low: Math.min(open, close) - Math.random() * 5 };
  });
  const lo = Math.min(...candles.map((c) => c.low)), hi = Math.max(...candles.map((c) => c.high));
  const y = (v) => 10 + ((hi - v) / (hi - lo)) * 220;
  let shown = 30;
  el.innerHTML = `<div class="row"><label class="row">Taruhan virtual<select id="stake"><option>100</option><option selected>500</option><option>1000</option></select></label><b id="clock"></b></div>
    <svg id="candles" viewBox="0 0 700 240" role="img" aria-label="Grafik candle acak"></svg>
    <div class="row guess"><button id="start" class="primary">Mulai ronde (10 detik)</button><button id="up" disabled>▲ BUY</button><button id="down" disabled>▼ SELL</button></div><p id="msg">Tebak: 5 candle berikutnya ditutup lebih tinggi (BUY) atau lebih rendah (SELL)?</p>`;
  const draw = () => {
    $('#candles', el).innerHTML = `<line x1="0" x2="700" y1="${y(candles[29].close)}" y2="${y(candles[29].close)}" stroke="var(--gold)" stroke-dasharray="4 4"/>` + candles.slice(0, shown).map((c, i) => {
      const x = i * 20 + 10, col = c.close >= c.open ? 'var(--up)' : 'var(--down)';
      return `<line x1="${x}" x2="${x}" y1="${y(c.high)}" y2="${y(c.low)}" stroke="${col}"/><rect x="${x - 6}" width="12" y="${y(Math.max(c.open, c.close))}" height="${Math.max(Math.abs(y(c.open) - y(c.close)), 1)}" fill="${col}"/>`;
    }).join('');
  };
  draw();
  const stake = $('#stake', el), buttons = [$('#up', el), $('#down', el)];
  const finish = (guess) => {
    stopGame();
    buttons.forEach((b) => (b.disabled = true));
    $('#clock', el).textContent = '';
    const up = candles[34].close > candles[29].close, win = guess !== null && (guess === 'up') === up, bet = +stake.dataset.bet;
    g.cash += win ? bet : -bet; score(g, win); persist(); // disimpan dulu agar tidak bisa dibatalkan
    $('#msg', el).textContent = 'Membuka candle...';
    gameTimers.push(setInterval(() => {
      shown++; draw();
      if (shown < 35) return;
      stopGame(); showScore(g);
      $('#msg', el).innerHTML = `<b class="${win ? 'up' : 'down'}">${win ? 'Menang +' : guess === null ? 'Waktu habis -' : 'Kalah -'}${coins(bet)}</b>. Harga ${up ? 'naik' : 'turun'}. <button id="again">Ronde baru</button>`;
      $('#again', el).onclick = () => render();
    }, 400));
  };
  $('#start', el).onclick = (e) => {
    if (g.cash < +stake.value) return ($('#msg', el).textContent = 'Cash virtual tidak cukup. Kecilkan taruhan atau ulang dari 10.000.');
    e.target.disabled = stake.disabled = true;
    stake.dataset.bet = stake.value;
    buttons.forEach((b) => (b.disabled = false));
    let left = 10;
    $('#clock', el).textContent = left + ' detik';
    gameTimers.push(setInterval(() => { left--; $('#clock', el).textContent = left + ' detik'; if (left <= 0) finish(null); }, 1000));
  };
  $('#up', el).onclick = () => finish('up');
  $('#down', el).onclick = () => finish('down');
}

let lastQuestion = -1;
function triviaGame(el, g) {
  let i;
  do i = Math.floor(Math.random() * TRIVIA.length); while (i === lastQuestion);
  lastQuestion = i;
  const [q, options, why] = TRIVIA[i]; // pilihan pertama adalah jawaban benar
  const mixed = options.map((t, k) => ({ t, ok: k === 0, r: Math.random() })).sort((a, b) => a.r - b.r);
  el.innerHTML = `<h2 style="margin-top:0">${q}</h2><div class="answers">${mixed.map((o, k) => `<button data-a="${k}">${o.t}</button>`).join('')}</div><p id="msg" class="muted">Jawaban benar: +200 cash virtual.</p>`;
  $$('[data-a]', el).forEach((b) => (b.onclick = () => {
    const win = mixed[+b.dataset.a].ok;
    if (win) g.cash += 200;
    score(g, win); persist(); showScore(g);
    $$('[data-a]', el).forEach((x) => { x.disabled = true; if (mixed[+x.dataset.a].ok) x.classList.add('right'); });
    if (!win) b.classList.add('wrong');
    $('#msg', el).innerHTML = `<b class="${win ? 'up' : 'down'}">${win ? 'Benar!' : 'Salah.'}</b> ${why} <button id="next">Soal berikutnya</button>`;
    $('#next', el).onclick = () => render();
  }));
}
