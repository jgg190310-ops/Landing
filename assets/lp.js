/* Chave: script comum das LPs. Configuração no <body data-lp="..." data-wa-texto="...">. */
(function(){
  document.documentElement.classList.add('js');
  var B = document.body, LP = B.dataset.lp || 'lp', WA = '553121810827';
  var TEXTOS = {
    padrao: B.dataset.waTexto || 'Olá! Vi o Chave e quero juntar o Airbnb e o Booking num calendário só.',
    mais10: 'Olá! Tenho mais de 10 imóveis e quero saber do Chave.',
    duvida: 'Olá! Tenho uma dúvida sobre o Chave:',
    oferta: 'Olá! Quero começar o Chave com 15 dias grátis (condição de lançamento).'
  };

  /* UTM: guarda na sessão e leva para o WhatsApp e para o painel */
  var q = new URLSearchParams(location.search), utm = {};
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){ if(q.get(k)) utm[k]=q.get(k); });
  try{
    if(Object.keys(utm).length) sessionStorage.setItem('chave_utm', JSON.stringify(utm));
    else utm = JSON.parse(sessionStorage.getItem('chave_utm')||'{}');
  }catch(e){}
  var ref = [LP, utm.utm_campaign, utm.utm_content].filter(Boolean).join(' · ');
  document.querySelectorAll('[data-wa]').forEach(function(a){
    var t = TEXTOS[a.dataset.wa] || TEXTOS.padrao;
    a.href = 'https://wa.me/'+WA+'?text='+encodeURIComponent(t+'\n\n(ref: '+ref+')');
    a.target = '_blank'; a.rel = 'noopener';
  });
  var qs = new URLSearchParams(utm); qs.set('lp', LP);
  /* fbclid do anúncio: segue até o checkout junto com as UTMs (fica guardado na sessão, como elas) */
  try{
    var fbc = q.get('fbclid') || sessionStorage.getItem('chave_fbclid') || '';
    if(q.get('fbclid')) sessionStorage.setItem('chave_fbclid', q.get('fbclid'));
    if(fbc) qs.set('fbclid', fbc);
  }catch(e){ if(q.get('fbclid')) qs.set('fbclid', q.get('fbclid')); }
  if(/^[A-Za-z0-9]{6,10}$/.test(q.get('ind')||'')) qs.set('ind', q.get('ind').toUpperCase()); /* link de indicação: o código segue até o checkout */
  document.querySelectorAll('a[href^="https://painelchave.com.br/#exemplo"]').forEach(function(a){
    a.href = 'https://painelchave.com.br/?'+qs.toString()+'#exemplo';
  });
  /* Começar grátis e os planos: abrem o checkout da landing (/comecar), no plano tocado (ou no de 1 casa), levando a origem do anúncio */
  document.querySelectorAll('a[data-mp]').forEach(function(a){
    var p = new URLSearchParams(qs); p.set('plano', a.dataset.plano || 'c1'); /* sem plano no botão: o de 1 casa, que a pessoa troca no checkout */ if(LP === '3d') p.set('oferta', '3d');
    a.href = '/comecar/?'+p.toString();
  });

  /* Eventos para Pixel e GA4 (só contam quando instalados) */
  document.addEventListener('click', function(e){
    var el = e.target.closest('[data-cta]'); if(!el) return;
    var nome = el.dataset.cta, wa = nome.indexOf('whatsapp')===0, ass = nome.indexOf('assinar')===0;
    if(window.fbq) fbq('track', ass ? 'InitiateCheckout' : (wa ? 'Contact' : 'ViewContent'), {content_name:nome, lp:LP, value:49.90, currency:'BRL'});
    if(window.gtag) gtag('event', ass ? 'begin_checkout' : (wa ? 'clique_whatsapp' : 'abrir_exemplo'), {cta:nome, lp:LP});
  });

  /* Funil do site: rolagem, seções vistas, tempo e dúvidas abertas (Pixel, eventos personalizados) */
  var DISP = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'celular' : 'computador';
  var ev = function(nome, dados){ dados = dados||{}; dados.lp = LP; dados.dispositivo = DISP; if(window.fbq) fbq('trackCustom', nome, dados); if(window.gtag) gtag('event', nome, dados); };
  var marcas = [25,50,75,90], feitas = {};
  window.addEventListener('scroll', function(){
    var h = document.documentElement, pct = (h.scrollTop + innerHeight) / h.scrollHeight * 100;
    marcas.forEach(function(m){ if(pct >= m && !feitas[m]){ feitas[m]=1; ev('Rolagem'+m); } });
  }, {passive:true});
  if('IntersectionObserver' in window){
    var vistas = {};
    var obs = new IntersectionObserver(function(es){ es.forEach(function(e){
      var id = e.target.id; if(e.isIntersecting && !vistas[id]){ vistas[id]=1; ev('Viu_'+id); obs.unobserve(e.target); }
    }); }, {rootMargin:'-45% 0px -45% 0px'});
    ['oferta','como','preco','duvidas'].forEach(function(id){ var el=document.getElementById(id); if(el) obs.observe(el); });
  }
  [15,60].forEach(function(seg){ setTimeout(function(){ if(document.visibilityState==='visible') ev('Ficou'+seg+'s'); }, seg*1000); });
  document.querySelectorAll('details').forEach(function(d){
    d.addEventListener('toggle', function(){ if(d.open){ var t=(d.querySelector('summary')||d).textContent.trim().slice(0,60); ev('AbriuDuvida',{duvida:t}); } });
  });

  var IO = 'IntersectionObserver' in window;
  /* ?estatico=1: tudo já aparece, sem animação (para prints) */
  if(q.has('estatico')){
    IO = false; document.documentElement.classList.add('estatico');
    var st=document.createElement('style'); st.textContent='*,*::before,*::after{transition:none!important;animation-delay:0s!important;animation-duration:0s!important}';
    document.head.appendChild(st);
  }

  /* Topo que muda depois da primeira tela */
  var topo = document.querySelector('.topo');
  if(topo){
    var rol = function(){ topo.classList.toggle('on', scrollY > innerHeight*0.55); };
    addEventListener('scroll', rol, {passive:true}); rol();
  }

  /* Barra fixa no celular: aparece quando o botão principal sai da tela; some no preço e no fim */
  var barra = document.querySelector('.barra'), heroBtn = document.querySelector('[data-hero-cta]');
  if(barra && heroBtn && IO){
    var fora=false, esconde=0;
    var upd = function(){ barra.classList.toggle('on', fora && esconde===0); };
    new IntersectionObserver(function(e){ fora=!e[0].isIntersecting; upd(); }).observe(heroBtn);
    document.querySelectorAll('[data-esconde-barra]').forEach(function(el){
      var dentro=false;
      new IntersectionObserver(function(e){
        if(e[0].isIntersecting!==dentro){ dentro=e[0].isIntersecting; esconde+=dentro?1:-1; upd(); }
      },{threshold:.2}).observe(el);
    });
  }

  /* Aparecer ao rolar */
  var rv = document.querySelectorAll('.rv');
  if(IO){
    var o = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); o.unobserve(e.target); } }); },{threshold:.12, rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el){ o.observe(el); });
  } else rv.forEach(function(el){ el.classList.add('in'); });

  /* Números que contam */
  function brl(n, dec){ var s=n.toFixed(dec).replace('.',','); return s.replace(/\B(?=(\d{3})+(?!\d))/g,'.'); }
  document.querySelectorAll('[data-conta]').forEach(function(el){
    var alvo=parseFloat(el.dataset.conta), dec=+(el.dataset.dec||0), pre=el.dataset.pre||'', suf=el.dataset.suf||'';
    var roda=function(){
      if(!IO || matchMedia('(prefers-reduced-motion: reduce)').matches){ el.textContent=pre+brl(alvo,dec)+suf; return; }
      var t0=null, dur=1400;
      var passo=function(t){ if(!t0)t0=t; var p=Math.min(1,(t-t0)/dur), v=alvo*(1-Math.pow(1-p,3)); el.textContent=pre+brl(v,dec)+suf; if(p<1) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    };
    if(IO){ var oo=new IntersectionObserver(function(e){ if(e[0].isIntersecting){ roda(); oo.disconnect(); } },{threshold:.5}); oo.observe(el); } else roda();
  });

  /* Abas: [data-abas] com botões [data-aba="x"] e painéis [data-painel="x"] */
  document.querySelectorAll('[data-abas]').forEach(function(g){
    var bts=g.querySelectorAll('[data-aba]'), pns=g.querySelectorAll('[data-painel]');
    var abre=function(id){
      bts.forEach(function(b){ var on=b.dataset.aba===id; b.classList.toggle('on',on); b.setAttribute('aria-selected',on); });
      pns.forEach(function(p){ p.classList.toggle('on', p.dataset.painel===id); });
    };
    bts.forEach(function(b){ b.addEventListener('click', function(){ abre(b.dataset.aba); g.dataset.tocou='1'; }); });
    if(g.dataset.auto){
      var i=0, ids=[].map.call(bts,function(b){return b.dataset.aba;});
      setInterval(function(){ if(g.dataset.tocou) return; i=(i+1)%ids.length; abre(ids[i]); }, +g.dataset.auto);
    }
  });

  /* Rolagem com tela fixa: [data-rolo] com passos [data-passo="x"] e telas [data-tela="x"] */
  document.querySelectorAll('[data-rolo]').forEach(function(g){
    if(!IO) return;
    var telas=g.querySelectorAll('[data-tela]'), passos=g.querySelectorAll('[data-passo]');
    var o=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){
      var id=e.target.dataset.passo;
      passos.forEach(function(p){ p.classList.toggle('on', p===e.target); });
      telas.forEach(function(t){ t.classList.toggle('on', t.dataset.tela===id); });
    } }); },{rootMargin:'-45% 0px -45% 0px'});
    passos.forEach(function(p){ o.observe(p); });
  });

  /* Barras de comparação animadas */
  document.querySelectorAll('[data-barras]').forEach(function(el){
    if(!IO){ el.classList.add('visto'); return; }
    var o=new IntersectionObserver(function(e){ if(e[0].isIntersecting){ el.classList.add('visto'); o.disconnect(); } },{threshold:.3}); o.observe(el);
  });

  /* Vídeo: carrega e toca sozinho (sem som, em repetição) quando chega perto da tela */
  var player = document.getElementById('player');
  if(player){
    var tocou=false, v=null;
    var montar=function(){
      if(v) return v;
      v=document.createElement('video');
      v.muted=true; v.defaultMuted=true; v.loop=true; v.playsInline=true; v.autoplay=true; v.preload='auto';
      v.setAttribute('muted',''); v.setAttribute('playsinline',''); v.setAttribute('loop','');
      v.poster='/img/video-capa.webp'; v.src='/video/chave.mp4';
      v.addEventListener('playing', function(){ if(!tocou){ tocou=true; if(window.fbq) fbq('trackCustom','AssistiuVideo',{lp:LP}); } });
      player.innerHTML=''; player.appendChild(v); return v;
    };
    var tocar=function(){ var x=montar(); if(x.play) x.play().catch(function(){}); };
    player.querySelector('button').addEventListener('click', tocar);
    if(IO){
      new IntersectionObserver(function(es){ es.forEach(function(e){
        if(e.isIntersecting) tocar(); else if(v && v.pause) v.pause();
      }); },{rootMargin:'200px 0px'}).observe(player);
    }
  }

  /* Calculadora de preço */
  var qtdEl = document.getElementById('qtd');
  if(qtdEl){
    var qtd=1, IMOVEL=150;
    var real=function(n){ var s=n.toFixed(2).replace('.',','); s=s.replace(/,00$/,''); return 'R$ '+s.replace(/\B(?=(\d{3})+(?!\d))/g,'.'); };
    var calc=function(){
      var p=document.querySelector('input[name="plano"]:checked'), m=parseFloat(p.dataset.valor);
      qtdEl.textContent=qtd;
      document.getElementById('total').textContent=real(qtd*IMOVEL+m);
      document.getElementById('total-txt').textContent=real(qtd*IMOVEL)+' de '+qtd+(qtd===1?' casa':' casas')+', uma vez, mais '+real(m)+' do plano '+p.dataset.nome+'.';
    };
    document.querySelectorAll('[data-qtd]').forEach(function(b){ b.addEventListener('click',function(){ qtd=Math.min(10,Math.max(1,qtd+ +b.dataset.qtd)); calc(); }); });
    document.querySelectorAll('input[name="plano"]').forEach(function(r){ r.addEventListener('change',calc); });
    calc();
  }
})();
