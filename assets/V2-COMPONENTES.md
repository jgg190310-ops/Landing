# Páginas v2: componentes prontos

Molde aprovado: `/index.html`. Estilo: `/assets/v2.css`. Script da página: `/assets/v2.js` (o comum de verdade, UTMs, Pixel, barra fixa e eventos, fica no `/assets/lp.js`).
Monte a página só com as classes abaixo. Não escreva `<style>` próprio nem `style=""`. Se faltar um componente, acrescente no fim do `v2.css`, com comentário, e anote aqui.

Esqueleto da página: herói, como funciona, o que você ganha, preço, dúvidas, fechamento. De 5 a 7 telas de celular. Um botão de ouro por tela.

## 1. Como montar uma página

### `<head>` (nesta ordem)

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- imagem principal (a do celular do herói): preload com os mesmos srcset e sizes do <img> -->
<link rel="preload" as="image" href="/img/v2/heroi-agenda-560.webp" imagesrcset="/img/v2/heroi-agenda-420.webp 420w, /img/v2/heroi-agenda-500.webp 500w, /img/v2/heroi-agenda-560.webp 560w" imagesizes="(min-width: 900px) 300px, 248px" fetchpriority="high">
<title>...</title>
<meta name="description" content="...">
<meta name="theme-color" content="#0B0B0A">
<meta property="og:title" content="..."><meta property="og:description" content="...">
<meta property="og:image" content="https://chavetemporada.com.br/img/v2/PAGINA/og.jpg"><!-- og própria, 1200x630, sem foto de IA e sem data; a da home é /img/v2/og-home.jpg. Nunca use /img/og.jpg (antiga, com "só até 31/12") --><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="https://chavetemporada.com.br/PAGINA/">
<link rel="canonical" href="https://chavetemporada.com.br/PAGINA/">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="preload" as="font" type="font/woff2" href="/assets/fontes/sora-400.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="/assets/fontes/inter-tight-400.woff2" crossorigin>
<!-- CSS crítico: cópia idêntica do trecho marcado no início do /assets/v2.css (fontes, base e primeira tela).
     O /assets/v2.css inteiro carrega depois da imagem principal (script logo abaixo do herói), para não disputar a banda com ela. -->
<style>
COLE AQUI, SEM MUDAR NADA, o que está entre as linhas "CSS CRÍTICO: início" e "CSS CRÍTICO: fim" do /assets/v2.css
</style>
<noscript><link rel="stylesheet" href="/assets/v2.css"></noscript>
<!-- Meta Pixel: copie o bloco inteiro do /index.html (init 1867295224519431 + PageView + noscript) -->
</head>
```

Por que assim: com o `v2.css` num `<link>` comum no `<head>`, a primeira tela atrasa (medido no molde, 4G lento com CPU 4x: LCP +80 a +100 ms e primeira pintura +280 a +700 ms). Com o `<link>` no corpo, logo depois do herói, o LCP passa de 1,5 s no 4G lento do DevTools. Com o crítico inline e o resto carregado depois da imagem, o LCP fica igual ao da página com tudo inline (diferença de 0 a 30 ms, dentro do ruído) e a primeira pintura fica mais cedo.

### `<body>`

```html
<body data-lp="ID-DA-PAGINA">
<main id="inicio">

<section class="heroi"> ... (componentes 2 a 6) ... </section>
<script>
/* Estilo do resto da página: /assets/v2.css entra quando a imagem principal termina (ou em 2,5 s), assim não atrasa a primeira tela. */
(function(){var f=0,c=function(){if(f)return;f=1;var l=document.createElement('link');l.rel='stylesheet';l.href='/assets/v2.css';document.head.appendChild(l);},i=document.querySelector('img[fetchpriority=high]');if(!i||i.complete)c();else{i.addEventListener('load',c);i.addEventListener('error',c);setTimeout(c,2500);}})();
</script>

<section class="sec dia" id="como"> ... </section>
<section class="sec" id="oferta"> ... </section>
<section class="sec noite-2" id="preco" data-esconde-barra> ... </section>
<section class="sec dia" id="duvidas"> ... </section>
<section class="sec final" data-esconde-barra> ... </section>

</main>
<footer> ... </footer>
<div class="barra"> ... </div>

