/* =========================================================
   イセキングのDX日和 アニメーション拡張（v4 / js/anim.js）
   - スクロール進捗バー
   - ステータス数字のカウントアップ
   - ヒーロー背景のパララックス
   - PCのみ: カードのポインタ傾斜（チルト）
   端末の「視差効果を減らす」設定では全て無効。
   ========================================================= */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  document.addEventListener('DOMContentLoaded', function () {

    /* 1. スクロール進捗バー */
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

    /* 2. ステータス数字のカウントアップ */
    var statsPanel = document.querySelector('.stats-panel');
    if (statsPanel && 'IntersectionObserver' in window) {
      var counted = false;
      var statObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting || counted) return;
          counted = true;
          statObserver.disconnect();
          statsPanel.querySelectorAll('.stat-number').forEach(function (el) {
            var target = parseInt(el.textContent, 10);
            if (isNaN(target)) return;
            var start = null;
            var duration = 900;
            function step(ts) {
              if (!start) start = ts;
              var t = Math.min(1, (ts - start) / duration);
              var eased = 1 - Math.pow(1 - t, 3);
              el.textContent = String(Math.round(target * eased));
              if (t < 1) window.requestAnimationFrame(step);
            }
            window.requestAnimationFrame(step);
          });
        });
      }, { threshold: 0.35 });
      statObserver.observe(statsPanel);
    }

    /* 3. ヒーロー背景のパララックス（流れるコードチップ帯を少し遅らせる） */
    var floatBg = document.querySelector('.hero-floating-bg');
    if (floatBg) {
      var pTicking = false;
      window.addEventListener('scroll', function () {
        if (pTicking) return;
        pTicking = true;
        window.requestAnimationFrame(function () {
          var y = window.scrollY;
          if (y < window.innerHeight * 1.2) {
            floatBg.style.transform = 'translateY(' + (y * 0.18) + 'px)';
          }
          pTicking = false;
        });
      }, { passive: true });
    }

    /* 4. カードのチルト（細かいポインタ=PCのみ、最大4度） */
    if (window.matchMedia('(pointer: fine)').matches) {
      document.querySelectorAll('.article-card, .creation').forEach(function (card) {
        card.addEventListener('pointermove', function (e) {
          var r = card.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - 0.5;
          var y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = 'perspective(900px) rotateY(' + (x * 4) + 'deg) rotateX(' + (-y * 4) + 'deg) translateY(-5px)';
        });
        card.addEventListener('pointerleave', function () {
          card.style.transform = '';
        });
      });
    }
  });
})();
