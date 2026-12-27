/* Chave: a contagem própria do site, para o dashboard interno (a lista de eventos está em dashboard/coleta/eventos.js, no repositório "chave").
   Sem cookie e sem número de pessoa. Só conta nos endereços de verdade. Falha calada: se a coleta estiver fora, a página não muda.
   Para um aparelho não contar (João, sócio, testes): abrir uma vez chavetemporada.com.br/?nao-contar. Para voltar: ?contar. */
(function(){
  var NADA = function(){}; window.chaveMedir = NADA;
  if(!/^(www\.)?chavetemporada\.com\.br$/.test(location.hostname)) return;
  var q = new URLSearchParams(location.search), COLETA = 'https://chave-coleta.jgg190310.workers.dev/v';
  try{
    if(q.has('nao-contar')){ localStorage.setItem('chave:nao-contar','1'); alerta('Este aparelho não entra mais nas contas do Chave.'); }
    if(q.has('contar')){ localStorage.removeItem('chave:nao-contar'); alerta('Este aparelho voltou a contar.'); }
    if(localStorage.getItem('chave:nao-contar')) return;
  }catch(e){}
  function alerta(t){ document.addEventListener('DOMContentLoaded', function(){ var d=document.createElement('p'); d.setAttribute('role','status'); d.textContent=t; d.style.cssText='position:fixed;left:16px;right:16px;bottom:16px;z-index:99;margin:0;padding:14px;border-radius:12px;background:#F4F1EA;color:#191813;text-align:center;font:600 16px system-ui'; document.body.appendChild(d); }); }

  /* de onde veio: vale a primeira página da visita (guardado só enquanto a aba está aberta). Link novo com UTM troca. */
  var o = null, entrada = 1;
  try{ o = JSON.parse(sessionStorage.getItem('chave_origem')||'null'); if(o) entrada = 0; }catch(e){}
  if(!o || q.get('utm_source')){
    var fora = ''; try{ fora = document.referrer ? new URL(document.referrer).hostname : ''; }catch(e){}
    if(/(^|\.)(chavetemporada|painelchave)\.com\.br$/.test(fora)) fora = '';
    var ua = navigator.userAgent;
    o = { ref: fora, app: /Instagram/i.test(ua) ? 'instagram' : /FBAN|FBAV/i.test(ua) ? 'facebook' : '' };
    ['utm_source','utm_medium','utm_campaign','utm_content'].forEach(function(k){ if(q.get(k)) o[k] = q.get(k).slice(0,80); });
    if(q.has('gclid')) o.gclid = true;
    if(q.has('ind')) o.ind = true;
  }
  try{ sessionStorage.setItem('chave_origem', JSON.stringify(o)); }catch(e){}

  function manda(n, a){
    var t = JSON.stringify({ n: n, p: location.pathname, a: a||'', e: n==='visita' ? entrada : 0, o: o });
    try{ fetch(COLETA, { method:'POST', body:t, keepalive:true, credentials:'omit', headers:{'content-type':'text/plain'} }).catch(NADA); }catch(e){}
  }
  window.chaveMedir = manda; window.chaveOrigem = o;
  manda('visita');
  document.addEventListener('click', function(e){
    var el = e.target.closest && e.target.closest('[data-cta]'); if(!el) return;
    var c = el.dataset.cta; if(c.indexOf('assinar')===0) manda('clique_principal', c); else if(c.indexOf('whatsapp')===0) manda('clique_whatsapp', c);
  });
})();
