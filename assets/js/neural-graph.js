/* Vertical neural graph — cyan connections, layer activation from scroll */
(function () {
  const N = window.Neural3D;
  if (!N || !N.scene) return;
  const { scene, camera, renderer, THREE } = N;

  const LAYER_META = [
    { name: "00 · INPUT", count: 10 },
    { name: "01 · IDENTITY", count: 14 },
    { name: "02 · TRAINING", count: 16 },
    { name: "03 · WEIGHTS", count: 14 },
    { name: "04 · INFERENCE", count: 12 },
    { name: "05 · VALIDATION", count: 10 },
    { name: "06 · OUTPUT", count: 8 },
  ];

  const LAYER_GAP = 5.4;
  const RADIUS = 3.15;
  const nodes = [];
  const nodeMeshes = [];
  let neuronCount = 0;

  LAYER_META.forEach((layer, li) => {
    const y = 14 - li * LAYER_GAP;
    for (let i = 0; i < layer.count; i++) {
      const t = (i / layer.count) * Math.PI * 2;
      const wobble = (i % 3) * 0.12;
      const x = Math.cos(t) * (RADIUS + wobble);
      const z = Math.sin(t) * (RADIUS + wobble) * 0.85;
      nodes.push({ x, y, z, layer: li, phase: Math.random() * Math.PI * 2 });
      neuronCount++;
    }
  });

  const hudN = document.getElementById("hudNeurons");
  if (hudN) hudN.textContent = String(neuronCount);

  const nodeGeo = new THREE.SphereGeometry(0.09, 12, 12);
  const nodeMat = new THREE.MeshBasicMaterial({ color: 0x3ee0ff, transparent: true, opacity: 0.85 });
  nodes.forEach((n) => {
    const m = new THREE.Mesh(nodeGeo, nodeMat.clone());
    m.position.set(n.x, n.y, n.z);
    scene.add(m);
    nodeMeshes.push(m);
  });

  const positions = [];
  const byLayer = LAYER_META.map((_, i) => nodes.map((n, idx) => ({ n, idx })).filter((x) => x.n.layer === i));
  for (let li = 0; li < byLayer.length - 1; li++) {
    const a = byLayer[li];
    const b = byLayer[li + 1];
    a.forEach((src, si) => {
      const t0 = b[si % b.length];
      const t1 = b[(si * 3 + 1) % b.length];
      [t0, t1].forEach((tgt) => {
        positions.push(src.n.x, src.n.y, src.n.z, tgt.n.x, tgt.n.y, tgt.n.z);
      });
    });
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x3ee0ff,
    transparent: true,
    opacity: 0.18,
  });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lines);

  /* Sparse outer filaments */
  const extra = [];
  for (let i = 0; i < 90; i++) {
    const a = nodes[Math.floor(Math.random() * nodes.length)];
    extra.push(
      a.x, a.y, a.z,
      a.x + (Math.random() - 0.5) * 10,
      a.y + (Math.random() - 0.5) * 2,
      a.z + (Math.random() - 0.5) * 10
    );
  }
  const extraGeo = new THREE.BufferGeometry();
  extraGeo.setAttribute("position", new THREE.Float32BufferAttribute(extra, 3));
  scene.add(new THREE.LineSegments(
    extraGeo,
    new THREE.LineBasicMaterial({ color: 0x4f7cff, transparent: true, opacity: 0.07 })
  ));

  const state = {
    progress: 0,
    layer: 0,
    pointer: { x: 0, y: 0 },
  };

  window.addEventListener("pointermove", (e) => {
    state.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    state.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  N.setProgress = function (p, layerIdx) {
    state.progress = p;
    state.layer = layerIdx;
  };
  N.LAYER_META = LAYER_META;
  N.neuronCount = neuronCount;

  function loop(now) {
    requestAnimationFrame(loop);
    const t = now * 0.001;
    const activeY = 14 - state.progress * (LAYER_META.length - 1) * LAYER_GAP;

    nodeMeshes.forEach((m, i) => {
      const n = nodes[i];
      const dist = Math.abs(n.y - activeY);
      const glow = Math.max(0.18, 1 - dist / 7);
      m.material.opacity = 0.25 + glow * 0.75;
      const s = 0.75 + glow * 0.9 + Math.sin(t * 2.2 + n.phase) * 0.08;
      m.scale.setScalar(s);
    });
    lineMat.opacity = 0.1 + Math.sin(t * 0.8) * 0.04 + state.progress * 0.08;

    const camY = activeY + 1.2;
    camera.position.x += (7.2 + state.pointer.x * 1.6 - camera.position.x) * 0.04;
    camera.position.y += (camY - camera.position.y) * 0.045;
    camera.position.z += (15.5 + state.pointer.y * 0.8 - camera.position.z) * 0.04;
    camera.lookAt(0, activeY, 0);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
})();
