/* Scroll-driven layer activation + UI */
(function () {
  const sections = [...document.querySelectorAll(".layer-section")];
  const navLinks = [...document.querySelectorAll(".site-nav nav a")];
  const bar = document.getElementById("scroll-progress");
  const hudLayer = document.getElementById("hudLayer");
  const hudPass = document.getElementById("hudPass");
  const names = (window.Neural3D && window.Neural3D.LAYER_META)
    ? window.Neural3D.LAYER_META.map((l) => l.name)
    : ["00 · INPUT", "01 · IDENTITY", "02 · TRAINING", "03 · WEIGHTS", "04 · INFERENCE", "05 · VALIDATION", "06 · OUTPUT"];

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-in");
    });
  }, { threshold: 0.22, rootMargin: "0px 0px -12% 0px" });
  sections.forEach((s) => io.observe(s));

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      if (bar) bar.style.width = p * 100 + "%";
      if (hudPass) hudPass.textContent = Math.round(p * 100) + "%";

      let best = 0;
      let bestD = Infinity;
      const mid = window.innerHeight * 0.38;
      sections.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        const d = Math.abs(r.top + r.height * 0.2 - mid);
        if (d < bestD) { bestD = d; best = i; }
      });
      navLinks.forEach((a, i) => a.classList.toggle("is-on", i === best));
      if (hudLayer) hudLayer.textContent = names[best] || names[0];
      if (window.Neural3D && window.Neural3D.setProgress) {
        window.Neural3D.setProgress(p, best);
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Typed roles */
  const roles = ["AI/ML Engineer", "GenAI Engineer", "Python Developer", "RAG & Agents"];
  const el = document.getElementById("roleTyped");
  if (el) {
    let ri = 0, ci = 0, del = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { el.textContent = roles[0]; }
    else {
      (function tick() {
        const word = roles[ri];
        el.textContent = word.slice(0, ci);
        if (!del && ci < word.length) { ci++; setTimeout(tick, 55); }
        else if (!del && ci === word.length) { del = true; setTimeout(tick, 1200); }
        else if (del && ci > 0) { ci--; setTimeout(tick, 28); }
        else { del = false; ri = (ri + 1) % roles.length; setTimeout(tick, 280); }
      })();
    }
  }

  /* Stat counters once */
  let counted = false;
  function animateStats() {
    if (counted) return;
    counted = true;
    document.querySelectorAll(".stat-val").forEach((node) => {
      const target = +node.dataset.target || 0;
      const start = performance.now();
      (function step(now) {
        const t = Math.min(1, (now - start) / 1100);
        const eased = 1 - Math.pow(1 - t, 3);
        node.textContent = Math.round(target * eased);
        if (t < 1) requestAnimationFrame(step);
      })(start);
    });
  }
  setTimeout(animateStats, 700);

  /* Loader */
  const loader = document.getElementById("loader");
  const barEl = document.getElementById("loaderBar");
  let lp = 0;
  const iv = setInterval(() => {
    lp += 10 + Math.random() * 14;
    if (barEl) barEl.style.width = Math.min(100, lp) + "%";
    if (lp >= 100) {
      clearInterval(iv);
      if (loader) loader.classList.add("is-done");
      animateStats();
    }
  }, 90);

  /* Stagger indices for grouped reveals */
  document.querySelectorAll(".bento, .jobs, .skills, .projects, .certs").forEach((group) => {
    [...group.children].forEach((child, i) => {
      child.style.setProperty("--i", i);
      child.classList.add("reveal");
    });
  });

})();
