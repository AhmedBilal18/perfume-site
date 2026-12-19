// Soft perfume-mist particles drifting slowly across the home page hero.
// Shows a still frame for visitors who prefer reduced motion, and pauses when off-screen.
(() => {
  const canvas = document.getElementById("heroMist");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const hero = canvas.parentElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const COLOR = "255,243,223";

  let w = 0, h = 0, parts = [];
  let last = 0, running = false, visible = true, raf = 0;
  const rand = (a, b) => a + Math.random() * (b - a);

  function particle() {
    const haze = Math.random() < 0.07;
    return {
      x: rand(0, w), y: rand(0, h),
      vx: rand(-6, 6), vy: rand(-10, -3), // px per second: slow upward drift
      r: haze ? rand(24, 50) : Math.random() < 0.15 ? rand(1.4, 2.4) : rand(0.5, 1.3),
      a: haze ? rand(0.03, 0.06) : rand(0.25, 0.6),
      wob: rand(0, 6.28), wobSpeed: rand(0.2, 0.6), wobSize: rand(4, 12),
      tw: rand(0, 6.28), twSpeed: rand(0.3, 0.9), // gentle twinkle
      haze,
    };
  }

  function resize() {
    const r = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(140, Math.max(45, (w * h) / 9000)));
    parts = Array.from({ length: count }, particle);
  }

  function step(dt) {
    for (const p of parts) {
      p.wob += p.wobSpeed * dt;
      p.tw += p.twSpeed * dt;
      p.x += (p.vx + Math.cos(p.wob) * p.wobSize) * dt;
      p.y += (p.vy + Math.sin(p.wob * 0.8) * p.wobSize * 0.5) * dt;
      // wrap around the edges so the field stays even
      const m = p.r + 2;
      if (p.y < -m) { p.y = h + m; p.x = rand(0, w); }
      if (p.x < -m) p.x = w + m;
      else if (p.x > w + m) p.x = -m;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      const alpha = p.a * (0.6 + 0.4 * Math.sin(p.tw));
      if (p.haze) {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(${COLOR},${alpha})`);
        g.addColorStop(1, `rgba(${COLOR},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      } else {
        ctx.fillStyle = `rgba(${COLOR},${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fill();
      }
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    step(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  function setRunning() {
    const go = visible && !document.hidden && !still.matches;
    if (go && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    else if (!go && running) { running = false; cancelAnimationFrame(raf); }
  }

  new IntersectionObserver((e) => { visible = e[0].isIntersecting; setRunning(); }).observe(hero);
  document.addEventListener("visibilitychange", setRunning);
  still.addEventListener?.("change", () => { draw(); setRunning(); });
  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { resize(); draw(); }, 150);
  });

  resize();
  draw();
  setRunning();
})();
