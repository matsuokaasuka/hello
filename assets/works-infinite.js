/* WORKS 連続スクロール
   案件ページを開くと、その案件を先頭に、メニュー順で以降の全案件を
   1本の長いページとしてつなげて表示する（画像は loading="lazy" で順次読込）。
   案件と案件の間に、画面いっぱいの白いパネルを挿入：
     - 上に線（コンテンツ幅いっぱい、歪みフィルター）
     - 通し番号（03 / 20）
     - 次案件名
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
    '.work-divider{height:100vh;background:#fff;display:flex;align-items:center;justify-content:center;box-sizing:border-box;}' +
    '.wd-band{width:100%;max-width:1400px;margin:0 auto;padding:0 58px;box-sizing:border-box;' +
    'color:#000;text-align:center;' +
    'font-family:"redaction-35","dnp-shuei-gothic-gin-std","Noto Sans JP",sans-serif;}' +
    '.wd-rule{height:2px;background:#000;filter:url(#distortion-light);}' +
    '.wd-body{padding:30px 0;}' +
    '.wd-index{font-size:14px;letter-spacing:0.14em;margin-bottom:16px;filter:url(#distortion-light);}' +
    '.wd-title{font-size:clamp(24px,3.6vw,52px);font-weight:700;line-height:1.2;filter:url(#distortion-light);}' +
    '.wd-year{font-size:15px;letter-spacing:0.08em;opacity:0.6;margin-top:12px;filter:url(#distortion-light);}' +
    '@media (max-width:720px){.wd-band{padding:0 24px;}}';
  document.head.appendChild(style);

  var curFooter = mainEl.querySelector('.work-footer');
  var footerHTML = curFooter ? curFooter.innerHTML : '';
  if (curFooter) curFooter.style.display = 'none';

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function makeDivider(slug, title, year) {
    var num = ORDER.indexOf(slug) + 1;
    var div = document.createElement('div');
    div.className = 'work-divider';

    var band = document.createElement('div');
    band.className = 'wd-band';

    var rule = document.createElement('div');
    rule.className = 'wd-rule';

    var body = document.createElement('div');
    body.className = 'wd-body';
    var index = document.createElement('div');
    index.className = 'wd-index';
    index.textContent = pad2(num) + ' / ' + pad2(total);
    var t = document.createElement('div');
    t.className = 'wd-title';
    t.textContent = title || '';
    body.appendChild(index);
    body.appendChild(t);
    if (year) {
      var y = document.createElement('div');
      y.className = 'wd-year';
      y.textContent = year;
      body.appendChild(y);
    }

    band.appendChild(rule);
    band.appendChild(body);
    div.appendChild(band);
    return div;
  }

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
    for (var r = 0; r < results.length; r++) {
      if (!results[r].html) continue;
      var doc = new DOMParser().parseFromString(results[r].html, 'text/html');
      var content = doc.querySelector('main.work-content');
      if (!content) continue;
      var f = content.querySelector('.work-footer');
      if (f) f.parentNode.removeChild(f);

      // 年号を取り出して区切りへ（案件側の見出しは重複するので隠す）
      var yearEl = content.querySelector('.work-title .year');
      var year = yearEl ? yearEl.textContent.trim() : '';
      var titleEl = content.querySelector('.work-title');
      if (titleEl) titleEl.parentNode.removeChild(titleEl);

      frag.appendChild(makeDivider(results[r].slug, titleMap[results[r].slug], year));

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
  });
})();
