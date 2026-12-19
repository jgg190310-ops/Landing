// Casa de exemplo em 3D, girando sozinha, para a landing da oferta do modelo 3D (/3d).
// Casa genérica (não é de cliente), no estilo dos modelos que entregamos. three.js r160 (MIT) em /assets/vendor.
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
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 300);
  const alvo = new THREE.Vector3(0, 1.2, 0);

  scene.add(new THREE.HemisphereLight('#eef5ff', '#6b7a52', 1.2));
  const sol = new THREE.DirectionalLight('#fff1da', 2.6);
  sol.position.set(-18, 30, 14); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80 });
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
  scene.add(sol);

  const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0 });
  const M = {
    grama: mat('#7fa35a'), terra: mat('#6d5a3e'), parede: mat('#efe7d8'), parede2: mat('#e4d7c1'),
    telha: mat('#c0603c'), telha2: mat('#a94f31'), vidro: new THREE.MeshStandardMaterial({ color: '#2f4f63', roughness: 0.15, metalness: 0.3 }),
    madeira: mat('#9a6a43'), deck: mat('#b88a5e'), piso: mat('#d9d3c7'), branco: mat('#fbfaf6'), ferro: mat('#2b2b2b'),
    agua: new THREE.MeshStandardMaterial({ color: '#3fa7d6', roughness: 0.08, metalness: 0.1, emissive: '#0b4a6b', emissiveIntensity: 0.25 }),
    folha: new THREE.MeshStandardMaterial({ color: '#4f8a3c', roughness: 0.9, flatShading: true }),
    folha2: new THREE.MeshStandardMaterial({ color: '#3f7a35', roughness: 0.9, flatShading: true }),
    tronco: mat('#6b4a2f'), pedra: mat('#b9b2a5'), lona: mat('#f2efe7'),
  };
  const casa = new THREE.Group(); scene.add(casa);
  const caixa = (w, h, d, m, x, y, z, g = casa) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z);
    o.castShadow = true; o.receiveShadow = true; g.add(o); return o;
  };
  const cil = (r1, r2, h, m, x, y, z, seg = 10, g = casa) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z);
    o.castShadow = true; o.receiveShadow = true; g.add(o); return o;
  };
  // telhado de duas águas: prisma ao longo de x
  const telhado = (w, d, h, m, x, y, z, beiral = 0.5) => {
    const s = new THREE.Shape(); const hd = d / 2 + beiral;
    s.moveTo(-hd, 0); s.lineTo(hd, 0); s.lineTo(0, h); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: w + beiral * 2, bevelEnabled: false });
    geo.translate(0, 0, -(w + beiral * 2) / 2);
    const o = new THREE.Mesh(geo, m); o.rotation.y = Math.PI / 2; o.position.set(x, y, z);
    o.castShadow = true; o.receiveShadow = true; casa.add(o);
    caixa(w + beiral * 2, 0.12, d + beiral * 2, M.telha2, x, y - 0.02, z); // beiral
    return o;
  };

  // terreno
  const chao = new THREE.Mesh(new THREE.CylinderGeometry(17, 17.4, 0.8, 64), M.grama);
  chao.position.y = -0.4; chao.receiveShadow = true; casa.add(chao);
  const borda = new THREE.Mesh(new THREE.CylinderGeometry(17.4, 16.6, 1.6, 64), M.terra);
  borda.position.y = -1.6; casa.add(borda);

  // casa principal: dois andares
  const HX = -2.5, HZ = -3.2, W = 10, D = 7, H1 = 3.2;
  caixa(W, H1, D, M.parede, HX, H1 / 2, HZ);
  caixa(W, H1, D, M.parede, HX, H1 * 1.5, HZ);
  caixa(W + 0.3, 0.25, D + 0.3, M.parede2, HX, H1, HZ); // faixa entre andares
  caixa(W + 0.4, 0.4, D + 0.4, M.pedra, HX, 0.2, HZ); // base
  telhado(W, D, 2.6, M.telha, HX, H1 * 2 + 0.06, HZ);
  caixa(0.9, 2, 0.9, M.parede2, HX + 3, H1 * 2 + 2, HZ - 1); // chaminé
  // janelas e porta (frente = +z)
  const fz = HZ + D / 2 + 0.03;
  const janela = (x, y, w = 1.4, h = 1.5, z = fz) => {
    caixa(w + 0.2, h + 0.2, 0.08, M.branco, x, y, z);
    caixa(w, h, 0.1, M.vidro, x, y, z + 0.02);
  };
  [-4.5, -1.2].forEach(x => janela(HX + x + 2.5, 1.7));
  caixa(2.4, 2.5, 0.1, M.vidro, HX + 2.6, 1.3, fz + 0.02); caixa(2.6, 2.7, 0.08, M.branco, HX + 2.6, 1.35, fz);
  [-3, 0, 3].forEach(x => janela(HX + x, H1 + 1.7, 1.6, 1.6));
  // janelas laterais
  [-1.5, 1.5].forEach(z => { [1.7, H1 + 1.7].forEach(y => { const j = caixa(0.1, 1.4, 1.3, M.vidro, HX + W / 2 + 0.04, y, HZ + z); j.castShadow = false; }); });
  // varanda do andar de cima
  const VZ = fz + 1.1;
  caixa(W - 1, 0.2, 2.2, M.deck, HX, H1 + 0.1, VZ);
  for (let i = 0; i <= 18; i++) caixa(0.06, 0.9, 0.06, M.ferro, HX - (W - 1) / 2 + i * (W - 1) / 18, H1 + 0.65, VZ + 1.05);
  caixa(W - 1, 0.07, 0.1, M.ferro, HX, H1 + 1.1, VZ + 1.05);
  [-(W - 1) / 2 + 0.2, (W - 1) / 2 - 0.2].forEach(x => cil(0.14, 0.14, H1, M.branco, HX + x, H1 / 2, VZ + 0.9));
  // telhadinho da varanda de baixo
  const tv = new THREE.Mesh(new THREE.BoxGeometry(W - 1, 0.14, 2.4), M.telha); tv.position.set(HX, H1 - 0.15, VZ); tv.castShadow = true; casa.add(tv);

  // deck e piscina
  const PX = 3.6, PZ = 5.2;
  caixa(11, 0.25, 7, M.piso, PX - 1.5, 0.12, PZ + 0.3);
  const agua = caixa(6.4, 0.12, 3, M.agua, PX - 1.3, 0.2, PZ - 0.2); agua.castShadow = false;
  caixa(6.8, 0.18, 0.2, M.branco, PX - 1.3, 0.28, PZ - 1.8); caixa(6.8, 0.18, 0.2, M.branco, PX - 1.3, 0.28, PZ + 1.4);
  caixa(0.2, 0.18, 3.4, M.branco, PX - 4.6, 0.28, PZ - 0.2); caixa(0.2, 0.18, 3.4, M.branco, PX + 2, 0.28, PZ - 0.2);
  // espreguiçadeiras
  [-3.6, -1.8, 0].forEach(x => {
    caixa(0.8, 0.12, 1.5, M.lona, PX + x, 0.42, PZ + 2.35);
    const enc = caixa(0.8, 0.12, 0.7, M.lona, PX + x, 0.62, PZ + 3.15); enc.rotation.x = 0.7;
  });
  // guarda-sol
  cil(0.05, 0.05, 2.2, M.ferro, PX + 2.2, 1.35, PZ + 2.1);
  const gs = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.6, 8), M.lona); gs.position.set(PX + 2.2, 2.5, PZ + 2.1); gs.castShadow = true; casa.add(gs);

  // área gourmet
  const GX = 8.6, GZ = -1.8;
  caixa(5, 0.25, 4.4, M.deck, GX, 0.12, GZ);
  caixa(4.4, 1, 0.8, M.pedra, GX, 0.75, GZ - 1.6); // bancada
  caixa(1, 2.6, 0.9, M.parede2, GX + 1.8, 1.5, GZ - 1.6); // churrasqueira
  caixa(0.7, 1, 0.7, M.parede2, GX + 1.8, 3.2, GZ - 1.6);
  [[-2.2, -2], [2.2, -2], [-2.2, 2], [2.2, 2]].forEach(([x, z]) => cil(0.12, 0.12, 2.8, M.madeira, GX + x, 1.6, GZ + z));
  telhado(5, 4.4, 1.3, M.telha, GX, 3, GZ, 0.35);
  caixa(2.2, 0.1, 1.2, M.madeira, GX - 0.4, 0.95, GZ + 0.4); // mesa
  [-1, 0.2].forEach(x => { caixa(0.4, 0.5, 0.4, M.madeira, GX + x, 0.5, GZ - 0.4); caixa(0.4, 0.5, 0.4, M.madeira, GX + x, 0.5, GZ + 1.2); });

  // caminho até a porta
  for (let i = 0; i < 6; i++) caixa(1.3, 0.08, 0.8, M.pedra, HX + 2.6 + Math.sin(i) * 0.3, 0.04, fz + 2.6 + i * 1.3);

  // árvores e arbustos
  const arvore = (x, z, s = 1, m = M.folha) => {
    cil(0.18 * s, 0.25 * s, 2 * s, M.tronco, x, s, z, 7);
    const copa = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5 * s, 0), m); copa.position.set(x, 2.7 * s, z); copa.castShadow = true; casa.add(copa);
    const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 * s, 0), m); c2.position.set(x + 0.6 * s, 3.4 * s, z - 0.3 * s); c2.castShadow = true; casa.add(c2);
  };
  [[-12, -6, 1.2], [-11, 3, 1], [-8, -11, 1.3], [2, -11.5, 1.1], [11, -9, 1.2], [13, 2, 1], [-13, 9, 0.9], [11.5, 9.5, 1], [-6, 11, 0.8]]
    .forEach(([x, z, s], i) => arvore(x, z, s, i % 2 ? M.folha2 : M.folha));
  const arbusto = (x, z, s = 0.6) => { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), M.folha2); o.position.set(x, s * 0.7, z); o.castShadow = true; casa.add(o); };
  for (let i = 0; i < 7; i++) arbusto(HX - 4.6 + i * 1.55, fz + 0.7 + (i % 2) * 0.15, 0.45);
  [[-9, 6], [-10, -1], [9, 6.5], [4, -8], [-4, -8.5]].forEach(([x, z]) => arbusto(x, z, 0.7));

  // rótulos que acompanham a casa girando
  const rotulos = [
    ['Casa', new THREE.Vector3(HX, H1 * 2 + 3.1, HZ)],
    ['Varanda', new THREE.Vector3(HX - 2, H1 + 1.4, VZ + 1.2)],
    ['Piscina', new THREE.Vector3(PX - 1.3, 0.6, PZ - 0.2)],
    ['Área gourmet', new THREE.Vector3(GX, 4.6, GZ)],
  ].map(([t, p]) => { const el = document.createElement('span'); el.className = 'c3d-rot'; el.textContent = t; host.appendChild(el); return { el, p }; });

  // câmera girando em volta
  let ang = 0.6, ultimo = performance.now(), visivel = false, arrasto = null;
  const raio = () => (host.clientWidth < 600 ? 50 : 41);
  function tamanho() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const v = new THREE.Vector3();
  function quadro(t) {
    const dt = Math.min(0.05, (t - ultimo) / 1000); ultimo = t;
    if (!arrasto) ang += dt * 0.22;
    const r = raio();
    camera.position.set(Math.sin(ang) * r, r * 0.55, Math.cos(ang) * r);
    camera.lookAt(alvo);
    renderer.render(scene, camera);
    const w = host.clientWidth, h = host.clientHeight;
    for (const { el, p } of rotulos) {
      v.copy(p).project(camera);
      const frente = v.z < 1 && (p.x * camera.position.x + p.z * camera.position.z) / raio() > -3; // some quando o ponto fica atrás da casa
      el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px) translate(-50%, -130%)`;
      el.style.opacity = frente ? 1 : 0;
    }
    if (visivel) requestAnimationFrame(quadro);
  }
  // arrastar para girar no computador; no celular a rolagem da página continua livre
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
