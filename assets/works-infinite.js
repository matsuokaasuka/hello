/* WORKS 連続スクロール
   案件ページを開くと、その案件を先頭に、メニュー順で以降の全案件を
   1本の長いページとしてつなげて表示する（画像は loading="lazy" で順次読込）。
   案件と案件の間に、画面いっぱいの白いパネルを挿入：
     - フォルダから次案件の1枚目画像が迫り出す（スクロールで入った瞬間に動く）
     - 通し番号（03 / 20）
     - 次案件名（歪みフィルター、控えめサイズ）
   スクロール位置に応じて URL とタブのタイトルを現在の案件へ更新。 */
(function () {
  'use strict';

  var ORDER = [
    'mido', 'cpl', 'ffa', 'sugyoibaito', 'sh', 'hugtics', 'honyoubi',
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

  var titleMap = {};
  var menuLinks = document.querySelectorAll('.works-tree a');
  for (var i = 0; i < menuLinks.length; i++) {
    var href = (menuLinks[i].getAttribute('href') || '').replace('.html', '');
    titleMap[href] = menuLinks[i].textContent.trim();
  }

  var total = ORDER.length;
  mainEl.dataset.slug = curSlug;

  var secIO = new IntersectionObserver(function (entries) {
    for (var j = 0; j < entries.length; j++) {
      if (!entries[j].isIntersecting) continue;
      var slug = entries[j].target.dataset.slug;
      if (!slug) continue;
      if (titleMap[slug]) document.title = titleMap[slug];
      try { history.replaceState(null, '', slug + '.html'); } catch (e) {}
    }
  }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
  secIO.observe(mainEl);

  if (total <= 1) return;

  var style = document.createElement('style');
  style.textContent =
    '.work-divider{height:100vh;background:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 24px;box-sizing:border-box;}' +
    '.work-divider-inner{display:flex;flex-direction:column;align-items:center;gap:22px;color:#000;' +
    'font-family:"redaction-35","dnp-shuei-gothic-gin-std","Noto Sans JP",sans-serif;}' +
    // フォルダ + はみ出す画像
    '.wd-folderstack{position:relative;width:240px;height:188px;margin:0 auto;}' +
    '.wd-folder-tab{position:absolute;left:16px;top:18px;width:84px;height:20px;background:#c2c7cc;border-radius:6px 6px 0 0;z-index:0;}' +
    '.wd-folder-back{position:absolute;left:0;right:0;top:30px;bottom:0;background:#ccd1d6;border-radius:9px;z-index:0;}' +
    '.wd-thumb{position:absolute;left:50%;bottom:20px;width:190px;height:150px;object-fit:cover;' +
    'transform:translateX(-50%) translateY(58px);z-index:1;border-radius:3px;background:#eee;' +
    'box-shadow:0 3px 10px rgba(0,0,0,.20);opacity:0;' +
    'transition:transform .6s cubic-bezier(.2,.85,.25,1) .1s,opacity .4s ease .1s;}' +
    '.wd-folder-front{position:absolute;left:0;right:0;bottom:0;height:116px;background:#dde2e7;' +
    'border-radius:9px;z-index:2;box-shadow:0 -1px 0 rgba(0,0,0,.06) inset;}' +
    '.work-divider.is-active .wd-thumb{transform:translateX(-50%) translateY(0);opacity:1;}' +
    // テキスト
    '.wd-meta{display:flex;align-items:center;gap:16px;filter:url(#distortion-light);' +
    'opacity:0;transform:translateY(14px);transition:opacity .45s ease .18s,transform .45s ease .18s;}' +
    '.wd-next{font-size:14px;letter-spacing:0.45em;text-indent:0.45em;}' +
    '.wd-index{font-size:14px;letter-spacing:0.12em;}' +
    '.wd-title{font-size:clamp(22px,3.4vw,46px);font-weight:700;line-height:1.15;' +
    'filter:url(#distortion-light);opacity:0;transform:translateY(16px);' +
    'transition:opacity .5s ease .26s,transform .5s ease .26s;}' +
    '.work-divider.is-active .wd-meta,' +
    '.work-divider.is-active .wd-title{opacity:1;transform:none;}';
  document.head.appendChild(style);

  var curFooter = mainEl.querySelector('.work-footer');
  var footerHTML = curFooter ? curFooter.innerHTML : '';
  if (curFooter) curFooter.style.display = 'none';

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function makeDivider(slug, title, imgSrc) {
    var num = ORDER.indexOf(slug) + 1;
    var div = document.createElement('div');
    div.className = 'work-divider';

    var inner = document.createElement('div');
    inner.className = 'work-divider-inner';

    var stack = document.createElement('div');
    stack.className = 'wd-folderstack';
    var tab = document.createElement('div'); tab.className = 'wd-folder-tab';
    var back = document.createElement('div'); back.className = 'wd-folder-back';
    var front = document.createElement('div'); front.className = 'wd-folder-front';
    stack.appendChild(tab);
    stack.appendChild(back);
    if (imgSrc) {
      var thumb = document.createElement('img');
      thumb.className = 'wd-thumb';
      thumb.src = imgSrc;
      thumb.alt = '';
      stack.appendChild(thumb);
    }
    stack.appendChild(front);

    var meta = document.createElement('div');
    meta.className = 'wd-meta';
    var next = document.createElement('span');
    next.className = 'wd-next';
    next.textContent = 'NEXT';
    var index = document.createElement('span');
    index.className = 'wd-index';
    index.textContent = pad2(num) + ' / ' + pad2(total);
    meta.appendChild(next);
    meta.appendChild(index);

    var t = document.createElement('span');
    t.className = 'wd-title';
    t.textContent = title || '';

    inner.appendChild(stack);
    inner.appendChild(meta);
    inner.appendChild(t);
    div.appendChild(inner);
    return div;
  }

  var divIO = new IntersectionObserver(function (entries) {
    for (var d = 0; d < entries.length; d++) {
      if (entries[d].isIntersecting) entries[d].target.classList.add('is-active');
      else entries[d].target.classList.remove('is-active');
    }
  }, { threshold: 0.4 });

  var slugs = [];
  for (var n = 1; n < total; n++) {
    slugs.push(ORDER[(startIdx + n) % total]);
  }

  Promise.all(slugs.map(function (slug) {
    return fetch(slug + '.html')
      .then(function (res) { return res.text(); })
      .then(function (html) { return { slug: slug, html: html }; })
      .catch(function () { return { slug: slug, html: null }; });
  })).then(function (results) {
    var frag = document.createDocumentFragment();
    var dividers = [];
    for (var r = 0; r < results.length; r++) {
      if (!results[r].html) continue;
      var doc = new DOMParser().parseFromString(results[r].html, 'text/html');
      var content = doc.querySelector('main.work-content');
      if (!content) continue;
      var f = content.querySelector('.work-footer');
      if (f) f.parentNode.removeChild(f);

      var im = content.querySelector('.work-images img');
      var imgSrc = im ? im.getAttribute('src') : '';

      var divider = makeDivider(results[r].slug, titleMap[results[r].slug], imgSrc);
      dividers.push(divider);
      frag.appendChild(divider);

      var sec = document.createElement('section');
      sec.className = 'work-content';
      sec.dataset.slug = results[r].slug;
      sec.innerHTML = content.innerHTML;
      frag.appendChild(sec);
    }
    var footer = document.createElement('footer');
    footer.className = 'work-footer';
    footer.innerHTML = footerHTML;
    frag.appendChild(footer);

    document.body.appendChild(frag);

    var secs = document.querySelectorAll('section.work-content');
    for (var s = 0; s < secs.length; s++) secIO.observe(secs[s]);
    for (var p = 0; p < dividers.length; p++) divIO.observe(dividers[p]);
  });
})();
