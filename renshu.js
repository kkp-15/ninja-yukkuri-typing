/* 2026-12-24 読み物ページの中で、そのまま打って覚える練習（/kigou/・/romaji/・/home-position/ で共通）。
   置き方: <div id="renshu-box" data-set="kigou|romaji|home"></div> と <script src="/renshu.js" defer>
   - 打ったキーは e.code（キーの場所）で見る。日本語入力がオンでもオフでも同じように判定できる
   - キーボードのない端末（スマホ・タブレット）では、4つから選ぶ形にする
   - 打った内容・成績はどこにも送らない（GA4 は練習の種類と数だけ） */
(function () {
  'use strict';
  var box = document.getElementById('renshu-box'); if (!box) return;
  var PAGE = box.dataset.set;
  function ga(n, p) { try { if (typeof gtag === 'function') gtag('event', n, Object.assign({ page: PAGE }, p || {})); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---- キーの場所（日本語キーボード 106/109） ----
  var CODE = { '-': 'Minus', '^': 'Equal', yen: 'IntlYen', '@': 'BracketLeft', '[': 'BracketRight', ';': 'Semicolon', ':': 'Quote', ']': 'Backslash', ',': 'Comma', '.': 'Period', '/': 'Slash', bsl: 'IntlRo' };
  function codeOf(id) { return CODE[id] || (/[0-9]/.test(id) ? 'Digit' + id : 'Key' + id.toUpperCase()); }
  var LABEL = { yen: '¥', bsl: '\\（ろ）' };
  function keyName(k) { return (k.shift ? '<kbd>Shift</kbd>＋' : '') + '<kbd>' + esc(LABEL[k.id] || k.id.toUpperCase()) + '</kbd>'; }
  // 半角の字 → 押すキー
  var SYM = { '!': ['1', 1], '"': ['2', 1], '#': ['3', 1], '$': ['4', 1], '%': ['5', 1], '&': ['6', 1], "'": ['7', 1], '(': ['8', 1], ')': ['9', 1], '=': ['-', 1], '~': ['^', 1], '¥': ['yen', 0], '+': [';', 1], '*': [':', 1], '?': ['/', 1], '_': ['bsl', 1] };
  function press(ch) { var s = SYM[ch]; return s ? { id: s[0], shift: !!s[1], ch: ch } : { id: ch, shift: false, ch: ch }; }
  function seq(str) { return str.split('').map(press); }

  // ---- ローマ字：1つの言葉の打ち方を全部つくる ----
  var K = {};
  'あ a,い i,う u,え e,お o,か ka,き ki,く ku,け ke,こ ko,さ sa,し si/shi,す su,せ se,そ so,た ta,ち ti/chi,つ tu/tsu,て te,と to,な na,に ni,ぬ nu,ね ne,の no,は ha,ひ hi,ふ fu/hu,へ he,ほ ho,ま ma,み mi,む mu,め me,も mo,や ya,ゆ yu,よ yo,ら ra,り ri,る ru,れ re,ろ ro,わ wa,を wo,が ga,ぎ gi,ぐ gu,げ ge,ご go,ざ za,じ ji/zi,ず zu,ぜ ze,ぞ zo,だ da,ぢ di,づ du,で de,ど do,ば ba,び bi,ぶ bu,べ be,ぼ bo,ぱ pa,ぴ pi,ぷ pu,ぺ pe,ぽ po,ぁ xa/la,ぃ xi/li,ぅ xu/lu,ぇ xe/le,ぉ xo/lo,ゃ xya/lya,ゅ xyu/lyu,ょ xyo/lyo,ー -,きゃ kya,きゅ kyu,きょ kyo,しゃ sha/sya,しゅ shu/syu,しょ sho/syo,ちゃ cha/tya/cya,ちゅ chu/tyu/cyu,ちょ cho/tyo/cyo,にゃ nya,にゅ nyu,にょ nyo,ひゃ hya,ひゅ hyu,ひょ hyo,みゃ mya,みょ myo,りゃ rya,りゅ ryu,りょ ryo,ぎゃ gya,ぎゅ gyu,ぎょ gyo,じゃ ja/zya/jya,じゅ ju/zyu/jyu,じょ jo/zyo/jyo,びょ byo,ぴょ pyo,てぃ thi,でぃ dhi,でゅ dhu,とぅ twu,どぅ dwu,ふぁ fa,ふぃ fi,ふぇ fe,ふぉ fo,ちぇ che/tye,しぇ she/sye,じぇ je/zye,うぃ wi,うぇ we,ゔ vu'
    .split(',').forEach(function (p) { var a = p.split(' '); K[a[0]] = a[1].split('/'); });
  function spells(w) {
    var units = [], i = 0;
    while (i < w.length) { var two = w.substr(i, 2); if (two.length === 2 && K[two]) { units.push(two); i += 2; } else { units.push(w[i]); i++; } }
    var out = [''];   // うしろから作る
    for (var n = units.length - 1; n >= 0; n--) {
      var u = units[n], next = out, r = [];
      if (u === 'っ') {
        next.forEach(function (t) { if (t && !/^[aiueon-]/.test(t)) r.push(t[0] + t); });
        next.forEach(function (t) { r.push('xtu' + t, 'ltu' + t); });
      } else if (u === 'ん') {
        next.forEach(function (t) { if (t && !/^[aiueony]/.test(t)) r.push('n' + t); });
        next.forEach(function (t) { r.push('nn' + t); });
      } else {
        // 同じ音の別の打ち方がある字は、別の打ち方を付けても途中まで同じなら1つずつ試す
        (K[u] || []).forEach(function (s) { next.forEach(function (t) { r.push(s + t); }); });
      }
      out = r;
    }
    return out;
  }
  // 例として見せる打ち方は表の1つ目（しゃ＝sha など）
  function kana(w, note) { return { show: w, note: note || '', alts: spells(w).map(seq) }; }
  function sym(show, read, half) { return { show: show, note: read, alts: [seq(half)] }; }

  // 指の置き方：1つのキーと、押す指（スマホでは指の名前を選ぶ）
  function hkey(id, guide) { return { show: id.toUpperCase(), note: touch || guide ? '' : finger(id), ask: 'どの指で押す？', ans: finger(id), guide: !!guide, alts: [seq(id)] }; }
  // ---- 練習の種類 ----
  var SETS = PAGE === 'home' ? [
    { id: 'jun', name: '指を順に置く', n: 8, items: function () { return 'fjdksla;'.split('').map(function (k) { return hkey(k, true); }); } },
    { id: 'bara', name: 'ばらばらに打つ', n: 10, items: function () {
      var a = shuffle('fjdksla;'.split('')), b = shuffle('fjdksla;'.split('')); if (b[0] === a[7]) b.reverse();
      return a.concat(b).map(function (k) { return hkey(k); }); } },
    { id: 'kotoba', name: 'まん中の段だけの言葉', n: 6, items: function () {
      return shuffle([kana('あさ', '朝'), kana('あか', '赤'), kana('かさ', '傘'), kana('さか', '坂'), kana('はは', '母'), kana('さっか', '作家'), kana('がか', '画家'), kana('がっか', '学科'), kana('さかさ', '逆さ')]); } }
  ] : PAGE === 'romaji' ? [
    { id: 'tsumazuki', name: 'つまずきやすい字', n: 10, items: function () {
      return shuffle([kana('っ', '小さい「つ」だけ'), kana('ん', '「ん」だけ'), kana('を', 'てにをはの「を」'), kana('ぢ', '「ち」に点々'), kana('づ', '「つ」に点々'), kana('しゃ'), kana('ちゅ'), kana('りょ'), kana('じゃ'), kana('ぎゅ'), kana('ひょ'), kana('ぁ', '小さい「あ」だけ'), kana('ゃ', '小さい「や」だけ'), kana('てぃ', 'ティー の「ティ」'), kana('でぃ', 'ディナー の「ディ」'), kana('ふぁ', 'ファミリー の「ファ」'), kana('うぃ', 'ウィンドウズ の「ウィ」'), kana('ゔ', 'カタカナの「ヴ」'), kana('ー', 'のばす音')]); } },
    { id: 'kotoba', name: '短い言葉', n: 8, items: function () {
      return shuffle(['きって', 'でんわ', 'しゃしん', 'おちゃ', 'りょこう', 'がっこう', 'ちょっと', 'きんぎょ', 'ゆっくり', 'びょういん', 'こーひー', 'ぎゅうにゅう', 'ぱーてぃー', 'つづき', 'はなぢ', 'まっちゃ', 'しんぶん', 'てれび']).map(function (w) { return kana(w); }); } }
  ] : [
    { id: 'yoku', name: 'よく使う記号', n: 10, items: function () {
      return shuffle([sym('、', 'てん', ','), sym('。', 'まる', '.'), sym('ー', 'のばす音', '-'), sym('・', 'なかぐろ', '/'), sym('「', 'かぎかっこ（はじめ）', '['), sym('」', 'かぎかっこ（おわり）', ']'), sym('？', 'はてな', '?'), sym('！', 'びっくり', '!'), sym('（', 'かっこ（はじめ）', '('), sym('）', 'かっこ（おわり）', ')'), sym('～', 'から', '~'), sym('￥', 'えん', '¥'), sym('％', 'パーセント', '%'), sym('＝', 'イコール', '='), sym('＋', 'プラス', '+'), sym('＊', 'アスタリスク', '*'), sym('＃', 'シャープ', '#'), sym('＆', 'アンド', '&'), sym('@', 'アットマーク', '@'), sym('_', 'アンダーバー', '_'), sym(':', 'コロン', ':'), sym("'", 'アポストロフィ', "'")]); } },
    { id: 'mail', name: 'メールアドレス', n: 3, keysOnly: true, items: function () {
      return ['hanako@example.com', 'taro.sato@example.com', 'yama_da-7@example.jp'].map(function (a) { return { show: a, note: '練習用のアドレスです（実在しません）', alts: [seq(a)], long: true }; }); } }
  ];

  // ---- 見た目 ----
  var css = document.createElement('style');
  css.textContent = '#renshu{scroll-margin-top:12px}' +
    '.rs-pick{display:flex;flex-wrap:wrap;gap:12px;margin:10px 0 6px}' +
    '.rs-p{position:relative;border:2px solid #3a2f24;border-radius:6px;background:#fffdf8;padding:12px 12px 14px;outline:none;text-align:center}' +
    '.rs-p:focus{box-shadow:0 0 0 3px rgba(26,95,180,.35)}' +
    '.rs-top{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:1rem;color:#444}' +
    '.rs-top button,.rs-link{appearance:none;background:none;border:0;font:inherit;font-size:1rem;color:#1a5fb4;text-decoration:underline;min-height:44px;padding:0 6px;cursor:pointer}' +
    '.rs-q{display:flex;align-items:center;justify-content:center;gap:12px;min-height:84px}' +
    '.rs-q b{font-size:3.4rem;line-height:1.15;color:#222}.rs-q.long b{font-size:1.7rem;font-family:"Courier New",Consolas,monospace;overflow-wrap:anywhere}' +
    '.rs-q .ok{color:#1c7a3c}.rs-q .now{background:#ffe0c9;border-radius:4px}' +
    '.rs-hm{width:52px;height:52px;flex:none;visibility:hidden}.rs-hm.on{visibility:visible}.rs-hm svg,.rs-big svg{width:100%;height:100%;overflow:visible}' +
    '.rs-hm path,.rs-big path{fill:none;stroke:#d23b1e;stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round}' +
    '@media (prefers-reduced-motion:no-preference){.rs-hm.on path,.rs-big path{stroke-dasharray:900;animation:rsDraw .7s ease-out both}}@keyframes rsDraw{from{stroke-dashoffset:900}to{stroke-dashoffset:0}}' +
    '.rs-n{font-size:1rem;color:#444;margin:0;min-height:1.6em}' +
    '.rs-m{font-size:1.125rem;font-weight:bold;margin:4px 0 8px;min-height:1.9em;color:#222}.rs-m.ng{color:#b0391a}.rs-m kbd{font-size:1.1em}' +
    '.rs-sp{font-family:"Courier New",Consolas,monospace;font-size:1.5rem;font-weight:bold;letter-spacing:.06em}.rs-sp i{font-style:normal;color:#1c7a3c}' +
    '.rs-kb{max-width:680px;margin:0 auto;background:#efe7d8;border-radius:8px;padding:6px;user-select:none}' +
    '.rs-row{display:flex;gap:4px;margin-bottom:4px}.rs-row:last-child{margin-bottom:0}' +
    '.rs-k{flex:1 1 0;min-width:0;height:38px;display:flex;align-items:center;justify-content:center;background:#fff;border:1px solid #cfc3ad;border-bottom-width:3px;border-radius:6px;font-size:1.05rem;font-weight:bold;text-transform:uppercase;color:#222;overflow:hidden}' +
    '.rs-k.fn{background:#ebe3d4;color:#6d5f4a;font-size:.8rem;font-weight:normal;text-transform:none}' +
    '.rs-k.hit{background:#ff6b35;border-color:#b0391a;box-shadow:0 0 0 3px rgba(255,107,53,.28)}.rs-k.sh{background:#f3e2c4;border-color:#8a5a2b;border-width:3px;color:#4a3b28;font-weight:bold}' +
    '.rs-c{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:420px;margin:0 auto}.rs-c button{min-height:56px;border:2px solid #3a2f24;border-radius:6px;background:#fff;font:inherit;font-size:1.15rem;font-weight:bold;color:#222;cursor:pointer}.rs-c button:disabled{opacity:.4}.rs-c button.good{background:#dff0de;border-color:#1c7a3c}' +
    '.rs-off{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(255,253,248,.9);border:0;border-radius:4px;font:inherit;font-size:1.25rem;font-weight:bold;color:#222;cursor:pointer;width:100%}.rs-p.blur .rs-off{display:flex}' +
    '.rs-r{display:flex;align-items:center;justify-content:center;gap:16px}.rs-big{width:88px;height:88px;flex:none}.rs-r p{margin:0;text-align:left;font-size:1.2rem}.rs-r p b{font-size:1.45rem}' +
    '.rs-ms{list-style:none;padding:0;margin:12px auto 4px;display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:center}.rs-ms b{font-size:1.4rem;margin-right:4px}' +
    '.rs-bt{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:12px 0 4px}' +
    '@media(max-width:560px){.rs-p{padding:8px 6px 12px}.rs-row{gap:2px;margin-bottom:2px}.rs-k{height:28px;font-size:.78rem;border-radius:4px}.rs-k.fn{font-size:.5rem}.rs-kb{padding:4px}.rs-bt .btn{width:100%}}' +
    '@media print{#renshu{display:none!important}}';
  document.head.appendChild(css);

  var ROWS = [
    [['hz', '半/全', 1, 1], ['1'], ['2'], ['3'], ['4'], ['5'], ['6'], ['7'], ['8'], ['9'], ['0'], ['-'], ['^'], ['yen', '¥'], ['bs', 'BS', 1, 1]],
    [['tab', 'Tab', 1.5, 1], ['q'], ['w'], ['e'], ['r'], ['t'], ['y'], ['u'], ['i'], ['o'], ['p'], ['@'], ['['], ['enter', 'Enter', 1.5, 1]],
    [['caps', 'Caps', 1.8, 1], ['a'], ['s'], ['d'], ['f'], ['g'], ['h'], ['j'], ['k'], ['l'], [';'], [':'], [']'], ['enter2', '', 1.2, 1]],
    [['shiftl', 'Shift', 2.3, 1], ['z'], ['x'], ['c'], ['v'], ['b'], ['n'], ['m'], [','], ['.'], ['/'], ['bsl', '\\'], ['shiftr', 'Shift', 1.7, 1]]
  ];
  function kbHtml() { return '<div class="rs-kb" aria-hidden="true">' + ROWS.map(function (r) { return '<div class="rs-row">' + r.map(function (k) { return '<span class="rs-k' + (k[3] ? ' fn' : '') + '" data-k="' + esc(k[0]) + '" style="flex-grow:' + (k[2] || 1) + '">' + esc(k[1] === undefined ? k[0] : k[1]) + '</span>'; }).join('') + '</div>'; }).join('') + '</div>'; }
  var LEFT = '12345qwertasdfgzxcvb', FING = [['左手の小指', '1qaz'], ['左手の薬指', '2wsx'], ['左手の中指', '3edc'], ['左手の人差し指', '45rtfgvb'], ['右手の人差し指', '67yuhjnm'], ['右手の中指', '8ik,'], ['右手の薬指', '9ol.']];
  function finger(id) { for (var i = 0; i < FING.length; i++) if (id.length === 1 && FING[i][1].indexOf(id) >= 0) return FING[i][0]; return '右手の小指'; }
  function flower() {
    var a = [], b = [], i, t, r;
    for (i = 0; i <= 110; i++) { t = i / 110 * Math.PI * 4.6 - Math.PI / 2; r = 4 + i / 110 * 22; a.push((50 + r * Math.cos(t)).toFixed(1) + ' ' + (50 + r * Math.sin(t)).toFixed(1)); }
    for (i = 0; i <= 200; i++) { t = i / 200 * Math.PI * 2.08 - Math.PI / 2; r = 36 + 7 * Math.abs(Math.sin(t * 4.5)); b.push((50 + r * Math.cos(t)).toFixed(1) + ' ' + (50 + r * Math.sin(t)).toFixed(1)); }
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M' + a.join(' L') + '"/><path d="M' + b.join(' L') + '"/></svg>';
  }

  // ---- 進行 ----
  var touch = window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches;
  var S = null, timer = 0, runs = 0;
  function menu() {
    box.innerHTML = '<div class="rs-pick">' + SETS.map(function (s, i) { return touch && s.keysOnly ? '' : '<button type="button" class="btn' + (i ? ' sub' : '') + '" data-start="' + i + '">' + esc(s.name) + '（' + s.n + '問）</button>'; }).join('') + '</div>' +
      '<p class="note">' + (touch ? (PAGE === 'home' ? 'スマホでは、押す指や打ち方を4つの中から選びます。' : 'スマホでは、押すキーを4つの中から選びます。') + 'パソコンで開くと、本物のキーボードで打てます。' : 'キーボードでそのまま打ちます。日本語入力はオンでもオフでもかまいません。まちがえたときや4秒たったときは、押すキーが図で光ります。') + '</p>';
  }
  function start(si, items) {
    var s = SETS[si];
    S = { si: si, items: items || s.items().slice(0, s.n), i: 0, miss: [], redo: !!items };
    runs++; ga('renshu_start', { set: s.id, redo: S.redo ? 1 : 0, touch: touch ? 1 : 0, run: runs });
    box.innerHTML = '<div class="rs-p" tabindex="0" role="group" aria-label="打つ練習"><div class="rs-top"><span id="rs-no"></span><button type="button" data-hint>' + (touch ? '' : 'ヒントを見る') + '</button><button type="button" data-quit>やめる</button></div>' +
      '<div class="rs-q" id="rs-q"></div><p class="rs-n" id="rs-n"></p><p class="rs-m" id="rs-m" role="status"></p>' + (touch ? '<div class="rs-c" id="rs-c"></div>' : kbHtml() + '<button type="button" class="rs-off" tabindex="-1">ここをクリックすると、続きから打てます</button>') + '</div>';
    if (touch) box.querySelector('[data-hint]').hidden = true;
    ask(); focusP();
    var top = document.getElementById('renshu').getBoundingClientRect().top, p = box.querySelector('.rs-p').getBoundingClientRect();
    if (top < 0 || p.bottom > innerHeight) window.scrollTo({ top: pageYOffset + p.top - Math.max(8, Math.min(70, (innerHeight - p.height) / 2)), behavior: 'auto' });
  }
  function focusP() { var p = box.querySelector('.rs-p'); if (p && !touch) p.focus({ preventScroll: true }); }
  function $(id) { return document.getElementById(id); }
  function cur() { return S.items[S.i]; }
  function ask() {
    var it = cur(); S.pos = 0; S.alts = it.alts; S.bad = false; S.hint = false; S.lock = false;
    $('rs-no').textContent = (S.i + 1) + ' / ' + S.items.length + ' 問';
    $('rs-n').textContent = it.note || '';
    paint(); msg(touch ? it.ask || 'どう打つ？' : '');
    if (touch) choices(it);
    light(!!it.guide && !touch); arm();
  }
  function arm() { clearTimeout(timer); if (!touch) timer = setTimeout(function () { if (S && !S.lock) { if (!cur().guide && (S.pos === 0 || !S.hint)) S.slow = true; light(true); } }, 4000); }
  function paint(done) {
    var it = cur(), q = $('rs-q'); q.className = 'rs-q' + (it.long ? ' long' : '');
    var h = it.long ? it.show.split('').map(function (c, i) { return '<span class="' + (i < S.pos || done ? 'ok' : i === S.pos ? 'now' : '') + '">' + esc(c) + '</span>'; }).join('') : esc(it.show);
    q.innerHTML = '<b>' + h + '</b><span class="rs-hm' + (done ? ' on' : '') + '">' + (done ? flower() : '') + '</span>';
  }
  function msg(h, ng) { var m = $('rs-m'); m.className = 'rs-m' + (ng ? ' ng' : ''); m.innerHTML = h; }
  function spellHtml() { var a = S.alts[0]; return '<span class="rs-sp"><i>' + a.slice(0, S.pos).map(function (k) { return esc(k.ch); }).join('') + '</i>' + a.slice(S.pos).map(function (k) { return esc(k.ch); }).join('') + '</span>'; }
  function isWord() { return !cur().long && S.alts[0].length > 1; }
  function light(on, ng) {
    box.querySelectorAll('.rs-k').forEach(function (e) { e.classList.remove('hit', 'sh'); });
    if (!on) return;
    S.hint = true;
    var k = S.alts[0][S.pos]; if (!k) return;
    box.querySelectorAll('.rs-k').forEach(function (e) {
      if (e.dataset.k === k.id) e.classList.add('hit');
      if (k.shift && e.dataset.k === (LEFT.indexOf(k.id) >= 0 ? 'shiftr' : 'shiftl')) e.classList.add('sh');
    });
    msg((isWord() ? spellHtml() + '　' : '') + keyName(k) + ' を' + (k.shift ? '一緒に' : '') + '押します（' + finger(k.id) + '）', ng);
  }
  function good() {
    S.lock = true; clearTimeout(timer);
    var it = cur();
    if (S.bad || (S.slow && !it.long)) S.miss.push(it);
    S.slow = false; S.pos = S.alts[0].length;
    paint(true); light(false);
    msg('できました　' + (it.long ? '' : it.ans ? esc(it.ans) : it.alts[0].length > 1 ? '<span class="rs-sp">' + S.alts[0].map(function (k) { return esc(k.ch); }).join('') + '</span>' : keyName(it.alts[0][0])));
    var me = S;
    setTimeout(function () { if (S !== me) return; S.i++; if (S.i >= S.items.length) result(); else ask(); }, touch ? 1000 : 750);
  }
  function hitKey(e, k) {
    if (e.code && e.code === codeOf(k.id)) return e.shiftKey === k.shift;
    // テンキーや、配列の違うキーボード：出てくる字が合っていればよい
    var c = (e.key || '').normalize('NFKC'); if (c.length !== 1) return false;
    if (c === '\\' && k.id === 'yen') return true;
    return (c === k.ch || c.toLowerCase() === k.ch);
  }
  function onKey(e) {
    if (!S || touch) return;
    if (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab' || e.key === 'Escape' || /^F\d+$/.test(e.key) || /^(Shift|Control|Alt|Meta|CapsLock|Lang|Convert|NonConvert|KanaMode|Backquote|Arrow|Page|Home|End|Enter|NumLock|Backspace|Delete|Insert)/.test(e.code || e.key)) return;
    e.preventDefault();
    if (S.lock || e.repeat) return;
    var left = S.alts.filter(function (a) { return a[S.pos] && hitKey(e, a[S.pos]); });
    if (left.length) {
      S.alts = left; S.pos++;
      if (left.some(function (a) { return a.length === S.pos; })) { S.alts = left.filter(function (a) { return a.length === S.pos; }); return good(); }
      if (cur().long) paint();
      var h = S.hint && S.bad; S.hint = false; light(false); msg(cur().long ? '' : spellTyped()); if (h) S.hint = false; arm();
      return;
    }
    S.bad = true;
    var k = S.alts[0][S.pos];
    light(true, true);
    if (e.code === codeOf(k.id) && k.shift && !e.shiftKey) msg('キーは合っています。<kbd>Shift</kbd> を押しながら、もう一度', true);
    else if (e.code === codeOf(k.id) && !k.shift && e.shiftKey) msg('キーは合っています。<kbd>Shift</kbd> をはなして、もう一度', true);
    arm();
  }
  function spellTyped() { return '<span class="rs-sp"><i>' + S.alts[0].slice(0, S.pos).map(function (k) { return esc(k.ch); }).join('') + '</i></span>'; }

  // スマホ：4つから選ぶ
  function ansText(it) { return it.ans ? esc(it.ans) : it.alts[0].length > 1 || PAGE === 'romaji' ? esc(it.alts[0].map(function (k) { return k.ch; }).join('')) : keyName(it.alts[0][0]); }
  function choices(it) {
    var mine = ansText(it), len = it.alts[0].length, seen = {}; seen[mine] = 1;
    var okAll = {}; it.alts.forEach(function (a) { okAll[a.map(function (k) { return k.ch; }).join('')] = 1; });
    var others = shuffle(SETS[S.si].items()).sort(function (a, b) { return Math.abs(a.alts[0].length - len) - Math.abs(b.alts[0].length - len); })
      .map(ansText).filter(function (t) { if (seen[t] || (PAGE !== 'kigou' && okAll[t])) return false; seen[t] = 1; return true; }).slice(0, 3);
    $('rs-c').innerHTML = shuffle([mine].concat(others)).map(function (t) { return '<button type="button" data-ans="' + (t === mine ? 1 : 0) + '">' + t + '</button>'; }).join('');
  }

  function result() {
    clearTimeout(timer);
    var s = SETS[S.si], n = S.items.length, miss = S.miss.slice(), ok = n - miss.length, nx = SETS.map(function (x, i) { return (S.si + 1 + i) % SETS.length; }).filter(function (i) { return i !== S.si && !(touch && SETS[i].keysOnly); })[0], si = S.si;
    ga('renshu_done', { set: s.id, n: n, ok: ok, run: runs });
    S = null;
    box.innerHTML = '<div class="rs-p" style="outline:none"><div class="rs-r"><div class="rs-big">' + flower() + '</div><p><b>' + n + '問できました</b><br>' + (!miss.length ? 'ぜんぶ迷わず打てました' : ok * 2 >= n ? '迷わず打てたのは ' + ok + '問' : 'くり返すと、指が場所を覚えます') + '</p></div>' +
      (miss.length && !miss[0].long ? '<p class="note" style="margin:12px 0 0">もう一度見ておきたい字</p><ul class="rs-ms">' + miss.map(function (it) { return '<li><b>' + esc(it.show) + '</b>' + (it.ans ? esc(it.ans) : it.alts[0].length > 1 ? '<kbd>' + ansText(it) + '</kbd>' : keyName(it.alts[0][0])) + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="rs-bt">' + (miss.length && !miss[0].long ? '<button type="button" class="btn" data-miss>この' + miss.length + '問だけ、もう一度</button>' : '') +
      (s.id === 'jun' ? '<button type="button" class="btn' + (miss.length ? ' sub' : '') + '" data-start="1">つぎは「' + esc(SETS[1].name) + '」</button>' : '') +
      '<button type="button" class="btn' + (miss.length && !miss[0].long || s.id === 'jun' ? ' sub' : '') + '" data-start="' + si + '">' + (s.keysOnly || s.id === 'jun' ? 'もう一度' : 'ちがう問題で、もう一度') + '</button>' +
      (nx !== undefined && s.id !== 'jun' ? '<button type="button" class="btn sub" data-start="' + nx + '">つぎは「' + esc(SETS[nx].name) + '」</button>' : '') + '</div>' +
      '<p style="margin:8px 0 0"><a class="rs-link" style="display:inline-block;line-height:44px" href="/" data-course>' + (touch ? 'パソコンでの練習はこちら' : '毎日5問・5日間の入門コースへ') + '</a></p></div>';
    var b = box.querySelector('[data-miss]'); if (b) b.onclick = function () { start(si, shuffle(miss)); };
    box.querySelector('[data-course]').onclick = function () { ga('xlink_tool', { from: PAGE + '_renshu' }); };
  }

  box.addEventListener('keydown', onKey);
  box.addEventListener('focusin', function () { var p = box.querySelector('.rs-p'); if (p) p.classList.remove('blur'); });
  box.addEventListener('focusout', function (e) { var p = box.querySelector('.rs-p'); if (S && p && !touch && !(e.relatedTarget && p.contains(e.relatedTarget))) { p.classList.add('blur'); clearTimeout(timer); } });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) { if (S) focusP(); return; }
    if (b.dataset.start !== undefined) return start(+b.dataset.start);
    if (b.hasAttribute('data-quit')) { ga('renshu_quit', { at: S ? S.i + 1 : 0 }); clearTimeout(timer); S = null; return menu(); }
    if (b.hasAttribute('data-hint')) { if (S && !S.lock) { S.bad = true; light(true); arm(); } return focusP(); }
    if (b.classList.contains('rs-off')) { focusP(); return arm(); }
    if (b.dataset.ans !== undefined && S && !S.lock) {
      if (b.dataset.ans === '1') { b.classList.add('good'); good(); } else { S.bad = true; b.disabled = true; msg('ちがいます。もう一度', true); }
    }
  });
  menu();
})();
