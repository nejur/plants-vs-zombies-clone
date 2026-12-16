import { Plant } from './Plant.js';

export class Sunflower extends Plant {
  constructor(col, row) {
    super(col, row, {
      health: 80,
      cost: 50,
      cooldown: 8,
      color: '#ffd700'
    });
    this.type = 'sunflower';
    this.sunTimer = 0;
  }

  update(dt, game) {
    super.update(dt);
    this.sunTimer += dt;
    if (this.sunTimer >= this.cooldown) {
      game.sun += 25;
      this.sunTimer = 0;
    }
  }

  draw(ctx) {
    // Stem
    ctx.fillStyle = '#2d6b2d';
    ctx.fillRect(this.x + 37, this.y + 45, 6, 35);
    
    // Petals
    ctx.fillStyle = '#ffd700';
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const px = this.x + 40 + Math.cos(angle) * 25;
      const py = this.y + 40 + Math.sin(angle) * 25;
      ctx.beginPath();
      ctx.ellipse(px, py, 12, 6, angle, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Center
    ctx.fillStyle = '#b8860b';
    ctx.beginPath();
    ctx.arc(this.x + 40, this.y + 40, 14, 0, Math.PI * 2);
    ctx.fill();
    
    // Face
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.x + 35, this.y + 37, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x + 45, this.y + 37, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(this.x + 36, this.y + 37, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x + 46, this.y + 37, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Smile
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(this.x + 40, this.y + 42, 6, 0, Math.PI);
    ctx.stroke();
    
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