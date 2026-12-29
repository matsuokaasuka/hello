/* 簡易パスワードゲート（擬似）
   見た目は website リポジトリのゲート画面を踏襲。
   同一サイト内で一度入力すれば、セッション中は他ページも再入力不要（sessionStorage共有）。
   ※静的サイトのため、ソースを見れば中身は参照可能な"擬似"保護です。 */
(function () {
  'use strict';
  var KEY = 'ma_site_unlock';
  // SHA-256("105832")
  var HASH = '3c2501ff7e1cdb8606cdb148f4bb794a13ca13c4fcecbebd3241288b73428a14';

  try {
    if (sessionStorage.getItem(KEY) === '1') return;
  } catch (e) {}

  // 入力した文字の代わりに出す絵文字
  // （国旗・政治・宗教・お酒・武器・隠語を連想させるものは入れない）
  var EMOJI = [
    // iOS/Android とも古い端末から確実に表示できる定番だけ
    '🌱', '🌷', '🌼', '🍀', '🍓', '🍋',
    '🍊', '🥝', '🍇', '🍪', '🍩',
    '🍮', '🍬', '🍞',
    '🐰', '🐥', '🐧', '🐢', '🐌', '🐞',
    '🐝', '🐙', '🐳', '🐟', '🐡', '🐠',
    '🦈', '🦑',
    '🎈', '🎀', '🎧', '⭐', '⛄', '🌟',
    '🍥', '🍤', '📎', '🛁', '🍰', '🍭'
  ];

  // 解錠まで本文を隠す（ゲートだけ表示）
  var style = document.createElement('style');
  style.textContent =
    'body{visibility:hidden!important}' +
    '#ma-gate{visibility:visible!important}' +
    '#ma-gate{position:fixed;inset:0;z-index:2147483647;background:#fff;' +
    'display:grid;place-items:center;padding:0 16px;box-sizing:border-box;' +
    'font-family:"redaction","dnp-shuei-gothic-gin-std","Noto Sans JP","Yu Gothic Medium",sans-serif;' +
    'font-weight:400;letter-spacing:0.08em;color:#000;}' +
    // フォント読み込み完了まで非表示 → フェードイン（本文と同じ wf-active / wf-inactive を利用）
    '#ma-gate .ma-gate-wrapper{filter:url(#distortion-light);opacity:0;}' +
    '.wf-active #ma-gate .ma-gate-wrapper,.wf-inactive #ma-gate .ma-gate-wrapper,' +
    '#ma-gate.is-shown .ma-gate-wrapper{opacity:1;transition:opacity 0.3s ease;}' +
    // 横幅は上のテキストに合わせ、入力欄＋GOをその幅にぴったり収める
    '#ma-gate .ma-gate-wrapper{width:max-content;}' +
    '#ma-gate p{text-align:center;font-size:16px;margin:0 -0.08em 20px 0;white-space:nowrap;}' +
    '#ma-gate p.is-wrong{letter-spacing:0.051em;margin-right:-0.051em;}' + // 最初の文と同じ幅に収める
    '#ma-gate form{display:grid;grid-template-columns:minmax(0,1fr) 60px;grid-column-gap:5px;width:0;min-width:100%;}' +
    '#ma-gate input{font-family:inherit;font-size:16px;font-weight:400;width:100%;height:40px;box-sizing:border-box;' +
    'border-radius:2px;color:#000;background:#fff;padding:0 10px;}' +
    '#ma-gate input[type="password"]{border:1px solid #000;}' +
    // Safariが入力欄の右端に出す鍵マークを消す
    '#ma-gate input::-webkit-credentials-auto-fill-button{display:none!important;visibility:hidden;pointer-events:none;position:absolute;right:0;}' +
    // 選択中は標準の青い枠ではなく、黒の太線にする（内側に足すので位置はずれない）
    '#ma-gate input:focus{outline:none;}' +
    '#ma-gate input[type="password"]:focus{box-shadow:inset 0 0 0 1px #000;}' +
    '#ma-gate input[type="submit"]:focus-visible{box-shadow:inset 0 0 0 2px #fff;}' +
    '#ma-gate input[type="password"]::placeholder{color:#bdbdbd;}' +
    // 本物の文字は透明にして、上に絵文字を重ねる
    '#ma-gate .ma-gate-field{position:relative;display:block;}' +
    '#ma-gate .has-value input{color:transparent;-webkit-text-fill-color:transparent;caret-color:transparent;}' +
    '#ma-gate .has-value input::selection{background:transparent;}' +
    '#ma-gate .ma-gate-emoji{position:absolute;inset:0 10px;overflow:hidden;white-space:nowrap;' +
    'line-height:40px;font-size:14px;letter-spacing:2px;pointer-events:none;user-select:none;-webkit-user-select:none;' +
    'font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;}' +
    '#ma-gate input[type="submit"]{width:100%;-webkit-appearance:none;appearance:none;padding:0;background:#000;color:#fff;' +
    'border:1px solid #000;cursor:pointer;letter-spacing:0.08em;}' +
    // GOのホバー: 画面右端に見えている色（ページの背景色）の箱 + それに合う色付きの文字（スマホは押している間）
    '@media (hover:hover){#ma-gate input[type="submit"]:hover{background:var(--go-bg,#000);border-color:var(--go-bg,#000);color:var(--go-fg,#fff);}}' +
    '#ma-gate input[type="submit"]:active{background:var(--go-bg,#000);border-color:var(--go-bg,#000);color:var(--go-fg,#fff);}';
  document.head.appendChild(style);

  async function sha256(str) {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return b.toString(16).padStart(2, '0');
    }).join('');
  }

  /* ---- GOホバーの文字色 ---- */
  function lum(c) {
    var f = c.map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2];
  }
  function contrast(a, b) {
    var x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function hueOf(c) {
    var max = Math.max.apply(null, c), min = Math.min.apply(null, c), d = max - min;
    if (d < 8) return Math.random() * 360; // グレーの時は色相がないのでランダム
    var h = max === c[0] ? (c[1] - c[2]) / d : max === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4;
    return (h * 60 + 360) % 360;
  }
  function hsl(h, s, l) {
    return [0, 8, 4].map(function (n) {
      var k = (n + h / 30) % 12;
      return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    });
  }
  // 読みやすさ（コントラスト比4.5以上）を満たす中で、いちばん鮮やかな色を選ぶ。
  // 白や黒に見える色は候補から外し、中間の明るさで届かない時だけ基準を少しずつ下げる
  function textColorFor(bg) {
    var base = hueOf(bg);
    for (var min = 4.5; min >= 3; min -= 0.25) {
      var best = null;
      for (var shift = 45; shift <= 315; shift += 15) {
        for (var l = 0.1; l <= 0.901; l += 0.02) {
          var c = hsl((base + shift) % 360, 1, l);
          var chroma = Math.max.apply(null, c) - Math.min.apply(null, c);
          if (chroma < 90 || contrast(c, bg) < min) continue;
          if (!best || chroma > best.chroma) best = { chroma: chroma, c: c };
        }
      }
      if (best) return best.c;
    }
    return null;
  }
  function setGoColors(g) {
    var probe = document.createElement('i');
    probe.style.color = 'var(--bg, var(--sb-thumb, #bbb))'; // 下層は背景が白なのでグレー
    g.appendChild(probe);
    var m = getComputedStyle(probe).color.match(/[\d.]+/g);
    g.removeChild(probe);
    if (!m) return;
    var bg = m.slice(0, 3).map(Number), fg = textColorFor(bg);
    if (!fg) return;
    g.style.setProperty('--go-bg', 'rgb(' + bg.join(',') + ')');
    g.style.setProperty('--go-fg', 'rgb(' + fg.join(',') + ')');
  }

  function build() {
    var g = document.createElement('div');
    g.id = 'ma-gate';
    g.innerHTML =
      '<div class="ma-gate-wrapper">' +
      '<p id="ma-gate-msg">Please enter the password \uD83D\uDD10</p>' +
      '<form id="ma-gate-form" autocomplete="off">' +
      '<span class="ma-gate-field">' +
      '<input type="password" placeholder="password" aria-label="password" id="ma-gate-input" inputmode="numeric" autocomplete="off">' +
      '<span class="ma-gate-emoji" aria-hidden="true"></span>' +
      '</span>' +
      '<input type="submit" value="GO" id="ma-gate-btn">' +
      '</form>' +
      '</div>';
    document.body.appendChild(g);
    setGoColors(g);
    // 別タブから戻ると背景色が変わるので、GOの色も合わせ直す
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && g.parentNode) setGoColors(g);
    });
    // 保険: フォントの読み込みに失敗しても、4秒後には必ず表示する
    setTimeout(function () { g.classList.add('is-shown'); }, 4000);

    var form = g.querySelector('form');
    var input = g.querySelector('#ma-gate-input');
    var msg = g.querySelector('#ma-gate-msg');
    var field = g.querySelector('.ma-gate-field');
    var layer = g.querySelector('.ma-gate-emoji');
    var shown = [];

    // 入力の文字数に合わせて絵文字を増減する（同じものは連続させない）
    function syncEmoji() {
      var n = input.value.length;
      shown.length = Math.min(shown.length, n);
      while (shown.length < n) {
        var e;
        do { e = EMOJI[Math.floor(Math.random() * EMOJI.length)]; }
        while (e === shown[shown.length - 1]);
        shown.push(e);
      }
      layer.textContent = shown.join('');
      field.classList.toggle('has-value', n > 0);
      // 桁が増えて溢れた時だけ最新を右端に。溢れていなければ左から表示（真っ白防止）
      layer.scrollLeft = layer.scrollWidth > layer.clientWidth ? layer.scrollWidth : 0;
    }
    input.addEventListener('input', syncEmoji);
    input.addEventListener('change', syncEmoji);
    syncEmoji();
    input.focus();

    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var ok = false;
      try { ok = (await sha256(input.value)) === HASH; } catch (e) {}
      if (ok) {
        try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
        g.parentNode.removeChild(g);
        style.parentNode.removeChild(style);
      } else {
        // 横幅を最初の大きさで固定し、上のテキストだけ変える
        var wrap = g.querySelector('.ma-gate-wrapper');
        if (!wrap.style.width) wrap.style.width = wrap.getBoundingClientRect().width + 'px';
        msg.className = 'is-wrong';
        msg.innerHTML = 'Wrong password. Try again \uD83C\uDF00';
        input.value = '';
        syncEmoji();
        input.focus();
      }
    });
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
