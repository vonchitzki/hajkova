/* Marketa Hajkova: shared behaviour (menu, hero, reveal, gallery row, photo viewer) */
(function(){
  var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};

  /* mobile menu */
  var sheet=$('#sheet'),btn=$('#menuBtn');
  if(sheet&&btn){
    var setMenu=function(open){
      if(open)sheet.setAttribute('data-open','');else sheet.removeAttribute('data-open');
      btn.setAttribute('aria-expanded',open?'true':'false');
      document.body.classList.toggle('locked',open);
    };
    btn.addEventListener('click',function(){setMenu(!sheet.hasAttribute('data-open'));});
    $$('a',sheet).forEach(function(a){a.addEventListener('click',function(){setMenu(false);});});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&sheet.hasAttribute('data-open')){setMenu(false);btn.focus();}});
    window.matchMedia('(min-width:861px)').addEventListener('change',function(m){if(m.matches)setMenu(false);});
  }

  var io='IntersectionObserver' in window;

  /* homepage hero: hide once the page has covered it */
  var hero=$('#hero'),lift=$('#lift');
  if(hero&&lift&&io){
    new IntersectionObserver(function(e){hero.classList.toggle('is-past',!e[0].isIntersecting&&getComputedStyle(lift).display!=='none');}).observe(lift);
  }

  /* inner pages: hairline under the bar once content scrolls beneath it */
  var nav=$('#nav'),sentinel=$('#top');
  if(nav&&sentinel&&io){
    new IntersectionObserver(function(e){nav.classList.toggle('is-stuck',!e[0].isIntersecting);}).observe(sentinel);
  }

  /* reveal on scroll, once */
  if(io){
    var ro=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target);}});},{threshold:.15});
    $$('.reveal').forEach(function(el){ro.observe(el);});
  }else{$$('.reveal').forEach(function(el){el.classList.add('in');});}

  /* horizontal gallery row */
  $$('[data-row]').forEach(function(sec){
    var row=$('.row',sec),prev=$('[data-prev]',sec),next=$('[data-next]',sec),count=$('[data-count]',sec);
    var items=$$('figure',row),n=items.length;
    if(!n)return;
    /* frames differ in width: work from each frame's own offset */
    var pad=function(){return parseFloat(getComputedStyle(row).paddingLeft)||0;};
    var index=function(){
      var x=row.scrollLeft+pad()+4,i=0;
      for(var k=0;k<n;k++){if(items[k].offsetLeft-row.offsetLeft<=x)i=k;}
      return i;
    };
    var update=function(){
      var end=row.scrollLeft+row.clientWidth>=row.scrollWidth-2;
      count.textContent=(end?n:index()+1)+' / '+n;
      prev.disabled=row.scrollLeft<=2;
      next.disabled=end;
    };
    var go=function(d){
      var t=Math.min(n-1,Math.max(0,index()+d));
      row.scrollTo({left:items[t].offsetLeft-row.offsetLeft-pad(),behavior:'smooth'});
    };
    prev.addEventListener('click',function(){go(-1);});
    next.addEventListener('click',function(){go(1);});
    row.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){go(1);e.preventDefault();}if(e.key==='ArrowLeft'){go(-1);e.preventDefault();}});
    row.addEventListener('scroll',function(){window.requestAnimationFrame(update);},{passive:true});
    window.addEventListener('resize',update);
    update();
  });

  /* photo viewer for grids: full, uncropped photograph on white */
  var viewer=$('#viewer');
  if(viewer&&typeof viewer.showModal==='function'){
    var shots=$$('[data-full]'),img=$('img',viewer),vc=$('[data-count]',viewer),cur=0,opener=null;
    var show=function(i){
      cur=(i+shots.length)%shots.length;
      var b=shots[cur],t=$('img',b);
      img.src=b.getAttribute('data-full');
      img.alt=t?t.alt:'';
      vc.textContent=(cur+1)+' / '+shots.length;
    };
    shots.forEach(function(b,i){b.addEventListener('click',function(){opener=b;show(i);viewer.showModal();document.body.classList.add('locked');});});
    $('[data-prev]',viewer).addEventListener('click',function(){show(cur-1);});
    $('[data-next]',viewer).addEventListener('click',function(){show(cur+1);});
    $('[data-close]',viewer).addEventListener('click',function(){viewer.close();});
    viewer.addEventListener('close',function(){document.body.classList.remove('locked');img.removeAttribute('src');if(opener)opener.focus();});
    viewer.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){show(cur+1);}if(e.key==='ArrowLeft'){show(cur-1);}});
    var x0=null;
    viewer.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
    viewer.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)show(cur+(dx<0?1:-1));x0=null;});
  }else if(viewer){
    /* no <dialog> support: open the photograph itself */
    $$('[data-full]').forEach(function(b){b.addEventListener('click',function(){window.location.href=b.getAttribute('data-full');});});
  }
})();
