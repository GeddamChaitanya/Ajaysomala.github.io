/* UI — loader, typed roles, stats, availability, HUD chrome */
(function () {
  /* Loader */
  const loader = document.getElementById("loader");
  const bar = document.getElementById("loaderBar");
  if (loader && bar) {
    let p = 0;
    const id = setInterval(() => {
      p += Math.random() * 18 + 8;
      if (p >= 100) {
        p = 100;
        clearInterval(id);
        bar.style.width = "100%";
        setTimeout(() => {
          loader.classList.add("is-done");
          document.body.classList.add("is-ready");
        }, 280);
      } else {
        bar.style.width = p + "%";
      }
    }, 90);
  } else {
    document.body.classList.add("is-ready");
  }

  /* Typed roles */
  const roles = [
    "Python Developer",
    "AI/ML Engineer",
    "Data Scientist",
    "GenAI & RAG Builder",
  ];
  const el = document.getElementById("roleTyped");
  if (el) {
    let ri = 0,
      ci = 0,
      del = false;
    function tick() {
      const word = roles[ri];
      el.textContent = word.slice(0, ci);
      if (!del && ci < word.length) {
        ci++;
        setTimeout(tick, 55);
      } else if (!del && ci === word.length) {
        del = true;
        setTimeout(tick, 1200);
      } else if (del && ci > 0) {
        ci--;
        setTimeout(tick, 28);
      } else {
        del = false;
        ri = (ri + 1) % roles.length;
        setTimeout(tick, 300);
      }
    }
    tick();
  }

  /* Stat counters */
  function animateStats() {
    document.querySelectorAll(".stat-val").forEach((node) => {
      const target = +node.dataset.target || 0;
      const start = performance.now();
      function step(now) {
        const t = Math.min(1, (now - start) / 1100);
        const eased = 1 - Math.pow(1 - t, 3);
        node.textContent = Math.round(target * eased);
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  setTimeout(animateStats, 700);

  /* Availability badge */
  const badge = document.getElementById("availBadge");
  if (badge) {
    const JOIN = new Date(2026, 5, 15);
    function update() {
      const diff = JOIN - new Date();
      if (diff <= 0) {
        badge.textContent = "Available to Join Immediately";
        return;
      }
      const days = Math.ceil(diff / 86400000);
      badge.textContent =
        days === 1
          ? "Available to Join in 1 Day"
          : `Serving Notice · Available in ${days} days`;
    }
    update();
    setInterval(update, 60000);
  }

  /* Mobile nav toggle */
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("hudNav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      nav.classList.toggle("is-open");
      toggle.setAttribute(
        "aria-expanded",
        nav.classList.contains("is-open") ? "true" : "false"
      );
    });
    nav.querySelectorAll("[data-chapter]").forEach((b) => {
      b.addEventListener("click", () => nav.classList.remove("is-open"));
    });
  }

  /* Clock HUD */
  const clockEl = document.getElementById("hudClock");
  if (clockEl) {
    function tickClock() {
      const d = new Date();
      clockEl.textContent = d.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
    }
    tickClock();
    setInterval(tickClock, 1000);
  }

  /* Hide scroll hint after first meaningful scroll */
  const hint = document.querySelector(".scroll-hint");
  if (hint) {
    const hide = () => {
      hint.style.opacity = "0";
      window.removeEventListener("scroll", hide);
    };
    window.addEventListener("scroll", hide, { passive: true });
  }
})();
