// Soft perfume-mist particles behind the home page hero.
// A gentle spray puff every few seconds from the right edge, plus a few floating motes.
// Shows a still frame for visitors who prefer reduced motion, and pauses when off-screen.
(() => {
  const canvas = document.getElementById("heroMist");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const hero = canvas.parentElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  const PUFF_EVERY = 3.8; // seconds between sprays
  const PUFF_LENGTH = 0.35; // seconds each spray lasts
  let w = 0, h = 0, dpr = 1, scale = 1;
  let parts = [];
  let last = 0, clock = 0, nextPuff = 0.6, running = false, visible = true, raf = 0;

  const rand = (a, b) => a + Math.random() * (b - a);

  function resize() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.max(0.55, Math.min(1.2, w / 1200));
  }

  // Nozzle just off the right edge, upper third (higher on narrow screens, clear of the text)
  function nozzle() {
    return { x: w + 6, y: h * (w < 700 ? 0.1 : 0.32) };
  }

  function droplet() {
    const n = nozzle();
    const angle = Math.PI + (rand(-0.3, 0.3) + rand(-0.12, 0.12)); // cone pointing left, denser in the middle
    const speed = (120 + Math.pow(Math.random(), 0.7) * 1000) * scale;
    const kind = Math.random();
    const haze = kind < 0.06;
    const big = !haze && kind < 0.16;
    return {
      x: n.x, y: n.y + rand(-4, 4),
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      r: haze ? rand(22, 46) * scale : big ? rand(1.6, 2.8) : rand(0.4, 1.4),
      a: haze ? rand(0.05, 0.09) : big ? rand(0.12, 0.25) : rand(0.3, 0.7),
      life: haze ? rand(3.5, 6) : rand(2.5, 5.5), age: 0,
      drift: rand(-5, -14), wob: rand(0, 6.28), haze,
    };
  }

  function mote(anywhere) {
    return {
      x: rand(0, w), y: anywhere ? rand(0, h) : h + 4,
      vx: rand(-5, 5), vy: rand(-8, -3),
      r: rand(0.5, 1.3), a: rand(0.15, 0.35),
      life: rand(8, 14), age: anywhere ? rand(0, 6) : 0,
      drift: 0, wob: rand(0, 6.28), mote: true,
    };
  }

  function step(dt) {
    clock += dt;
    if (clock >= nextPuff) {
      // emit across the puff window
      const n = Math.round(220 * scale * dt / PUFF_LENGTH);
      for (let i = 0; i < n; i++) parts.push(droplet());
      if (clock >= nextPuff + PUFF_LENGTH) nextPuff = clock + PUFF_EVERY + rand(-0.6, 0.6);
    }
    const motes = parts.reduce((k, p) => k + (p.mote ? 1 : 0), 0);
    if (motes < 22 * scale && Math.random() < dt * 3) parts.push(mote(false));

    const drag = Math.pow(0.12, dt); // strong air resistance: fast burst, slow hang
    for (const p of parts) {
      p.age += dt;
      p.vx *= drag; p.vy *= drag;
      p.vy += p.drift * dt; // droplets slowly rise and settle into the air
      if (!p.mote) { p.vx += rand(-60, 60) * dt; p.vy += rand(-60, 60) * dt; } // air turbulence spreads the cloud
      p.wob += dt * 1.3;
      p.x += (p.vx + Math.sin(p.wob) * 4) * dt;
      p.y += p.vy * dt;
    }
    parts = parts.filter((p) => p.age < p.life && p.x > -20 && p.y > -20);
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      const t = p.age / p.life;
      const fade = Math.min(1, p.age / 0.15) * (1 - t) * (1 - t);
      ctx.globalAlpha = p.a * fade;
      if (p.haze) {
        const r = p.r * (1 + t * 1.5);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, "rgba(255,243,223,1)");
        g.addColorStop(1, "rgba(255,243,223,0)");
        ctx.fillStyle = g;
        ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
        ctx.fillStyle = "#fff3df";
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (1 + t * 0.6), 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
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

  function stillFrame() {
    parts = [];
    for (let i = 0; i < 26 * scale; i++) parts.push(mote(true));
    const n = nozzle();
    for (let i = 0; i < 70 * scale; i++) {
      const d = droplet();
      const reach = rand(0.05, 0.45) * w;
      d.x = n.x - reach; d.y = n.y + (d.vy / Math.abs(d.vx)) * reach + rand(-10, 10);
      d.age = d.life * rand(0.1, 0.6);
      parts.push(d);
    }
    draw();
  }

  function init() {
    resize();
    ctx.fillStyle = "#fff3df";
    if (still.matches) stillFrame();
    else for (let i = 0; i < 14 * scale; i++) parts.push(mote(true));
    setRunning();
  }

  new IntersectionObserver((e) => { visible = e[0].isIntersecting; setRunning(); }).observe(hero);
  document.addEventListener("visibilitychange", setRunning);
  still.addEventListener?.("change", () => { if (still.matches) stillFrame(); setRunning(); });
  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { resize(); ctx.fillStyle = "#fff3df"; if (still.matches) stillFrame(); }, 150);
  });
  init();
})();
