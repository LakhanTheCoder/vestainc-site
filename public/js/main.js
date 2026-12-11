(function(){
  var h=document.getElementById('siteHeader'),b=document.getElementById('burger'),n=document.getElementById('gnav');
  function sc(){h.classList.toggle('scrolled',window.scrollY>40)}sc();window.addEventListener('scroll',sc,{passive:true});
  b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
  // reveal on scroll
  var els=document.querySelectorAll('.sec h2,.sec .card,.stat,.steps li,.news-list li,.logo-card,.timeline li,.people figure,.flow6 li,.roles div');
  els.forEach(function(e){e.classList.add('rv')});
  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12}):null;
  els.forEach(function(e){io?io.observe(e):e.classList.add('in')});
  // count up
  var cio=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;cio.unobserve(x.target);var el=x.target,to=+el.dataset.count,t0=performance.now(),d=1400;
    (function f(t){var p=Math.min((t-t0)/d,1),e=1-Math.pow(1-p,3);el.textContent=Math.round(to*e);if(p<1)requestAnimationFrame(f)})(t0)})},{threshold:.4});
  document.querySelectorAll('[data-count]').forEach(function(e){cio.observe(e)});
  // news filter
  var f=document.getElementById('newsFilters');
  if(f)f.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;f.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===t)});
    document.querySelectorAll('#newsList li').forEach(function(li){li.hidden=t.dataset.f!=='all'&&li.dataset.cat!==t.dataset.f})});
  // contact form: AJAX post to /contact (falls back to normal post)
  var form=document.getElementById('contactForm');
  if(form&&window.fetch)form.addEventListener('submit',function(e){e.preventDefault();
    var box=document.getElementById('errBox'),list=document.getElementById('errList'),data=new URLSearchParams(new FormData(form));
    fetch('/contact',{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/x-www-form-urlencoded'},body:data}).then(function(r){return r.json()}).then(function(j){
      if(j.ok){location.href='/contact/?sent=1'}else{list.innerHTML='';j.errors.forEach(function(m){var li=document.createElement('li');li.textContent=m;list.appendChild(li)});box.hidden=false;box.scrollIntoView({behavior:'smooth',block:'center'})}
    }).catch(function(){form.submit()})});
  var sm=document.getElementById('sentMsg');if(sm)sm.scrollIntoView({block:'center'});
})();
