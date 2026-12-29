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
    '#ma-gate p{text-align:center;font-size:16px;margin:0 0 20px;word-break:break-word;}' +
    '#ma-gate form{display:grid;grid-template-columns:200px auto;grid-column-gap:5px;}' +
    '#ma-gate input{font-family:inherit;font-size:16px;font-weight:400;width:100%;height:40px;box-sizing:border-box;' +
    'border-radius:2px;color:#000;background:#fff;padding:0 10px;}' +
    '#ma-gate input[type="password"]{border:1px solid #000;}' +
    '#ma-gate input[type="password"]::placeholder{color:#bdbdbd;}' +
    '#ma-gate input[type="submit"]{width:85px;padding:0;background:#000;color:#fff;' +
    'border:1px solid #000;cursor:pointer;letter-spacing:0.08em;}' +
    '@media (max-width:500px){#ma-gate form{grid-template-columns:160px auto;}' +
    '#ma-gate input[type="submit"]{width:80px;}}';
  document.head.appendChild(style);

  async function sha256(str) {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return b.toString(16).padStart(2, '0');
    }).join('');
  }

  function build() {
    var g = document.createElement('div');
    g.id = 'ma-gate';
    g.innerHTML =
      '<div class="ma-gate-wrapper">' +
      '<p id="ma-gate-msg">Please enter the password \uD83D\uDD10</p>' +
      '<form id="ma-gate-form" autocomplete="off">' +
      '<input type="password" placeholder="password" id="ma-gate-input" inputmode="numeric" autocomplete="off">' +
      '<input type="submit" value="GO" id="ma-gate-btn">' +
      '</form>' +
      '</div>';
    document.body.appendChild(g);
    // 保険: フォントの読み込みに失敗しても、4秒後には必ず表示する
    setTimeout(function () { g.classList.add('is-shown'); }, 4000);

    var form = g.querySelector('form');
    var input = g.querySelector('#ma-gate-input');
    var msg = g.querySelector('#ma-gate-msg');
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
        msg.innerHTML = 'Wrong password. Try again \uD83C\uDF00';
        input.value = '';
        input.focus();
      }
    });
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
