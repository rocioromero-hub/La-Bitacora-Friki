(() => {
  'use strict';

  const MAX_PARTICLES = 90;
  const DPR_CAP = 2;
  const PALETTE = Object.freeze(['#7ce8ff', '#a9b8ff', '#d3a6ff', '#ff9bd5', '#ffe39a', '#ffffff']);

  const doc = typeof document !== 'undefined' ? document : null;
  const win = typeof window !== 'undefined' ? window : null;

  const disabledApi = () => Object.freeze({
    enabled: false,
    maxParticles: 0,
    palette: PALETTE,
    spawn: () => 0,
    burst: () => 0,
    count: () => 0,
    clear: () => {},
    destroy: () => {}
  });

  if (!win) {
    return;
  }

  if (win.BitacoraFrikiCursor) {
    return;
  }

  if (!doc || typeof win.requestAnimationFrame !== 'function') {
    win.BitacoraFrikiCursor = disabledApi();
    return;
  }

  const media = (query) => {
    try {
      return typeof win.matchMedia === 'function' ? win.matchMedia(query) : null;
    } catch (error) {
      return null;
    }
  };

  const reduceMotion = media('(prefers-reduced-motion: reduce)');
  const coarsePointer = media('(hover: none), (pointer: coarse)');

  if ((reduceMotion && reduceMotion.matches) || (coarsePointer && coarsePointer.matches)) {
    win.BitacoraFrikiCursor = disabledApi();
    return;
  }

  const state = {
    width: 0,
    height: 0,
    dpr: 1,
    particles: [],
    running: false,
    frame: 0,
    lastTime: 0,
    lastX: null,
    lastY: null,
    destroyed: false
  };

  let canvas = null;
  let ctx = null;
  let seed = 20261221;

  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const resize = () => {
    if (!canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width) || win.innerWidth || 1);
    const height = Math.max(1, Math.round(rect.height) || win.innerHeight || 1);
    const dpr = clamp(win.devicePixelRatio || 1, 1, DPR_CAP);
    state.width = width;
    state.height = height;
    state.dpr = dpr;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  };

  const ensureCanvas = () => {
    if (canvas && canvas.isConnected) {
      return true;
    }
    canvas = doc.createElement('canvas');
    canvas.id = 'cursorFx';
    canvas.className = 'cursor-fx';
    canvas.setAttribute('aria-hidden', 'true');
    (doc.body || doc.documentElement).appendChild(canvas);
    ctx = canvas.getContext('2d');
    if (ctx) {
      resize();
    }
    return Boolean(ctx);
  };

  const pickColor = () => {
    const index = rand() < 0.16 ? 5 : Math.floor(rand() * 5);
    return PALETTE[index];
  };

  const createParticle = (x, y, shape, energy) => {
    const isStar = shape === 'star' || (shape !== 'pixel' && rand() < 0.3);
    const isBurst = energy === 'burst';
    const angle = rand() * Math.PI * 2;
    const speed = isBurst ? 0.9 + rand() * 1.9 : 0.25 + rand() * 0.85;
    const spread = isBurst ? 7 : 5;
    return {
      x: x + (rand() - 0.5) * spread,
      y: y + (rand() - 0.5) * spread,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (isBurst ? 0.55 : 0.3),
      age: 0,
      life: isStar ? 0.7 + rand() * 0.4 : 0.5 + rand() * 0.45,
      size: isStar ? 5 + rand() * 5 : 2.2 + rand() * 2.8,
      color: pickColor(),
      shape: isStar ? 'star' : 'pixel',
      rotation: rand() * Math.PI,
      spin: (rand() - 0.5) * 0.18,
      twinkle: 6 + rand() * 8
    };
  };

  const pushParticle = (particle) => {
    if (state.particles.length >= MAX_PARTICLES) {
      state.particles.splice(0, state.particles.length - MAX_PARTICLES + 1);
    }
    state.particles.push(particle);
  };

  const update = (dt) => {
    const step = dt * 60;
    const list = state.particles;
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const particle = list[i];
      particle.age += dt;
      if (particle.age >= particle.life) {
        list.splice(i, 1);
        continue;
      }
      particle.x += particle.vx * step;
      particle.y += particle.vy * step;
      particle.vx *= 0.985;
      particle.vy = particle.vy * 0.985 + 0.006 * step;
      particle.rotation += particle.spin * step;
    }
  };

  const render = () => {
    if (!ctx) {
      return;
    }
    ctx.clearRect(0, 0, state.width, state.height);
    const list = state.particles;
    for (let i = 0; i < list.length; i += 1) {
      const particle = list[i];
      const remaining = clamp(1 - particle.age / particle.life, 0, 1);
      const alpha = remaining * remaining * (3 - 2 * remaining);
      if (alpha <= 0.01) {
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, alpha * 0.95);
      ctx.fillStyle = particle.color;
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);
      if (particle.shape === 'star') {
        const twinkle = 0.72 + 0.28 * Math.sin(particle.age * particle.twinkle * Math.PI * 2 + particle.rotation * 2);
        const radius = Math.max(1.2, particle.size * (0.6 + 0.45 * remaining) * twinkle);
        const inner = radius * 0.18;
        ctx.shadowColor = particle.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(0, -radius);
        ctx.quadraticCurveTo(inner, -inner, radius, 0);
        ctx.quadraticCurveTo(inner, inner, 0, radius);
        ctx.quadraticCurveTo(-inner, inner, -radius, 0);
        ctx.quadraticCurveTo(-inner, -inner, 0, -radius);
        ctx.closePath();
        ctx.fill();
      } else {
        const side = Math.max(1, particle.size * (0.5 + 0.55 * remaining));
        ctx.fillRect(-side / 2, -side / 2, side, side);
      }
      ctx.restore();
    }
  };

  const tick = (time) => {
    if (!state.running) {
      return;
    }
    if (!state.lastTime) {
      state.lastTime = time;
    }
    let dt = (time - state.lastTime) / 1000;
    state.lastTime = time;
    if (!(dt > 0)) {
      dt = 1 / 60;
    }
    if (dt > 0.05) {
      dt = 0.05;
    }
    update(dt);
    render();
    if (state.particles.length > 0 && state.running) {
      state.frame = win.requestAnimationFrame(tick);
    } else {
      state.running = false;
      state.lastTime = 0;
      state.frame = 0;
    }
  };

  const start = () => {
    if (state.running || state.destroyed) {
      return;
    }
    state.running = true;
    state.lastTime = 0;
    state.frame = win.requestAnimationFrame(tick);
  };

  const stop = () => {
    state.running = false;
    state.lastTime = 0;
    if (state.frame) {
      win.cancelAnimationFrame(state.frame);
    }
    state.frame = 0;
  };

  const clear = () => {
    state.particles.length = 0;
    if (ctx) {
      ctx.clearRect(0, 0, state.width, state.height);
    }
  };

  const motionReduced = () => Boolean(reduceMotion && reduceMotion.matches);

  const spawn = (x, y, options) => {
    if (state.destroyed || motionReduced() || doc.hidden) {
      return 0;
    }
    const px = Number(x);
    const py = Number(y);
    if (!Number.isFinite(px) || !Number.isFinite(py)) {
      return 0;
    }
    if (!ensureCanvas() || !ctx) {
      return 0;
    }
    const opts = options && typeof options === 'object' ? options : {};
    const wanted = opts.count == null ? 2 : Math.floor(Number(opts.count));
    if (!Number.isFinite(wanted) || wanted <= 0) {
      return 0;
    }
    const count = Math.min(12, wanted);
    const shape = opts.shape === 'pixel' || opts.shape === 'star' ? opts.shape : 'mixed';
    const energy = opts.energy === 'burst' ? 'burst' : 'trail';
    for (let i = 0; i < count; i += 1) {
      pushParticle(createParticle(px, py, shape, energy));
    }
    start();
    return count;
  };

  const burst = (x, y, count) => spawn(x, y, {
    count: count == null ? 9 : count,
    shape: 'mixed',
    energy: 'burst'
  });

  const resetPointer = () => {
    state.lastX = null;
    state.lastY = null;
  };

  const isPointerEvent = (event) => Boolean(event) && event.pointerType !== 'touch';

  const handlePointerMove = (event) => {
    if (state.destroyed || !isPointerEvent(event)) {
      return;
    }
    const x = Number(event.clientX);
    const y = Number(event.clientY);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return;
    }
    if (state.lastX === null || state.lastY === null) {
      state.lastX = x;
      state.lastY = y;
      return;
    }
    const fromX = state.lastX;
    const fromY = state.lastY;
    const dx = x - fromX;
    const dy = y - fromY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    state.lastX = x;
    state.lastY = y;
    if (distance < 3) {
      return;
    }
    const count = distance > 36 ? 3 : (distance > 14 ? 2 : 1);
    for (let i = 0; i < count; i += 1) {
      const t = (i + 1) / count;
      spawn(fromX + dx * t, fromY + dy * t, { count: 1, shape: 'mixed', energy: 'trail' });
    }
  };

  const handlePointerDown = (event) => {
    if (state.destroyed || !isPointerEvent(event)) {
      return;
    }
    const x = Number(event.clientX);
    const y = Number(event.clientY);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return;
    }
    burst(x, y, 9);
  };

  const handlePointerOut = (event) => {
    if (!event || event.relatedTarget === null) {
      resetPointer();
    }
  };

  const handleVisibility = () => {
    if (doc.hidden) {
      clear();
      stop();
    }
  };

  const handleMotionPreference = () => {
    if (motionReduced()) {
      clear();
      stop();
      if (canvas) {
        canvas.style.display = 'none';
      }
    } else if (canvas) {
      canvas.style.display = '';
    }
  };

  const destroy = () => {
    if (state.destroyed) {
      return;
    }
    state.destroyed = true;
    stop();
    state.particles.length = 0;
    win.removeEventListener('pointermove', handlePointerMove);
    win.removeEventListener('pointerdown', handlePointerDown);
    win.removeEventListener('blur', resetPointer);
    win.removeEventListener('resize', resize);
    doc.removeEventListener('visibilitychange', handleVisibility);
    doc.removeEventListener('pointerout', handlePointerOut);
    if (reduceMotion && typeof reduceMotion.removeEventListener === 'function') {
      reduceMotion.removeEventListener('change', handleMotionPreference);
    }
    if (canvas && canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
    canvas = null;
    ctx = null;
  };

  if (ensureCanvas()) {
    win.addEventListener('pointermove', handlePointerMove, { passive: true });
    win.addEventListener('pointerdown', handlePointerDown, { passive: true });
    win.addEventListener('blur', resetPointer, { passive: true });
    win.addEventListener('resize', resize, { passive: true });
    doc.addEventListener('visibilitychange', handleVisibility);
    doc.addEventListener('pointerout', handlePointerOut, { passive: true });
    if (reduceMotion && typeof reduceMotion.addEventListener === 'function') {
      reduceMotion.addEventListener('change', handleMotionPreference);
    }
    if (doc.hidden) {
      stop();
    }
  }

  win.BitacoraFrikiCursor = Object.freeze({
    enabled: Boolean(ctx),
    maxParticles: MAX_PARTICLES,
    palette: PALETTE,
    spawn,
    burst,
    count: () => state.particles.length,
    clear,
    destroy
  });
})();