<script src="/assets/medir.js" defer></script>
<script src="/assets/lp.js" defer></script>
<script src="/assets/v2.js" defer></script>
</body>
</html>
```

Regras que o teste confere:
- Só a imagem principal leva `fetchpriority="high"` (o script acima procura por ela). As outras: `loading="lazy" decoding="async" fetchpriority="low"`, sempre com `width` e `height`.
- A primeira tela (360x800, 390x844 e 1366x860) só pode usar o que está no trecho crítico: topo, logo, selo, h1, sub, botão, garantias, celular com tela, cartão de vidro e o começo da seção seguinte (`.sec`, `.dia`, `.noite-2`, `.w`, `.estreito`, `.rotulo`, `h2`, `.lead`, `.miudo`). Se precisar de outra coisa lá em cima, mova a regra para dentro do trecho crítico do `v2.css` e atualize o `<style>` de todas as páginas.
- Rastreio: `data-lp` no `<body>` (vai para as UTMs e para o checkout; `3d` acrescenta `oferta=3d`). Use os ids `como`, `oferta`, `preco`, `duvidas` (o `lp.js` dispara `Viu_<id>`), e `inicio` no `<main>`.
- `data-cta`: começa com `assinar-` (Pixel `InitiateCheckout`), `whatsapp-` (`Contact`) ou outro nome (`ViewContent`). Padrão: `assinar-hero`, `assinar-oferta`, `assinar-plano-c1`, `assinar-preco`, `assinar-fim`, `assinar-barra`, `whatsapp-duvida`, `whatsapp-rodape`, `whatsapp-barra`.
- `data-mp` em todo link que vai para o checkout: o `lp.js` troca o `href` por `/comecar/?<UTMs>&lp=<id>` (com `&plano=` quando tem `data-plano`).
- `data-wa="padrao|duvida|mais10|oferta|..."`: link do WhatsApp com o texto certo e a origem. O `href` pode ser `#`.
- Exatamente um `data-hero-cta` (o botão do herói): a barra fixa aparece quando ele sai da tela. `data-esconde-barra` esconde a barra numa seção (preço e fechamento).
- `?estatico=1` na URL desliga animações (para prints).

## 2. Topo

```html
<div class="topo">
  <span class="logo"><img src="/icon.svg" alt="" width="30" height="30">Chave</span>
  <span class="selo-topo">15 dias grátis</span>
</div>
```

## 3. Herói: título, sub, botão principal e garantias

`.heroi > .w > .topo + .heroi-grade > .heroi-texto + .lado`. No celular fica centralizado; a partir de 900 px, texto à esquerda e celular à direita.

```html
<section class="heroi">
  <div class="w">
    (topo)
    <div class="heroi-grade">
      <div class="heroi-texto">
        <h1>Frase curta com <em>a parte que importa</em> em ouro.</h1>
        <p class="sub">Uma linha dizendo o que é e para quem.</p>
        <a class="botao botao-ouro largo" href="/comecar/" data-mp data-cta="assinar-hero" data-hero-cta>Começar meus 15 dias grátis <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        <p class="garantias"><span>(✓)Cancele quando quiser</span><span>(✓)a partir de R$ 49,90/mês</span></p>
      </div>
      <div class="lado"> (celular com tela + cartão de vidro) </div>
    </div>
  </div>
</section>
```

O `(✓)` é este SVG (o mesmo em `.garantias` e `.inclui`):
`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`

O título tem que caber de modo que o botão fique visível sem rolar em 360x800 (no molde o botão termina em 301 px de altura).

## 4. Botão principal

```html
<a class="botao botao-ouro largo" href="/comecar/" data-mp data-cta="assinar-oferta">Começar meus 15 dias grátis</a>
```
`.largo` ocupa a largura toda no celular; dentro de `.soma`, `.preco-acao` e `.final` ele volta ao tamanho do texto a partir de 640 px. Um botão de ouro por tela. Altura 56 px (52 px na barra).

## 5. Selos e rótulos

