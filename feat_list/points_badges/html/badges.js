/* পয়েন্ট আর ব্যাজ: তিন ডেমোর কমন ডেটা, আইকন আর ইভেন্ট।
   প্রতিটা ডেমো শুধু আইকনের ধরন (style) আর নিজের লেআউট (card, list) দেয়। */
const Badges = (() => {
  const N = (v) => Kit.bn(v), I = Kit.icons;

  /* =================== নাম আর ধাপ (ধাপগুলো Firebase থেকে আসবে) =================== */
  const STEPS = [1, 50, 150, 300, 600, 1000, 2000, 3500];
  const NAMES = {
    reader: ['নতুন পাঠক', 'আগ্রহী পাঠক', 'নিয়মিত পাঠক', 'মনোযোগী পাঠক', 'হাদিসপ্রেমী', 'অভিজ্ঞ পাঠক', 'নিবেদিত পাঠক', 'হাদিসের সঙ্গী'],
    tree: ['বীজ', 'অঙ্কুর', 'চারাগাছ', 'ছোট গাছ', 'বড় গাছ', 'ফুলের গাছ', 'ফলের গাছ', 'বাগান'],
  };

  /* =================== আইকন ১: আট কোনার তারা =================== */
  const STAR = [['#6BD3B3', '#1AA483'], ['#74CBEB', '#2B86BD'], ['#8DB0F7', '#4666CC'], ['#FFCB66', '#EA8C1C'], ['#FF9FAE', '#D94C68'], ['#BCA2F4', '#7450C8'], ['#5FC0B2', '#0E665E'], ['#FBDD7C', '#C48A14']];
  const SYM = [
    '<path d="M12 7C10 5.400 7.400 5 4 5v13c3.400 0 6 .4 8 2 2-1.600 4.600-2 8-2V5c-3.400 0-6 .4-8 2zM12 7v13"/>',
    '<path d="M7 4h10v16l-5-4-5 4z"/>',
    '<rect x="4" y="5" width="16" height="15" rx="2.500"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>',
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.600" fill="#fff"/>',
    '<path d="M12 20S4 15 4 9.500A4.400 4.400 0 0 1 12 7a4.400 4.400 0 0 1 8 2.500C20 15 12 20 12 20z" fill="#fff"/>',
    '<rect x="4" y="15.500" width="16" height="4.500" rx="1.200"/><rect x="6" y="10.500" width="13" height="5" rx="1.200"/><rect x="5" y="5.500" width="12" height="5" rx="1.200"/>',
    '<path d="M2.500 20 10 8.500l4 6 2-2.800L21.500 20zM10 8.500V3l4.500 1.700L10 6.500"/>',
    '<path d="M12 11c-2-1.400-4.600-1.800-8-1.800V19c3.400 0 6 .4 8 2 2-1.600 4.600-2 8-2V9.200c-3.400 0-6 .4-8 1.800zM12 11v10M12 2.500v4M6 3.500l1.700 2.700M18 3.500l-1.700 2.700"/>',
  ];
  const star = (i) => `<rect x="19" y="19" width="58" height="58" rx="9" fill="url(#st${i})"/><rect x="19" y="19" width="58" height="58" rx="9" fill="url(#st${i})" transform="rotate(45 48 48)"/>
    <circle cx="48" cy="48" r="26" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".55" stroke-width="1.500"/>
    <g transform="translate(29.400 29.400) scale(1.550)" fill="none" stroke="#fff" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">${SYM[i]}</g>`;

  /* =================== আইকন ২: গাছ বড় হয় =================== */
  const leaf = (x, y, r, w = 9, c = '#4DB36A') => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0C${w * 0.5} ${-w * 0.75} ${w * 1.3} ${-w * 0.7} ${w * 1.9} 0 ${w * 1.3} ${w * 0.55} ${w * 0.5} ${w * 0.5} 0 0z" fill="${c}"/>`;
  const dots = (pts, r, c, mid) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>${mid ? `<circle cx="${x}" cy="${y}" r="${r * 0.4}" fill="${mid}"/>` : ''}`).join('');
  const crown = '<circle cx="34" cy="43" r="14" fill="#3E9F5B"/><circle cx="62" cy="43" r="14" fill="#3E9F5B"/><circle cx="48" cy="32" r="17" fill="#55B870"/><circle cx="48" cy="46" r="15" fill="#4AAC66"/>';
  const trunk = '<path d="M44 77c1.500-8 1.500-16 1-24h6c-.5 8-.5 16 1 24z" fill="#9A6A43"/><path d="M47 62l-8-9M49 59l8-8" stroke="#9A6A43" stroke-width="3" stroke-linecap="round"/>';
  const mini = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-2.500 0v-16h5V0z" fill="#9A6A43"/><circle cy="-24" r="13" fill="${c}"/></g>`;
  const ground = (y) => `<path d="M0 ${y}q48-9 96 0v40H0z" fill="#8CCB7B"/>`;
  const SPOTS = [[33, 40], [44, 27], [56, 31], [63, 44], [48, 43], [38, 51], [57, 53]];
  const SCENE = [
    '<path d="M0 50q48-8 96 0v50H0z" fill="#A9774D"/><path d="M0 50q48-8 96 0v7q-48-8-96 0z" fill="#8CCB7B"/><path d="M48 59c7 4 9 10 6 15-2.500 4-9.500 4-12 0-3-5-1-11 6-15z" fill="#F3D9A4"/><path d="M48 63c2 3 2.500 6 1.500 10" stroke="#B98A4E" stroke-width="1.600" fill="none" stroke-linecap="round"/>',
    `${ground(70)}<path d="M48 70V50" stroke="#3E9F5B" stroke-width="3.500" stroke-linecap="round"/>${leaf(48, 51, -35, 10)}${leaf(48, 51, 215, 10, '#6CC784')}`,
    `${ground(74)}<path d="M48 74V34" stroke="#3E9F5B" stroke-width="3.500" stroke-linecap="round"/>${leaf(48, 36, -55, 10, '#6CC784')}${leaf(48, 36, 235, 10)}${leaf(48, 48, -25, 11)}${leaf(48, 48, 205, 11, '#6CC784')}${leaf(48, 61, -12, 10, '#6CC784')}${leaf(48, 61, 192, 10)}`,
    `${ground(76)}<path d="M45.500 77V54h5v23z" fill="#9A6A43"/><circle cx="48" cy="43" r="17" fill="#4AAC66"/><circle cx="43" cy="38" r="8" fill="#6CC784"/>`,
    ground(76) + trunk + crown,
    ground(76) + trunk + crown + dots(SPOTS, 4.2, '#FFB3C7', '#E9577C'),
    ground(76) + trunk + crown + dots(SPOTS, 4, '#F08A24'),
    `<circle cx="70" cy="24" r="8" fill="#FFCB4D"/>${ground(66)}${mini(24, 69, 0.95, '#4AAC66')}${mini(73, 69, 0.95, '#3E9F5B')}${mini(48, 75, 1.4, '#55B870')}${dots([[43, 38], [53, 43], [46, 48], [21, 44], [75, 45]], 2.8, '#F08A24')}${dots([[28, 80], [38, 84], [60, 83], [69, 79]], 3, '#FFB3C7', '#E9577C')}`,
  ];
  const tree = (i) => `<circle cx="48" cy="48" r="46" fill="#4FAE73"/><g clip-path="url(#cut)"><rect width="96" height="96" fill="url(#sky${i > 5 ? 1 : 0})"/>${SCENE[i]}</g>`;

  /* =================== আইকন ৩: মেডেল =================== */
  const METAL = [['#E8B48A', '#A8663A', '#7C4522'], ['#E6EBF0', '#9AA6B2', '#66727F'], ['#FFE08A', '#DE9E1E', '#966208'], ['#7FE0BF', '#128C6B', '#07563F']];
  const spark = (x, y, r) => { let d = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r; d += `${k ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; } return `<path d="${d}z"/>`; };
  const medal = (i) => {
    const m = i >> 1, c = METAL[m][2];
    return `<path d="M26 4h17l10 30-15 8z" fill="#1AA483"/><path d="M70 4H53L43 34l15 8z" fill="#0D8C5C"/>
      <circle cx="48" cy="60" r="32" fill="url(#md${m})"/><circle cx="48" cy="60" r="25.500" fill="none" stroke="${c}" stroke-opacity=".5" stroke-width="1.500"/>
      <g transform="translate(30.600 38.500) scale(1.450)" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${SYM[0]}</g>
      <g fill="${c}">${i % 2 ? spark(41.5, 78, 5) + spark(54.5, 78, 5) : spark(48, 78, 5.5)}</g>`;
  };

  const lg = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${lg('fg', '#FFCB3D', '#F79A1E')}${lg('sky0', '#D8F1F7', '#F2FBF3')}${lg('sky1', '#FFE7BD', '#FFF8E6')}
    ${STAR.map((c, i) => `<linearGradient id="st${i}" gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="76" y2="86"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`).join('')}
    ${METAL.map((c, i) => lg(`md${i}`, c[0], c[1])).join('')}<clipPath id="cut"><circle cx="48" cy="48" r="42.500"/></clipPath></defs></svg>`;
  const DRAW = { star, tree, medal };

  /* =================== ডেমো ডেটা =================== */
  const GOAL = 5;
  const PRESET = {
    start: { total: 0, streak: 0, week: null, dates: [] },
    mid: { total: 295, streak: 1, week: [5, 5, 0, 5], dates: ['১০ অক্টোবর', '২০ অক্টোবর', '১৩ নভেম্বর'] },
    all: { total: 3525, streak: 1, week: [5, 5, 0, 5], dates: ['২ জানুয়ারি ২০২৫', '১২ জানুয়ারি ২০২৫', '২ ফেব্রুয়ারি ২০২৫', '৪ মার্চ ২০২৫', '৫ মে ২০২৫', '২৫ জুলাই ২০২৫', '১০ ফেব্রুয়ারি ২০২৬', '৯ ডিসেম্বর ২০২৬'] },
  };
  const DAYS = ['শনি, ১২', 'রবি, ১৩', 'সোম, ১৪', 'মঙ্গল, ১৫', 'বুধ, ১৬'];
  const S = { preset: 'mid', done: false, names: 'reader', style: 'star' };
  let opt;

  const total = () => PRESET[S.preset].total + (S.done ? GOAL : 0);
  const got = (i) => total() >= STEPS[i];
  const level = () => STEPS.filter((p) => total() >= p).length - 1; // -1 = এখনো কোনো ব্যাজ নেই
  const name = (i) => NAMES[S.names][i];
  const icon = (i, size, force) => `<span class="bg ${got(i) || force ? '' : 'lock'}" style="width:${size}px;height:${size}px"><svg viewBox="0 0 96 96" aria-hidden="true">${DRAW[S.style](i)}</svg></span>`;
  const left = (i) => STEPS[i] - total();
  const next = () => { const i = level() + 1; return i < 8 ? i : -1; };
  const part = () => { const i = next(); if (i < 0) return 100; const a = i ? STEPS[i - 1] : 0; return Math.round((total() - a) / (STEPS[i] - a) * 100); };
  const bar = (p = part()) => `<span class="bar"><i style="width:${p}%"></i></span>`;
  const nextText = () => { const i = next(); if (i < 0) return 'সব ব্যাজ পেয়ে গেছেন'; return i === 0 ? 'আজকের লক্ষ্য পূরণ করলেই প্রথম ব্যাজ' : `আর ${N(left(i))} পয়েন্টে "${name(i)}"`; };
  const weekSum = () => (PRESET[S.preset].week || []).reduce((a, b) => a + b, 0) + (S.done ? GOAL : 0);

  /* =================== স্ক্রিন =================== */
  const flame = (w, on) => `<svg class="${on ? '' : 'off'}" width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true"><path fill="url(#fg)" d="M12.4 1.5C13 5.4 17.6 7.6 19 12.2 20.7 17.6 17 22.5 12 22.5 7 22.5 3.5 18.5 4.8 13.2 5.4 10.8 6.9 9.4 7.6 7.2 8.7 8 9.3 9 9.6 10.2 11.2 8 12.3 5 12.4 1.5Z"/></svg>`;
  const page = (title, back, inner, action = '') => `<header class="appbar">${back ? `<button class="icon-btn" aria-label="পেছনে" data-go="${back}">${I.back}</button>` : '<span style="width:8px"></span>'}<h1>${title}</h1>${action}</header><div class="body"><div class="scroll">${inner}</div></div>`;

  function planner() {
    const p = PRESET[S.preset], lit = p.week ? [1, 1, ...p.week, S.done ? 1 : 0] : [0, 0, 0, 0, 0, 0, S.done ? 1 : 0];
    const days = ['বৃহ', 'শুক্র', 'শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ'].map((d, i) => `<span class="${i === 6 ? 't' : ''}"><span class="w">${flame(20, lit[i])}</span>${d}</span>`).join('');
    const read = S.done ? GOAL : GOAL - 1;
    return page('হাদিস পড়ার প্ল্যান', '', `
      <div class="sum">${flame(40, S.done)}<span class="n"><b>${N(p.streak + (S.done ? 1 : 0))} দিন</b><small>স্ট্রিক</small></span><span class="week">${days}</span></div>
      ${opt.card()}
      <div class="lab">আজকের লক্ষ্য</div>
      <button class="cc" data-read aria-label="আজকের লক্ষ্যের বাকি হাদিস পড়ুন"><span class="r"><span class="t"><b>দৈনিক লক্ষ্য</b><small>${S.done ? 'আজকের লক্ষ্য পূরণ হয়েছে' : `দিনে ${N(GOAL)}টা হাদিস · আর ${N(1)}টা বাকি`}</small></span><span class="now ${S.done ? 'ok' : ''}">আজ ${N(read)}/${N(GOAL)}</span></span><span class="r">${bar(read / GOAL * 100)}</span></button>`);
  }

  function badges() {
    const p = PRESET[S.preset], lv = level();
    const past = (p.week || []).map((v, i) => `<div class="${v ? '' : 'no'}"><span class="d">${DAYS[i]}</span><span class="x">${v ? 'লক্ষ্য পূরণ' : 'লক্ষ্য পূরণ হয়নি'}</span><span class="p">${v ? `+${N(v)}` : N(0)}</span></div>`).join('');
    return page('পয়েন্ট আর ব্যাজ', 'planner', `
      <div class="top">${icon(Math.max(lv, 0), 78)}<span class="t"><b>${N(total())} <em>পয়েন্ট</em></b><small>${nextText()}</small>${bar()}</span></div>
      <div class="lab">ব্যাজ ${N(lv + 1)}/${N(8)}</div>
      ${opt.list()}
      <div class="lab">এই সপ্তাহের পয়েন্ট</div>
      <div class="tbl">${past}<div class="${S.done ? '' : 'no'}"><span class="d">${DAYS[4]}</span><span class="x">${S.done ? 'লক্ষ্য পূরণ' : 'আজ আরও ১টা হাদিস বাকি'}</span><span class="p">${S.done ? `+${N(GOAL)}` : '–'}</span></div><div><span class="x">মোট</span><span class="p">${N(weekSum())}</span></div></div>`,
      `<button class="icon-btn" aria-label="যেভাবে পয়েন্ট আসে" data-open="sheet-how">${I.info}</button>`);
  }

  const R = { planner, badges };
  function paint() {
    Object.keys(R).forEach((id) => { const el = document.querySelector(`.screen[data-screen="${id}"]`), y = el.querySelector('.scroll')?.scrollTop || 0; el.innerHTML = R[id](); el.querySelector('.scroll').scrollTop = y; });
    ['start', 'mid', 'all'].forEach((k) => document.getElementById(`p-${k}`)?.setAttribute('aria-pressed', String(S.preset === k)));
    ['reader', 'tree'].forEach((k) => document.getElementById(`n-${k}`)?.setAttribute('aria-pressed', String(S.names === k)));
  }

  /* =================== ব্যাজের শিট আর পপআপ =================== */
  function detail(i) {
    const date = PRESET[S.preset].dates[i] || 'আজ', days = Math.ceil(left(i) / GOAL);
    document.getElementById('det').innerHTML = `${icon(i, 132)}<h3>${name(i)}</h3>` + (got(i)
      ? `<p>${N(STEPS[i])} পয়েন্টের ব্যাজ</p><p>পেয়েছেন: ${date}</p>`
      : `<p>${N(STEPS[i])} পয়েন্ট হলে পাবেন</p>${bar(total() / STEPS[i] * 100)}<p>আর ${N(left(i))} পয়েন্ট বাকি। দিনে ${N(GOAL)}টা হাদিসের লক্ষ্যে প্রায় ${N(days)} দিন।</p>`);
    Kit.open('sheet-badge');
  }
  function read() {
    if (S.done) return Kit.snack('আজকের লক্ষ্য পূরণ হয়ে গেছে');
    const before = level();
    S.done = true; paint();
    const now = level();
    if (now > before) {
      document.getElementById('win-in').innerHTML = `${icon(now, 150)}<small>নতুন ব্যাজ পেয়েছেন</small><h2>${name(now)}</h2><p>আপনার মোট ${N(total())} পয়েন্ট হয়েছে।</p>`;
      Kit.open('dlg-win');
    } else Kit.snack(`আজকের লক্ষ্য পূরণ হয়েছে। +${N(GOAL)} পয়েন্ট`);
  }

  /* =================== শুরু =================== */
  function run(o) {
    opt = o; S.style = o.style; S.names = o.names || 'reader';
    document.body.insertAdjacentHTML('afterbegin', `${DEFS}<main class="kit-stage"><div class="phone"><div class="viewport">
      <section class="screen" data-screen="planner"></section><section class="screen" data-screen="badges"></section>
      <div class="sheet" id="sheet-badge" role="dialog" aria-label="ব্যাজ"><div class="sheet-head"><h2></h2><button class="icon-btn" data-close aria-label="বন্ধ করুন">${I.close}</button></div><div class="sheet-body"><div class="det" id="det"></div></div></div>
      <div class="sheet" id="sheet-how" role="dialog" aria-label="যেভাবে পয়েন্ট আসে"><div class="sheet-head"><h2>যেভাবে পয়েন্ট আসে</h2><button class="icon-btn" data-close aria-label="বন্ধ করুন">${I.close}</button></div><div class="sheet-body">
        <div class="rule"><b>দিনের লক্ষ্য পূরণ</b><span>যত হাদিসের লক্ষ্য, তত পয়েন্ট। দিনে সর্বোচ্চ ${N(10)}।</span></div>
        <div class="rule"><b>ব্যাজ</b><span>মোট পয়েন্ট একটা ধাপে পৌঁছালে নতুন ব্যাজ পাবেন। পাওয়া ব্যাজ আর যাবে না।</span></div>
        <div class="rule"><b>কে দেখবে</b><span>পয়েন্ট আর ব্যাজ শুধু আপনিই দেখবেন।</span></div></div></div>
      <div class="dialog win" id="dlg-win" role="dialog" aria-label="নতুন ব্যাজ"><button class="icon-btn x-btn" data-close aria-label="বন্ধ করুন">${I.close}</button><div class="win" id="win-in" style="padding:0"></div><button class="btn block" data-go="badges">সব ব্যাজ দেখুন</button></div>
    </div></div></main>`);
    paint();
    document.addEventListener('click', (e) => {
      const q = (s) => e.target.closest(s); let t;
      if ((t = q('[data-b]'))) detail(+t.dataset.b);
      if (q('[data-read]') || q('#do-read')) read();
      if ((t = q('#p-start,#p-mid,#p-all'))) { S.preset = t.id.slice(2); S.done = false; Kit.closeAll(); paint(); }
      if ((t = q('#n-reader,#n-tree'))) { S.names = t.id.slice(2); Kit.closeAll(); paint(); }
    });
    const chip = (id, label) => `<button class="kit-chip" type="button" id="${id}" aria-pressed="false">${label}</button>`;
    Kit.init({ demo: o.demo, name: o.name, screens: [{ id: 'planner', label: 'পরিকল্পনা' }, { id: 'badges', label: 'পয়েন্ট আর ব্যাজ' }],
      extra: `${o.pickNames ? chip('n-tree', 'গাছের নাম') + chip('n-reader', 'পাঠকের নাম') : ''}${chip('p-start', 'নতুন ইউজার')}${chip('p-mid', 'মাঝপথে')}${chip('p-all', 'সব ব্যাজ')}<button class="kit-chip" type="button" id="do-read">আজকের লক্ষ্য পূরণ করুন</button>` });
    paint();
  }
  return { run, S, N, I, STEPS, name, icon, got, left, level, next, nextText, total, weekSum, bar, GOAL };
})();
