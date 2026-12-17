(function(){
  'use strict';
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');

  /* year */
  var yr=document.getElementById('yr'); if(yr) yr.textContent=new Date().getFullYear();

  /* opening film: Pause and Play */
  document.querySelectorAll('.film-ctrl').forEach(function(btn){
    btn.addEventListener('click',function(){
      var f=btn.closest('.film'); var p=f.classList.toggle('paused');
      btn.setAttribute('aria-pressed',p?'true':'false');
      btn.querySelector('.txt').textContent=p?'Play':'Pause';
      btn.querySelector('.ico').innerHTML=p?'<svg viewBox="0 0 10 10"><path d="M2.5 1.2v7.6L8.8 5z"/></svg>':'<svg><use href="#pause"/></svg>';
    });
  });

  /* sliding sheets: each sheet sticks, and the next one slides up over it (as in the approved mock) */
  var sheets=document.querySelectorAll('main .sheet');
  sheets.forEach(function(s,i){s.style.zIndex=i+1;});
  function fit(){sheets.forEach(function(s){s.style.top=Math.min(0,window.innerHeight-s.offsetHeight)+'px';});}
  window.addEventListener('load',fit); window.addEventListener('resize',fit); fit();
  if('ResizeObserver' in window){var ro=new ResizeObserver(fit); sheets.forEach(function(s){ro.observe(s);});}

  /* menu bar hides on scroll down and returns on scroll up; Back to top appears partway down */
  var bar=document.getElementById('topbar'), up=document.querySelector('.float-top'), last=0;
  window.addEventListener('scroll',function(){
    var y=window.scrollY;
    if(!bar.classList.contains('menu-open')&&!bar.classList.contains('phone-open')){
      if(y>last&&y>120) bar.classList.add('hidden'); else if(y<last) bar.classList.remove('hidden');
    }
    last=y; if(up) up.classList.toggle('show',y>500);
  },{passive:true});
  if(up) up.addEventListener('click',function(e){e.preventDefault();window.scrollTo({top:0,behavior:reduce.matches?'auto':'smooth'});var m=document.getElementById('main');if(m){m.setAttribute('tabindex','-1');m.focus({preventScroll:true});}});

  /* desktop menu panels */
  var scrim=document.querySelector('.scrim'), tab=bar.querySelector('.tab');
  var items=bar.querySelectorAll('[data-menu]'), openId=null, hoverT=null;
  function placeTab(btn){
    var r=btn.getBoundingClientRect(), b=bar.getBoundingClientRect(), panel=document.querySelector('#'+openId+' .panel');
    var pt=panel?panel.getBoundingClientRect().top:r.bottom+12;
    tab.style.left=(r.left-b.left-6)+'px'; tab.style.width=(r.width+12)+'px';
    tab.style.top=(r.top-b.top-6)+'px'; tab.style.height=(pt-r.top+8)+'px';
  }
  function closeMenus(focusBack){
    if(!openId) return;
    var btn=bar.querySelector('[data-menu="'+openId+'"]');
    document.getElementById(openId).hidden=true; btn.setAttribute('aria-expanded','false');
    bar.classList.remove('menu-open'); scrim.hidden=true; openId=null;
    if(focusBack) btn.focus();
  }
  function openMenu(id){
    if(openId===id) return; closeMenus(false); closePhone(false);
    var btn=bar.querySelector('[data-menu="'+id+'"]');
    document.getElementById(id).hidden=false; btn.setAttribute('aria-expanded','true');
    bar.classList.add('menu-open'); bar.classList.remove('hidden'); scrim.hidden=false; openId=id;
    requestAnimationFrame(function(){placeTab(btn);});
  }
  var fine=window.matchMedia('(hover: hover) and (pointer: fine)');
  items.forEach(function(btn){
    var id=btn.getAttribute('data-menu');
    btn.addEventListener('click',function(){ if(openId===id) closeMenus(false); else openMenu(id); });
    btn.addEventListener('mouseenter',function(){ if(!fine.matches) return; clearTimeout(hoverT); hoverT=setTimeout(function(){openMenu(id);},120); });
    btn.addEventListener('mouseleave',function(){ clearTimeout(hoverT); });
  });
  bar.addEventListener('mouseleave',function(){ if(!fine.matches) return; clearTimeout(hoverT); hoverT=setTimeout(function(){closeMenus(false);},250); });
  bar.addEventListener('mouseenter',function(){ clearTimeout(hoverT); },true);
  scrim.addEventListener('click',function(){closeMenus(false);closePhone(false);});
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'){ if(openId) closeMenus(true); if(phoneOpen) closePhone(true);} });
  window.addEventListener('resize',function(){ if(openId) placeTab(bar.querySelector('[data-menu="'+openId+'"]')); });

  /* phone menu */
  var mbtn=bar.querySelector('.menu-btn'), pm=document.getElementById('menu-phone'), phoneOpen=false;
  function closePhone(focusBack){
    if(!phoneOpen) return; pm.hidden=true; mbtn.setAttribute('aria-expanded','false');
    bar.classList.remove('phone-open'); scrim.hidden=true; phoneOpen=false; if(focusBack) mbtn.focus();
  }
  if(mbtn) mbtn.addEventListener('click',function(){
    if(phoneOpen){closePhone(false);return;}
    closeMenus(false); pm.hidden=false; mbtn.setAttribute('aria-expanded','true');
    bar.classList.add('phone-open'); bar.classList.remove('hidden'); scrim.hidden=false; phoneOpen=true;
  });
  window.matchMedia('(min-width: 901px)').addEventListener('change',function(){closePhone(false);closeMenus(false);});
  /* contact form: sends to Netlify Forms, then shows the thank-you or the failure card (5A) */
  var form=document.querySelector('form[data-form="contact"]');
  if(form){
    var sent=document.getElementById('form-sent'), failed=document.getElementById('form-failed');
    var submit=form.querySelector('button[type=submit]');
    form.addEventListener('submit',function(e){
      e.preventDefault();
      if(!form.reportValidity()) return;
      var data=new FormData(form);
      if(data.get('bot-field')) return;                      /* filled only by spam robots */
      submit.disabled=true;
      fetch(form.getAttribute('action')||'/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(data).toString()})
        .then(function(r){ if(!r.ok) throw new Error('status '+r.status); return r; })
        .then(function(){
          var first=(data.get('name')||'').trim().split(/\s+/)[0]||'there';
          sent.querySelector('[data-name]').textContent=first;
          sent.querySelector('[data-email]').textContent=(data.get('email')||'you');
          form.hidden=true; failed.hidden=true; sent.hidden=false; sent.focus();
        })
        .catch(function(){ form.hidden=true; sent.hidden=true; failed.hidden=false; failed.focus(); })
        .then(function(){ submit.disabled=false; });
    });
    sent.querySelector('[data-again]').addEventListener('click',function(){ form.reset(); sent.hidden=true; form.hidden=false; form.querySelector('input:not([type=hidden])').focus(); });
    failed.querySelector('[data-retry]').addEventListener('click',function(){ failed.hidden=true; form.hidden=false; submit.focus(); });
  }
})();
