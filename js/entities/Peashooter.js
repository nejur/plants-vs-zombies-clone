import { Plant } from './Plant.js';
import { Entity } from './Entity.js';

export class Peashooter extends Plant {
  constructor(col, row) {
    super(col, row, {
      health: 100,
      cost: 75,
      color: '#6b8e23'
    });
    this.type = 'peashooter';
    this.shootTimer = 0;
    this.mergeLevel = 1;
    this.baseDamage = 20;
  }

  get damage() {
    return this.baseDamage * (1 + (this.mergeLevel - 1) * 0.25);
  }

  get cooldown() {
    return Math.max(0.25, 1.5 * Math.pow(0.7, this.mergeLevel - 1));
  }

  merge() {
    this.mergeLevel++;
    this.health = Math.min(this.health + 30, this.maxHealth);
    this.resetCooldown(); // Apply increased rate of fire immediately
    this.mergeFlash = 1;
  }

  update(dt, game) {
    super.update(dt);
    
    if (this.mergeFlash > 0) {
      this.mergeFlash -= dt * 3;
    }
    
    this.isMergeSource = (game && game.mergeSource === this);
    
    if (this.canAct() && this.hasZombieInLane(game)) {
      this.shoot(game);
      this.resetCooldown();
    }
  }

  hasZombieInLane(game) {
    return game.zombies.some(z => z.row === this.row && z.col > this.col && z.alive);
  }

  shoot(game) {
    const pea = new Pea(this.col + 1, this.row, this.damage);
    game.projectiles.push(pea);
  }

