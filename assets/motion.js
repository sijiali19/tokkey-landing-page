// Site-wide scroll feel: damped smooth scrolling (desktop) + scroll-linked settle on the main visuals.
// Titles are handled by the word-rise reveal, so they are not moved here.
// Work happens only while the page is actually moving, with all reads before all writes.
(function(){
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(pointer: fine)').matches;

  var lenis = null;
  if (!RM && fine && window.Lenis) {
    lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 0.9,
      smoothWheel: true,
      anchors: { offset: -96 },
      prevent: function(node){ return !!(node.closest && node.closest('[data-lenis-prevent],.drawer,.sheet,.fxm-track,.s3-sc,.gl-masonry,textarea,select,iframe')); }
    });
    var st=document.createElement('style');st.textContent='html.lenis,html.lenis body{height:auto}.lenis.lenis-smooth{scroll-behavior:auto!important}.lenis.lenis-smooth [data-lenis-prevent]{overscroll-behavior:contain}.lenis.lenis-stopped{overflow:hidden}';document.head.appendChild(st);
    window.__lenis = lenis;
    (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    new MutationObserver(function(){
      var locked = document.documentElement.style.overflow === 'hidden';
      locked ? lenis.stop() : lenis.start();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
  }

  if (RM) return;

  var items = [];
  document.querySelectorAll('.fx-stage,.fm-img,.c6-st,.dp-media,.feat,.qsband').forEach(function(el){
    if (el.closest('#sx,#k2sec')) return;
    items.push({ el: el, kind: 'grow' });
  });
  document.querySelectorAll('.s3-scc img,.dp-hand img').forEach(function(el){
    items.push({ el: el, kind: 'para', box: el.parentElement });
    el.style.scale = '1.12';
  });
  if (!items.length) return;

  var ease = function(t){ return 1 - Math.pow(1 - t, 3); };
  var vh = innerHeight, queued = false;
  addEventListener('resize', function(){ vh = innerHeight; schedule(); }, { passive: true });

  function update(){
    queued = false;
    // 1) read everything
    var rs = items.map(function(it){ return (it.kind === 'para' ? it.box : it.el).getBoundingClientRect(); });
    // 2) write everything
    for (var i = 0; i < items.length; i++){
      var it = items[i], r = rs[i];
      if (r.bottom < -200 || r.top > vh + 200) continue;
      if (it.kind === 'grow'){
        var e = ease(Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.38))));
        it.el.style.scale = (0.96 + e * 0.04).toFixed(4);
      } else {
        var q = Math.min(1, Math.max(-1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
        it.el.style.translate = '0 ' + (q * 5).toFixed(2) + '%';
      }
    }
  }
  function schedule(){ if (!queued){ queued = true; requestAnimationFrame(update); } }
  addEventListener('scroll', schedule, { passive: true });
  if (lenis) lenis.on('scroll', schedule);
  schedule();
})();
