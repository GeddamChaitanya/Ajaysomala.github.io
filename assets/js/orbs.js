/* ORBS — core energy, floating orbs, particles, anime spirit */
(function () {
  const N = window.Nexus;
  if (!N || !N.THREE) return;
  const { THREE, scene, isMobile, reduceMotion } = N;

  const group = new THREE.Group();
  scene.add(group);

  /* —— Glow sprite helper —— */
  function makeGlowTexture(colorHex, soft = 0.45) {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    const col = new THREE.Color(colorHex);
    const r = Math.round(col.r * 255);
    const gch = Math.round(col.g * 255);
    const b = Math.round(col.b * 255);
    g.addColorStop(0, `rgba(${r},${gch},${b},1)`);
    g.addColorStop(soft, `rgba(${r},${gch},${b},0.35)`);
    g.addColorStop(1, `rgba(${r},${gch},${b},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  /* —— Central core —— */
  const coreGroup = new THREE.Group();
  group.add(coreGroup);

  const coreGeo = new THREE.IcosahedronGeometry(1.15, 2);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x061820,
    emissive: 0x00f0ff,
    emissiveIntensity: 0.55,
    metalness: 0.35,
    roughness: 0.25,
    wireframe: false,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  coreGroup.add(core);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.28, 1),
    new THREE.MeshBasicMaterial({
      color: 0xff007f,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    })
  );
  coreGroup.add(wire);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.85, 0.035, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.7 })
  );
  ring.rotation.x = Math.PI / 2.4;
  coreGroup.add(ring);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.02, 10, 80),
    new THREE.MeshBasicMaterial({ color: 0xff007f, transparent: true, opacity: 0.45 })
  );
  ring2.rotation.x = Math.PI / 1.7;
  ring2.rotation.y = 0.4;
  coreGroup.add(ring2);

  const coreGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture(0x00f0ff, 0.35),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.85,
    })
  );
  coreGlow.scale.set(6.5, 6.5, 1);
  coreGroup.add(coreGlow);

  /* —— Floating orbs —— */
  const orbCount = isMobile ? 8 : 14;
  const orbs = [];
  const orbColors = [0x00f0ff, 0xff007f, 0x7c5cff, 0x00ffa3, 0xff6bcb];

  for (let i = 0; i < orbCount; i++) {
    const color = orbColors[i % orbColors.length];
    const radius = 0.12 + (i % 5) * 0.05;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0x0a0c14,
        emissive: color,
        emissiveIntensity: 0.9,
        metalness: 0.4,
        roughness: 0.2,
      })
    );
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: makeGlowTexture(color, 0.4),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.7,
      })
    );
    glow.scale.set(radius * 8, radius * 8, 1);
    const g = new THREE.Group();
    g.add(mesh);
    g.add(glow);

    const angle = (i / orbCount) * Math.PI * 2;
    const dist = 3.2 + (i % 4) * 1.1;
    const base = new THREE.Vector3(
      Math.cos(angle) * dist,
      Math.sin(angle * 1.7) * 1.6,
      Math.sin(angle) * dist * 0.7
    );
    g.position.copy(base);
    group.add(g);
    orbs.push({
      group: g,
      mesh,
      glow,
      base,
      phase: Math.random() * Math.PI * 2,
      speed: 0.35 + Math.random() * 0.55,
      amp: 0.35 + Math.random() * 0.55,
      color,
    });
  }

  /* —— Particle field —— */
  const pCount = isMobile ? 450 : 1100;
  const positions = new Float32Array(pCount * 3);
  const colors = new Float32Array(pCount * 3);
  const cCyan = new THREE.Color(0x00f0ff);
  const cMag = new THREE.Color(0xff007f);
  const cW = new THREE.Color(0xa8dfff);

  for (let i = 0; i < pCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 60;
    positions[i3 + 1] = (Math.random() - 0.5) * 40;
    positions[i3 + 2] = (Math.random() - 0.5) * 60;
    const mix = Math.random();
    const col = mix < 0.45 ? cCyan : mix < 0.8 ? cMag : cW;
    colors[i3] = col.r;
    colors[i3 + 1] = col.g;
    colors[i3 + 2] = col.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: isMobile ? 0.04 : 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );
  scene.add(particles);

  /* —— Anime spirit companion (stylized holographic figure) —— */
  const spirit = new THREE.Group();
  spirit.position.set(3.2, 0.4, 4.5);
  scene.add(spirit);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x0a1220,
    emissive: 0x00f0ff,
    emissiveIntensity: 0.35,
    metalness: 0.2,
    roughness: 0.35,
    transparent: true,
    opacity: 0.85,
  });
  const accentMat = new THREE.MeshBasicMaterial({
    color: 0xff007f,
    transparent: true,
    opacity: 0.9,
  });

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 20), bodyMat);
  head.position.y = 0.85;
  spirit.add(head);
  // Hair fringe (anime bob)
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({
      color: 0x1a0a2e,
      emissive: 0x7c5cff,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.9,
    })
  );
  hair.position.set(0, 0.95, 0);
  hair.rotation.x = 0.15;
  spirit.add(hair);
  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.055, 12, 12);
  const eyeL = new THREE.Mesh(eyeGeo, accentMat);
  eyeL.position.set(-0.09, 0.88, 0.24);
  eyeL.scale.set(1, 1.35, 0.6);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09;
  spirit.add(eyeL, eyeR);
  // Body / cape
  const torso = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 8), bodyMat);
  torso.position.y = 0.25;
  spirit.add(torso);
  // Cape ribbon
  const cape = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.9),
    new THREE.MeshBasicMaterial({
      color: 0xff007f,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    })
  );
  cape.position.set(0, 0.15, -0.2);
  spirit.add(cape);
  // Spirit glow
  const spiritGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture(0x7c5cff, 0.4),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.55,
    })
  );
  spiritGlow.scale.set(2.8, 3.4, 1);
  spiritGlow.position.y = 0.5;
  spirit.add(spiritGlow);

  /* —— Grid floor —— */
  const grid = new THREE.GridHelper(80, 40, 0x00f0ff, 0x12182a);
  grid.material.transparent = true;
  grid.material.opacity = 0.18;
  grid.position.y = -3.5;
  scene.add(grid);

  N.world = { group, coreGroup, core, wire, ring, ring2, orbs, particles, spirit, grid };

  /* —— Animation —— */
  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();

  function tick() {
    const t = clock.getElapsedTime();
    const m = N.mouse;
    m.x += (m.targetX - m.x) * 0.06;
    m.y += (m.targetY - m.y) * 0.06;

    if (!reduceMotion) {
      core.rotation.y = t * 0.25;
      core.rotation.x = Math.sin(t * 0.3) * 0.15;
      wire.rotation.y = -t * 0.4;
      wire.rotation.z = t * 0.15;
      ring.rotation.z = t * 0.5;
      ring2.rotation.z = -t * 0.35;
      coreGlow.material.opacity = 0.7 + Math.sin(t * 2) * 0.15;
      coreMat.emissiveIntensity = 0.45 + Math.sin(t * 1.8) * 0.2;

      orbs.forEach((o, i) => {
        const ox = o.base.x + Math.sin(t * o.speed + o.phase) * o.amp;
        const oy = o.base.y + Math.cos(t * o.speed * 0.8 + o.phase) * o.amp * 0.7;
        const oz = o.base.z + Math.sin(t * o.speed * 0.6 + o.phase * 1.3) * o.amp * 0.5;
        o.group.position.set(ox, oy, oz);

        // Cursor repulsion
        tmp.copy(o.group.position);
        const mx = m.x * 6;
        const my = m.y * 3.5;
        const dx = tmp.x - mx;
        const dy = tmp.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy) + 0.001;
        if (dist < 3.5) {
          const force = (3.5 - dist) * 0.35;
          o.group.position.x += (dx / dist) * force;
          o.group.position.y += (dy / dist) * force;
        }
        o.mesh.rotation.y = t * 0.5 + i;
      });

      particles.rotation.y = t * 0.02 + m.x * 0.08;
      particles.rotation.x = m.y * 0.05;
      particles.position.x = m.x * 0.6;
      particles.position.y = m.y * 0.4;

      // Spirit floats + follows mouse lightly
      spirit.position.x = 3.2 + m.x * 0.8 + Math.sin(t * 0.7) * 0.25;
      spirit.position.y = 0.4 + Math.sin(t * 1.1) * 0.2 + m.y * 0.3;
      spirit.position.z = 4.5 - N.scrollProgress * 2;
      spirit.rotation.y = -0.35 + m.x * 0.25;
      cape.rotation.x = Math.sin(t * 2) * 0.12;
      hair.rotation.z = Math.sin(t * 1.5) * 0.05;
    }

    // Pulse lights with section
    N.lights.cyan.intensity = 1.2 + Math.sin(t * 1.5) * 0.25;
    N.lights.magenta.intensity = 0.9 + Math.cos(t * 1.2) * 0.25;

    requestAnimationFrame(tick);
  }
  tick();
})();
