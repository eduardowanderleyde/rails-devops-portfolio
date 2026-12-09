// Mapa 3D da VPS (Three.js r170, servido localmente em /vendor/three).
// Representa a infraestrutura real descrita no caso 01: internet → ufw (22/80/443) → Caddy → um
// container por site → backup diário às 03:30. Os sites vêm de config/site.yml (data-mapa).
import * as THREE from "/vendor/three/three.module.min.js";
import { OrbitControls } from "/vendor/three/addons/OrbitControls.js";
import { CSS2DRenderer, CSS2DObject } from "/vendor/three/addons/CSS2DRenderer.js";

const RAIO_CENA = 6.6; // metade da diagonal da placa (12 × 7,4) com folga

const COR = {
  fundo: 0x0a0e14, placa: 0x0d131b, borda: 0x1f2b3a,
  verde: 0x7ee787, ciano: 0x79c0ff, ambar: 0xf2cc60, texto: 0xd7dfea,
};

export function iniciar(figura, { reduzir = false } = {}) {
  const palco = figura.querySelector(".mapa-palco");
  const dados = JSON.parse(figura.dataset.mapa || "{}");
  const sites = (dados.sites || []).slice(0, 6);

  // ── Renderizadores ────────────────────────────────────────────────────
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  } catch (e) {
    figura.classList.add("sem-3d");
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  palco.appendChild(renderer.domElement);

  const rotulos = new CSS2DRenderer();
  Object.assign(rotulos.domElement.style, { position: "absolute", inset: "0", pointerEvents: "none" });
  palco.appendChild(rotulos.domElement);

  const cena = new THREE.Scene();
  cena.fog = new THREE.Fog(COR.fundo, 16, 30);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(5.4, 6.6, 9.4);

  cena.add(new THREE.AmbientLight(0xffffff, 0.55));
  const sol = new THREE.DirectionalLight(0xbfd7ff, 1.1);
  sol.position.set(-5, 10, 6);
  cena.add(sol);

  // ── Peças ─────────────────────────────────────────────────────────────
  const caixa = (w, h, d, cor, corBorda, opacidadeBorda = 0.9) => {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: cor, metalness: 0.35, roughness: 0.6 }));
    const linhas = new THREE.LineSegments(
      new THREE.EdgesGeometry(g),
      new THREE.LineBasicMaterial({ color: corBorda, transparent: true, opacity: opacidadeBorda })
    );
    m.add(linhas);
    m.userData.borda = linhas;
    return m;
  };
  const rotulo = (texto, sub, classe = "") => {
    const el = document.createElement("div");
    el.className = `rotulo-3d ${classe}`.trim();
    el.textContent = texto;
    if (sub) { const s = document.createElement("small"); s.textContent = sub; el.appendChild(s); }
    const obj = new CSS2DObject(el);
    obj.userData.el = el;
    return obj;
  };
  const led = (cor) => new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: cor }));

  // Placa = a VPS
  const placa = caixa(12, 0.3, 7.4, COR.placa, COR.borda, 1);
  placa.position.y = -0.15;
  cena.add(placa);
  const grade = new THREE.GridHelper(12, 24, COR.borda, COR.borda);
  grade.material.transparent = true; grade.material.opacity = 0.35;
  grade.scale.z = 7.4 / 12;
  grade.position.y = 0.01;
  cena.add(grade);

  // Firewall (ufw): parede translúcida na frente, com 3 portas abertas
  const fw = new THREE.Group();
  const larguraFw = 12, alturaFw = 1.1, zFw = 3.7;
  const portas = [{ x: -1.6, nome: "22" }, { x: 0, nome: "80" }, { x: 1.6, nome: "443" }];
  const vaoMeio = 0.55;
  let cursor = -larguraFw / 2;
  const segmentos = [];
  for (const p of portas) { segmentos.push([cursor, p.x - vaoMeio]); cursor = p.x + vaoMeio; }
  segmentos.push([cursor, larguraFw / 2]);
  const matFw = new THREE.MeshBasicMaterial({ color: COR.verde, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false });
  for (const [a, b] of segmentos) {
    const w = b - a;
    const g = new THREE.PlaneGeometry(w, alturaFw);
    const m = new THREE.Mesh(g, matFw);
    m.position.set(a + w / 2, alturaFw / 2, zFw);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: COR.verde, transparent: true, opacity: 0.35 })));
    fw.add(m);
  }
  for (const p of portas) {
    const r = rotulo(`:${p.nome}`, null, "verde porta secundario");
    r.position.set(p.x, 0.15, zFw + 0.45); // no chão, na frente do vão
    fw.add(r);
  }
  const rFw = rotulo("ufw", "entrada negada por padrão", "secundario");
  rFw.position.set(-5.4, alturaFw + 0.5, zFw);
  fw.add(rFw);
  cena.add(fw);

  // Internet: ponto de onde saem as requisições
  const internet = new THREE.Vector3(-4.8, 3.4, 6.2); // à frente e à esquerda, longe da fileira de trás
  const nuvem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), new THREE.MeshBasicMaterial({ color: COR.ciano, wireframe: true }));
  nuvem.position.copy(internet);
  cena.add(nuvem);
  const rNet = rotulo("internet", "HTTPS", "secundario");
  rNet.position.set(-4.8, 4.05, 6.2);
  cena.add(rNet);

  // Caddy: proxy reverso único
  const caddy = caixa(2.6, 0.7, 1.2, 0x10261a, COR.verde);
  caddy.position.set(0, 0.35, 1.7);
  cena.add(caddy);
  const rCaddy = rotulo("Caddy", "proxy reverso · HTTPS automático", "verde");
  rCaddy.position.set(-2.5, 0.45, 1.9);
  cena.add(rCaddy);

  // Containers: um por site
  const containers = [];
  const n = Math.max(sites.length, 1);
  const espaco = Math.min(2.3, 11 / n);
  sites.forEach((s, i) => {
    const x = (i - (n - 1) / 2) * espaco;
    const c = caixa(Math.min(1.7, espaco - 0.4), 0.8, 1.1, 0x0f1a26, COR.ciano, 0.55);
    c.position.set(x, 0.4, -0.9);
    const l = led(COR.verde);
    l.position.set(Math.min(1.7, espaco - 0.4) / 2 - 0.18, 0.22, 0.56);
    c.add(l);
    c.userData = { ...c.userData, site: s, led: l, brilho: 0, fase: Math.random() * 6 };
    const r = rotulo(s.nome, s.tipo, "conteiner");
    r.position.set(0, i % 2 ? 0.75 : 1.3, 0); // alterna a altura para os nomes não se encostarem
    c.add(r);
    c.userData.rotulo = r;
    cena.add(c);
    containers.push(c);
  });

  // Backup diário
  const backup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 0.6, 40),
    new THREE.MeshStandardMaterial({ color: 0x2a2108, metalness: 0.4, roughness: 0.5 })
  );
  backup.add(new THREE.LineSegments(new THREE.EdgesGeometry(backup.geometry, 30), new THREE.LineBasicMaterial({ color: COR.ambar, transparent: true, opacity: 0.8 })));
  backup.position.set(4.2, 0.3, 1.9); // canto livre da frente, à direita
  cena.add(backup);
  const rBackup = rotulo("backup 03:30", "MySQL, PostgreSQL, volumes · 7 dias");
  rBackup.position.set(4.2, 1.0, 1.9);
  cena.add(rBackup);

  // Ligações fixas (Caddy → containers, containers → backup)
  const linha = (a, b, cor, opacidade) => {
    const g = new THREE.BufferGeometry().setFromPoints([a, b]);
    return new THREE.Line(g, new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity: opacidade }));
  };
  const saidaCaddy = new THREE.Vector3(0, 0.35, 1.1);
  for (const c of containers) {
    const entrada = c.position.clone().setZ(c.position.z + 0.55).setY(0.35);
    cena.add(linha(saidaCaddy, entrada, COR.ciano, 0.22));
    cena.add(linha(c.position.clone().setZ(c.position.z - 0.55).setY(0.2), backup.position.clone().setY(0.3), COR.ambar, 0.14));
  }

  // ── Pacotes (requisições) ─────────────────────────────────────────────
  const geoPacote = new THREE.SphereGeometry(0.075, 10, 10);
  const pacotes = [];
  const novaRota = (pacote) => {
    const alvo = containers.length ? containers[Math.floor(Math.random() * containers.length)] : null;
    const porta = Math.random() < 0.85 ? portas[2] : portas[1]; // a maioria chega em 443
    const pts = [
      internet.clone(),
      new THREE.Vector3(porta.x, 0.7, zFw + 0.6),
      new THREE.Vector3(porta.x, 0.6, zFw - 0.3),
      new THREE.Vector3(0, 0.45, 2.4),
      saidaCaddy.clone(),
    ];
    if (alvo) pts.push(alvo.position.clone().setZ(alvo.position.z + 0.55).setY(0.4));
    pacote.userData.curva = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.2);
    pacote.userData.t = 0;
    pacote.userData.vel = 0.18 + Math.random() * 0.1;
    pacote.userData.alvo = alvo;
    pacote.material.color.setHex(COR.verde);
  };
  const qtdPacotes = matchMedia("(max-width: 600px)").matches ? 4 : 9;
  for (let i = 0; i < qtdPacotes; i++) {
    const p = new THREE.Mesh(geoPacote, new THREE.MeshBasicMaterial({ color: COR.verde }));
    novaRota(p);
    p.userData.t = Math.random(); // espalha no começo
    cena.add(p);
    pacotes.push(p);
  }

  // Pulso de backup: a cada ciclo, um pacote âmbar sai de cada container até o disco
  const pacotesBackup = containers.map((c) => {
    const p = new THREE.Mesh(geoPacote, new THREE.MeshBasicMaterial({ color: COR.ambar }));
    p.userData.de = c.position.clone().setZ(c.position.z - 0.55).setY(0.25);
    p.visible = false;
    cena.add(p);
    return p;
  });
  const CICLO_BACKUP = 9; // segundos entre "03:30"s, só para a animação

  // ── Câmera e controle ─────────────────────────────────────────────────
  const controles = new OrbitControls(camera, renderer.domElement);
  controles.target.set(0, 0.5, 0.3);
  controles.enableDamping = !reduzir; // sem animação, sem inércia (evita laço de "change")
  controles.enableZoom = false;   // a roda do mouse continua rolando a página
  controles.enablePan = false;
  controles.minPolarAngle = 0.55;
  controles.maxPolarAngle = 1.25;
  controles.autoRotate = !reduzir;
  controles.autoRotateSpeed = 0.5;
  // Giro limitado a uma faixa de vista frontal: de costas, os nomes se acumulariam.
  controles.minAzimuthAngle = -0.95;
  controles.maxAzimuthAngle = 1.2;
  const GIRO = [-0.35, 0.75]; // faixa do vaivém automático (radianos)
  // Tela de toque: não captura o dedo (senão a página não rola); o mapa gira sozinho.
  const toque = matchMedia("(pointer: coarse)").matches;
  if (toque) {
    controles.enableRotate = false;
    renderer.domElement.style.touchAction = "pan-y";
  }
  let retomar;
  controles.addEventListener("start", () => { controles.autoRotate = false; clearTimeout(retomar); });
  controles.addEventListener("end", () => { if (!reduzir) retomar = setTimeout(() => (controles.autoRotate = true), 4000); });

  // ── Hover e clique nos containers ─────────────────────────────────────
  const raio = new THREE.Raycaster();
  const ponteiro = new THREE.Vector2();
  let sobre = null;
  renderer.domElement.addEventListener("pointermove", (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    ponteiro.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raio.setFromCamera(ponteiro, camera);
    const hit = raio.intersectObjects(containers, false)[0];
    const novo = hit ? hit.object : null;
    if (novo === sobre) return;
    if (sobre) sobre.userData.rotulo.userData.el.classList.remove("ativo");
    sobre = novo;
    if (sobre) sobre.userData.rotulo.userData.el.classList.add("ativo");
    renderer.domElement.style.cursor = sobre && sobre.userData.site.url !== "/" ? "pointer" : "";
    if (reduzir) desenhar();
  });
  renderer.domElement.addEventListener("click", () => {
    const url = sobre && sobre.userData.site.url;
    if (url && url !== "/") window.open(url, "_blank", "noopener");
  });

  // ── Tamanho ───────────────────────────────────────────────────────────
  const ajustar = () => {
    const w = palco.clientWidth, h = palco.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    rotulos.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Enquadra a cena inteira: distância calculada pelo raio da cena e pelo menor ângulo de visão
    // (vertical ou horizontal), então cabe em tela larga e em celular em pé.
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const dist = (RAIO_CENA / Math.sin(Math.min(vFov, hFov) / 2)) * (camera.aspect < 1 ? 1.12 : 0.7);
    const dir = camera.position.clone().sub(controles.target).normalize();
    camera.position.copy(controles.target).addScaledVector(dir, dist);
    cena.fog.near = dist * 1.05; // o nevoeiro acompanha a distância (só esmaece o fundo da placa)
    cena.fog.far = dist * 2.2;
    desenhar();
  };
  new ResizeObserver(ajustar).observe(palco);

  // ── Laço (só roda com o mapa visível e a aba ativa) ───────────────────
  const relogio = new THREE.Clock();
  let tempo = 0, visivel = false, pedido = 0;
  const tmp = new THREE.Vector3();

  function animar(dt) {
    tempo += dt;
    // Vaivém: inverte o sentido do giro automático ao chegar nas pontas da faixa.
    const az = controles.getAzimuthalAngle();
    if (az > GIRO[1]) controles.autoRotateSpeed = Math.abs(controles.autoRotateSpeed);
    if (az < GIRO[0]) controles.autoRotateSpeed = -Math.abs(controles.autoRotateSpeed);
    nuvem.rotation.y += dt * 0.4;

    for (const p of pacotes) {
      const u = p.userData;
      u.t += dt * u.vel;
      if (u.t >= 1) {
        if (u.alvo) { u.alvo.userData.brilho = 1; u.alvo.userData.mostrar = 1.6; } // chegou: o container acende
        novaRota(p);
      }
      u.curva.getPointAt(Math.min(u.t, 1), tmp);
      p.position.copy(tmp);
    }

    const fase = (tempo % CICLO_BACKUP) / CICLO_BACKUP;
    const emBackup = fase > 0.78;
    const k = emBackup ? (fase - 0.78) / 0.22 : 0;
    pacotesBackup.forEach((p) => {
      p.visible = emBackup;
      if (emBackup) p.position.lerpVectors(p.userData.de, backup.position, k);
    });
    rBackup.userData.el.classList.toggle("ativo", emBackup);
    backup.children[0].material.opacity = emBackup ? 1 : 0.6;

    for (const c of containers) {
      const u = c.userData;
      u.brilho = Math.max(0, u.brilho - dt * 1.6);
      // No celular (CSS), o nome do container só aparece quando chega uma requisição.
      u.mostrar = Math.max(0, (u.mostrar || 0) - dt);
      u.rotulo.userData.el.classList.toggle("chegou", u.mostrar > 0);
      const ativo = c === sobre;
      u.borda.material.color.setHex(ativo || u.brilho > 0.05 ? COR.verde : COR.ciano);
      u.borda.material.opacity = ativo ? 1 : 0.55 + u.brilho * 0.45;
      u.led.visible = Math.sin(tempo * 3 + u.fase) > -0.6; // LED de status piscando
    }
  }

  function desenhar() {
    controles.update();
    renderer.render(cena, camera);
    rotulos.render(cena, camera);
  }

  function laco() {
    pedido = 0;
    if (!visivel || document.hidden) return;
    animar(Math.min(relogio.getDelta(), 0.05));
    desenhar();
    pedido = requestAnimationFrame(laco);
  }
  const ligar = () => { if (!pedido && visivel && !document.hidden) { relogio.getDelta(); pedido = requestAnimationFrame(laco); } };

  if (reduzir) {
    // Sem animação: um quadro parado, que ainda pode ser girado à mão.
    animar(0);
    controles.addEventListener("change", desenhar);
    ajustar();
    return;
  }
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ligar(); }, { rootMargin: "100px 0px" }).observe(palco);
  document.addEventListener("visibilitychange", ligar);
  ajustar();
}
