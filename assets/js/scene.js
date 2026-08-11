/* SCENE — Three.js bootstrap for Neural Nexus */
(function () {
  if (typeof THREE === "undefined") return;

  const canvas = document.getElementById("threeCanvas");
  if (!canvas) return;

  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x05060c, 1);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05060c, 0.018);

  const camera = new THREE.PerspectiveCamera(
    isMobile ? 58 : 48,
    window.innerWidth / window.innerHeight,
    0.1,
    200
  );
  camera.position.set(0, 1.2, 10);

  const amb = new THREE.AmbientLight(0x1a2040, 0.55);
  scene.add(amb);
  const cyan = new THREE.PointLight(0x00f0ff, 1.4, 40);
  cyan.position.set(4, 3, 6);
  scene.add(cyan);
  const magenta = new THREE.PointLight(0xff007f, 1.1, 35);
  magenta.position.set(-5, -1, 4);
  scene.add(magenta);
  const coreLight = new THREE.PointLight(0xffffff, 0.8, 20);
  coreLight.position.set(0, 0, 0);
  scene.add(coreLight);

  window.Nexus = {
    THREE,
    scene,
    camera,
    renderer,
    canvas,
    lights: { cyan, magenta, coreLight },
    isMobile,
    reduceMotion,
    mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },
    scrollProgress: 0,
    sectionIndex: 0,
  };

  function onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(w, h);
  }
  window.addEventListener("resize", onResize, { passive: true });

  window.addEventListener(
    "pointermove",
    (e) => {
      Nexus.mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      Nexus.mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );
})();
