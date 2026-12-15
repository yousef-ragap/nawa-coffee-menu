(function(){
  var d=document.documentElement; d.classList.add('js');

  /* hero intro */
  var hero=document.getElementById('top');
  requestAnimationFrame(function(){requestAnimationFrame(function(){ if(hero) hero.setAttribute('data-revealed',''); });});

  /* scroll reveals */
  var els=[].slice.call(document.querySelectorAll('.reveal,.visit-in'));
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    },{threshold:0.1,rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add('is-visible'); }); }

  /* nav */
  var nav=document.querySelector('header nav');
  var navLogo=nav?nav.querySelector('a'):null;
  var NAV_OFF='bg-espresso/45 backdrop-blur-md';
  var NAV_ON='bg-espresso/85 shadow-[0_10px_40px_-20px_rgb(43_26_18)] backdrop-blur-md';
  var navOn=null;
  function syncNav(){
    var on=window.scrollY>40;
    if(on===navOn) return; navOn=on;
    if(nav) nav.className=nav.className.replace(on?NAV_OFF:NAV_ON, on?NAV_ON:NAV_OFF);
    if(navLogo){
      navLogo.classList.toggle('opacity-0',!on);
      navLogo.classList.toggle('pointer-events-none',!on);
      navLogo.classList.toggle('opacity-100',on);
    }
  }
  window.addEventListener('scroll',syncNav,{passive:true}); syncNav();

  /* mobile nav */
  var openBtn=document.querySelector('[aria-controls="mobile-nav"]');
  var mnav=document.getElementById('mobile-nav');
  var closeBtn=mnav?mnav.querySelector('button[aria-label="إغلاق القائمة"]'):null;
  function setMenu(open){
    if(!mnav) return;
    mnav.hidden=!open;
    document.body.style.overflow=open?'hidden':'';
    if(openBtn) openBtn.setAttribute('aria-expanded',open?'true':'false');
  }
  if(openBtn) openBtn.addEventListener('click',function(){setMenu(true);});
  if(closeBtn) closeBtn.addEventListener('click',function(){setMenu(false);});
  if(mnav) mnav.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(){setMenu(false);});});

  /* menu showcase */
  var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));
  var slides=[].slice.call(document.querySelectorAll('.sc-slide'));
  var texts=[].slice.call(document.querySelectorAll('.sc-text'));
  var thumbWrap=document.querySelector('[aria-label="المنتجات"]');
  var thumbs=thumbWrap?[].slice.call(thumbWrap.querySelectorAll('button')):[];
  var live=document.querySelector('p[aria-live="polite"]');
  var showcase=document.querySelector('[data-showcase]');
  var counts={};
  slides.forEach(function(s){var c=+s.dataset.cat; counts[c]=Math.max(counts[c]||0,+s.dataset.i+1);});
  var cur={cat:0,i:0};
  function paint(dir){
    tabs.forEach(function(t,idx){
      var on=idx===cur.cat;
      t.setAttribute('aria-selected',on?'true':'false'); t.tabIndex=on?0:-1;
      t.classList.toggle('text-coffee',on);
      t.classList.toggle('text-coffee/40',!on);
      t.classList.toggle('hover:text-coffee/70',!on);
    });
    slides.concat(texts).forEach(function(s){
      var on=(+s.dataset.cat===cur.cat && +s.dataset.i===cur.i);
      if(on){ s.setAttribute('data-current',''); s.dataset.pos='active'; s.setAttribute('aria-hidden','false'); }
      else { if(s.hasAttribute('data-current')) s.dataset.pos='leaving'; s.removeAttribute('data-current'); s.setAttribute('aria-hidden','true'); }
    });
    thumbs.forEach(function(b){
      var same=+b.dataset.cat===cur.cat, on=same&&+b.dataset.i===cur.i;
      b.style.display=same?'':'none';
      if(on) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current');
      b.classList.toggle('opacity-100',on); b.classList.toggle('opacity-50',!on);
      var ring=b.querySelector('span');
      if(ring){ ring.classList.toggle('ring-coffee/40',on); ring.classList.toggle('ring-transparent',!on); }
    });
    if(showcase) showcase.style.setProperty('--sc-from', dir<0?-1:1);
    if(live){
      var t=texts.filter(function(s){return +s.dataset.cat===cur.cat&&+s.dataset.i===cur.i;})[0];
      if(t){ var n=t.querySelector('h3'), p=t.querySelector('p.tabular-nums');
        live.textContent=(n?n.textContent:'')+(p?', '+p.textContent:''); }
    }
  }
  function go(cat,i,dir){
    var n=counts[cat]||1;
    cur={cat:cat,i:((i%n)+n)%n};
    paint(dir===undefined?1:dir);
  }
  tabs.forEach(function(t,idx){ t.addEventListener('click',function(){ go(idx,0, idx>=cur.cat?1:-1); }); });
  tabs.forEach(function(t,idx){
    t.addEventListener('keydown',function(e){
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        var next=(idx+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
        tabs[next].focus(); go(next,0,e.key==='ArrowRight'?1:-1);
      }
    });
  });
  document.querySelectorAll('.sc-arrows-mobile button, .mt-auto button[aria-label="المنتج السابق"], .mt-auto button[aria-label="المنتج التالي"]').forEach(function(b){
    var prev=b.getAttribute('aria-label')==='المنتج السابق';
    b.addEventListener('click',function(){ go(cur.cat, cur.i+(prev?-1:1), prev?-1:1); });
  });
  thumbs.forEach(function(b){
    b.addEventListener('click',function(){ go(+b.dataset.cat,+b.dataset.i, +b.dataset.i>=cur.i?1:-1); });
  });
  var stage=document.querySelector('#menu [role=tabpanel] .relative.aspect-square');
  if(stage){
    var x0=null;
    stage.addEventListener('pointerdown',function(e){ x0=e.clientX; });
    stage.addEventListener('pointerup',function(e){
      if(x0===null) return; var dx=e.clientX-x0; x0=null;
      if(Math.abs(dx)>40){ var fwd=dx<0; go(cur.cat, cur.i+(fwd?1:-1), fwd?1:-1); }
    });
  }
  document.addEventListener('keydown',function(e){
    if(!document.querySelector('#menu')) return;
    var r=document.getElementById('menu').getBoundingClientRect();
    if(r.top<window.innerHeight*0.6&&r.bottom>0){
      if(e.key==='ArrowRight'&&e.target===document.body){ go(cur.cat,cur.i-1,-1); }
      if(e.key==='ArrowLeft'&&e.target===document.body){ go(cur.cat,cur.i+1,1); }
    }
  });
  paint(1);
})();

