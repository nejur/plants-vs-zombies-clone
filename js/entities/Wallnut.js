import { Plant } from './Plant.js';

export class Wallnut extends Plant {
  constructor(col, row) {
    super(col, row, {
      health: 400,
      cost: 50,
      cooldown: 0,
      color: '#8b7355'
    });
    this.type = 'wallnut';
  }

  draw(ctx) {
    // Shell
    ctx.fillStyle = '#8b7355';
    ctx.beginPath();
    ctx.roundRect(this.x + 10, this.y + 15, 60, 55, 10);
    ctx.fill();
    
    // Cracks based on health
    const healthRatio = this.health / this.maxHealth;
    ctx.strokeStyle = '#5d4a35';
    ctx.lineWidth = 2;
    
    if (healthRatio < 1) {
      ctx.beginPath();
      ctx.moveTo(this.x + 25, this.y + 20);
      ctx.lineTo(this.x + 35, this.y + 50);
      ctx.stroke();
    }
    if (healthRatio < 0.66) {
      ctx.beginPath();
      ctx.moveTo(this.x + 50, this.y + 25);
      ctx.lineTo(this.x + 40, this.y + 60);
      ctx.stroke();
    }
    if (healthRatio < 0.33) {
      ctx.beginPath();
      ctx.moveTo(this.x + 20, this.y + 40);
      ctx.lineTo(this.x + 55, this.y + 35);
      ctx.stroke();
    }
    
    // Face
    ctx.fillStyle = '#3d2b1f';
    ctx.beginPath();
    ctx.arc(this.x + 30, this.y + 40, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x + 50, this.y + 40, 5, 0, Math.PI * 2);
    ctx.fill();
    
    // Mouth
    ctx.strokeStyle = '#3d2b1f';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    if (healthRatio > 0.5) {
      ctx.beginPath();
      ctx.moveTo(this.x + 30, this.y + 55);
      ctx.lineTo(this.x + 50, this.y + 55);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(this.x + 30, this.y + 55);
      ctx.quadraticCurveTo(this.x + 40, this.y + 62, this.x + 50, this.y + 55);
      ctx.stroke();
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