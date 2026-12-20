/* সাদাকা ট্রি: সব ডেমোর কমন অংশ।
   ১) গাছের ছবি আর animation  ২) হিসাব  ৩) ছোট ছোট অংশ  ৪) কমন স্ক্রিন  ৫) চালু করা
   প্রতিটা ডেমো শুধু নিজের সাদাকা ট্রি পেজটা (opt.page) দেয়। */
window.SadaqaTree = (() => {
  'use strict';
  const I = Kit.icons;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = (v) => Kit.bn(Number(v).toLocaleString('en-US'));

  /* =================== ১) গাছ ===================
     ছবি একটাই, ২০০×২০০ ঘরে। ছোট-বড় শুধু মাপে। প্রতিটা পাতার একটা ক্রম (rank) আছে:
     এখন v টা পাতা দেখালে rank < v পাতাগুলো দেখা যায়, শেষেরটা অর্ধেক ফোটা। */
  const BRANCH = [ // শুরু, বাঁক, শেষ, মোটা
    [100, 130, 78, 112, 52, 84, 7.5], [100, 128, 128, 110, 148, 82, 7.5], [100, 126, 97, 90, 101, 52, 7.5],
    [79, 110, 62, 108, 38, 112, 4.5], [124, 107, 142, 106, 162, 110, 4.5], [99, 98, 86, 78, 72, 46, 5],
    [99, 92, 116, 74, 130, 44, 5], [62, 93, 46, 86, 30, 74, 3.6], [139, 91, 156, 82, 171, 70, 3.6], [101, 60, 101, 42, 103, 28, 3.4],
  ];
  const at = ([x0, y0, cx, cy, x1, y1], t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1];
  const FEW = 4; // একবারে কমে যত পাতায় আসে
  const LEAVES = (() => {
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const bones = BRANCH.flatMap((b) => [0.35, 0.5, 0.65, 0.8, 0.9, 1].map((t) => at(b, t)));
    const all = [];
    const COUNT = 132;
    for (let i = 0; i < COUNT; i++) { // সূর্যমুখীর বীজের মতো সমান ছড়ানো
      const r = Math.sqrt((i + 0.5) / COUNT), a = i * 2.39996;
      const x = 100 + Math.cos(a) * r * 76 + (rnd() - 0.5) * 7, y = 74 + Math.sin(a) * r * 52 + (rnd() - 0.5) * 7;
      const near = Math.min(...bones.map(([bx, by]) => Math.hypot(bx - x, by - y)));
      const turn = Math.atan2(x - 100, 118 - y) * 180 / Math.PI + (rnd() - 0.5) * 56;
      const light = (74 - y) / 52 + (rnd() - 0.5) * 1.1;
      all.push({ x, y, r, turn, size: 0.92 + rnd() * 0.3, near: near + rnd() * 9, tone: rnd() < 0.07 ? 3 : light > 0.42 ? 2 : light > -0.35 ? 1 : 0 });
    }
    // প্রথম ৪টা পাতা ডালের মাথায়, তারপর ডালের কাছ থেকে দূরে
    [[52, 84], [148, 82], [103, 28], [171, 70]].forEach(([tx, ty], k) => {
      all.filter((l) => l.near >= 0).sort((p, q) => Math.hypot(p.x - tx, p.y - ty) - Math.hypot(q.x - tx, q.y - ty))[0].near = -9 + k;
    });
    all.sort((p, q) => p.near - q.near).forEach((l, i) => { l.rank = i; if (i < FEW && l.tone === 3) l.tone = 1; });
    return all.sort((p, q) => q.r - p.r); // বাইরের পাতা পেছনে আঁকা হয়
  })();
  const FULL = LEAVES.length;

  const svg = (size, kind = 'page') => `<svg class="tree" data-tree="${kind}" width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="সাদাকা ট্রি">
    <ellipse class="gr" cx="100" cy="188" rx="52" ry="6"/>
    <g class="wood"><path d="M84 189C92 176 94 152 93 124L107 124C106 152 108 176 116 189C108 185 92 185 84 189Z"/>${BRANCH.map((b) => `<path class="br" d="M${b[0]} ${b[1]}Q${b[2]} ${b[3]} ${b[4]} ${b[5]}" stroke-width="${b[6]}"/>`).join('')}</g>
    ${LEAVES.map((l) => `<g class="lf t${l.tone}" data-r="${l.rank}" transform="translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.turn.toFixed(0)}) scale(0)"><path d="M0 11C8 6 9-6 0-14C-9-6-8 6 0 11Z"/><path class="sh" d="M0 11C8 6 9-6 0-14Z"/></g>`).join('')}</svg>`;

  /* কতজন বাছলে কত ভরা: ১০ জনে অল্প, ১০,০০০ জনে পুরো গাছ */
  const fullFor = (n) => Math.round(16 + (FULL - 16) * Math.min(1, Math.log10(Math.max(n, 10) / 10) / 3));
  const GROW = { page: 6500, home: 10000, done: 2600 }, HOLD = 500;
  let top4 = FULL, born = {}; // top4: এখনকার সর্বোচ্চ পাতা, নতুন বাছাইয়ে নরমভাবে বদলায়
  function leavesNow(kind, now) {
    const max = (kind === 'page' ? top4 : FULL) + 2; // +2: শেষ পাতাটাও যেন পুরো ফোটে
    if (still) return max;
    if (kind === 'done') return FEW + (max - FEW) * Math.min(1, (now - (born.done || now)) / GROW.done); // একবার ভরে থেমে যায়
    const t = (now - (born[kind] ??= now)) % (GROW[kind] + HOLD);
    return FEW + (max - FEW) * Math.min(1, t / GROW[kind]); // ভরলে পরের পাকে সোজা ৪টা পাতা
  }
  function frame(now) {
    const want = fullFor(S.n);
    top4 += (want - top4) * 0.12; if (Math.abs(want - top4) < 0.3) top4 = want;
    document.querySelectorAll('.screen.on svg.tree').forEach((el) => { // শুধু চোখের সামনের গাছ চলে
      const v = leavesNow(el.dataset.tree, now);
      el._lf ??= [...el.querySelectorAll('.lf')].map((g) => ({ g, rank: +g.dataset.r, base: g.getAttribute('transform').replace(/ scale\(.*/, ''), size: LEAVES.find((l) => l.rank === +g.dataset.r).size, was: -1 }));
      el._lf.forEach((l) => {
        const k = Math.max(0, Math.min(1, (v - l.rank) / 3)), s = +(l.size * k * (2 - k)).toFixed(3);
        if (s !== l.was) { l.g.setAttribute('transform', `${l.base} scale(${s})`); l.was = s; }
      });
    });
  }
  const loop = (now) => { frame(now); requestAnimationFrame(loop); };

  /* =================== ২) হিসাব =================== */
  const NUMS = [10, 15, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
  const S = { mode: 'once', n: 100, usd: false, pay: 'bd', custom: false, day: 1, time: 'সকাল ৯:০০', phone: '', tried: false, gridOpen: true };
  const taka = (n = S.n) => `৳${N(n * 10)}`;
  const dollar = (n = S.n) => `$${N(+(n * 0.2).toFixed(2))}`;
  const money = (n = S.n) => (S.usd ? dollar(n) : taka(n));
  const words = () => (S.usd ? `${N(+(S.n * 0.2).toFixed(2))} ডলার` : `${N(S.n * 10)} টাকা`);
  const message = () => (S.mode === 'once'
    ? `আলহামদুলিল্লাহ, আপনি এককালীন <b>${words()}</b> সাদাকার মাধ্যমে ইনশাআল্লাহ অ্যাপ্রোক্সিমেটলি <b>${N(S.n)} জনের</b> কাছে অ্যাপটি পৌঁছাতে পারবেন।`
    : `আলহামদুলিল্লাহ, আপনি প্রতি মাসে <b>${words()}</b> সাদাকার মাধ্যমে ইনশাআল্লাহ অ্যাপ্রোক্সিমেটলি <b>${N(S.n)} জনের</b> কাছে অ্যাপটি পৌঁছানোর ব্যবস্থা করতে পারেন।`);

  /* =================== ৩) ছোট ছোট অংশ =================== */
  const ABOUT = 'আপনার সাদাকায় নতুন মানুষের কাছে হাদিসের অ্যাপ পৌঁছায়। যত বেশি মানুষ, আপনার গাছে তত বেশি পাতা।';
  const img = (n, w) => `<img src="img/${n}.svg" width="${w}" height="${w}" alt="">`;
  const dl = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
  const out = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5M19 5l-8 8M11 6H6v12h12v-5"/></svg>';
  const modes = () => `<div class="seg" role="group" aria-label="সাদাকার ধরন">${[['once', 'এককালীন'], ['monthly', 'মাসিক']].map(([k, t]) => `<button type="button" data-mode="${k}" aria-pressed="${S.mode === k}">${t}</button>`).join('')}</div>`;
  const cells = (inner = (n) => `<b>${N(n)}</b><span>জন</span>`) => NUMS.map((n) => `<button type="button" class="cell" data-n="${n}" aria-pressed="${!S.custom && S.n === n}">${inner(n)}</button>`).join('')
    + `<button type="button" class="cell" data-open="sheet-n" aria-pressed="${S.custom}">${S.custom ? inner(S.n) : '<em>অন্য সংখ্যা</em>'}</button>`;
  const qrCode = (w = 190) => `<span class="qr" style="--w:${w}px" role="img" aria-label="Bangla QR কোড"></span>`;
  const qrPanel = (w) => `<div class="qrbox">${qrCode(w)}<small>প্রাপকের নাম আসবে MAX CODE</small>
    <p>সহজ পেমেন্টের জন্য QR কোডটি ডাউনলোড করে আপনার যেকোনো ব্যাংকিং অ্যাপে আপলোড করুন। তারপর <b>${N(S.n * 10)} টাকা</b> লিখে সাদাকা করুন।</p>
    <button type="button" class="btn block" data-snack="QR কোড গ্যালারিতে সেভ হয়েছে">${dl}QR কোড ডাউনলোড করুন</button></div>`;
  const webPanel = () => `<div class="qrbox"><p>কার্ড, PayPal বা অন্য মাধ্যমে আমাদের ওয়েবসাইট থেকে দিতে পারবেন। ${N(S.n)} জনের জন্য <b>${dollar()}</b>।</p>
    <button type="button" class="btn block" data-snack="ওয়েবসাইটের পেমেন্ট পেজ খুলবে">${out}ওয়েবসাইটে সাদাকা দিন</button></div>`;
  const panel = (w) => (S.pay === 'bd' ? qrPanel(w) : S.pay === 'intl' ? webPanel() : '');
  const PAY = [['bd', 'বাংলাদেশ থেকে', 'Bangla QR কোড'], ['intl', 'বিদেশ থেকে', 'ওয়েবসাইটে পেমেন্ট']];
  const payTabs = () => `<div class="seg" role="group" aria-label="কোথা থেকে দেবেন">${PAY.map(([k, t]) => `<button type="button" data-pay="${k}" aria-pressed="${S.pay === k}">${t}</button>`).join('')}</div>`;
  // ভাঁজ খোলা তালিকা: চাপলে ওই অংশটা খোলে, আবার চাপলে বন্ধ হয়
  const payFold = () => PAY.map(([k, t, s]) => `<div class="fold ${S.pay === k ? 'on' : ''}"><button type="button" data-fold="${k}" aria-expanded="${S.pay === k}"><span class="t"><b>${t}</b><small>${s}</small></span>${I.down}</button>${S.pay === k ? panel() : ''}</div>`).join('');
  const join = () => `<button type="button" class="btn block big" data-go="form">মাসিক সদস্য হোন</button><p class="hintline">আগে ছোট একটা ফর্ম, তারপর পেমেন্ট। প্রতি মাসে আমরা মনে করিয়ে দেব।</p>`;

  /* =================== ৪) কমন স্ক্রিন =================== */
  const page = (title, back, inner, foot = '') => `<header class="appbar"><button class="icon-btn" aria-label="পেছনে" data-go="${back}">${I.back}</button><h1>${title}</h1></header><div class="body"><div class="scroll">${inner}</div>${foot ? `<div class="foot">${foot}</div>` : ''}</div>`;
  const GRID = [['last_read', 'সর্বশেষ'], ['jump_to', 'জাম্প'], ['tree', 'সাদাকা ট্রি'], ['home_sadaqa', 'সাদাকা'], ['home_feed', 'ফিড'], ['home_reels', 'রিলস'], ['home_quiz', 'কুইজ'], ['home_flashcards', 'ফ্ল্যাশকার্ড'],
    ['home_planner', 'পরিকল্পনা'], ['home_prayer_time', 'ওয়াক্ত'], ['home_tahkik', 'তাহকিক'], ['home_today_hadith', 'দৈনিক'], ['home_qibla', 'কিবলা'], ['home_mosques', 'মসজিদ'], ['home_calendar', 'ক্যালেন্ডার'], ['home_apps', 'অ্যাপস']];
  function home() {
    const go = { tree: 'data-go="tree"', home_sadaqa: 'data-go="sadaqa"' };
    const tiles = GRID.slice(0, S.gridOpen ? 16 : 8).map(([k, t]) => `<button type="button" ${go[k] || ''}>${k === 'tree' ? svg(44, 'home') : img(k, 34)}<span>${t}</span></button>`).join('');
    return `<header class="appbar"><span class="icon-btn"><svg width="24" height="16" viewBox="0 0 24 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 2h22M1 8h15M1 14h22"/></svg></span><h1 style="text-align:center">আল হাদিস</h1>${img('sadaqa_reminder', 24)}<span class="icon-btn">${I.search}</span></header>
      <div class="hero"><p>“রাগ করো না।”</p><small>সহিহ বুখারি ৬১১৬</small></div>
      <div class="hgrid">${tiles}<button type="button" class="more ${S.gridOpen ? 'up' : ''}" data-grid aria-label="${S.gridOpen ? 'কম দেখুন' : 'সব দেখুন'}">${I.down}</button></div>`;
  }
  // সাদাকা পেজ: শুধু যা নতুন, QR কার্ড আর মাসিক বাটন
  const sadaqa = () => page('সাদাকা', 'home', `
    <div class="wc poster"><span class="disc">${img('home_sadaqa', 60)}</span><div><h2>সাদাকায়ে জারিয়া</h2><p>আপনার একটি হাদিয়া লাখো মানুষের কাছে হাদিস পৌঁছে দেয়, আর এর সওয়াব চলতে থাকে মৃত্যুর পরেও।</p></div></div>
    <div class="wc"><h3>QR কোডে সাদাকা দিন</h3><div class="qrow">${qrCode(124)}<div><p>QR কোডটি ডাউনলোড করে আপনার ব্যাংকিং অ্যাপে আপলোড করুন।</p><small>প্রাপকের নাম আসবে MAX CODE</small><button type="button" class="btn tonal" data-snack="QR কোড গ্যালারিতে সেভ হয়েছে">${dl}ডাউনলোড</button></div></div></div>`,
    `<button type="button" class="btn outline block big" data-monthly>মাসিক সাদাকা দিন</button><button type="button" class="btn block big" data-snack="ওয়েবসাইটের পেমেন্ট পেজ খুলবে">সাদাকায়ে জারিয়ায় অংশ নিন</button>`);
  const DAYS = [1, 5, 10, 25];
  const dayChips = () => `<div class="chips">${DAYS.map((d) => `<button type="button" class="chip" data-day="${d}" aria-pressed="${S.day === d}">${N(d)} তারিখ</button>`).join('')}</div>`;
  const form = () => page('সদস্য তথ্য', 'tree', `
    <div class="wc pledge">${svg(76)}<div><b>${money()} <small>/ মাস</small></b><span>অ্যাপ্রোক্সিমেটলি ${N(S.n)} জনের জন্য</span></div><button type="button" class="btn text" data-go="tree">বদলান</button></div>
    <div class="wc"><h3>আপনার তথ্য</h3>
      <label class="fl">নাম<input value="আব্দুল্লাহ রহমান" autocomplete="off"></label>
      <label class="fl">ইমেইল<input value="abdullah@example.com" type="email" autocomplete="off"></label>
      <label class="fl ${S.tried && !S.phone ? 'bad' : ''}">ফোন<input id="phone" value="${S.phone}" type="tel" placeholder="01XXXXXXXXX" autocomplete="off"></label></div>
    <div class="wc"><h3>মাসের কত তারিখে রিমাইন্ডার পেতে চান?</h3>${dayChips()}</div>`,
    '<button type="button" class="btn block big" data-register>নিবন্ধন করুন</button>');
  const done = () => page('মাসিক সাদাকা সদস্য', 'tree', `
    <div class="wc ok"><div class="okart">${svg(168, 'done')}<svg class="tick" width="52" height="52" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l8 8 15-17"/></svg></div>
      <h2>জাযাকাল্লাহু খাইরান!</h2><p>আপনার নিবন্ধন সম্পন্ন হয়েছে। আল্লাহ কবুল করুন।</p><b class="amt">${money()} <small>/ মাস</small></b></div>
    <div class="wc rem"><span class="t"><b>মাসিক রিমাইন্ডার চালু আছে</b><small>প্রতি মাসের ${N(S.day)} তারিখ, ${S.time}</small></span><button type="button" class="btn tonal" data-open="sheet-time">বদলান</button></div>
    <div class="wc"><h3>এ মাসের ${money()} সাদাকা দিন</h3>${payTabs()}${panel(170)}</div>`);
  const timeSheet = () => `<div class="sheet-head"><h2>রিমাইন্ডার বদলান</h2><button class="icon-btn" data-close aria-label="বন্ধ করুন">${I.close}</button></div><div class="sheet-body"><p class="lbl">মাসের তারিখ</p>${dayChips()}<p class="lbl">সময়</p><div class="chips">${['সকাল ৯:০০', 'দুপুর ২:০০', 'সন্ধ্যা ৭:০০', 'রাত ৯:০০'].map((t) => `<button type="button" class="chip" data-time="${t}" aria-pressed="${S.time === t}">${t}</button>`).join('')}</div></div><div class="sheet-foot"><button class="btn" data-close data-snack="রিমাইন্ডার আপডেট হয়েছে">ঠিক আছে</button></div>`;

  /* =================== ৫) চালু করা =================== */
  let opt, R;
  const el = (id) => document.getElementById(id);
  function paint() {
    Object.keys(R).forEach((id) => { const sc = document.querySelector(`.screen[data-screen="${id}"]`), y = sc.querySelector('.scroll')?.scrollTop || 0; sc.innerHTML = R[id](); const s = sc.querySelector('.scroll'); if (s) s.scrollTop = y; });
    el('sheet-time').innerHTML = timeSheet();
    if (opt.sheet) el('sheet-pay').innerHTML = opt.sheet();
    el('x-bn').setAttribute('aria-pressed', String(!S.usd)); el('x-usd').setAttribute('aria-pressed', String(S.usd));
    frame(performance.now());
  }
  function run(o) {
    opt = o; R = { home, tree: () => page('সাদাকা ট্রি', 'home', opt.page(), opt.foot?.() || ''), form, done, sadaqa };
    if (o.pay !== undefined) S.pay = o.pay;
    const labels = { home: 'হোম', tree: 'সাদাকা ট্রি', form: 'মাসিক: সদস্য ফর্ম', done: 'মাসিক: সফল হলে', sadaqa: 'সাদাকা পেজ' };
    document.body.insertAdjacentHTML('afterbegin', `<main class="kit-stage"><div class="phone"><div class="viewport">${Object.keys(labels).map((id) => `<section class="screen ${o.cls || ''}" data-screen="${id}"></section>`).join('')}
      <div class="sheet" id="sheet-time" role="dialog" aria-label="রিমাইন্ডার বদলান"></div><div class="sheet" id="sheet-pay" role="dialog" aria-label="সাদাকা দিন"></div>
      <div class="sheet" id="sheet-n" role="dialog" aria-label="অন্য সংখ্যা"><div class="sheet-head"><h2>কতজনের কাছে পৌঁছাতে চান?</h2><button class="icon-btn" data-close aria-label="বন্ধ করুন">${I.close}</button></div><div class="sheet-body"><label class="fl" id="nlab">সংখ্যা<input id="nin" type="number" min="10" inputmode="numeric" placeholder="300"></label><p class="lbl">কমপক্ষে ${N(10)} জন</p></div><div class="sheet-foot"><button class="btn" data-setn>ঠিক আছে</button></div></div>
    </div></div></main>`);
    const chip = (id, t) => `<button class="kit-chip" type="button" id="${id}" aria-pressed="false">${t}</button>`;
    const extra = chip('x-bn', 'বাংলা ভাষা (টাকা)') + chip('x-usd', 'অন্য ভাষা (ডলার)');
    document.addEventListener('click', (e) => {
      const q = (s) => e.target.closest(s); let t, hit = true;
      if ((t = q('[data-mode]'))) S.mode = t.dataset.mode;
      else if ((t = q('[data-n]'))) { S.n = +t.dataset.n; S.custom = false; }
      else if ((t = q('[data-pay]'))) S.pay = t.dataset.pay;
      else if ((t = q('[data-fold]'))) S.pay = S.pay === t.dataset.fold ? null : t.dataset.fold;
      else if ((t = q('[data-day]'))) { S.phone = el('phone').value; S.day = +t.dataset.day; }
      else if ((t = q('[data-time]'))) S.time = t.dataset.time;
      else if (q('[data-grid]')) S.gridOpen = !S.gridOpen;
      else if (q('#x-bn')) S.usd = false;
      else if (q('#x-usd')) S.usd = true;
      else if (q('[data-monthly]')) { S.mode = 'monthly'; paint(); Kit.show('tree'); }
      else if (q('[data-setn]')) {
        const n = Math.floor(+el('nin').value), ok = n >= 10 && n <= 1000000;
        el('nlab').classList.toggle('bad', !ok); if (!ok) return;
        S.n = n; S.custom = !NUMS.includes(n); Kit.close('sheet-n');
      } else if (q('[data-register]')) {
        S.phone = el('phone').value.trim(); S.tried = true;
        if (!S.phone) { paint(); el('phone').focus(); return; }
        S.mode = 'monthly'; paint(); Kit.show('done');
      } else hit = false;
      if (hit) paint();
    });
    Kit.onScreen((id) => { if (id === 'done') { born.done = performance.now(); S.pay ??= 'bd'; if (R) paint(); } });
    Kit.init({ demo: o.demo, name: o.name, screens: Object.entries(labels).map(([id, label]) => ({ id, label })), extra });
    top4 = fullFor(S.n); paint(); requestAnimationFrame(loop);
  }
  return { run, S, N, I, svg, img, ABOUT, modes, cells, money, taka, dollar, message, payTabs, payFold, panel, join, PAY, FULL };
})();
