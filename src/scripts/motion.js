// NEON::VOID — creative motion module
// All effects are disabled under prefers-reduced-motion.

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer:fine)").matches;

// ---------- 1. SCROLL PROGRESS BAR ----------
(function () {
  if (reduce) return;
  const bar = document.createElement("div");
  bar.id = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const p = max > 0 ? h.scrollTop / max : 0;
    bar.style.transform = `scaleX(${p})`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

// ---------- 2. SCRAMBLE / DECODE TEXT ----------
(function () {
  if (reduce) return;
  const glyphs = "█▓▒░01<>/\\#@%&*+=-ABCDEFXYZ";
  const targets = Array.from(document.querySelectorAll("[data-scramble]"));
  if (!targets.length) return;

  const run = (el) => {
    const final = el.dataset.text || el.textContent;
    el.dataset.text = final;
    let frame = 0;
    const total = 18 + final.length;
    const tick = () => {
      let out = "";
      for (let i = 0; i < final.length; i++) {
        if (i < (frame / total) * final.length) out += final[i];
        else if (final[i] === " ") out += " ";
        else out += glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      el.textContent = out;
      frame++;
      if (frame <= total) requestAnimationFrame(tick);
      else el.textContent = final;
    };
    tick();
  };

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          run(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    targets.forEach((t) => io.observe(t));
  } else {
    targets.forEach(run);
  }
})();

// ---------- 3. MAGNETIC CTA ----------
(function () {
  if (reduce || !finePointer) return;
  const els = Array.from(document.querySelectorAll("[data-magnetic]"));
  els.forEach((el) => {
    el.style.position = "relative";
    const strength = 0.35;
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "translate(0,0)";
    });
  });
})();

// ---------- 4. 3D TILT ON CARDS ----------
(function () {
  if (reduce || !finePointer) return;
  const cards = Array.from(document.querySelectorAll("[data-tilt]"));
  cards.forEach((card) => {
    card.style.transformStyle = "preserve-3d";
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${px * 14}deg) rotateX(${-py * 14}deg) translateY(-6px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
})();

// ---------- 5. PARTICLE CURSOR TRAIL ----------
(function () {
  if (reduce || !finePointer) return;
  const layer = document.createElement("canvas");
  layer.id = "trail-canvas";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);
  const ctx = layer.getContext("2d");
  let w, h;
  const resize = () => { w = layer.width = innerWidth; h = layer.height = innerHeight; };
  resize();
  addEventListener("resize", resize);
  const parts = [];
  addEventListener("mousemove", (e) => {
    parts.push({
      x: e.clientX, y: e.clientY,
      vx: (Math.random() - 0.5) * 1.4,
      vy: (Math.random() - 0.5) * 1.4,
      life: 1, c: Math.random() > 0.5 ? "#b6ff00" : "#ff00c8",
    });
    if (parts.length > 60) parts.shift();
  });
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx; p.y += p.vy; p.life -= 0.025;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x, p.y, 3, 3);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  };
  draw();
})();

// ---------- 6. TERMINAL TYPE-ON (timeline rows) ----------
(function () {
  if (reduce) return;
  const targets = Array.from(document.querySelectorAll("[data-typed]"));
  if (!targets.length) return;
  targets.forEach((el) => {
    el.style.overflow = "hidden";
    el.style.whiteSpace = "normal";
    el.dataset.full = el.innerHTML;
    el.innerHTML = "";
  });
  const run = (el) => {
    const full = el.dataset.full;
    el.innerHTML = "";
    const ghost = document.createElement("div");
    ghost.style.position = "absolute";
    ghost.style.visibility = "hidden";
    ghost.style.whiteSpace = "normal";
    ghost.innerHTML = full;
    el.appendChild(ghost);
    const target = ghost.offsetHeight;
    el.style.height = "0px";
    el.style.position = "relative";
    const caret = document.createElement("span");
    caret.className = "type-caret";
    caret.textContent = "▋";
    el.appendChild(caret);
    let h = 0;
    const step = () => {
      h += Math.max(2, target / 28);
      if (h >= target) {
        el.style.height = "auto";
        el.innerHTML = full;
        const c = document.createElement("span");
        c.className = "type-caret";
        c.textContent = "▋";
        el.appendChild(c);
        setTimeout(() => c.remove(), 500);
        return;
      }
      el.style.height = h + "px";
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    targets.forEach((t) => io.observe(t));
  } else {
    targets.forEach((t) => { t.innerHTML = t.dataset.full; });
  }
})();
