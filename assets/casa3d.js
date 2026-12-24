// Casa de exemplo em 3D, girando sozinha, para a landing da oferta do modelo 3D (/3d).
// Casa genérica de alto padrão (não é de cliente). three.js r160 (MIT) em /assets/vendor.
import * as THREE from '/assets/vendor/three.module.min.js';

const host = document.getElementById('casa3d');
if (host) iniciar(host);

function iniciar(host) {
  const canvas = host.querySelector('canvas');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { host.classList.add('sem-3d'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 300);
  const alvo = new THREE.Vector3(0, 1.4, 0);

  // luz de fim de tarde: céu azul claro, sol baixo e quente
  scene.add(new THREE.HemisphereLight('#dfeeff', '#5f6b47', 1.05));
  const sol = new THREE.DirectionalLight('#ffd9a8', 3.1);
  sol.position.set(-26, 22, 16); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
  sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.025; sol.shadow.radius = 4;
  scene.add(sol);
  const contra = new THREE.DirectionalLight('#9fc4ff', 0.5); contra.position.set(20, 12, -18); scene.add(contra);

  const std = (c, r = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, ...extra });
  const M = {
    grama: std('#86a95f', 0.95), terra: std('#5b4a35'), pedraBorda: std('#a59b8b', 0.9),
    branco: std('#f4f1ea', 0.7), concreto: std('#cfc8bb', 0.9), pedra: std('#9c907e', 0.95), pedraEsc: std('#6f665a', 0.95),
    madeira: std('#a8754a', 0.75), madeiraEsc: std('#7a5233', 0.8), deck: std('#b98a5c', 0.8),
    preto: std('#1f2022', 0.5, { metalness: 0.4 }),
    vidro: new THREE.MeshStandardMaterial({ color: '#cfe3ea', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22 }),
    luzDentro: new THREE.MeshStandardMaterial({ color: '#ffe2b0', emissive: '#ffb45a', emissiveIntensity: 1.25, roughness: 1 }),
    agua: new THREE.MeshStandardMaterial({ color: '#4cc3e6', roughness: 0.05, metalness: 0.15, emissive: '#0f6f93', emissiveIntensity: 0.35 }),
    azulejo: std('#2c6f86', 0.4),
    almofada: std('#f3eee3', 0.95), almofada2: std('#d9c7a6', 0.95),
    folha: new THREE.MeshStandardMaterial({ color: '#4f8a3c', roughness: 0.9, flatShading: true }),
    folha2: new THREE.MeshStandardMaterial({ color: '#3d7432', roughness: 0.9, flatShading: true }),
    folha3: new THREE.MeshStandardMaterial({ color: '#6c9c46', roughness: 0.9, flatShading: true }),
    palma: new THREE.MeshStandardMaterial({ color: '#4f8f3a', roughness: 0.85, flatShading: true, side: THREE.DoubleSide }),
    tronco: std('#8a6b4a'), lampada: new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffc977', emissiveIntensity: 1.6 }),
    fogo: new THREE.MeshStandardMaterial({ color: '#ffb24a', emissive: '#ff7a1a', emissiveIntensity: 2.2 }),
  };
  const casa = new THREE.Group(); scene.add(casa);
  const pos = (o, x, y, z, g = casa, sombra = true) => { o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; g.add(o); return o; };
  const caixa = (w, h, d, m, x, y, z, g, sombra) => pos(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, g, sombra);
  const cil = (r1, r2, h, m, x, y, z, seg = 12, g, sombra) => pos(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m), x, y, z, g, sombra);

  // terreno: ilha com borda de pedra
  pos(new THREE.Mesh(new THREE.CylinderGeometry(17.5, 17.5, 0.6, 72), M.grama), 0, -0.3, 0);
  pos(new THREE.Mesh(new THREE.CylinderGeometry(17.6, 16.8, 1.2, 72), M.pedraBorda), 0, -1.2, 0, casa, false);
  pos(new THREE.Mesh(new THREE.CylinderGeometry(16.8, 14.5, 1.6, 72), M.terra), 0, -2.6, 0, casa, false);

  /* ---------- casa principal (moderna) ---------- */
  const HX = -2.6, HZ = -3.6;
  const W1 = 13, D1 = 7.5, H1 = 3.1;
  caixa(W1 + 0.6, 0.3, D1 + 0.6, M.concreto, HX, 0.15, HZ);                      // base
  caixa(3, H1, D1, M.pedra, HX - W1 / 2 + 1.5, 0.3 + H1 / 2, HZ);               // bloco de pedra
  caixa(2.2, H1, D1, M.branco, HX + W1 / 2 - 1.1, 0.3 + H1 / 2, HZ);            // bloco branco
  caixa(W1 - 5.2, H1, D1 - 0.6, M.luzDentro, HX - 0.4, 0.3 + H1 / 2, HZ - 0.4, casa, false); // interior iluminado
  const fz = HZ + D1 / 2;
  caixa(W1 - 5.2, H1, 0.06, M.vidro, HX - 0.4, 0.3 + H1 / 2, fz - 0.1, casa, false);
  for (let i = 0; i <= 5; i++) caixa(0.07, H1, 0.1, M.preto, HX - 0.4 - (W1 - 5.2) / 2 + i * (W1 - 5.2) / 5, 0.3 + H1 / 2, fz - 0.08);
  caixa(W1 + 1.6, 0.35, D1 + 2.4, M.branco, HX, 0.3 + H1 + 0.17, HZ + 0.9);   // laje com beiral
  // andar de cima: caixa revestida de madeira, em balanço
  const W2 = 9, D2 = 6.2, H2 = 2.9, X2 = HX + 2.2, Y2 = 0.3 + H1 + 0.35, f2 = HZ - 0.4 + D2 / 2;
  caixa(W2, H2, D2, M.madeira, X2, Y2 + H2 / 2, HZ - 0.4);
  for (let i = 0; i < 30; i++) caixa(0.08, H2, 0.06, M.madeiraEsc, X2 - W2 / 2 + 0.15 + i * (W2 - 0.3) / 29, Y2 + H2 / 2, f2 + 0.03, casa, false); // ripado
  caixa(5.2, 1.9, 0.12, M.luzDentro, X2 - 1.2, Y2 + 1.35, f2 + 0.08, casa, false);
  caixa(5.2, 1.9, 0.06, M.vidro, X2 - 1.2, Y2 + 1.35, f2 + 0.14, casa, false);
  caixa(5.4, 0.08, 0.12, M.preto, X2 - 1.2, Y2 + 2.33, f2 + 0.12);
  caixa(0.1, 1.8, 3.6, M.luzDentro, X2 + W2 / 2 + 0.04, Y2 + 1.4, HZ - 0.4, casa, false);
  caixa(W2 + 1, 0.28, D2 + 1, M.branco, X2, Y2 + H2 + 0.14, HZ - 0.4);         // cobertura
  // terraço sobre a laje, com guarda-corpo de vidro
  const TX = HX - 4.2;
  caixa(4.6, 0.05, 0.05, M.preto, TX, Y2 + 1.05, fz + 1.95);
  caixa(4.6, 1, 0.04, M.vidro, TX, Y2 + 0.55, fz + 1.95, casa, false);
  caixa(0.04, 1, 7.2, M.vidro, TX - 2.3, Y2 + 0.55, HZ + 1.3, casa, false);
  [-1, 0.4].forEach(dx => caixa(0.75, 0.18, 1.6, M.almofada, TX + dx, Y2 + 0.15, fz + 0.4));
  cil(0.35, 0.28, 0.6, M.concreto, TX + 1.6, Y2 + 0.3, fz + 1.3);
  pos(new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), M.folha), TX + 1.6, Y2 + 0.95, fz + 1.3);
  [-W1 / 2 - 0.4, W1 / 2 + 0.4].forEach(dx => caixa(0.16, H1, 0.16, M.preto, HX + dx, 0.3 + H1 / 2, fz + 1.9));

  /* ---------- deck e piscina de borda infinita ---------- */
  const PZ = fz + 5.2;
  caixa(17, 0.25, 7.2, M.deck, HX + 1, 0.12, PZ - 0.6);
  for (let i = 0; i < 34; i++) caixa(0.03, 0.02, 7.2, M.madeiraEsc, HX + 1 - 8.5 + i * 0.5, 0.255, PZ - 0.6, casa, false);
  const PW = 10, PD = 3.4, PX = HX + 2.2;
  caixa(PW + 0.5, 0.3, PD + 0.5, M.concreto, PX, 0.2, PZ, casa, false);
  caixa(PW, 0.3, PD, M.azulejo, PX, 0.22, PZ, casa, false);
  const agua = caixa(PW - 0.05, 0.05, PD - 0.05, M.agua, PX, 0.37, PZ, casa, false);
  caixa(PW, 0.55, 0.08, M.agua, PX, 0.05, PZ + PD / 2 + 0.28, casa, false);     // lâmina da borda infinita
  caixa(PW + 0.6, 0.15, 0.6, M.pedraEsc, PX, -0.2, PZ + PD / 2 + 0.55, casa, false);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), M.lampada); l.rotation.x = -Math.PI / 2; pos(l, PX - 3.6 + i * 2.4, 0.4, PZ - PD / 2 + 0.25, casa, false); }
  [-4.6, -3.2, -1.8].forEach(dx => {
    const g = new THREE.Group(); g.position.set(HX + dx - 1.4, 0.25, PZ - PD / 2 - 1.35); casa.add(g);
    caixa(0.85, 0.22, 1.9, M.madeira, 0, 0.18, 0, g); caixa(0.75, 0.12, 1.3, M.almofada, 0, 0.35, 0.25, g);
    const enc = caixa(0.75, 0.12, 0.7, M.almofada, 0, 0.6, -0.75, g); enc.rotation.x = 0.85;
  });
  cil(0.04, 0.04, 2.4, M.preto, HX - 6.6, 1.4, PZ - PD / 2 - 1.1, 6);
  pos(new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.5, 10), M.almofada), HX - 6.6, 2.65, PZ - PD / 2 - 1.1);

  /* ---------- pérgola com área gourmet ---------- */
  const GX = 8.2, GZ = -0.6;
  caixa(5.6, 0.25, 5, M.concreto, GX, 0.12, GZ);
  [[-2.5, -2.2], [2.5, -2.2], [-2.5, 2.2], [2.5, 2.2]].forEach(([x, z]) => caixa(0.18, 2.9, 0.18, M.preto, GX + x, 1.7, GZ + z));
  caixa(5.6, 0.16, 0.16, M.preto, GX, 3.15, GZ - 2.2); caixa(5.6, 0.16, 0.16, M.preto, GX, 3.15, GZ + 2.2);
  for (let i = 0; i < 13; i++) caixa(0.12, 0.2, 4.8, M.madeira, GX - 2.6 + i * 0.43, 3.32, GZ);
  caixa(4.4, 0.95, 0.8, M.pedraEsc, GX, 0.72, GZ - 1.7);
  caixa(4.4, 0.08, 0.85, M.branco, GX, 1.22, GZ - 1.7);
  caixa(2.4, 0.08, 1.1, M.madeira, GX - 0.3, 1.02, GZ + 0.5); caixa(0.12, 0.8, 0.12, M.preto, GX - 0.3, 0.62, GZ + 0.5);
  [-1.2, -0.3, 0.6].forEach(dx => [-0.35, 1.35].forEach(dz => caixa(0.42, 0.55, 0.42, M.almofada2, GX + dx, 0.52, GZ + dz)));
  for (let i = 0; i < 9; i++) pos(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M.lampada), GX - 2.4 + i * 0.6, 2.95 - Math.sin(i / 8 * Math.PI) * 0.25, GZ + 2.2, casa, false);

  /* ---------- lareira externa com sofá curvo ---------- */
  const FX = 7.5, FZ = 7.5;
  pos(new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.12, 40), M.concreto), FX, 0.06, FZ, casa, false);
  cil(0.6, 0.65, 0.45, M.pedraEsc, FX, 0.33, FZ, 16);
  pos(new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 7), M.fogo), FX, 0.82, FZ, casa, false);
  const sofa = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.32, 8, 32, Math.PI * 1.1), M.almofada);
  sofa.rotation.x = -Math.PI / 2; sofa.rotation.z = Math.PI * 0.95; pos(sofa, FX, 0.38, FZ);
  const fogoLuz = new THREE.PointLight('#ff9a3c', 6, 6, 2); fogoLuz.position.set(FX, 1.1, FZ); casa.add(fogoLuz);

  /* ---------- paisagismo ---------- */
  const arvore = (x, z, s = 1, m = M.folha) => {
    cil(0.15 * s, 0.22 * s, 2 * s, M.tronco, x, s, z, 7);
    pos(new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 * s, 1), m), x, 2.6 * s, z);
    pos(new THREE.Mesh(new THREE.IcosahedronGeometry(1 * s, 1), m), x + 0.7 * s, 3.2 * s, z - 0.4 * s);
  };
  const palmeira = (x, z, s = 1, inc = 0.2) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = inc; g.rotation.y = x * 0.7; casa.add(g);
    for (let i = 0; i < 8; i++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.2 * s, 0.62 * s, 7), M.tronco); seg.position.set(Math.sin(i / 8) * 0.25 * s, (0.3 + i * 0.6) * s, 0); seg.castShadow = true; g.add(seg); }
    const topo = new THREE.Vector3(Math.sin(1) * 0.25 * s, 5 * s, 0);
    for (let i = 0; i < 9; i++) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.55 * s, 2.8 * s, 4, 1, true), M.palma);
      f.geometry.translate(0, 1.4 * s, 0); f.scale.z = 0.12;
      f.position.copy(topo); f.rotation.set(0, (i / 9) * Math.PI * 2, 1.75 + (i % 3) * 0.18, 'YXZ'); f.castShadow = true; g.add(f);
    }
  };
  [[-13, -5, 1.1, M.folha], [-9.5, -11.5, 1.2, M.folha2], [1, -12.5, 1, M.folha3], [10.5, -9.5, 1.15, M.folha2], [14, 1.5, 0.9, M.folha], [-14, 4, 0.9, M.folha3]]
    .forEach(([x, z, s, m]) => arvore(x, z, s, m));
  palmeira(-11.5, 9.5, 1.05, 0.18); palmeira(-12.8, 7, 0.85, -0.12); palmeira(12.5, 5.5, 1, -0.2); palmeira(2.5, 13, 0.9, 0.15);
  const arbusto = (x, z, s = 0.6, m = M.folha2) => pos(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), m), x, s * 0.65, z);
  for (let i = 0; i < 8; i++) arbusto(HX - 6.6 + i * 1.9, HZ - D1 / 2 - 0.8, 0.55, i % 2 ? M.folha : M.folha2);
  [[-9, 1], [-9.2, -2], [4.5, -7.6], [-3, -9], [12.5, -4], [5, 9.8], [-6, 12]].forEach(([x, z], i) => arbusto(x, z, 0.7, i % 2 ? M.folha3 : M.folha));
  for (let i = 0; i < 6; i++) caixa(1, 0.06, 0.7, M.concreto, 3.6 + i * 0.6, 0.03, PZ - 2.4 + i * 0.55, casa, false);
  [[-8.5, 6], [1.5, 10], [11, 3], [-9, -6]].forEach(([x, z]) => { cil(0.05, 0.05, 1, M.preto, x, 0.5, z, 6); pos(new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), M.lampada), x, 1.05, z, casa, false); });

  // rótulos que acompanham a casa girando
  const rotulos = [
    ['Suíte com vista', new THREE.Vector3(X2 - 1.2, Y2 + 3.4, HZ)],
    ['Sala integrada', new THREE.Vector3(HX - 0.4, 2.4, fz)],
    ['Piscina de borda infinita', new THREE.Vector3(PX, 0.6, PZ)],
    ['Área gourmet', new THREE.Vector3(GX, 4, GZ)],
    ['Lareira externa', new THREE.Vector3(FX, 1.4, FZ)],
  ].map(([t, p]) => { const el = document.createElement('span'); el.className = 'c3d-rot'; el.textContent = t; host.appendChild(el); return { el, p }; });

  // câmera girando em volta
  let ang = 0.55, ultimo = performance.now(), visivel = false, arrasto = null, tempo = 0;
  const raio = () => (host.clientWidth < 600 ? 45 : 43);
  function tamanho() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const v = new THREE.Vector3();
  function quadro(t) {
    const dt = Math.min(0.05, (t - ultimo) / 1000); ultimo = t; tempo += dt;
    if (!arrasto) ang += dt * 0.2;
    const r = raio();
    camera.position.set(Math.sin(ang) * r, r * 0.5, Math.cos(ang) * r);
    camera.lookAt(alvo);
    agua.material.emissiveIntensity = 0.32 + Math.sin(tempo * 1.6) * 0.05;
    fogoLuz.intensity = 5.5 + Math.sin(tempo * 9) * 0.8 + Math.sin(tempo * 13) * 0.5;
    renderer.render(scene, camera);
    const w = host.clientWidth, h = host.clientHeight, pequeno = w < 600, postos = [];
    rotulos.forEach((o, i) => {
      const { el, p } = o;
      v.copy(p).project(camera);
      let frente = v.z < 1 && (p.x * camera.position.x + p.z * camera.position.z) / r > -4 && !(pequeno && i === 1);
      if (!o.w) { o.w = el.offsetWidth; o.h = el.offsetHeight; } // o tamanho do rótulo não muda: mede uma vez
      const ew = o.w || 120, eh = o.h || 26, meia = ew / 2 + 8, x = Math.min(w - meia, Math.max(meia, (v.x * 0.5 + 0.5) * w)), y = (-v.y * 0.5 + 0.5) * h; // não deixa o rótulo sair da moldura
      // não deixa um rótulo em cima do outro: o que vem antes na lista tem a vez; no celular, no máximo 3 ao mesmo tempo
      const c = { l: x - ew / 2 - 6, r: x + ew / 2 + 6, t: y - 1.3 * eh - 4, b: y - 0.3 * eh + 4 };
      if (frente && ((pequeno && postos.length >= 3) || postos.some(d => c.l < d.r && c.r > d.l && c.t < d.b && c.b > d.t))) frente = false;
      if (frente) postos.push(c);
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -130%)`;
      el.style.opacity = frente ? 1 : 0;
    });
    if (visivel) requestAnimationFrame(quadro);
  }
  host.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { arrasto = { x: e.clientX, a: ang }; host.setPointerCapture(e.pointerId); } });
  host.addEventListener('pointermove', e => { if (arrasto) ang = arrasto.a - (e.clientX - arrasto.x) * 0.008; });
  host.addEventListener('pointerup', () => { arrasto = null; });
  new ResizeObserver(tamanho).observe(host); tamanho();
  new IntersectionObserver(([e]) => {
    const antes = visivel; visivel = e.isIntersecting;
    if (visivel && !antes) { ultimo = performance.now(); requestAnimationFrame(quadro); }
  }, { rootMargin: '200px' }).observe(host);
  quadro(performance.now()); host.classList.add('pronto');
}
