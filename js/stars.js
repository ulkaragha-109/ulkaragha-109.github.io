(() => {
  const MAX_PARTICLES = 180;
  const COLORS = ["#f7f8fc", "#f6c85f", "#ffd98e", "#e2d9f3"];
  const BURST_COLORS = ["#fffdf4", "#f7f8fc", "#ffd98e", "#f6c85f"];
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    return;
  }

  canvas.id = "starfield";
  canvas.className = "starfield";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.zIndex = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.pointerEvents = "none";
  document.body.appendChild(canvas);

  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let stars = [];
  let particles = [];
  let cursor = null;
  let lastPointerEmission = 0;
  let lastFrameTime = 0;

  function makeStar() {
    const warm = Math.random() < 0.22;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.35 + Math.random() * 0.85,
      alpha: 0.75 + Math.random() * 0.25,
      phase: Math.random() * Math.PI * 2,
      frequency: 0.0007 + Math.random() * 0.0014,
      glintPhase: Math.random() * Math.PI * 2,
      glintFrequency: 0.00013 + Math.random() * 0.00022,
      hasGlints: Math.random() < 0.3,
      driftX: (Math.random() - 0.5) * 0.0504,
      driftY: (Math.random() - 0.5) * 0.0378,
      color: warm ? COLORS[1] : COLORS[0],
    };
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const starCount = Math.min(260, Math.max(55, Math.floor((width * height) / 5600)));
    stars = Array.from({ length: starCount }, makeStar);
  }

  function addParticle(x, y, burst = false, celebration = false) {
    if (particles.length >= MAX_PARTICLES) {
      particles.splice(0, particles.length - MAX_PARTICLES + 1);
    }

    const angle = Math.random() * Math.PI * 2;
    const sparkle = burst || Math.random() < 0.38;
    const palette = burst ? BURST_COLORS : COLORS;
    let speed = 0.2 + Math.random() * 1.1;
    let lifespan = 500 + Math.random() * 650;
    let size = sparkle ? 2.5 + Math.random() * 1.5 : 1 + Math.random() * 2;

    if (burst) {
      speed = celebration ? 1 + Math.random() * 3 : 0.6 + Math.random() * 2.8;
      lifespan = celebration ? 1100 + Math.random() * 900 : 900 + Math.random() * 700;
      size = celebration ? 4 + Math.random() * 2.5 : 3.2 + Math.random() * 2;
    }

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size,
      life: lifespan,
      maxLife: lifespan,
      color: palette[Math.floor(Math.random() * palette.length)],
      phase: Math.random() * Math.PI * 2,
      shape: sparkle ? "sparkle" : "dust",
      burst,
      celebration,
    });
  }

  function updateCursor(x, y, time) {
    cursor = { x, y, activeUntil: time + 1100 };
  }

  function emitBurst(x, y, count, celebration = false) {
    updateCursor(x, y, performance.now());
    for (let index = 0; index < count; index += 1) {
      addParticle(x, y, true, celebration);
    }
  }

  function onPointerMove(event) {
    const time = performance.now();
    updateCursor(event.clientX, event.clientY, time);

    if (time - lastPointerEmission < 28) {
      return;
    }

    lastPointerEmission = time;
    const count = event.pointerType === "touch" ? 3 : 2;
    for (let index = 0; index < count; index += 1) {
      addParticle(event.clientX, event.clientY);
    }
  }

  function onPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    emitBurst(event.clientX, event.clientY, 15);
  }

  function drawStars(time, delta) {
    for (const star of stars) {
      star.x += star.driftX * delta;
      star.y += star.driftY * delta;

      if (star.x < -2) star.x = width + 2;
      if (star.x > width + 2) star.x = -2;
      if (star.y < -2) star.y = height + 2;
      if (star.y > height + 2) star.y = -2;

      const twinkle = 0.5 + Math.sin(time * star.frequency + star.phase) * 0.5;
      const glintWave = star.hasGlints
        ? Math.pow(Math.max(0, Math.sin(time * star.glintFrequency + star.glintPhase)), 18)
        : 0;
      const opacity = 0.15 + twinkle * (star.alpha - 0.15);
      context.globalAlpha = Math.min(1, opacity + glintWave * 0.12);
      context.fillStyle = star.color;
      context.beginPath();
      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      context.fill();

      if (glintWave > 0.72 && twinkle > 0.84) {
        const glintStrength = (glintWave - 0.72) / 0.28;
        const reach = star.radius * (2 + glintStrength * 2.8);
        context.globalAlpha = star.alpha * glintStrength * 0.42;
        context.fillStyle = star.color;
        context.strokeStyle = star.color;
        context.lineWidth = 0.45;
        context.shadowColor = star.color;
        context.shadowBlur = 3 + glintStrength * 4;
        drawSparkle(star.x, star.y, reach * 0.72);
        context.beginPath();
        context.moveTo(star.x - reach, star.y);
        context.lineTo(star.x + reach, star.y);
        context.moveTo(star.x, star.y - reach);
        context.lineTo(star.x, star.y + reach);
        context.stroke();
        context.shadowBlur = 0;
      }
    }
  }

  function drawConnections(time) {
    if (!cursor || cursor.activeUntil <= time) {
      return;
    }

    const remaining = (cursor.activeUntil - time) / 1100;
    const nearby = [];

    for (const particle of particles) {
      const dx = particle.x - cursor.x;
      const dy = particle.y - cursor.y;
      const distance = Math.hypot(dx, dy);

      if (distance < 118) {
        nearby.push({ particle, distance });
        context.globalAlpha = remaining * (1 - distance / 118) * 0.28;
        context.strokeStyle = particle.color;
        context.lineWidth = 0.65;
        context.beginPath();
        context.moveTo(cursor.x, cursor.y);
        context.lineTo(particle.x, particle.y);
        context.stroke();
      }
    }

    for (let first = 0; first < nearby.length; first += 1) {
      for (let second = first + 1; second < nearby.length; second += 1) {
        const a = nearby[first].particle;
        const b = nearby[second].particle;
        const distance = Math.hypot(a.x - b.x, a.y - b.y);

        if (distance < 62) {
          context.globalAlpha = remaining * (1 - distance / 62) * 0.16;
          context.strokeStyle = "#e2d9f3";
          context.lineWidth = 0.55;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        }
      }
    }
  }

  function drawSparkle(x, y, size) {
    const waist = size * 0.12;
    context.beginPath();
    context.moveTo(x, y - size);
    context.quadraticCurveTo(x + waist, y - waist, x + size, y);
    context.quadraticCurveTo(x + waist, y + waist, x, y + size);
    context.quadraticCurveTo(x - waist, y + waist, x - size, y);
    context.quadraticCurveTo(x - waist, y - waist, x, y - size);
    context.closePath();
    context.fill();
  }

  function drawParticles(time, delta) {
    const activeParticles = [];

    for (const particle of particles) {
      particle.life -= delta;
      particle.x += particle.vx * delta * 0.06;
      particle.y += particle.vy * delta * 0.06;
      particle.vx *= Math.pow(0.985, delta / 16.67);
      particle.vy = particle.vy * Math.pow(0.985, delta / 16.67) + delta * 0.0005;

      if (particle.life <= 0) {
        continue;
      }

      activeParticles.push(particle);
      const lifeRatio = particle.life / particle.maxLife;
      const shimmer = 0.72 + Math.sin(time * 0.012 + particle.phase) * 0.28;
      const alpha = lifeRatio * shimmer;
      const size = particle.size * (0.82 + shimmer * 0.18);

      if (particle.burst) {
        const glowRadius = size * (particle.celebration ? 3.8 : 3.2);
        const glow = context.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          glowRadius,
        );

        glow.addColorStop(0, "rgba(255, 255, 255, 0.98)");
        glow.addColorStop(0.18, particle.color);
        glow.addColorStop(0.48, "rgba(246, 200, 95, 0.42)");
        glow.addColorStop(1, "rgba(255, 255, 255, 0)");
        context.globalAlpha = alpha * (particle.celebration ? 0.9 : 0.82);
        context.fillStyle = glow;
        context.beginPath();
        context.arc(particle.x, particle.y, glowRadius, 0, Math.PI * 2);
        context.fill();
      }

      context.globalAlpha = alpha * (particle.burst ? 1 : particle.shape === "sparkle" ? 0.48 : 0.32);
      context.fillStyle = particle.burst ? "#fffdf4" : particle.color;

      if (particle.shape === "sparkle") {
        drawSparkle(particle.x, particle.y, size);
      } else {
        context.beginPath();
        context.arc(particle.x, particle.y, size / 2, 0, Math.PI * 2);
        context.fill();
      }
    }

    particles = activeParticles;
  }

  function animate(time) {
    const delta = lastFrameTime ? Math.min(time - lastFrameTime, 40) : 16;
    lastFrameTime = time;
    context.clearRect(0, 0, width, height);
    drawStars(time, delta);
    drawConnections(time);
    drawParticles(time, delta);
    context.globalAlpha = 1;
    window.requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("starlight:celebration", (event) => {
    const { x, y } = event.detail || {};
    if (Number.isFinite(x) && Number.isFinite(y)) {
      emitBurst(x, y, 28, true);
    }
  });

  resize();
  window.requestAnimationFrame(animate);
})();
