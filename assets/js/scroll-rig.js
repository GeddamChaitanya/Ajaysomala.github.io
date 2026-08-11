/* SCROLL-RIG — GSAP ScrollTrigger camera path + section reveals */
(function () {
  const N = window.Nexus;
  if (!N || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  const { camera, renderer, scene, reduceMotion } = N;

  const sections = Array.from(document.querySelectorAll(".chapter"));
  const progressBar = document.getElementById("scroll-progress");
  const navBtns = Array.from(document.querySelectorAll("[data-chapter]"));

  /* Camera waypoints — cinematic fly-through of the neural space */
  const waypoints = [
    { pos: [0, 1.2, 10], look: [0, 0.2, 0] }, // Home
    { pos: [-4.5, 1.5, 7.5], look: [0, 0.3, 0] }, // About
    { pos: [5, 2.2, 6], look: [0.5, 0, -1] }, // Experience
    { pos: [-2, 3.5, 5], look: [0, 0, 0] }, // Skills
    { pos: [3.5, 0.5, 4.5], look: [-0.5, 0.2, 0] }, // Projects
    { pos: [-5, 1.8, 8], look: [1, 0.2, 0] }, // Certs
    { pos: [0, 0.8, 6.5], look: [0, 0.4, 0] }, // Contact
  ];

  const camState = {
    x: waypoints[0].pos[0],
    y: waypoints[0].pos[1],
    z: waypoints[0].pos[2],
    lx: waypoints[0].look[0],
    ly: waypoints[0].look[1],
    lz: waypoints[0].look[2],
  };

  camera.position.set(camState.x, camState.y, camState.z);
  camera.lookAt(camState.lx, camState.ly, camState.lz);

  function setActive(index) {
    N.sectionIndex = index;
    sections.forEach((s, i) => s.classList.toggle("is-active", i === index));
    navBtns.forEach((b) => {
      const i = +b.dataset.chapter;
      b.classList.toggle("is-active", i === index);
      b.setAttribute("aria-current", i === index ? "true" : "false");
    });
    // Nudge core / orbs per chapter
    if (N.world) {
      const hueShift = index / Math.max(1, sections.length - 1);
      N.lights.cyan.color.setHSL(0.5 - hueShift * 0.08, 1, 0.55);
      N.lights.magenta.color.setHSL(0.92 - hueShift * 0.05, 1, 0.55);
    }
  }

  setActive(0);

  /* Main scroll timeline driving camera */
  if (!reduceMotion) {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-track",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.1,
        onUpdate: (self) => {
          N.scrollProgress = self.progress;
          if (progressBar) progressBar.style.transform = `scaleX(${self.progress})`;
        },
      },
    });

    for (let i = 1; i < waypoints.length; i++) {
      const w = waypoints[i];
      tl.to(
        camState,
        {
          x: w.pos[0],
          y: w.pos[1],
          z: w.pos[2],
          lx: w.look[0],
          ly: w.look[1],
          lz: w.look[2],
          duration: 1,
          ease: "none",
        },
        i - 1
      );
    }

    /* Per-section activation + card entrance */
    sections.forEach((section, i) => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 55%",
        end: "bottom 45%",
        onEnter: () => setActive(i),
        onEnterBack: () => setActive(i),
      });

      const card = section.querySelector(".glass");
      if (!card) return;
      if (i === 0) {
        gsap.set(card, { autoAlpha: 1, y: 0, filter: "blur(0px)" });
        return;
      }
      gsap.fromTo(
        card,
        { autoAlpha: 0, y: 48, filter: "blur(8px)" },
        {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });
  } else {
    sections.forEach((s) => {
      const card = s.querySelector(".glass");
      if (card) gsap.set(card, { autoAlpha: 1, y: 0, filter: "none" });
    });
    ScrollTrigger.create({
      trigger: "#scroll-track",
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        N.scrollProgress = self.progress;
        if (progressBar) progressBar.style.transform = `scaleX(${self.progress})`;
        const idx = Math.min(
          sections.length - 1,
          Math.floor(self.progress * sections.length)
        );
        setActive(idx);
      },
    });
  }

  /* Nav click → smooth scroll */
  navBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = +btn.dataset.chapter;
      const target = sections[i];
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  /* Render loop with camera + mouse parallax */
  const look = new THREE.Vector3();
  function render() {
    const m = N.mouse;
    camera.position.x = camState.x + m.x * 0.45;
    camera.position.y = camState.y + m.y * 0.25;
    camera.position.z = camState.z;
    look.set(
      camState.lx + m.x * 0.2,
      camState.ly + m.y * 0.15,
      camState.lz
    );
    camera.lookAt(look);
    renderer.render(scene, camera);
    requestAnimationFrame(render);
  }
  render();
})();
