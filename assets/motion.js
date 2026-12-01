// Site-wide scroll feel: damped smooth scrolling (desktop) + scroll-linked settle on each section.
// Uses the individual `translate` / `scale` CSS properties so it never overrides an element's own transform.
(function(){
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(pointer: fine)').matches;

  // 1) Damped scrolling — mouse/trackpad only; touch keeps native momentum
  var lenis = null;
  if (!RM && fine && window.Lenis) {
    lenis = new Lenis({
      lerp: 0.09,
      wheelMultiplier: 0.9,
      smoothWheel: true,
      anchors: { offset: -96 },
      prevent: function(node){ return !!(node.closest && node.closest('[data-lenis-prevent],.drawer,.sheet,.fxm-track,.s3-sc,.gl-masonry,textarea,select')); }
    });
    var st=document.createElement('style');st.textContent='html.lenis,html.lenis body{height:auto}.lenis.lenis-smooth{scroll-behavior:auto!important}.lenis.lenis-smooth [data-lenis-prevent]{overscroll-behavior:contain}.lenis.lenis-stopped{overflow:hidden}';document.head.appendChild(st);
    window.__lenis = lenis;
    (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    // pause while a full-screen menu is open
    new MutationObserver(function(){
      var locked = document.documentElement.style.overflow === 'hidden';
      locked ? lenis.stop() : lenis.start();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
  }

  if (RM) return;

  // 2) Scroll-linked settle: headings rise into place, the main visual grows from 96% to 100%.
  //    Progress follows the scroll position (not a one-shot timer), so it feels attached to the hand.
  var SEL = {
    rise: '.fx-h,.fm-h,.c6-h,.nx-h,.s3-h,.s3-sch,.dp-h,.gl-head,.tf-brand,.d-top .h1,.art-h .h1',
    grow: '.fx-stage,.fm-img,.c6-st,.nx-fig,.dp-media,.s3-sc,.gl-masonry,.feat,.qsband'
  };
  var items = [];
  function collect(sel, kind){
    document.querySelectorAll(sel).forEach(function(el){
      if (el.closest('#sx,#s2sec')) return;            // hero + made-to-fit already drive their own motion
      items.push({ el: el, kind: kind });
      el.style.willChange = kind === 'rise' ? 'translate, opacity' : 'scale, translate';
    });
  }
  collect(SEL.rise, 'rise'); collect(SEL.grow, 'grow');
  // 3) Parallax depth (option A): photos drift inside their frames, so the frame and the picture
  //    move at different speeds. Pictures are scaled up a little so no edge ever shows.
  document.querySelectorAll('.s3-scc img,.dp-hand img').forEach(function(el){
    if (el.closest('#sx,#s2sec')) return;
    items.push({ el: el, kind: 'para', box: el.parentElement });
    el.style.willChange = 'translate'; el.style.scale = '1.12';
  });
  if (!items.length) return;

  var ease = function(t){ return 1 - Math.pow(1 - t, 3); };
  var vh = innerHeight;
  addEventListener('resize', function(){ vh = innerHeight; }, { passive: true });

  function frame(){
    for (var i = 0; i < items.length; i++){
      var it = items[i], r = it.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      // 0 when the element's top enters at the bottom of the screen, 1 by the time it reaches 62% of the height
      var p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.38)));
      var e = ease(p);
      if (it.kind === 'rise'){
        it.el.style.translate = '0 ' + ((1 - e) * 48).toFixed(1) + 'px';
        it.el.style.opacity = (0.15 + e * 0.85).toFixed(3);
      } else if (it.kind === 'grow'){
        it.el.style.scale = (0.94 + e * 0.06).toFixed(4);
        // the visual travels a little slower than the page: it lags below centre, leads above it
        var c = r.top + r.height / 2 - vh / 2;
        it.el.style.translate = '0 ' + (-c * 0.07).toFixed(1) + 'px';
      } else {
        // the picture inside its frame: from +5% (frame entering) to -5% (frame leaving)
        var b = it.box.getBoundingClientRect();
        var q = Math.min(1, Math.max(-1, (b.top + b.height / 2 - vh / 2) / (vh / 2 + b.height / 2)));
        it.el.style.translate = '0 ' + (q * 5).toFixed(2) + '%';
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
