(() => {
  'use strict';

  /* ================= 常量 ================= */
  const LS_KEY = 'tidyMonster.v1';

  const ZONES = [
    { id: 'bed', name: '床铺', emoji: '🛏️' },
    { id: 'desk', name: '书桌', emoji: '📚' },
    { id: 'floor', name: '地板', emoji: '🧺' },
    { id: 'toys', name: '玩具角', emoji: '🧸' },
    { id: 'bag', name: '书包', emoji: '🎒' },
    { id: 'wardrobe', name: '衣柜', emoji: '👕' },
  ];
  const ZONE_MAP = Object.fromEntries(ZONES.map(z => [z.id, z]));

  const FURNITURE = [
    { id: 'f1', zone: 'bed', name: '云朵抱枕', icon: '☁️' },
    { id: 'f2', zone: 'bed', name: '星空夜灯', icon: '🌙' },
    { id: 'f3', zone: 'bed', name: '小熊玩偶', icon: '🧸' },
    { id: 'f4', zone: 'desk', name: '护眼小台灯', icon: '💡' },
    { id: 'f5', zone: 'desk', name: '绿植盆栽', icon: '🪴' },
    { id: 'f6', zone: 'desk', name: '照片相框', icon: '🖼️' },
    { id: 'f7', zone: 'desk', name: '卡通笔筒', icon: '🖊️' },
    { id: 'f8', zone: 'floor', name: '圆形地毯', icon: '🟠' },
    { id: 'f9', zone: 'floor', name: '小扫把', icon: '🧹' },
    { id: 'f10', zone: 'floor', name: '毛绒地垫', icon: '🐾' },
    { id: 'f11', zone: 'toys', name: '积木城堡', icon: '🧱' },
    { id: 'f12', zone: 'toys', name: '遥控小车', icon: '🚗' },
    { id: 'f13', zone: 'toys', name: '恐龙玩偶', icon: '🦖' },
    { id: 'f14', zone: 'toys', name: '拼图', icon: '🧩' },
    { id: 'f15', zone: 'bag', name: '卡通铅笔', icon: '✏️' },
    { id: 'f16', zone: 'bag', name: '新笔记本', icon: '📒' },
    { id: 'f17', zone: 'bag', name: '小挂件', icon: '🔑' },
    { id: 'f18', zone: 'wardrobe', name: '彩虹衣架', icon: '👕' },
    { id: 'f19', zone: 'wardrobe', name: '收纳盒', icon: '📦' },
    { id: 'f20', zone: 'wardrobe', name: '小镜子', icon: '🪞' },
  ];

  const DEFAULT_CHORES = [
    { id: 'c1', zone: 'bed', name: '叠好被子，铺平床单', stars: 1, active: true },
    { id: 'c2', zone: 'desk', name: '书本文具放回原位', stars: 1, active: true },
    { id: 'c3', zone: 'desk', name: '把桌面擦干净', stars: 1, active: false },
    { id: 'c4', zone: 'floor', name: '地上的东西都归位', stars: 1, active: true },
    { id: 'c5', zone: 'floor', name: '脏衣服放进洗衣篮', stars: 1, active: true },
    { id: 'c6', zone: 'toys', name: '玩具收进收纳箱', stars: 1, active: true },
    { id: 'c7', zone: 'bag', name: '书包整理好，装好明天的书', stars: 1, active: true },
    { id: 'c8', zone: 'wardrobe', name: '衣服挂好、叠整齐', stars: 1, active: false },
  ];

  const DEFAULT_REWARDS = [
    { id: 'r1', name: '30 分钟游戏时间', cost: 15 },
    { id: 'r2', name: '周末点一道菜', cost: 25 },
    { id: 'r3', name: '买一个小玩具', cost: 60 },
  ];

  const LEVELS = [
    { need: 0, name: '灰灰球' },
    { need: 10, name: '长耳朵' },
    { need: 30, name: '暖围巾' },
    { need: 60, name: '星星王' },
  ];

  const MOOD_LINES = {
    happy: ['房间亮晶晶，我可以在里面打滚啦！', '今天的你超棒的！', '哇，好干净，我闻到了太阳的味道～', '团团开心到转圈圈！'],
    ok: ['还差一点点就干净啦！', '继续加油，团团给你打气！', '收拾一下，晚上就能舒服睡觉咯。'],
    sad: ['咦，地上又长东西了……', '团团快被乱乱的东西埋住了…', '我们先收拾一小块，好不好？'],
  };
  const DONE_LINES = ['干净了一点！', '这下舒服多了～', '厉害！继续！', '团团给你点赞 👍', '整整齐齐真好看！'];

  /* ================= 工具 ================= */
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const escapeHtml = str => String(str).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);

  function dayKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  function yesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return dayKey(d);
  }
  function fmtTime(ts) {
    const d = new Date(ts);
    const md = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    return `${md} ${hm}`;
  }

  /* ================= 状态 ================= */
  function defaultState() {
    return {
      v: 1,
      setup: false,
      kid: '',
      pin: '',
      stars: 0,
      totalDone: 0,
      streak: 0,
      lastFull: '',
      day: dayKey(),
      doneToday: [],
      chestOpened: false,
      mess: { bed: 2, desk: 2, floor: 2, toys: 2, bag: 2, wardrobe: 2 },
      chores: DEFAULT_CHORES.map(c => ({ ...c })),
      rewards: DEFAULT_REWARDS.map(r => ({ ...r })),
      collection: [],
      history: [],
      redemptions: [],
      sound: true,
    };
  }

  function normalize(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    const s = { ...base, ...raw };
    s.mess = { ...base.mess, ...(raw.mess || {}) };
    s.chores = Array.isArray(raw.chores) && raw.chores.length
      ? raw.chores.filter(c => c && c.id && c.zone).map(c => ({
          id: String(c.id), zone: c.zone, name: String(c.name || '家务'),
          stars: Math.min(3, Math.max(1, Number(c.stars) || 1)), active: !!c.active,
        }))
      : base.chores;
    s.rewards = Array.isArray(raw.rewards)
      ? raw.rewards.filter(r => r && r.id && r.name).map(r => ({
          id: String(r.id), name: String(r.name), cost: Math.max(1, Number(r.cost) || 1),
        }))
      : base.rewards;
    s.doneToday = Array.isArray(raw.doneToday) ? raw.doneToday.map(String) : [];
    s.collection = Array.isArray(raw.collection) ? raw.collection.map(String).filter(id => FURNITURE.some(f => f.id === id)) : [];
    s.history = Array.isArray(raw.history) ? raw.history.filter(h => h && h.t).slice(0, 200) : [];
    s.redemptions = Array.isArray(raw.redemptions) ? raw.redemptions.filter(r => r && r.t).slice(0, 100) : [];
    s.stars = Math.max(0, Number(raw.stars) || 0);
    s.totalDone = Math.max(0, Number(raw.totalDone) || 0);
    s.streak = Math.max(0, Number(raw.streak) || 0);
    s.sound = raw.sound !== false;
    if (s.setup && !/^\d{4}$/.test(String(s.pin || ''))) s.setup = false;
    return s;
  }

  function load() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { raw = null; }
    const state = normalize(raw);
    return state;
  }
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) { /* 存储已满或隐私模式 */ }
  }

  let s = load();

  function rollover() {
    const today = dayKey();
    if (s.day === today) return false;
    const prevDone = new Set(s.doneToday);
    const prevDay = s.day;
    ZONES.forEach(z => {
      const zoneChores = s.chores.filter(c => c.active && c.zone === z.id);
      if (!zoneChores.length) return;
      if (zoneChores.some(c => !prevDone.has(c.id))) {
        s.mess[z.id] = Math.min(3, (s.mess[z.id] ?? 2) + 1);
      }
    });
    if (s.lastFull !== prevDay) s.streak = 0;
    s.day = today;
    s.doneToday = [];
    s.chestOpened = false;
    save();
    return true;
  }

  /* ================= 音效 ================= */
  let actx = null;
  function ac() {
    if (!s.sound) return null;
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { actx = new AC(); } catch (e) { return null; }
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function tone(freq, dur = 0.12, type = 'sine', delay = 0, vol = 0.05) {
    const c = ac();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  }
  const sfx = {
    tap: () => tone(660, 0.05, 'triangle', 0, 0.035),
    success: () => { tone(523, 0.12); tone(659, 0.12, 'sine', 0.1); tone(784, 0.18, 'sine', 0.2); },
    coin: () => { tone(880, 0.07, 'square', 0, 0.025); tone(1320, 0.11, 'square', 0.07, 0.025); },
    error: () => tone(170, 0.18, 'sawtooth', 0, 0.035),
    chest: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.15, 'triangle', i * 0.09, 0.045)); },
  };

  /* ================= 宠物 ================= */
  function petLevel() {
    let lv = 0;
    LEVELS.forEach((l, i) => { if (s.totalDone >= l.need) lv = i; });
    return lv;
  }
  function moodNow() {
    const active = s.chores.filter(c => c.active);
    if (!active.length) return 'happy';
    const done = active.filter(c => s.doneToday.includes(c.id)).length;
    const r = done / active.length;
    return r >= 0.999 ? 'happy' : r >= 0.5 ? 'ok' : 'sad';
  }
  function petHTML(level, mood, uid = 'p') {
    const u = uid;
    const sparkle = 'M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z';
    return `<svg class="pet lvl-${level} mood-${mood}" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="${u}-fur" gradientUnits="userSpaceOnUse" cx="42" cy="30" r="88">
          <stop offset="0" stop-color="#F8F4FF"/><stop offset=".38" stop-color="#DDD3FC"/>
          <stop offset=".72" stop-color="#B4A5F1"/><stop offset="1" stop-color="#917FE2"/>
        </radialGradient>
        <radialGradient id="${u}-shade" gradientUnits="userSpaceOnUse" cx="60" cy="96" r="44">
          <stop offset="0" stop-color="#5C46A8" stop-opacity=".26"/><stop offset=".6" stop-color="#5C46A8" stop-opacity=".08"/>
          <stop offset="1" stop-color="#5C46A8" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="${u}-belly" cx=".5" cy=".4" r=".7">
          <stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EFE8FF"/>
        </radialGradient>
        <radialGradient id="${u}-cheek" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="#FFA9BE" stop-opacity=".95"/><stop offset="1" stop-color="#FFA9BE" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${u}-iris" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#6A5895"/><stop offset="1" stop-color="#33264F"/>
        </linearGradient>
        <linearGradient id="${u}-earin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FFD0DC"/><stop offset="1" stop-color="#F79DB4"/>
        </linearGradient>
        <linearGradient id="${u}-scarf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FFA173"/><stop offset="1" stop-color="#EE6A3B"/>
        </linearGradient>
        <linearGradient id="${u}-crown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FFF3BC"/><stop offset=".55" stop-color="#FFD25C"/><stop offset="1" stop-color="#E7AB33"/>
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="110" rx="29" ry="4" fill="#B3A5DC" opacity=".32"/>
      <g class="bob">
        <g class="ear ear-l">
          <ellipse cx="44" cy="24" rx="9.5" ry="17" fill="url(#${u}-fur)"/>
          <ellipse cx="44" cy="25" rx="4.6" ry="10.5" fill="url(#${u}-earin)"/>
        </g>
        <g class="ear ear-r">
          <ellipse cx="76" cy="24" rx="9.5" ry="17" fill="url(#${u}-fur)"/>
          <ellipse cx="76" cy="25" rx="4.6" ry="10.5" fill="url(#${u}-earin)"/>
        </g>
        <g class="fur" fill="url(#${u}-fur)">
          <circle cx="60" cy="28" r="16"/><circle cx="44" cy="32" r="13"/><circle cx="76" cy="32" r="13"/>
          <circle cx="31" cy="46" r="14"/><circle cx="89" cy="46" r="14"/>
          <circle cx="26" cy="63" r="13"/><circle cx="94" cy="63" r="13"/>
          <circle cx="29" cy="78" r="13"/><circle cx="91" cy="78" r="13"/>
          <circle cx="40" cy="88" r="13"/><circle cx="80" cy="88" r="13"/><circle cx="60" cy="90" r="14"/>
          <ellipse cx="60" cy="64" rx="34" ry="33"/>
        </g>
        <ellipse cx="60" cy="72" rx="32" ry="30" fill="url(#${u}-shade)" opacity=".55"/>
        <ellipse class="foot foot-l" cx="45" cy="101" rx="11" ry="6.5" fill="#9C89E7"/>
        <ellipse class="foot foot-r" cx="75" cy="101" rx="11" ry="6.5" fill="#9C89E7"/>
        <ellipse cx="42" cy="100" rx="3.4" ry="1.6" fill="#DCD2FB" opacity=".8"/>
        <ellipse cx="72" cy="100" rx="3.4" ry="1.6" fill="#DCD2FB" opacity=".8"/>
        <g class="arm-wave">
          <path d="M95 68 C103 62 109 57 110 52" fill="none" stroke="#7E6CCB" stroke-opacity=".28" stroke-width="10.5" stroke-linecap="round"/>
          <path d="M95 68 C103 62 109 57 110 52" fill="none" stroke="url(#${u}-fur)" stroke-width="8" stroke-linecap="round"/>
          <circle cx="111" cy="49" r="6.2" fill="url(#${u}-fur)" stroke="#7E6CCB" stroke-opacity=".28" stroke-width="1.3"/>
          <circle cx="109" cy="46.6" r="1.8" fill="#EFE9FF" opacity=".85"/>
        </g>
        <ellipse cx="60" cy="80" rx="18" ry="11" fill="url(#${u}-belly)" opacity=".85"/>
        <g class="face">
          <g class="eyes">
            <ellipse cx="46" cy="57" rx="10" ry="11.5" fill="#fff"/>
            <ellipse cx="74" cy="57" rx="10" ry="11.5" fill="#fff"/>
            <ellipse cx="47.5" cy="59.5" rx="7" ry="8.2" fill="url(#${u}-iris)"/>
            <ellipse cx="75.5" cy="59.5" rx="7" ry="8.2" fill="url(#${u}-iris)"/>
            <circle cx="47.5" cy="60.5" r="3.4" fill="#241B3C"/>
            <circle cx="75.5" cy="60.5" r="3.4" fill="#241B3C"/>
            <circle cx="44.6" cy="55.6" r="3" fill="#fff"/>
            <circle cx="72.6" cy="55.6" r="3" fill="#fff"/>
            <circle cx="50.2" cy="63.4" r="1.3" fill="#fff" opacity=".85"/>
            <circle cx="78.2" cy="63.4" r="1.3" fill="#fff" opacity=".85"/>
          </g>
          <path class="brow brow-l" d="M37 43.5 Q43 40.5 49 43.5" fill="none" stroke="#8C7BCF" stroke-width="2.4" stroke-linecap="round"/>
          <path class="brow brow-r" d="M71 43.5 Q77 40.5 83 43.5" fill="none" stroke="#8C7BCF" stroke-width="2.4" stroke-linecap="round"/>
          <ellipse cx="33" cy="70" rx="8.5" ry="5" fill="url(#${u}-cheek)"/>
          <ellipse cx="87" cy="70" rx="8.5" ry="5" fill="url(#${u}-cheek)"/>
          <g class="m-happy">
            <path d="M52 72.5 C55.5 81.5 64.5 81.5 68 72.5 Z" fill="#5A4176"/>
            <ellipse cx="60" cy="77.4" rx="3.8" ry="2.2" fill="#FFA2B7"/>
            <path d="M54.6 73.2 L57 76.6 L58.6 73.6 Z" fill="#fff"/>
          </g>
          <path class="m-ok" d="M54 74.5 Q60 80.5 66 74.5" fill="none" stroke="#5A4176" stroke-width="3" stroke-linecap="round"/>
          <path class="m-sad" d="M54 79 Q60 73 66 79" fill="none" stroke="#5A4176" stroke-width="3" stroke-linecap="round"/>
          <path class="tear" d="M81 66 Q86 72 82.4 75 Q77.6 73.4 81 66 Z" fill="#93D2FF" opacity=".9"/>
        </g>
        <g class="scarf">
          <path d="M33 83 Q60 92.5 87 83 L87 91 Q60 100.5 33 91 Z" fill="url(#${u}-scarf)"/>
          <path d="M84 90 q11 3 9 14 q-2.5 4 -7 2.4 q.5 -8 -5.5 -11 z" fill="#E45E33"/>
          <path d="M39 87 Q60 95 81 87" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" stroke-dasharray="3 3.4" stroke-linecap="round"/>
        </g>
        <g class="sprout">
          <path d="M60 13 C57.5 8 60 3.5 64.5 5" fill="none" stroke="#7FCC87" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M64.5 5 q6.5 -1.5 6.5 -6.5 q-7.5 -.5 -6.5 6.5 z" fill="#92D99C"/>
          <path d="M60.8 8.4 q-6.5 -1.5 -6.5 -6.5 q7.5 -.5 6.5 6.5 z" fill="#6FBF7B"/>
        </g>
        <g class="crown">
          <path d="M44 17 L47 5 L54 11 L60 3 L66 11 L73 5 L76 17 Z" fill="url(#${u}-crown)" stroke="#DFA62E" stroke-width="1.2" stroke-linejoin="round"/>
          <rect x="43.5" y="14.5" width="33" height="4.5" rx="2.2" fill="#F2BE48"/>
          <circle cx="47" cy="5" r="2.2" fill="#FFF6D4"/>
          <circle cx="60" cy="3" r="2.6" fill="#FFF6D4"/>
          <circle cx="73" cy="5" r="2.2" fill="#FFF6D4"/>
        </g>
        <g class="sparkles">
          <g transform="translate(15 35) scale(1.05)"><path class="tw" d="${sparkle}" fill="#FFD66B"/></g>
          <g transform="translate(12 90) scale(.9)"><path class="tw" d="${sparkle}" fill="#FFB36B"/></g>
          <g transform="translate(101 94) scale(.95)"><path class="tw" d="${sparkle}" fill="#FFD66B"/></g>
        </g>
      </g>
    </svg>`;
  }
  function moodLine(mood) {
    const lines = MOOD_LINES[mood] || MOOD_LINES.ok;
    const dayNum = Math.floor(new Date(s.day + 'T00:00:00').getTime() / 86400000);
    return lines[dayNum % lines.length];
  }
  let sayUntil = 0;
  let sayTimer = null;
  function petSay(text, ms = 4000) {
    const el = $('#petBubble');
    if (!el) return;
    el.textContent = text;
    sayUntil = Date.now() + ms;
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => {
      const mood = moodNow();
      $('#petBubble').textContent = moodLine(mood);
      sayUntil = 0;
    }, ms);
  }

  /* ================= 渲染：头部 ================= */
  function renderHeader() {
    $('#starCount').textContent = s.stars;
    $('#streakCount').textContent = s.streak;
    $('#brandSub').textContent = s.kid ? `${s.kid}的房间越干净，团团越漂亮` : '房间越干净，团团越漂亮';
  }

  function pulseChip() {
    const chip = $('#starChip');
    chip.classList.remove('pulse');
    void chip.offsetWidth;
    chip.classList.add('pulse');
  }

  /* ================= 渲染：房间 ================= */
  function activeZones() {
    return ZONES.filter(z => s.chores.some(c => c.active && c.zone === z.id));
  }
  function cleanliness() {
    const zs = activeZones();
    if (!zs.length) return 100;
    const avg = zs.reduce((sum, z) => sum + (s.mess[z.id] ?? 0), 0) / (zs.length * 3);
    return Math.round((1 - avg) * 100);
  }
  function renderRoom() {
    ZONES.forEach(z => {
      const m = s.mess[z.id] ?? 0;
      $$(`.zone-clutter[data-zone="${z.id}"]`).forEach(g => { g.dataset.mess = String(m); });
      $$(`.spark[data-zone="${z.id}"]`).forEach(g => g.classList.toggle('show', m === 0));
    });
    $('#cleanBadge').textContent = `✨ 整洁度 ${cleanliness()}%`;
    const lv = petLevel();
    const mood = moodNow();
    $('#roomPet').innerHTML = petHTML(lv, mood, 'room');
  }

  /* ================= 渲染：小屋 ================= */
  function activeChores() {
    return s.chores.filter(c => c.active);
  }
  function doneCount() {
    const ids = new Set(s.doneToday);
    return activeChores().filter(c => ids.has(c.id)).length;
  }
  function isAllDone() {
    const list = activeChores();
    return list.length > 0 && list.every(c => s.doneToday.includes(c.id));
  }

  function renderHome() {
    const lv = petLevel();
    const mood = moodNow();
    $('#mainPet').innerHTML = petHTML(lv, mood, 'main');
    $('#petMood').textContent = `心情：${mood === 'happy' ? '超开心' : mood === 'ok' ? '还不错' : '有点失落'}`;
    $('#petLevelTxt').textContent = `团团 · ${LEVELS[lv].name}`;
    if (Date.now() >= sayUntil) {
      $('#petBubble').textContent = moodLine(mood);
    }

    const list = activeChores();
    const done = doneCount();
    const total = list.length;
    $('#todayCount').textContent = `${done} / ${total}`;
    $('#todayBar').style.width = total ? `${Math.round(done / total * 100)}%` : '0%';
    const remaining = total - done;
    $('#todayHint').textContent = total === 0
      ? '还没有开启家务，请家长去家长中心设置。'
      : remaining === 0
        ? '全部完成！团团开心得转圈圈～'
        : `还差 ${remaining} 项就全部完成，宝箱在等你！`;

    const chestBtn = $('#btnChest');
    chestBtn.classList.toggle('hidden', !(isAllDone() && !s.chestOpened));

    const wrap = $('#homeTodo');
    const pending = list.filter(c => !s.doneToday.includes(c.id));
    if (!pending.length) {
      wrap.innerHTML = `<div class="empty-note"><span class="big-emoji">🎉</span>今天全部收拾完啦！<br>去开宝箱，或者看看收藏吧。</div>`;
    } else {
      wrap.innerHTML = pending.slice(0, 4).map(c => `
        <div class="chore">
          <div class="chore-main"><b>${escapeHtml(c.name)}</b><span class="chore-stars">${ZONE_MAP[c.zone] ? ZONE_MAP[c.zone].name + ' · ' : ''}+${c.stars}⭐</span></div>
          <button class="btn small primary" data-complete="${c.id}">完成</button>
        </div>`).join('');
    }
  }

  /* ================= 渲染：任务 ================= */
  function zoneStateText(m) {
    return m === 0 ? '很干净 ✨' : m === 1 ? '有点乱' : m === 2 ? '挺乱的' : '乱成一团';
  }
  function renderTasks() {
    const ids = new Set(s.doneToday);
    const wrap = $('#taskGroups');
    wrap.innerHTML = '';
    ZONES.forEach(z => {
      const chores = s.chores.filter(c => c.active && c.zone === z.id);
      if (!chores.length) return;
      const done = chores.filter(c => ids.has(c.id)).length;
      const mess = s.mess[z.id] ?? 0;
      const group = document.createElement('div');
      group.className = 'card task-group';
      group.dataset.zone = z.id;
      group.innerHTML = `
        <div class="tg-head">
          <span class="tg-emoji">${z.emoji}</span>
          <div><b>${z.name}</b><div class="sub">${zoneStateText(mess)} · 完成 ${done}/${chores.length}</div></div>
          <span class="tg-clean ${mess === 0 ? 'ok' : ''}">${mess === 0 ? '✓' : '!'}</span>
        </div>
        <div class="tg-list">
          ${chores.map(c => {
            const isDone = ids.has(c.id);
            return `<div class="chore ${isDone ? 'done' : ''}">
              <div class="chore-main"><b>${escapeHtml(c.name)}</b><span class="chore-stars">+${c.stars}⭐</span></div>
              ${isDone
                ? '<span class="done-badge">已完成</span>'
                : `<button class="btn small primary" data-complete="${c.id}">完成</button>`}
            </div>`;
          }).join('')}
        </div>`;
      wrap.appendChild(group);
    });
    const total = activeChores().length;
    const sub = $('#tasksSub');
    if (sub) sub.textContent = `完成 ${doneCount()} / ${total}`;
    if (!wrap.children.length) {
      wrap.innerHTML = `<div class="empty-note"><span class="big-emoji">🛠️</span>还没有开启家务。<br>请家长在家长中心里勾选。</div>`;
    }
  }

  /* ================= 渲染：收藏 ================= */
  function renderCollection() {
    const lv = petLevel();
    const mood = moodNow();
    $('#collPet').innerHTML = petHTML(lv, mood, 'coll');
    $('#collPetName').textContent = s.kid ? `${s.kid}的团团` : '团团';
    $('#collPetLevel').textContent = `${LEVELS[lv].name} Lv.${lv + 1}`;
    const next = LEVELS[lv + 1];
    let pct = 100;
    if (next) {
      pct = Math.round((s.totalDone - LEVELS[lv].need) / (next.need - LEVELS[lv].need) * 100);
      $('#petNext').textContent = `再完成 ${Math.max(0, next.need - s.totalDone)} 件事，就会进化成「${next.name}」`;
    } else {
      $('#petNext').textContent = '已经进化到最高级啦！团团为你骄傲！';
    }
    $('#petBar').style.width = `${Math.min(100, pct)}%`;

    $('#collCount').textContent = `${s.collection.length} / ${FURNITURE.length}`;
    const owned = new Set(s.collection);
    $('#collGrid').innerHTML = FURNITURE.map(f => {
      const has = owned.has(f.id);
      return `<div class="coll-item ${has ? '' : 'locked'}">
        <div class="ico">${has ? f.icon : '❔'}</div>
        <div class="nm">${has ? escapeHtml(f.name) : '？'}</div>
        <div class="zn">${ZONE_MAP[f.zone] ? ZONE_MAP[f.zone].name : ''}</div>
      </div>`;
    }).join('');
  }

  /* ================= 渲染：奖励 ================= */
  function renderRewards() {
    $('#rewardStars').textContent = s.stars;
    const list = $('#rewardList');
    if (!s.rewards.length) {
      list.innerHTML = '<div class="list-empty">家长还没有设置奖励。</div>';
    } else {
      list.innerHTML = s.rewards.map(r => `
        <div class="reward-item">
          <div class="rname">${escapeHtml(r.name)}</div>
          <div class="rcost">${r.cost} ⭐</div>
          <button class="btn small primary" data-redeem="${r.id}" ${s.stars < r.cost ? 'disabled' : ''}>兑换</button>
        </div>`).join('');
    }
    const hist = $('#redeemHistory');
    if (!s.redemptions.length) {
      hist.innerHTML = '<div class="list-empty">还没有兑换记录。收拾房间赚星星吧！</div>';
    } else {
      hist.innerHTML = s.redemptions.slice(0, 20).map(r => `
        <div class="list-row">
          <div>${escapeHtml(r.name)}<div class="muted">${fmtTime(r.t)} · ${r.cost} ⭐</div></div>
          <span class="badge-pending" style="${r.status === 'given' ? 'background:#E6F7E8;color:#3E8E4A' : ''}">${r.status === 'given' ? '已发放 ✓' : '等家长发放'}</span>
        </div>`).join('');
    }
  }

  function renderAll() {
    renderHeader();
    renderRoom();
    renderHome();
    renderTasks();
    renderCollection();
    renderRewards();
    if (!$('#settingsSheet').hidden) renderSettings();
  }

  /* ================= 标签页 ================= */
  function switchTab(name) {
    $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    $$('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ================= 完成任务的流程 ================= */
  let modalQueue = [];
  let runningModal = false;
  function queueModal(showFn) {
    modalQueue.push(showFn);
    if (!runningModal && $('#eventModal').hidden && $('#pinModal').hidden) runQueue();
  }
  function runQueue() {
    if (runningModal) return;
    const fn = modalQueue.shift();
    if (!fn) { runningModal = false; return; }
    runningModal = true;
    fn(() => {
      runningModal = false;
      if (modalQueue.length) setTimeout(runQueue, 220);
    });
  }
  function closeEventModal() {
    $('#eventModal').hidden = true;
    $('#eventCard').innerHTML = '';
  }

  function showDrop(f, done) {
    $('#eventCard').innerHTML = `
      <div class="modal-ico">${f.icon}</div>
      <div class="modal-title">发现新家具！</div>
      <div class="modal-text">「${escapeHtml(f.name)}」<br>已经放进你的收藏里啦</div>
      <button class="btn primary" id="eventClose">收下</button>`;
    $('#eventModal').hidden = false;
    confetti(18);
    sfx.coin();
    $('#eventClose').onclick = () => { closeEventModal(); done(); };
  }

  function showChest(done) {
    s.chestOpened = true;
    let f = null;
    let n = 0;
    const pool = FURNITURE.filter(item => !s.collection.includes(item.id));
    if (pool.length && Math.random() < 0.5) {
      f = pick(pool);
      s.collection.push(f.id);
    } else {
      n = randInt(3, 8);
      s.stars += n;
    }
    save();
    renderAll();
    $('#eventCard').innerHTML = `
      <div class="modal-ico">${f ? f.icon : '🎁'}</div>
      <div class="modal-title">${f ? '宝箱里是新家具！' : '宝箱打开啦！'}</div>
      <div class="modal-text">${f ? `「${escapeHtml(f.name)}」已放进收藏` : `获得 <b>${n} ⭐</b> 星星`}</div>
      <button class="btn primary" id="eventClose">太棒了</button>`;
    $('#eventModal').hidden = false;
    confetti(36);
    sfx.chest();
    $('#eventClose').onclick = () => { closeEventModal(); done(); };
  }

  function handleComplete(btn) {
    const id = btn.dataset.complete;
    const c = s.chores.find(x => x.id === id);
    if (!c) return;
    sfx.tap();
    openPin({
      title: '家长确认',
      desc: `「${c.name}」真的做好了吗？请家长输入密码。`,
      onOk: () => completeChore(c.id, btn),
    });
  }

  function completeChore(id, originEl) {
    const c = s.chores.find(x => x.id === id);
    if (!c || !c.active) return;
    if (s.doneToday.includes(c.id)) { toast('这项已经完成啦'); return; }

    s.doneToday.push(c.id);
    s.stars += c.stars;
    s.totalDone += 1;
    const pendingInZone = s.chores.filter(x => x.active && x.zone === c.zone && !s.doneToday.includes(x.id)).length;
    s.mess[c.zone] = Math.min(s.mess[c.zone] ?? 1, pendingInZone);
    s.history.unshift({ t: Date.now(), id: c.id, name: c.name, stars: c.stars });
    if (s.history.length > 200) s.history.length = 200;
    save();

    if (originEl) starFly(originEl);
    sfx.success();
    toast(`+${c.stars} ⭐ 完成「${c.name}」`);
    petSay(pick(DONE_LINES), 3800);

    const queue = [];

    const pool = FURNITURE.filter(item => !s.collection.includes(item.id));
    if (pool.length) {
      if (Math.random() < 0.3) {
        const f = pick(pool);
        s.collection.push(f.id);
        save();
        queue.push(done => showDrop(f, done));
      }
    } else {
      s.stars += 1;
      save();
      toast('收藏已经集齐，额外 +1 ⭐');
    }

    if (isAllDone() && s.lastFull !== dayKey()) {
      s.streak = s.lastFull === yesterdayKey() ? s.streak + 1 : 1;
      s.lastFull = dayKey();
      s.stars += 2;
      save();
      toast('今天全部完成！额外 +2 ⭐');
      if (!s.chestOpened) queue.push(done => showChest(done));
      confetti(26);
    }

    renderAll();
    if (queue.length) queue.forEach(fn => queueModal(fn));
    else if (isAllDone() && !s.chestOpened) {
      queueModal(done => showChest(done));
    }
  }

  /* ================= 星星飞行动画 ================= */
  function starFly(fromEl) {
    if (!fromEl) return;
    const f = fromEl.getBoundingClientRect();
    const t = $('#starChip').getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'fly-star';
    el.textContent = '⭐';
    el.style.left = `${f.left + f.width / 2 - 10}px`;
    el.style.top = `${f.top + f.height / 2 - 12}px`;
    $('#fxLayer').appendChild(el);
    const dx = t.left + t.width / 2 - (f.left + f.width / 2);
    const dy = t.top + t.height / 2 - (f.top + f.height / 2);
    const anim = el.animate([
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy - 60}px) scale(1.35)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.4)`, opacity: 0.3 },
    ], { duration: 680, easing: 'cubic-bezier(.3,.6,.4,1)' });
    anim.onfinish = () => { el.remove(); pulseChip(); };
  }

  function confetti(n = 26) {
    const layer = $('#fxLayer');
    const colors = ['#FF8A5B', '#FFC94D', '#4ECDC4', '#8E7EDD', '#FF9FB0', '#7BC96F'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('span');
      c.className = 'confetti';
      c.style.left = `${randInt(4, 96)}vw`;
      c.style.background = pick(colors);
      c.style.animationDelay = `${Math.random() * 0.25}s`;
      c.style.animationDuration = `${1.3 + Math.random() * 0.7}s`;
      c.style.transform = `rotate(${randInt(0, 180)}deg)`;
      layer.appendChild(c);
      setTimeout(() => c.remove(), 2400);
    }
  }

  /* ================= Toast ================= */
  function toast(text) {
    const wrap = $('#toastWrap');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 2400);
    while (wrap.children.length > 2) wrap.firstElementChild.remove();
  }

  /* ================= 密码组件 ================= */
  let pinState = null;

  function buildKeypad(pad) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
    pad.innerHTML = keys.map(k => k === ''
      ? '<button class="ghost" tabindex="-1" disabled></button>'
      : `<button data-key="${k}" aria-label="${k === '⌫' ? '删除' : k}">${k}</button>`).join('');
  }

  function updateDots(dotsEl, n) {
    if (!dotsEl) return;
    Array.from(dotsEl.children).forEach((dot, i) => dot.classList.toggle('on', i < n));
  }

  function openPin({ title, desc, onOk }) {
    pinState = { mode: 'verify', buf: '', onOk };
    $('#pinTitle').textContent = title;
    $('#pinDesc').textContent = desc;
    updateDots($('#pinDots'), 0);
    $('#pinModal').hidden = false;
  }

  function openSetPin() {
    pinState = { mode: 'set', stage: 0, first: '', buf: '' };
    $('#pinTitle').textContent = '设置家长密码';
    $('#pinDesc').textContent = '输入新的 4 位数字密码';
    updateDots($('#pinDots'), 0);
    $('#pinModal').hidden = false;
  }

  function closePin(cancelled) {
    const st = pinState;
    pinState = null;
    $('#pinModal').hidden = true;
    $('#pinDesc').textContent = '';
    updateDots($('#pinDots'), 0);
    if (st && !cancelled && st.mode === 'verify' && st.onOk) st.onOk();
  }

  function pinError() {
    sfx.error();
    const card = $('#pinModal .modal-card');
    card.classList.remove('modal-shake');
    void card.offsetWidth;
    card.classList.add('modal-shake');
  }

  function handlePinKey(k) {
    if (!pinState) return;
    if (k === '⌫') {
      pinState.buf = pinState.buf.slice(0, -1);
      sfx.tap();
      updateDots($('#pinDots'), pinState.buf.length);
      return;
    }
    if (!/^\d$/.test(k)) return;
    if (pinState.buf.length >= 4) return;
    pinState.buf += k;
    sfx.tap();
    updateDots($('#pinDots'), pinState.buf.length);
    if (pinState.buf.length === 4) {
      const entry = pinState.buf;
      setTimeout(() => {
        if (!pinState) return;
        if (pinState.mode === 'verify') {
          if (entry === s.pin) {
            sfx.coin();
            closePin(false);
          } else {
            pinError();
            pinState.buf = '';
            updateDots($('#pinDots'), 0);
            $('#pinDesc').textContent = '密码不对，再试一次。';
          }
        } else {
          if (pinState.stage === 0) {
            pinState.first = entry;
            pinState.stage = 1;
            pinState.buf = '';
            updateDots($('#pinDots'), 0);
            $('#pinTitle').textContent = '再输一次';
            $('#pinDesc').textContent = '请再输入一次新密码确认';
            sfx.tap();
          } else if (entry === pinState.first) {
            s.pin = entry;
            save();
            sfx.coin();
            closePin(true);
            toast('家长密码已设置');
          } else {
            pinError();
            pinState.stage = 0;
            pinState.first = '';
            pinState.buf = '';
            updateDots($('#pinDots'), 0);
            $('#pinTitle').textContent = '设置家长密码';
            $('#pinDesc').textContent = '两次密码不一样，请重新输入';
          }
        }
      }, 130);
    }
  }

  /* ================= 奖励兑换 ================= */
  function requestReward(id) {
    const r = s.rewards.find(x => x.id === id);
    if (!r) return;
    if (s.stars < r.cost) { toast('星星还不够，再收拾几件吧'); return; }
    sfx.tap();
    openPin({
      title: '兑换奖励',
      desc: `「${r.name}」需要 ${r.cost} ⭐，请家长确认。`,
      onOk: () => {
        if (s.stars < r.cost) { toast('星星不够了'); return; }
        s.stars -= r.cost;
        s.redemptions.unshift({ t: Date.now(), name: r.name, cost: r.cost, status: 'pending' });
        if (s.redemptions.length > 100) s.redemptions.length = 100;
        save();
        renderAll();
        sfx.coin();
        toast('已提交，等家长发放奖励');
        petSay('兑换成功！记得找家长领取哦～', 4500);
      },
    });
  }

  /* ================= 家长中心 ================= */
  function openSettings() {
    renderSettings();
    $('#settingsSheet').hidden = false;
  }

  function renderSettings() {
    // 家务设置
    $('#choreSettings').innerHTML = s.chores.map(c => `
      <div class="set-row">
        <input type="checkbox" data-chore-toggle="${c.id}" ${c.active ? 'checked' : ''} aria-label="开启 ${escapeHtml(c.name)}">
        <span class="sr-name">${escapeHtml(c.name)}<br><span class="sub small">${ZONE_MAP[c.zone] ? ZONE_MAP[c.zone].name : ''}</span></span>
        <select data-chore-stars="${c.id}" aria-label="星星数">
          <option value="1" ${c.stars === 1 ? 'selected' : ''}>1 ⭐</option>
          <option value="2" ${c.stars === 2 ? 'selected' : ''}>2 ⭐</option>
          <option value="3" ${c.stars === 3 ? 'selected' : ''}>3 ⭐</option>
        </select>
      </div>`).join('');

    // 现实奖励
    $('#rewardSettings').innerHTML = s.rewards.length
      ? s.rewards.map(r => `
        <div class="settings-row">
          <div>${escapeHtml(r.name)}<div class="muted">${r.cost} ⭐</div></div>
          <div class="actions"><button class="btn small danger" data-del-reward="${r.id}">删除</button></div>
        </div>`).join('')
      : '<div class="list-empty">还没有奖励，在下面添加吧。</div>';

    // 兑换申请
    const pending = s.redemptions.filter(r => r.status === 'pending');
    const given = s.redemptions.filter(r => r.status === 'given').slice(0, 10);
    const parts = [];
    if (pending.length) {
      parts.push(pending.map(r => `
        <div class="settings-row">
          <div>${escapeHtml(r.name)}<div class="muted">${fmtTime(r.t)} · ${r.cost} ⭐</div></div>
          <div class="actions"><button class="btn small primary" data-give="${r.t}">已发放</button></div>
        </div>`).join(''));
    } else {
      parts.push('<div class="list-empty">暂时没有待发放的兑换。</div>');
    }
    if (given.length) {
      parts.push(`<div class="sub small" style="margin-top:10px">最近已发放</div>` + given.map(r => `
        <div class="settings-row">
          <div>${escapeHtml(r.name)}<div class="muted">${fmtTime(r.t)}</div></div>
          <span class="badge-pending" style="background:#E6F7E8;color:#3E8E4A">已发放 ✓</span>
        </div>`).join(''));
    }
    $('#redeemSettings').innerHTML = parts.join('');

    // 最近记录
    $('#historySettings').innerHTML = s.history.length
      ? s.history.slice(0, 20).map(h => `
        <div class="settings-row">
          <div>${escapeHtml(h.name)}<div class="muted">${fmtTime(h.t)} · +${h.stars} ⭐</div></div>
          <div class="actions"><button class="btn small danger" data-undo="${h.t}">撤销</button></div>
        </div>`).join('')
      : '<div class="list-empty">还没有完成任务记录。</div>';

    $('#kidNameInput').value = s.kid;
    $('#soundToggle').checked = s.sound;
  }

  function toggleChore(id, active) {
    const c = s.chores.find(x => x.id === id);
    if (!c) return;
    c.active = active;
    save();
    renderAll();
    renderSettings();
    toast(active ? `已开启「${c.name}」` : `已关闭「${c.name}」`);
  }

  function setChoreStars(id, stars) {
    const c = s.chores.find(x => x.id === id);
    if (!c) return;
    c.stars = Math.min(3, Math.max(1, stars));
    save();
    renderAll();
  }

  function addReward() {
    const name = $('#newRewardName').value.trim();
    const cost = parseInt($('#newRewardCost').value, 10);
    if (!name) { toast('请填写奖励名称'); return; }
    if (!cost || cost < 1 || cost > 999) { toast('星星数请填 1–999'); return; }
    s.rewards.push({ id: 'r' + Date.now(), name, cost });
    save();
    $('#newRewardName').value = '';
    $('#newRewardCost').value = '';
    renderAll();
    renderSettings();
    toast('奖励已添加');
  }

  function deleteReward(id) {
    s.rewards = s.rewards.filter(r => r.id !== id);
    save();
    renderAll();
    renderSettings();
    toast('已删除奖励');
  }

  function giveRedemption(ts) {
    const r = s.redemptions.find(x => String(x.t) === String(ts));
    if (!r) return;
    r.status = 'given';
    save();
    renderRewards();
    renderSettings();
    toast('已标记为发放');
  }

  function undoHistory(ts) {
    const idx = s.history.findIndex(h => String(h.t) === String(ts));
    if (idx < 0) return;
    const h = s.history[idx];
    s.history.splice(idx, 1);
    s.doneToday = s.doneToday.filter(id => id !== h.id);
    s.stars = Math.max(0, s.stars - h.stars);
    s.totalDone = Math.max(0, s.totalDone - 1);
    const c = s.chores.find(x => x.id === h.id);
    if (c) {
      const pendingInZone = s.chores.filter(x => x.active && x.zone === c.zone && !s.doneToday.includes(x.id)).length;
      s.mess[c.zone] = Math.min(3, Math.max(s.mess[c.zone] ?? 0, pendingInZone));
    }
    save();
    renderAll();
    renderSettings();
    toast('已撤销这条记录');
  }

  /* ================= 数据导入导出 ================= */
  function exportData() {
    const blob = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `整理小怪兽-备份-${dayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('备份已导出');
  }

  function importData(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || typeof data !== 'object' || !Array.isArray(data.chores)) throw new Error('bad');
        s = normalize(data);
        save();
        if (!s.setup) { location.reload(); return; }
        renderAll();
        renderSettings();
        toast('备份已导入');
      } catch (e) {
        toast('导入失败：文件格式不对');
      }
    };
    reader.readAsText(file);
  }

  function resetAll() {
    openPin({
      title: '清空所有数据',
      desc: '会删除星星、收藏、记录和家长密码，无法恢复。',
      onOk: () => {
        try { localStorage.removeItem(LS_KEY); } catch (e) { /* ignore */ }
        location.reload();
      },
    });
  }

  /* ================= 首次引导 ================= */
  let onboardPin = { step: 1, first: '', buf: '' };

  function showOnboarding() {
    $('#onboard').hidden = false;
    $('#onboardPet').innerHTML = petHTML(0, 'happy', 'onb');
    $('#onboardNameStep').hidden = false;
    $('#onboardPinStep').hidden = true;
    $('#kidName').value = '';
    onboardPin = { step: 1, first: '', buf: '' };
    updateDots($('#onboardDots'), 0);
  }

  function startOnboardPin() {
    $('#onboardNameStep').hidden = true;
    $('#onboardPinStep').hidden = false;
    onboardPin = { step: 1, first: '', buf: '' };
    $('#onboardPinTitle').textContent = '设置家长密码';
    $('#onboardPinDesc').textContent = '请家长设置 4 位数字密码，用来确认任务和打开家长中心。';
    updateDots($('#onboardDots'), 0);
  }

  function handleOnboardKey(k) {
    if ($('#onboardPinStep').hidden) return;
    if (k === '⌫') {
      onboardPin.buf = onboardPin.buf.slice(0, -1);
      sfx.tap();
      updateDots($('#onboardDots'), onboardPin.buf.length);
      return;
    }
    if (!/^\d$/.test(k)) return;
    if (onboardPin.buf.length >= 4) return;
    onboardPin.buf += k;
    sfx.tap();
    updateDots($('#onboardDots'), onboardPin.buf.length);
    if (onboardPin.buf.length !== 4) return;
    const entry = onboardPin.buf;
    setTimeout(() => {
      if (onboardPin.step === 1) {
        onboardPin.first = entry;
        onboardPin.step = 2;
        onboardPin.buf = '';
        updateDots($('#onboardDots'), 0);
        $('#onboardPinTitle').textContent = '再输一次';
        $('#onboardPinDesc').textContent = '请再输入一次，确认家长密码。';
        $('#onboardPad').classList.remove('hidden');
      } else if (entry === onboardPin.first) {
        s.pin = entry;
        s.kid = ($('#kidName').value || '').trim() || '小主人';
        s.setup = true;
        s.day = dayKey();
        save();
        sfx.chest();
        confetti(30);
        $('#onboard').hidden = true;
        renderAll();
        toast('设置完成，开始收拾吧！');
        petSay('你好呀！我是团团，一起把房间变干净吧～', 5000);
      } else {
        sfx.error();
        const card = document.querySelector('#onboardPinStep');
        card.classList.remove('modal-shake');
        void card.offsetWidth;
        card.classList.add('modal-shake');
        onboardPin = { step: 1, first: '', buf: '' };
        updateDots($('#onboardDots'), 0);
        $('#onboardPinTitle').textContent = '设置家长密码';
        $('#onboardPinDesc').textContent = '两次密码不一样，请重新设置。';
      }
    }, 130);
  }

  /* ================= 事件绑定 ================= */
  function bindEvents() {
    document.addEventListener('click', e => {
      const t = e.target;

      const completeBtn = t.closest('[data-complete]');
      if (completeBtn) { handleComplete(completeBtn); return; }

      const tab = t.closest('[data-tab]');
      if (tab) { sfx.tap(); switchTab(tab.dataset.tab); return; }

      const redeem = t.closest('[data-redeem]');
      if (redeem) { requestReward(redeem.dataset.redeem); return; }

      const key = t.closest('[data-key]');
      if (key) {
        if (key.closest('#pinPad')) handlePinKey(key.dataset.key);
        else if (key.closest('#onboardPad')) handleOnboardKey(key.dataset.key);
        return;
      }

      if (t.closest('#btnSettings')) {
        openPin({ title: '家长中心', desc: '请输入家长密码。', onOk: openSettings });
        return;
      }
      if (t.closest('#closeSheet')) { $('#settingsSheet').hidden = true; return; }
      if (t.closest('#pinCancel')) { sfx.tap(); closePin(true); return; }

      if (t.closest('#btnAllTasks')) { switchTab('tasks'); return; }
      if (t.closest('#btnChest')) {
        if (isAllDone() && !s.chestOpened) {
          queueModal(done => showChest(done));
        }
        return;
      }

      const give = t.closest('[data-give]');
      if (give) { giveRedemption(give.dataset.give); return; }

      const delReward = t.closest('[data-del-reward]');
      if (delReward) { deleteReward(delReward.dataset.delReward); return; }

      const undo = t.closest('[data-undo]');
      if (undo) { undoHistory(undo.dataset.undo); return; }

      if (t.closest('#btnAddReward')) { addReward(); return; }
      if (t.closest('#btnSetPin')) { openSetPin(); return; }
      if (t.closest('#btnExport')) { exportData(); return; }
      if (t.closest('#btnImport')) { $('#importFile').click(); return; }
      if (t.closest('#btnReset')) { resetAll(); return; }

      if (t.closest('#btnOnboardNext')) {
        sfx.tap();
        startOnboardPin();
        return;
      }

      const zoneHit = t.closest('#zoneHits [data-zone]');
      if (zoneHit) { tapZone(zoneHit.dataset.zone); return; }

      const zoneLabel = t.closest('.task-group[data-zone]');
      if (zoneLabel && !t.closest('button')) { /* 点分组空白不处理 */ }
    });

    document.addEventListener('change', e => {
      const toggle = e.target.closest('[data-chore-toggle]');
      if (toggle) { toggleChore(toggle.dataset.choreToggle, toggle.checked); return; }

      const starSel = e.target.closest('[data-chore-stars]');
      if (starSel) { setChoreStars(starSel.dataset.choreStars, parseInt(starSel.value, 10)); return; }

      if (e.target === $('#soundToggle')) {
        s.sound = e.target.checked;
        save();
        if (s.sound) sfx.coin();
        return;
      }

      if (e.target === $('#kidNameInput')) {
        s.kid = e.target.value.trim() || '小主人';
        save();
        renderHeader();
        renderCollection();
        return;
      }

      if (e.target === $('#importFile')) {
        const file = e.target.files && e.target.files[0];
        if (file) importData(file);
        e.target.value = '';
      }
    });

    document.addEventListener('keydown', e => {
      if (!$('#pinModal').hidden && /^[0-9]$/.test(e.key)) handlePinKey(e.key);
      if (!$('#pinModal').hidden && (e.key === 'Backspace' || e.key === 'Delete')) { e.preventDefault(); handlePinKey('⌫'); }
      if (!$('#pinModal').hidden && e.key === 'Escape') closePin(true);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && rollover()) renderAll();
    });

    document.addEventListener('pointerdown', () => { ac(); }, { once: true });

    setInterval(() => { if (rollover()) renderAll(); }, 30000);
  }

  /* ================= 区域点击 ================= */
  function tapZone(zoneId) {
    const z = ZONE_MAP[zoneId];
    if (!z) return;
    const chores = s.chores.filter(c => c.active && c.zone === zoneId);
    if (!chores.length) {
      toast(`${z.name}今天没有任务，可以休息一下～`);
      return;
    }
    const pending = chores.filter(c => !s.doneToday.includes(c.id)).length;
    switchTab('tasks');
    const group = document.querySelector(`.task-group[data-zone="${zoneId}"]`);
    if (group) {
      setTimeout(() => {
        group.scrollIntoView({ behavior: 'smooth', block: 'center' });
        group.classList.add('flash');
        setTimeout(() => group.classList.remove('flash'), 1300);
      }, 90);
    }
    toast(pending ? `${z.name}还有 ${pending} 项要收拾` : `${z.name}已经干干净净啦 ✨`);
  }

  /* ================= 启动 ================= */
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (!/^https?:$/.test(location.protocol)) return;
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  function init() {
    rollover();
    buildKeypad($('#pinPad'));
    buildKeypad($('#onboardPad'));
    bindEvents();
    renderAll();
    if (s.setup) {
      $('#onboard').hidden = true;
    } else {
      showOnboarding();
    }
    registerSW();
  }

  init();
})();
