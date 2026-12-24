/* Chave: script das páginas de venda v2 (o comum de verdade, UTMs, Pixel e barra fixa, fica no /assets/lp.js).
   Carregue depois do lp.js: <script src="/assets/v2.js" defer></script>. */
(function(){
  /* ViewContent: na main ele só disparava no clique em "ver o painel", e estas páginas não têm esse link.
     Aqui ele marca quem ficou 60 s na página (mesma regra do commit 9e1c10a do branch lp-conversao).
     Se esse lp.js novo entrar na main, apague este bloco para não contar em dobro. */
  setTimeout(function(){ if(document.visibilityState==='visible' && window.fbq) fbq('track','ViewContent',{content_name:'ficou60s', lp:document.body.dataset.lp||'home'}); }, 60000);
})();
