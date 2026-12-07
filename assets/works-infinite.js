/* WORKS 連続スクロール
   案件ページを開くと、その案件を先頭に、メニュー順で以降の全案件を
   1本の長いページとしてつなげて表示する（画像は loading="lazy" で順次読込）。
   案件と案件の間に、画面いっぱいの白いパネルを挿入：
     - 上下に線（歪みフィルター、スクロールで伸びる）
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
    '.work-divider{height:100vh;background:#fff;display:flex;align-items:center;justify-content:center;' +
    'padding:0 24px;box-sizing:border-box;}' +
    '.wd-band{width:min(1000px,92vw);color:#000;text-align:center;' +
    'font-family:"redaction-35","dnp-shuei-gothic-gin-std","Noto Sans JP",sans-serif;}' +
    '.wd-rule{height:2px;background:#000;filter:url(#distortion-light);' +
    'transform:scaleX(0);transition:transform .6s cubic-bezier(.2,.8,.2,1);}' +
    '.work-divider.is-active .wd-rule{transform:scaleX(1);}' +
    '.wd-body{padding:30px 0;opacity:0;transform:translateY(14px);' +
    'transition:opacity .5s ease .18s,transform .5s ease .18s;}' +
    '.work-divider.is-active .wd-body{opacity:1;transform:none;}' +
    '.wd-index{font-size:14px;letter-spacing:0.14em;margin-bottom:16px;filter:url(#distortion-light);}' +
    '.wd-title{font-size:clamp(24px,3.6vw,52px);font-weight:700;line-height:1.2;' +
    'filter:url(#distortion-light);}';
  document.head.appendChild(style);

  var curFooter = mainEl.querySelector('.work-footer');
  var footerHTML = curFooter ? curFooter.innerHTML : '';
  if (curFooter) curFooter.style.display = 'none';

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function makeDivider(slug, title) {
    var num = ORDER.indexOf(slug) + 1;
    var div = document.createElement('div');
    div.className = 'work-divider';

    var band = document.createElement('div');
    band.className = 'wd-band';

    var ruleTop = document.createElement('div');
    ruleTop.className = 'wd-rule';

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

    var ruleBottom = document.createElement('div');
    ruleBottom.className = 'wd-rule';

    band.appendChild(ruleTop);
    band.appendChild(body);
    band.appendChild(ruleBottom);
    div.appendChild(band);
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

      var divider = makeDivider(results[r].slug, titleMap[results[r].slug]);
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
