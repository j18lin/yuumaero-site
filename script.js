// The drone in the logo flies to the pointer, then goes home.
(() => {
  const drone = document.querySelector('.drone');
  const lockup = document.querySelector('.lockup');
  if (!drone || !lockup) return;

  const HOME_X = 127 / 1226;   // drone centre within the logo
  const IDLE_MS = 2200;

  let x = 0, y = 0, vx = 0, vy = 0;   // offset from home, px
  let target = null;                  // viewport point, or null for home
  let lastInput = 0;
  let lift = 0.3;
  let last = performance.now();

  const point = (e) => {
    target = { x: e.clientX, y: e.clientY };
    lastInput = performance.now();
  };
  window.addEventListener('pointermove', point, { passive: true });
  window.addEventListener('pointerdown', point, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { target = null; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (target && now - lastInput > IDLE_MS) target = null;

    let tx = 0, ty = 0;
    if (target) {
      const r = lockup.getBoundingClientRect();
      tx = target.x - (r.left + r.width * HOME_X);
      ty = target.y - (r.top + r.height / 2);
    }

    // Damped spring toward the target.
    vx += ((tx - x) * 26 - vx * 9) * dt;
    vy += ((ty - y) * 26 - vy * 9) * dt;
    x += vx * dt;
    y += vy * dt;

    const away = target || Math.hypot(x, y) > 6;
    lift += ((away ? 1 : 0.3) - lift) * Math.min(1, dt * 3);

    const t = now / 1000;
    const bob = Math.sin(t * 1.7);
    const yaw = Math.max(-16, Math.min(16, vx * 0.03)) + Math.sin(t * 0.9) * 1.5;
    const scale = 1 + lift * 0.16 + bob * 0.012;

    drone.style.transform =
      `translate(${x.toFixed(2)}px, ${(y + bob * 2.5).toFixed(2)}px) rotate(${yaw.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    drone.style.setProperty('--lift', (lift + bob * 0.04).toFixed(3));

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
