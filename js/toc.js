/* =========================================================
   記事ページ共通（js/toc.js）
   - スクロール進捗バー
   - 見出しから目次を自動生成（.article-summary の直後へ挿入）
   ========================================================= */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {

    /* 進捗バー */
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    document.body.appendChild(bar);
    var ticking = false;
    function updateBar() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, ratio)) + ')';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateBar); }
    }, { passive: true });
    updateBar();

    /* 目次 */
    var content = document.querySelector('.article-content');
    if (!content) return;
    var headings = Array.prototype.filter.call(
      content.querySelectorAll('h2'),
      function (h) { return !h.closest('.article-summary'); }
    );
    if (headings.length < 3) return;

    var nav = document.createElement('nav');
    nav.className = 'article-toc';
    nav.setAttribute('aria-label', '目次');
    var title = document.createElement('p');
    title.className = 'article-toc-title';
    title.textContent = '目次';
    nav.appendChild(title);
    var ol = document.createElement('ol');
    headings.forEach(function (h, i) {
      if (!h.id) h.id = 'section-' + (i + 1);
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent.trim();
      li.appendChild(a);
      ol.appendChild(li);
    });
    nav.appendChild(ol);

    var summary = content.querySelector('.article-summary');
    if (summary && summary.parentNode) {
      summary.parentNode.insertBefore(nav, summary.nextSibling);
    } else {
      content.insertBefore(nav, content.firstChild);
    }
  });
})();
