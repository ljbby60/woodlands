// ============================================================================
// WOODLANDS — High-Contrast Particle System (Fireflies, Spores & Crimson Blood)
// ============================================================================

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.decals = []; // Persistent crimson blood splatters in world or battle
  }

  clear() {
    this.particles = [];
    this.decals = [];
  }

  spawnAmbientSpore(x, y, palette = ['#2cf4ff', '#ffcf56', '#ff2ebd', '#9e5bff']) {
    const color = palette[Math.floor(Math.random() * palette.length)];
    this.particles.push({
      kind: 'spore',
      x,
      y,
      vx: (Math.random() - 0.5) * 16,
      vy: -6 - Math.random() * 14,
      radius: 1.4 + Math.random() * 2.6,
      life: 0,
      maxLife: 3.5 + Math.random() * 4.5,
      color,
      phase: Math.random() * Math.PI * 2,
    });
  }

  spawnBloodBurst(x, y, count = 28, speed = 220, leaveDecals = true) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.2 + Math.random() * 0.95) * speed;
      const isBright = Math.random() > 0.3;
      this.particles.push({
        kind: 'blood',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        gravity: 340 + Math.random() * 140,
        radius: 2 + Math.random() * 4.4,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.48,
        color: isBright ? '#ff1e3c' : '#a80720',
        leaveDecal: leaveDecals && i % 2 === 0,
      });
    }
  }

  spawnSlashArc(x, y, angle = -0.65, color = '#ff2442') {
    this.particles.push({
      kind: 'slash',
      x,
      y,
      angle,
      life: 0,
      maxLife: 0.28,
      color,
      length: 110,
    });
  }

  spawnSparkBurst(x, y, color = '#ffcf56', count = 16) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 150;
      this.particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        radius: 1.8 + Math.random() * 2.4,
        life: 0,
        maxLife: 0.3 + Math.random() * 0.35,
        color,
      });
    }
  }

  addBloodDecal(x, y, radius = 6) {
    this.decals.push({
      x,
      y,
      rx: radius * (0.8 + Math.random() * 0.7),
      ry: radius * (0.5 + Math.random() * 0.5),
      rot: Math.random() * Math.PI,
      color: Math.random() > 0.35 ? '#c40c28' : '#7d0417',
      alpha: 0.78 + Math.random() * 0.2,
    });
    if (this.decals.length > 90) {
      this.decals.shift();
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        if (p.kind === 'blood' && p.leaveDecal) {
          this.addBloodDecal(p.x, p.y, p.radius * 1.4);
        }
        this.particles.splice(i, 1);
        continue;
      }

      if (p.kind === 'spore') {
        p.x += (p.vx + Math.sin(p.life * 2.1 + p.phase) * 10) * dt;
        p.y += p.vy * dt;
      } else if (p.kind === 'blood') {
        p.vy += p.gravity * dt;
        p.vx *= Math.pow(0.28, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      } else if (p.kind === 'spark') {
        p.vx *= Math.pow(0.16, dt);
        p.vy *= Math.pow(0.16, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }
  }

  renderDecals(ctx) {
    for (const d of this.decals) {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.globalAlpha = d.alpha;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, d.rx, d.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  render(ctx) {
    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      ctx.save();
      if (p.kind === 'spore') {
        const a = Math.sin(t * Math.PI) * 0.9;
        ctx.globalAlpha = Math.max(0, a);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'blood') {
        ctx.globalAlpha = Math.max(0, 1 - t * 0.55);
        ctx.fillStyle = p.color;
        ctx.shadowColor = '#ff1e3c';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * (1 - t * 0.35), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'spark') {
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * (1 - t * 0.5), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'slash') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.strokeStyle = '#ffffff';
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 22;
        ctx.lineWidth = Math.max(1, (1 - t) * 9);
        ctx.beginPath();
        const span = p.length * (0.4 + t * 0.9);
        ctx.moveTo(-span, 0);
        ctx.quadraticCurveTo(0, -18 * (1 - t), span, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