  draw(ctx) {
    const level = this.mergeLevel;
    const isHighLevel = level >= 3;
    const isMaxLevel = level >= 5;
    
    // Body color shifts with level
    const bodyColors = ['#4a7c2e', '#3d6b25', '#2f5a1c', '#254815', '#1a3a0e'];
    const headColors = ['#5a9c3e', '#6abf4e', '#7adf5e', '#8aff6e', '#9aff7e'];
    const mouthColors = ['#2d5016', '#3d6020', '#4d702a', '#5d8034', '#6d903e'];
    const leafColors = ['#3a6b1e', '#2d5a18', '#224a12', '#183a0c', '#0d2a06'];
    
    const bodyColor = bodyColors[Math.min(level - 1, 4)];
    const headColor = headColors[Math.min(level - 1, 4)];
    const mouthColor = mouthColors[Math.min(level - 1, 4)];
    const leafColor = leafColors[Math.min(level - 1, 4)];
    
    // Body
    ctx.fillStyle = bodyColor;
    ctx.fillRect(this.x + 10, this.y + 20, 60, 50);
    
    // Stem/base
    ctx.fillStyle = '#2a5a1a';
    ctx.fillRect(this.x + 35, this.y + 60, 10, 15);
    
    // Multiple heads for higher levels
    const headCount = Math.min(level, 3);
    const headSpacing = headCount === 1 ? 0 : 25;
    const startX = this.x + 40 - (headCount - 1) * headSpacing / 2;
    
    for (let h = 0; h < headCount; h++) {
      const hx = startX + h * headSpacing;
      const hy = this.y + 30;
      
      // Head glow for high levels
      if (level >= 3) {
        const glowPulse = (Math.sin(Date.now() / 300 + h) + 1) / 2;
        const glowSize = 28 + glowPulse * 6;
        const glowAlpha = 0.2 + glowPulse * 0.15;
        const glowColors = ['#8aff8a', '#8a8aff', '#ff8a8a', '#ffff8a', '#ff8aff'];
        ctx.fillStyle = `rgba(${glowColors[Math.min(level - 3, 4)].slice(1).match(/../g).map(x => parseInt(x, 16)).join(',')}, ${glowAlpha})`;
        ctx.beginPath();
        ctx.arc(hx, hy, glowSize, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Head
      ctx.fillStyle = headColor;
      ctx.beginPath();
      ctx.arc(hx, hy, headCount > 1 ? 18 : 22, 0, Math.PI * 2);
      ctx.fill();
      
      // Mouth
      ctx.fillStyle = mouthColor;
      ctx.beginPath();
      ctx.arc(hx + 8, hy, headCount > 1 ? 6 : 8, 0, Math.PI * 2);
      ctx.fill();
      
      // Eyes
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(hx - 4, hy - 4, headCount > 1 ? 3 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx + 4, hy - 4, headCount > 1 ? 3 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(hx - 3, hy - 4, headCount > 1 ? 1.5 : 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx + 5, hy - 4, headCount > 1 ? 1.5 : 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Level 5+ gets angry eyebrows
      if (level >= 5) {
        ctx.strokeStyle = '#1a3a0e';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hx - 7, hy - 8);
        ctx.lineTo(hx - 1, hy - 10);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(hx + 7, hy - 8);
        ctx.lineTo(hx + 1, hy - 10);
        ctx.stroke();
      }
    }
    
    // Leaves - more for higher levels
    const leafCount = 2 + Math.min(level - 1, 3);
    for (let i = 0; i < leafCount; i++) {
      const leafX = this.x + 15 + (i % 2) * 50 + (i >= 2 ? 15 : 0);
      const leafY = this.y + 45 + Math.floor(i / 2) * 12;
      ctx.fillStyle = leafColor;
      ctx.beginPath();
      ctx.moveTo(leafX, leafY);
      ctx.quadraticCurveTo(leafX - 10, leafY - 8, leafX, leafY + 12);
      ctx.quadraticCurveTo(leafX + 10, leafY + 4, leafX, leafY);
      ctx.fill();
    }
    
    // Level indicator badge
    if (level > 1) {
      const badgeColors = ['#ffd700', '#ff8c00', '#ff4444', '#aa44ff', '#ff44aa'];
      const badgeColor = badgeColors[Math.min(level - 2, 4)];
      ctx.fillStyle = badgeColor;
      ctx.beginPath();
      ctx.arc(this.x + 72, this.y + 12, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(level >= 10 ? '★' : level, this.x + 72, this.y + 17);
      
      // Star sparkles for level 5+
      if (level >= 5) {
        const sparkleTime = Date.now() / 200;
        for (let s = 0; s < 4; s++) {
          const angle = sparkleTime + s * Math.PI / 2;
          const sx = this.x + 72 + Math.cos(angle) * 20;
          const sy = this.y + 12 + Math.sin(angle) * 20;
          ctx.fillStyle = `rgba(255,255,255,${0.5 + Math.sin(sparkleTime * 2 + s) * 0.3})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    
    // Merge flash effect
    if (this.mergeFlash > 0) {
      const alpha = this.mergeFlash;
      ctx.fillStyle = `rgba(255, 215, 0, ${alpha * 0.5})`;
      ctx.beginPath();
      ctx.arc(this.x + 40, this.y + 40, 40 + alpha * 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 215, 0, ${alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x + 40, this.y + 40, 35 + alpha * 20, 0, Math.PI * 2);
      ctx.stroke();
    }
    
    // Merge source highlight (pulsing)
    if (this.isMergeSource) {
      const pulse = (Math.sin(Date.now() / 200) + 1) / 2;
      ctx.strokeStyle = `rgba(0, 255, 255, ${0.5 + pulse * 0.5})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 5]);
      ctx.strokeRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4);
      ctx.setLineDash([]);
      
      ctx.fillStyle = `rgba(0, 255, 255, ${0.3 + pulse * 0.2})`;
      ctx.beginPath();
      ctx.arc(this.x + 40, this.y + 40, 45 + pulse * 10, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Health bar
    if (this.health < this.maxHealth) {
      const barWidth = this.width * (this.health / this.maxHealth);
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(this.x, this.y - 10, this.width, 6);
      ctx.fillStyle = '#00ff00';
      ctx.fillRect(this.x, this.y - 10, barWidth, 6);
    }
  }
}

class Pea extends Entity {
  constructor(col, row, damage = 20) {
    super(col, row);
    this.type = 'projectile';
    this.speed = 300;
    this.damage = damage;
    this.width = 20;
    this.height = 20;
    this.color = '#90ee90';
    this.x = col * 80;
    this.y = row * 80 + 30;
  }

  update(dt, game) {
    this.x += this.speed * dt;
    this.col = Math.floor(this.x / 80);
    
    const zombie = game.zombies.find(z => 
      z.row === this.row && 
      z.alive &&
      this.x + this.width > z.x &&
      this.x < z.x + z.width &&
      this.y < z.y + z.height &&
      this.y + this.height > z.y
    );
    
    if (zombie) {
      zombie.takeDamage(this.damage);
      this.alive = false;
    }
    
    if (this.x > 640) this.alive = false;
  }

  draw(ctx) {
    ctx.fillStyle = '#7fff00';
    ctx.beginPath();
    ctx.arc(this.x + 10, this.y + 10, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // Highlight
    ctx.fillStyle = '#bfff80';
    ctx.beginPath();
    ctx.arc(this.x + 7, this.y + 7, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}