```html
<span class="selo-topo">15 dias grátis</span>          <!-- pílula do topo -->
<span class="brinde">De brinde</span>                   <!-- pílula pequena dentro de um h3 da pilha -->
<span class="rotulo">Como funciona</span>               <!-- rótulo da seção, acima do h2 -->
<h2>Três passos. <em>Nenhuma senha.</em></h2>          <!-- em: ouro na noite, latão no dia -->
<p class="lead">Texto de apoio do h2.</p>
<p class="miudo">Condição de lançamento, por tempo limitado.</p>
```

## 6. Celular com tela (e o cartão de vidro)

Use só telas reais do painel (versões leves em `/img/v2/`, geradas com `conv-tools/imagens.py` a partir de `~/chave/marca-premium/telas/`). Proporção da tela: 560x718 (o CSS fixa `aspect-ratio:560/718`; para outra proporção, acrescente uma variação no `v2.css`).

```html
<div class="lado">
  <div class="fone-wrap">
    <span class="exemplo">Exemplo</span>
    <div class="fone"><img src="/img/v2/heroi-agenda-560.webp" srcset="/img/v2/heroi-agenda-420.webp 420w, /img/v2/heroi-agenda-500.webp 500w, /img/v2/heroi-agenda-560.webp 560w" sizes="(min-width: 900px) 300px, 248px" alt="Descrição do que a tela mostra" width="560" height="718" fetchpriority="high"></div>
    <div class="aviso" aria-hidden="true"><span class="ic">B</span><div><b>Nova reserva no Booking</b><span>Entrou sozinha no calendário</span></div></div>
  </div>
</div>
```
`.aviso` é o cartão de vidro: aparece subindo, por cima do celular. `.ic` usa a cor do Booking; `.ic ouro` é o ícone dourado com um desenho dentro (`<span class="ic ouro"><svg ...></svg></span>`, usado na /escola/ e na /3d/). Para outro ícone, acrescente uma variação no `v2.css`.

Tela sem data escrita: nada de "dezembro", "25/12" ou "amanhã, 25/12" em tela, cartão ou demonstração (a página envelhece). Escreva "este mês", "amanhã", ou preencha a data por JS (ex.: o certificado da /escola/).

## 7. Três passos

```html
<section class="sec dia" id="como">
  <div class="w">
    <span class="rotulo">Como funciona</span>
    <h2>Três passos. <em>Nenhuma senha.</em></h2>
    <ol class="passos">
      <li><span class="n">1</span><div><h3>Título do passo</h3><p>Uma ou duas frases.</p></div></li>
      <li><span class="n">2</span><div><h3>...</h3><p>...</p></div></li>
      <li><span class="n">3</span><div><h3>...</h3><p>...</p></div></li>
    </ol>
  </div>
</section>
```
Feito para fundo claro (`.dia`). No computador vira 3 colunas.

## 8. Pilha com etiqueta "vale R$" e a soma

```html
<section class="sec" id="oferta">
  <div class="w estreito">
    <span class="rotulo">O que você ganha</span>
    <h2>Quatro coisas. <em>Uma assinatura só.</em></h2>
    <ul class="lista">
      <li class="item">
        <img class="mini" src="/img/v2/mini-assistente.webp" alt="Tela da Assistente do Chave" width="200" height="200" loading="lazy" decoding="async" fetchpriority="low">
        <div><h3>Assistente com IA</h3><p>Uma frase.</p><span class="etq"><i>vale</i><b>R$ 120</b><small>/mês</small></span></div>
      </li>
      <li class="item">
        <span class="tile-escola" aria-hidden="true"><b>6</b><small>cursos</small></span>
        <div><h3>Escola Chave <span class="brinde">De brinde</span></h3><p>...</p><span class="etq"><i>vale</i><b>R$ 96,50</b></span></div>
      </li>
    </ul>
    <div class="soma">
      <p class="passa">Somando, passa de <b>R$ 800</b></p>
      <p class="apartir">Tudo isso a partir de</p>
      <p class="preco-grande">R$ 49,90<small>/mês</small></p>
      <p class="gratis">com 15 dias grátis para testar.</p>
      <a class="botao botao-ouro largo" href="/comecar/" data-mp data-cta="assinar-oferta">Começar meus 15 dias grátis</a>
      <p class="miudo">Condição de lançamento, por tempo limitado.</p>
    </div>
  </div>
</section>
```
Feito para fundo escuro; dentro de `.sec dia` (fundo claro) o mesmo HTML troca as cores sozinho (variante no fim do `v2.css`, usada na /oferta/). Use este componente em toda página de venda; a lista compacta (só nome e valor) fica para o checkout e para a /escola/, que já está no limite de altura. `.mini` é um recorte quadrado 200x200 de tela real; `.tile-escola` é o quadrado de número (serve para qualquer número + palavra curta). Valores oficiais: Assistente R$ 120/mês, Modelo 3D R$ 479,90, Gestão de Airbnb e Booking R$ 129,90/mês, Escola Chave R$ 96,50 de brinde. Sempre "vale R$ X", nunca riscado nem "de R$ X por R$ Y".

