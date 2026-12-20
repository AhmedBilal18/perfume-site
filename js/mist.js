// Fine perfume-mist particles drifting steadily across the home page hero.
// The field is created once and keeps flowing; resizing (including a phone's
// address bar showing or hiding) never resets it. Shows a still frame for
// visitors who prefer reduced motion, and pauses (without resetting) when off-screen.
(() => {
  const canvas = document.getElementById("heroMist");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const hero = canvas.parentElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const COLOR = "255,243,223";
  const FLOW_X = 3.3, FLOW_Y = -9; // shared drift (px per second): gently up and to the right

  let w = 0, h = 0, parts = [];
  let last = 0, running = false, visible = true, raf = 0;
  const rand = (a, b) => a + Math.random() * (b - a);

  function particle(x, y) {
    const depth = Math.random(); // 0 = far (smaller, slower), 1 = near
    return {
      x, y, depth,
      r: 0.35 + depth * 0.75 + (Math.random() < 0.05 ? 0.4 : 0), // 0.35 to 1.5 px
      speed: 0.45 + depth * 0.9,
      a: 0.22 + depth * 0.4,
      sway: rand(0, 6.28), swaySpeed: rand(0.15, 0.35), swaySize: rand(3, 8),
      tw: rand(0, 6.28), twSpeed: rand(0.2, 0.5),
    };
  }

  const targetCount = () => Math.round(Math.min(420, Math.max(120, (w * h) / 2600)));

  function resize() {
    const r = hero.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // keep existing particles where they are; only top up or trim the count
    const n = targetCount();
    while (parts.length < n) parts.push(particle(rand(0, w), rand(0, h)));
    if (parts.length > n) parts.length = n;
  }

  function step(dt) {
    for (const p of parts) {
      p.sway += p.swaySpeed * dt;
      p.tw += p.twSpeed * dt;
      p.x += (FLOW_X + Math.cos(p.sway) * p.swaySize * 0.4) * p.speed * dt;
      p.y += FLOW_Y * p.speed * dt;
      // leave one edge, come back in at the opposite one (always off-screen, so no popping)
      const m = 3;
      if (p.y < -m) p.y += h + 2 * m;
      else if (p.y > h + m) p.y -= h + 2 * m;
      if (p.x > w + m) p.x -= w + 2 * m;
      else if (p.x < -m) p.x += w + 2 * m;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      ctx.fillStyle = `rgba(${COLOR},${(p.a * (0.85 + 0.15 * Math.sin(p.tw))).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fill();
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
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
  new ResizeObserver(() => { resize(); draw(); }).observe(hero);

  resize();
  draw();
  setRunning();
})();
