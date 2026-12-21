/* 簡易パスワードゲート（擬似）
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
    'display:flex;align-items:center;justify-content:center;' +
    'font-family:"Noto Sans JP",sans-serif;}' +
    '#ma-gate form{display:flex;flex-direction:column;align-items:center;gap:16px;width:min(300px,80vw);}' +
    '#ma-gate input{width:100%;box-sizing:border-box;padding:12px 14px;font-size:16px;' +
    'border:1px solid #000;border-radius:0;outline:none;text-align:center;letter-spacing:0.2em;}' +
    '#ma-gate button{width:100%;padding:12px 14px;font-size:14px;letter-spacing:0.1em;' +
    'background:#000;color:#fff;border:none;border-radius:0;cursor:pointer;}' +
    '#ma-gate .ma-err{font-size:12px;color:#c00;min-height:1em;letter-spacing:0.05em;}';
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
      '<form autocomplete="off">' +
      '<input type="password" inputmode="numeric" autocomplete="off" aria-label="password" placeholder="PASSWORD">' +
      '<button type="submit">ENTER</button>' +
      '<div class="ma-err"></div>' +
      '</form>';
    document.body.appendChild(g);

    var form = g.querySelector('form');
    var input = g.querySelector('input');
    var err = g.querySelector('.ma-err');
    input.focus();

    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      err.textContent = '';
      var ok = false;
      try { ok = (await sha256(input.value)) === HASH; } catch (e) {}
      if (ok) {
        try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
        g.parentNode.removeChild(g);
        style.parentNode.removeChild(style);
      } else {
        err.textContent = 'パスワードが違います';
        input.value = '';
        input.focus();
      }
    });
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
