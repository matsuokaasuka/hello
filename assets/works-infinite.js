/* WORKS 連続スクロール
   案件ページを開くと、その案件を先頭に、メニュー順で以降の全案件を
   1本の長いページとしてつなげて表示する（画像は loading="lazy" で順次読込）。
   案件と案件の間に、画面いっぱいの白いパネルを挿入：
     - 特大の次案件名（歪みフィルター）
     - 通し番号（09 / 20）
     - スクロールで入った瞬間にフォルダが開き（📁→📂）、文字がフワッと出る
   スクロール位置に応じて URL とタブのタイトルを現在の案件へ更新。 */
(function () {
  'use strict';

  // メニュー順（index.html の worksTree と同じ並び）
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

  // スラッグ→タイトル（メニューのリンクから）
  var titleMap = {};
  var menuLinks = document.querySelectorAll('.works-tree a');
  for (var i = 0; i < menuLinks.length; i++) {
    var href = (menuLinks[i].getAttribute('href') || '').replace('.html', '');
    titleMap[href] = menuLinks[i].textContent.trim();
  }

  var total = ORDER.length;
  mainEl.dataset.slug = curSlug;

  // スクロールで見えている案件に合わせて URL・タイトルを更新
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

  // 区切りパネルのスタイルを注入（HTML側は触らない）
  var style = document.createElement('style');
  style.textContent =
    '.work-divider{height:100vh;background:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 24px;box-sizing:border-box;}' +
    '.work-divider-inner{display:flex;flex-direction:column;align-items:center;gap:20px;color:#000;' +
    'filter:url(#distortion-light);' +
    'font-family:"redaction-35","dnp-shuei-gothic-gin-std","Noto Sans JP",sans-serif;}' +
    '.wd-folder{font-size:72px;line-height:1;opacity:0;transform:translateY(16px);' +
    'transition:opacity .45s ease,transform .45s ease;}' +
    '.wd-meta{display:flex;align-items:center;gap:18px;opacity:0;transform:translateY(16px);' +
    'transition:opacity .45s ease .08s,transform .45s ease .08s;}' +
    '.wd-next{font-size:15px;letter-spacing:0.45em;text-indent:0.45em;}' +
    '.wd-index{font-size:15px;letter-spacing:0.12em;}' +
    '.wd-title{font-size:clamp(40px,9vw,120px);font-weight:700;line-height:1.05;' +
    'opacity:0;transform:translateY(26px);transition:opacity .55s ease .16s,transform .55s ease .16s;}' +
    '.work-divider.is-active .wd-folder,' +
    '.work-divider.is-active .wd-meta,' +
    '.work-divider.is-active .wd-title{opacity:1;transform:none;}';
  document.head.appendChild(style);

  // 現在ページのフッターを再利用し、最後に1つだけ出す
  var curFooter = mainEl.querySelector('.work-footer');
  var footerHTML = curFooter ? curFooter.innerHTML : '';
  if (curFooter) curFooter.style.display = 'none';

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function makeDivider(slug, title) {
    var num = ORDER.indexOf(slug) + 1; // メニュー上の通し番号
    var div = document.createElement('div');
    div.className = 'work-divider';

    var inner = document.createElement('div');
    inner.className = 'work-divider-inner';

    var folder = document.createElement('span');
    folder.className = 'wd-folder';
    folder.textContent = '📁'; // 📁 閉じた状態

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

    inner.appendChild(folder);
    inner.appendChild(meta);
    inner.appendChild(t);
    div.appendChild(inner);
    return div;
  }

  // 区切りが画面に入ったらフォルダを開き、文字をフワッと出す（出入りで再生）
  var divIO = new IntersectionObserver(function (entries) {
    for (var d = 0; d < entries.length; d++) {
      var el = entries[d].target;
      var fo = el.querySelector('.wd-folder');
      if (entries[d].isIntersecting) {
        el.classList.add('is-active');
        if (fo) fo.textContent = '📂'; // 📂 開く
      } else {
        el.classList.remove('is-active');
        if (fo) fo.textContent = '📁'; // 📁 閉じる
      }
    }
  }, { threshold: 0.4 });

  // 以降の全案件をメニュー順で取得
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