const EN = {
  'جديدنا': 'New',
  'القائمة': 'Menu',
  'التجربة': 'Experience',
  'زورونا': 'Visit us',
  'English': 'العربية',
  'قهوة مختصة،': 'Specialty coffee,',
  'ننتظرك اليوم وكل يوم': 'waiting for you every day',
  'مرّر': 'Scroll',
  'جديد': 'New',
  'دبل براونيز': 'Double brownie',
  'براوني شوكولاتة كثيف': 'A dense chocolate brownie',
  '٨٥ ج.م': 'EGP 85',
  '٧٥ ج.م': 'EGP 75',
  '٨٠ ج.م': 'EGP 80',
  '٦٥ ج.م': 'EGP 65',
  '٥٠ ج.م': 'EGP 50',
  '٧٠ ج.م': 'EGP 70',
  '٦٠ ج.م': 'EGP 60',
  '٩٥ ج.م': 'EGP 95',
  'بارد': 'Cold',
  'ساخن': 'Hot',
  'حلويات': 'Desserts',
  'آيس لاتيه, ٠١ / ٠٤': 'Iced latte, 01 / 04',
  '٠١': '01', '٠٢': '02', '٠٣': '03', '٠٤': '04',
  'آيس لاتيه': 'Iced latte',
  'إسبريسو مزدوج على حليب بارد وثلج، بنكهة كراميل خفيفة وقوام ناعم.': 'A double espresso over cold milk and ice, with a light caramel note and a soft body.',
  'حليب كامل · ٣٥٠ مل': 'Whole milk · 350 ml',
  'آيس ماتشا': 'Iced matcha',
  'ماتشا يابانية مخفوقة مع الحليب والثلج': 'Japanese matcha shaken with milk and ice',
  'آيس دريب': 'Iced drip',
  'قهوة سوداء مقطرة على مهل وتُقدم مع الثلج بنكهة صافية ولمسة منعشة.': 'Slow-dripped black coffee served over ice, clean and refreshing.',
  'بدون حليب · ٣٠٠ مل': 'No milk · 300 ml',
  'آيس أمريكانو': 'Iced americano',
  'إسبريسو مع ماء بارد وثلج، نكهة نظيفة': 'Espresso with cold water and ice, a clean cup',
  'إسبريسو': 'Espresso',
  'شوت إسبريسو من حبوب نوى المحمّصة': 'A shot of espresso from Nawa roast',
  'شوت مفرد · ٣٠ مل': 'Single shot · 30 ml',
  'تحضير يدوي بالتقطير، كوب ٣٠٠ مل': 'Hand-poured filter, 300 ml cup',
  'فلات وايت': 'Flat white',
  'إسبريسو مع حليب مبخّر بقوام مخملي': 'Espresso with velvet-steamed milk',
  'حليب كامل · ٢٠٠ مل': 'Whole milk · 200 ml',
  'لاتيه': 'Latte',
  'إسبريسو مع حليب مبخّر ورغوة ناعمة': 'Espresso with steamed milk and soft foam',
  'حليب كامل · ٣٠٠ مل': 'Whole milk · 300 ml',
  'براوني شوكولاتة غامق بحجم مضاعف، قشرة لامعة وقلب طري، يُقدّم مع فنجان إسبريسو.': 'A deep chocolate brownie, double size, glossy top and a soft centre, served with an espresso.',
  'يقدّم دافئًا': 'Served warm',
  'كوكيز': 'Cookies',
  'كوكيز شوكولاتة مخبوزة طازجة': 'Chocolate cookies baked fresh',
  'طازج من الفرن': 'Fresh from the oven',
  'تشيز كيك': 'Cheesecake',
  'تشيز كيك كريمي بقاعدة بسكويت': 'Creamy cheesecake on a biscuit base',
  'يقدّم باردًا': 'Served chilled',
  'قهوتنا': 'Our coffee',
  'وحبوبنا …': 'and our beans …',
  'عبق مميز، ونكهات غنية، وتجربة قهوة جديدة في منزلك. أكياس ٢٥٠ جرام محمصة أسبوعيًا.': 'A distinct aroma, rich flavour and a new coffee experience at home. 250 g bags, roasted weekly.',
  'العنوان': 'Address',
  'القاهرة، مصر': 'Cairo, Egypt',
  'أوقات العمل': 'Opening hours',
  'يوميًا من ٩ صباحًا حتى ١ بعد منتصف الليل': 'Daily, 9 am to 1 am',
  'يوميًا من الساعة ٩ صباحًا حتى الساعة ١ بعد منتصف الليل': 'Daily from 9 in the morning until 1 after midnight',
  'الاتجاهات': 'Directions',
  'التواصل': 'Contact',
  '[أضف رقم التواصل]': '[Add phone number]',
  'إنستغرام': 'Instagram',
  '[أضف حساب إنستغرام]': '[Add Instagram account]',
  'نوى — قهوة مختصة · لحظات تستحق التذوق': 'Nawa — specialty coffee · moments worth savouring',
  'العودة للأعلى': 'Back to top',
  '© ٢٠٢٦': '© 2026',
  'جميع الحقوق محفوظة.': 'All rights reserved.',
  'تصميم': 'Design'
};

