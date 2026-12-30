/* WORKSメニュー用の自作スクロールバー（スマホ）
   iOS Safari は要素内スクロールバーを常時表示しないため、
   PCと同じ色ルール（--sb-track / --sb-thumb）で縦バーを自作して重ねる。
   スマホ(≤720px)でメニューがスクロールする時だけ表示する。 */
(function () {
  'use strict';
  var tree = document.getElementById('worksTree');
  if (!tree) return;
  var parent = tree.parentElement; // worksbar
  var toggle = document.getElementById('worksToggle');
  var W = 14; // バー幅（PCのスクロールバーと同じ）

  var style = document.createElement('style');
  style.textContent =
    '@media (max-width:720px){' +
    '#worksTree{scrollbar-width:none;-ms-overflow-style:none;padding-right:30px;}' +
    '#worksTree::-webkit-scrollbar{display:none;}' +
    '.wt-sb{position:absolute;width:' + W + 'px;z-index:6;background:var(--sb-track,#ddd);' +
    'display:none;pointer-events:none;}' +
    '.wt-sb-thumb{position:absolute;left:0;width:' + W + 'px;background:var(--sb-thumb,#bbb);' +
    'pointer-events:auto;touch-action:none;}' +
    '}';
  document.head.appendChild(style);

  var bar, thumb;
  function ensureBar() {
    if (bar) return;
    bar = document.createElement('div'); bar.className = 'wt-sb';
    thumb = document.createElement('div'); thumb.className = 'wt-sb-thumb';
    bar.appendChild(thumb);
    if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    parent.appendChild(bar);
    // つまみをドラッグしてスクロール
    thumb.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      var startY = e.clientY, startTop = tree.scrollTop;
      var ratio = tree.scrollHeight / tree.clientHeight;
      try { thumb.setPointerCapture(e.pointerId); } catch (x) {}
      function move(ev) { tree.scrollTop = startTop + (ev.clientY - startY) * ratio; }
      function up() {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
      }
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    });
  }

  function isMobile() { return window.matchMedia('(max-width:720px)').matches; }

  function layout() {
    if (!isMobile() || tree.hidden) { if (bar) bar.style.display = 'none'; return; }
    ensureBar();
    var ch = tree.clientHeight, sh = tree.scrollHeight;
    if (sh <= ch + 1) { bar.style.display = 'none'; return; } // スクロール不要なら出さない
    bar.style.display = 'block';
    bar.style.top = tree.offsetTop + 'px';
    bar.style.left = (tree.offsetLeft + tree.clientWidth - W) + 'px';
    bar.style.height = ch + 'px';
    var th = Math.max(28, ch * ch / sh);
    thumb.style.height = th + 'px';
    thumb.style.top = (tree.scrollTop / (sh - ch)) * (ch - th) + 'px';
  }

  tree.addEventListener('scroll', layout, { passive: true });
  window.addEventListener('resize', layout);
  if (toggle) toggle.addEventListener('click', function () { setTimeout(layout, 0); });
  if (window.ResizeObserver) new ResizeObserver(layout).observe(tree);
  layout();
})();
