/* WORKS 下部ナビ
   各案件ページの下部に、上下の線で囲んだナビバーを表示：
     - 左：TOPに戻る
     - 中央：NEXT →（押すとメニュー順で次の案件ページへ遷移）
     - 右：コピーライト
   （連続スクロールは一旦オフ） */
(function () {
  'use strict';

  var ORDER = [
    'hitachi', 'moremo', 'ginzawakiya', 'mido', 'cpl', 'ffa', 'sugyoibaito', 'sh', 'hugtics', 'honyoubi',
    'fsb', 'isepan_2021', 'astigu', 'table', 'harudane', 'wacoal',
    'yayoiken', 'irodorisai', 'kose', 'xmas_2020', 'xmas_2019',
    'isepan_2019', 'pfq'
  ];

  var file = (location.pathname.split('/').pop() || '').toLowerCase();
  var curSlug = file.replace('.html', '');
  var startIdx = ORDER.indexOf(curSlug);
  if (startIdx === -1) return;

  var mainEl = document.querySelector('main.work-content');
  if (!mainEl) return;

  var total = ORDER.length;
  var nextSlug = ORDER[(startIdx + 1) % total];
  var prevSlug = ORDER[(startIdx - 1 + total) % total];

  var footer = mainEl.querySelector('.work-footer');

  var style = document.createElement('style');
  style.textContent =
    '.top-link{display:none !important;}' + // ページ上の固定TOPボタンは非表示
    '.work-next{margin-top:80px;}' +
    '.wn-rule{height:1px;background:var(--fg,#000);filter:url(#distortion-light);}' +
    '.wn-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;' +
    'padding:22px 4px;font-size:14px;filter:url(#distortion-light);}' +
    '.wn-row a{color:#0000EE;text-decoration:underline;text-underline-offset:3px;}' +
    '.wn-row a:hover{text-decoration:none;}' +
    '.wn-top{justify-self:start;}' +
    '.wn-center{justify-self:center;display:flex;gap:40px;align-items:center;letter-spacing:0.08em;}' +
    '.wn-copy{justify-self:end;color:var(--fg,#000);}' +
    '.wn-copy-short{display:none;}' +
    '@media (max-width:720px){.wn-row{font-size:12px;}.wn-center{gap:24px;}' +
    '.wn-copy-full{display:none;}.wn-copy-short{display:inline;}}';
  document.head.appendChild(style);

  var nav = document.createElement('nav');
  nav.className = 'work-next';
  nav.innerHTML =
    '<div class="wn-rule"></div>' +
    '<div class="wn-row">' +
      '<a class="wn-top" href="index.html">TOP</a>' +
      '<span class="wn-center">' +
        '<a class="wn-prev" href="' + prevSlug + '.html">← PREV</a>' +
        '<a class="wn-next" href="' + nextSlug + '.html">NEXT →</a>' +
      '</span>' +
      '<span class="wn-copy"><span class="wn-copy-full">© matsuoka asuka</span><span class="wn-copy-short">© ma</span></span>' +
    '</div>' +
    '<div class="wn-rule"></div>';

  if (footer) {
    footer.parentNode.replaceChild(nav, footer);
  } else {
    mainEl.appendChild(nav);
  }
})();