## 9. Faixa de preço dos planos

```html
<section class="sec noite-2" id="preco" data-esconde-barra>
  <div class="w estreito">
    <span class="rotulo">Preço</span>
    <h2>Escolha pelo número de casas.</h2>
    <p class="lead">Todos os planos começam com 15 dias grátis. Toque no seu.</p>
    <div class="planos">
      <a class="plano" href="/comecar/?plano=c1" data-mp data-plano="c1" data-cta="assinar-plano-c1"><span><b>1 casa</b><small>1 modelo 3D</small></span><span class="v">R$ 49,90<small>/mês</small></span>(→)</a>
      <a class="plano" href="/comecar/?plano=c5" data-mp data-plano="c5" data-cta="assinar-plano-c5"><span><b>2 a 5 casas</b><small>5 modelos 3D</small></span><span class="v">R$ 79,90<small>/mês</small></span>(→)</a>
      <a class="plano" href="/comecar/?plano=c10" data-mp data-plano="c10" data-cta="assinar-plano-c10"><span><b>6 a 10 casas</b><small>10 modelos 3D</small></span><span class="v">R$ 109,90<small>/mês</small></span>(→)</a>
      <a class="plano" href="/comecar/?plano=c99" data-mp data-plano="c99" data-cta="assinar-plano-c99"><span><b>Mais de 10</b><small>1 modelo 3D por casa</small></span><span class="v">R$ 119,90<small>/mês</small></span>(→)</a>
    </div>
    <ul class="inclui">
      <li>(✓)Nada é cobrado nos 15 dias grátis</li>
      <li>(✓)0% por reserva e sem fidelidade</li>
      <li>(✓)O Modelo 3D libera com a 1ª mensalidade e fica pronto em até 2 dias úteis</li>
    </ul>
    <div class="preco-acao">
      <a class="botao botao-ouro largo" href="/comecar/" data-mp data-cta="assinar-preco">Começar meus 15 dias grátis</a>
      <p class="miudo">Condição de lançamento, por tempo limitado.</p>
    </div>
  </div>
</section>
```
O `(→)` é: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`

## 10. Dúvidas

```html
<section class="sec dia" id="duvidas">
  <div class="w estreito">
    <span class="rotulo">Dúvidas</span>
    <h2>Perguntas rápidas.</h2>
    <div class="faq">
      <details><summary>Pergunta curta?</summary><p>Resposta curta.</p></details>
    </div>
    <p class="faq-zap">Ficou outra dúvida? <a href="#" data-wa="duvida" data-cta="whatsapp-duvida">Chame no WhatsApp</a>.</p>
  </div>
</section>
```
Feito para fundo claro. Abrir uma dúvida dispara `AbriuDuvida` (no `lp.js`).

## 11. Fechamento

```html
<section class="sec final" data-esconde-barra>
  <div class="w estreito">
    <span class="rotulo">A alta temporada já começou</span>
    <h2>Frase final com <em>hoje</em>.</h2>
    <p class="lead">Teste 15 dias grátis. Depois, a partir de R$ 49,90 por mês.</p>
    <a class="botao botao-ouro largo" href="/comecar/" data-mp data-cta="assinar-fim">Começar meus 15 dias grátis</a>
    <p class="miudo">Cancele quando quiser.</p>
  </div>