(function () {
  var root = document.documentElement;
  var nodes = [];
  var originals = [];
  var dirEls = [];
  var isEn = false;

  function collectDirs() {
    dirEls = [].slice.call(document.body.querySelectorAll('[dir="rtl"]')).filter(function (el) {
      return !el.closest('svg');
    });
  }

  function applyDirs(en) {
    for (var i = 0; i < dirEls.length; i++) dirEls[i].setAttribute('dir', en ? 'ltr' : 'rtl');
  }

  function collect() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = w.nextNode())) {
      var parent = n.parentElement;
      if (!parent) continue;
      if (parent.closest('svg, script, style, noscript')) continue;
      var raw = n.nodeValue;
      var key = raw.replace(/\s+/g, ' ').trim();
      if (!key || !EN[key]) continue;
      nodes.push(n);
      originals.push(raw);
    }
  }

  function apply(en) {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (en) {
        var raw = originals[i];
        var key = raw.replace(/\s+/g, ' ').trim();
        var lead = raw.match(/^\s*/)[0];
        var trail = raw.match(/\s*$/)[0];
        n.nodeValue = lead + EN[key] + trail;
      } else {
        n.nodeValue = originals[i];
      }
    }
  }

  function toggle() {
    isEn = !isEn;
    if (!nodes.length) collect();
    if (!dirEls.length) collectDirs();
    root.lang = isEn ? 'en' : 'ar';
    root.dir = isEn ? 'ltr' : 'rtl';
    apply(isEn);
    applyDirs(isEn);
    document.querySelectorAll('header button[hrefLang="en"], footer button[hrefLang="en"]').forEach(function (b) {
      b.setAttribute('aria-pressed', isEn ? 'true' : 'false');
      b.title = isEn ? 'العودة إلى العربية' : 'Read the site in English';
    });
  }

  document.querySelectorAll('header button[hrefLang="en"], footer button[hrefLang="en"]').forEach(function (b) {
    b.addEventListener('click', toggle);
  });
})();
