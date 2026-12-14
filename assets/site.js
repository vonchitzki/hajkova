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

  /* contact page: bridal intake or general enquiry */
  var choice=$$('.choice input');
  if(choice.length){
    var show=function(kind){
      var b=$('#form-bridal'),g=$('#form-general');
      b.hidden=kind!=='bridal';g.hidden=kind==='bridal';
      $$('.cp-form .sent').forEach(function(s){s.hidden=true;});
    };
    choice.forEach(function(r){r.addEventListener('change',function(){if(r.checked)show(r.value);});});
    if(/^#(dotaz|jiny-dotaz)$/.test(location.hash)){choice[1].checked=true;show('general');}
  }

  /* forms: validate in place, then POST to the form sender (worker/) which emails
     the reply. Spam guards: honeypot, minimum fill time, Cloudflare Turnstile.
     With FORM_ENDPOINT empty the forms fall back to the visitor's mail app. */
  var FORM_ENDPOINT='';      /* e.g. https://hajkova-forms.<account>.workers.dev */
  var TURNSTILE_SITEKEY='';  /* Cloudflare Turnstile site key */
  var shownAt=Date.now();
  var useApi=!!(FORM_ENDPOINT&&TURNSTILE_SITEKEY);
  var tsQueue=[];
  var tsRender=function(form){
    var box=form.querySelector('.ts');
    form._ts=window.turnstile.render(box,{sitekey:TURNSTILE_SITEKEY,appearance:'interaction-only',language:'cs',theme:'light'});
  };
  if(useApi&&$('form[data-mail]')){
    window.onTurnstileLoad=function(){tsQueue.forEach(tsRender);tsQueue=null;};
    var tsScript=document.createElement('script');
    tsScript.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';
    tsScript.async=true;tsScript.defer=true;
    document.head.appendChild(tsScript);
  }
  var hidden=function(form,name,value){
    var i=document.createElement('input');i.type='hidden';i.name=name;i.value=value;form.appendChild(i);return i;
  };
  var MSG={
    valueMissing:'Toto pole prosím vyplňte.',
    typeMismatch:{email:'Zkontrolujte prosím e-mailovou adresu.',url:'Odkaz by měl začínat https://'},
    consent:'Bez souhlasu vám nemohu odpovědět.'
  };
  var msgFor=function(el){
    if(el.type==='checkbox')return MSG.consent;
    if(el.validity.valueMissing)return MSG.valueMissing;
    if(el.validity.typeMismatch)return MSG.typeMismatch[el.type]||MSG.valueMissing;
    return el.validationMessage;
  };
  var errEl=function(el){return document.getElementById(el.id+'-err');};
  var check=function(el){
    var bad=!el.checkValidity(),err=errEl(el);
    el.setAttribute('aria-invalid',bad?'true':'false');
    if(err){err.textContent=bad?msgFor(el):'';err.hidden=!bad;}
    return !bad;
  };
  $$('form[data-mail]').forEach(function(form){
    var ctl=$$('input,textarea,select',form).filter(function(el){return el.willValidate;});
    ctl.forEach(function(el){
      el.addEventListener('blur',function(){if(el.value||el.getAttribute('aria-invalid')==='true')check(el);});
      el.addEventListener('input',function(){if(el.getAttribute('aria-invalid')==='true')check(el);});
      el.addEventListener('change',function(){if(el.type==='checkbox')check(el);});
    });
    var sent=form.parentElement.querySelector('.sent');
    var btn=form.querySelector('.submit');
    var formErr=document.createElement('p');
    formErr.className='err caps form-err';formErr.setAttribute('role','alert');formErr.hidden=true;
    btn.parentNode.insertBefore(formErr,btn);
    if(useApi){
      /* honeypot: off-screen field people never see, bots fill in */
      var trap=document.createElement('div');
      trap.className='hp';trap.setAttribute('aria-hidden','true');
      trap.innerHTML='<label>Nechte prázdné <input type="text" name="_hp" tabindex="-1" autocomplete="off"></label>'; /* static markup */
      form.appendChild(trap);
      hidden(form,'_t',String(shownAt));
      hidden(form,'_form',form.getAttribute('data-form')||'home');
      hidden(form,'_page',location.href.split('#')[0]);
      var box=document.createElement('div');box.className='ts';
      btn.parentNode.insertBefore(box,formErr);
      if(tsQueue)tsQueue.push(form);else tsRender(form);
    }
    var fail=function(text){formErr.textContent=text;formErr.hidden=false;};
    var busy=function(on){btn.disabled=on;form.setAttribute('aria-busy',on?'true':'false');};
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      var firstBad=null;
      ctl.forEach(function(el){if(!check(el)&&!firstBad)firstBad=el;});
      if(firstBad){firstBad.focus();return;}
      var lines=[],name='';
      $$('input,textarea,select',form).forEach(function(el){
        if(!el.name||el.type==='checkbox'||!el.value.trim())return;
        var label=form.querySelector('label[for="'+el.id+'"]');
        var key=label?label.childNodes[0].textContent.trim():el.name;
        if(/jméno/i.test(key))name=el.value.trim();
        lines.push(key+': '+(el.type==='date'?el.value.split('-').reverse().join('. '):el.value.trim()));
      });
      var subject=form.getAttribute('data-subject')+(name?' – '+name:'');
      var done=function(via){
        if(!sent)return;
        $$('[data-via]',sent).forEach(function(p){p.hidden=p.getAttribute('data-via')!==via;});
        var again=sent.querySelector('[data-again]');
        if(again)again.textContent=via==='post'?'Napsat další zprávu':'Upravit zprávu';
        form.hidden=true;sent.hidden=false;sent.focus();
      };
      formErr.hidden=true;
      if(useApi){
        var token=window.turnstile&&form._ts!==undefined?window.turnstile.getResponse(form._ts):'';
        if(!token){fail('Probíhá ověření proti spamu, zkuste to prosím za okamžik znovu.');return;}
        busy(true);
        fetch(FORM_ENDPOINT,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}})
          .then(function(r){return r.json().catch(function(){return {ok:false};}).then(function(j){return {status:r.status,ok:r.ok&&j.ok,error:j.error};});})
          .then(function(res){
            busy(false);
            window.turnstile.reset(form._ts);
            if(res.ok){form.reset();done('post');return;}
            if(res.error==='captcha')fail('Ověření proti spamu se nepovedlo. Zkuste to prosím znovu.');
            else if(res.status===429)fail('Příliš mnoho zpráv najednou. Zkuste to prosím za minutu.');
            else fail('Zprávu se nepodařilo odeslat. Zkuste to prosím znovu, nebo napište na '+form.getAttribute('data-mail')+'.');
          },function(){
            busy(false);
            fail('Zprávu se nepodařilo odeslat. Zkontrolujte připojení, nebo napište na '+form.getAttribute('data-mail')+'.');
          });
      }else{
        window.location.href='mailto:'+form.getAttribute('data-mail')+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\n\n'));
        done('mail');
      }
    });
    if(sent){
      var again=sent.querySelector('[data-again]');
      if(again)again.addEventListener('click',function(){sent.hidden=true;form.hidden=false;var f=$('input,textarea',form);if(f)f.focus();});
    }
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