</section>
```

## 12. Rodapé

```html
<footer>
  <div class="w">
    <div class="cima">
      <span class="logo"><img src="/icon.svg" alt="" width="30" height="30" loading="lazy">Chave</span>
      <div class="links"><a href="https://painelchave.com.br/termos.html">Termos e condições</a><a href="#" data-wa="rodape" data-cta="whatsapp-rodape">WhatsApp (31) 2181-0827</a></div>
    </div>
    <p class="leg">As telas desta página são do painel de exemplo, com dados inventados. Airbnb e Booking.com são marcas dos seus donos. O Chave é independente e não tem vínculo com elas.</p>
  </div>
</footer>
```

## 13. Barra fixa (só no celular, até 760 px)

```html
<div class="barra">
  <a class="botao botao-ouro" href="/comecar/" data-mp data-cta="assinar-barra">Começar meus 15 dias grátis</a>
  <a class="zap" href="#" data-wa="barra" data-cta="whatsapp-barra" aria-label="WhatsApp">(ícone do WhatsApp: copie o SVG do /index.html)</a>
</div>
```
Fica escondida enquanto o botão do herói está na tela e nas seções com `data-esconde-barra`. O rodapé já reserva espaço para ela.

## 14. Fundos e cores

- Seções: `.sec` (escura, `--noite`), `.sec noite-2` (escura um tom acima), `.sec dia` (creme, texto escuro), `.sec final` (escura com brilho dourado embaixo). Alterne escuro e claro.
- Largura: `.w` (até 1120 px) e `.w estreito` (até 760 px, para texto e listas).
- Variáveis em `:root`: `--noite`, `--noite-2`, `--noite-3`, `--creme`, `--creme-texto-2`, `--creme-texto-3`, `--ouro`, `--ouro-metal`, `--tinta`, `--tinta-2`, `--latao`, `--latao-texto`, `--airbnb`, `--booking`, `--direto`, `--zap`. Fontes: `--f-titulo` (Sora), `--f-texto` (Inter Tight 400 e 600), `--f-mono` (JetBrains Mono 500). Fraunces só no logo. Logo depois da Sora e da Inter Tight vêm as reservas `"Sora fb"` e `"Inter Tight fb"`: a fonte do aparelho (Arial, Helvetica ou Roboto) ajustada às medidas delas, para o texto quebrar nas mesmas linhas enquanto a fonte da marca chega (a tela não pula no 4G lento). Medido no navegador com o texto das páginas: a Sora é 10,5% mais larga que a Arial (size-adjust 110,5%) e a Inter Tight, 5% mais estreita (95%); ascent e descent vêm da Sora e da Inter Tight divididos pelo size-adjust. Se um título ficar na divisa e quebrar diferente, ajuste o tamanho dele no celular, não a reserva.
- `.nw`: não deixa quebrar a linha no meio ("R$ 479,90", "15 dias grátis").

## 15. Como conferir

```sh
# função, Pixel, UTMs, peso e LCP de qualquer página (CAMINHO = pasta servida; LP = data-lp da página)
CAMINHO=/minha-pagina/ HTML=/private/tmp/claude-501/s/123270903891/scratchpad/wt-conv/minha-pagina/index.html LP=minha-pagina node /private/tmp/claude-501/s/123270903891/scratchpad/conv-tools/teste-v2.mjs
# CSS crítico: <style> igual ao trecho do v2.css, primeira tela igual sem o v2.css, e CLS
CAMINHO=/minha-pagina/ node /private/tmp/claude-501/s/123270903891/scratchpad/conv-tools/critico.mjs
# mudou o trecho crítico do v2.css? copie para o <style> de todas as páginas de uma vez
python3 /private/tmp/claude-501/s/123270903891/scratchpad/corretor-conv/sincroniza-critico.py
```

Rede de segurança: `/404.html` manda endereço que não existe para a página certa (`/painel/` para a home, `/ferramentas/` para a /escola/, `/assistente-imposto/` para a /assistente/), levando as UTMs. Não é destino de anúncio: use sempre uma página que existe.
Metas: zero erro de JS, botão do herói visível sem rolar em 360x800 e 390x844, `PageView` ao abrir e `InitiateCheckout` no clique, UTMs nos links do checkout, até ~150 KB até o load, LCP abaixo de 1,5 s nos dois 4G lentos, CLS 0, primeira tela sem o `v2.css` igual à final (0 pixel diferente; no 1366 pode dar uns 100 pixels de antialias na borda do celular, que acontece até com uma folha de estilo vazia).
