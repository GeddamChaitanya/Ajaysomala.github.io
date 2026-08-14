/* Neural Three.js bootstrap */
window.Neural3D = (function () {
  const canvas = document.getElementById("neuralCanvas");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canvas || typeof THREE === "undefined" || reduce) return {};

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x03040c, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x03040c, 0.028);

  const camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.1,
    200
  );
  camera.position.set(7.5, 4.2, 16);

  scene.add(new THREE.AmbientLight(0x6aa8ff, 0.55));
  const key = new THREE.PointLight(0x3ee0ff, 1.4, 60);
  key.position.set(0, 6, 8);
  scene.add(key);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }, { passive: true });

  return { scene, camera, renderer, THREE, canvas };
})();
