import { Entity } from './Entity.js';

export class Zombie extends Entity {
  constructor(row, speed = 20, health = 150, isBoss = false) {
    super(9, row);
    this.type = 'zombie';
    this.health = health;
    this.maxHealth = health;
    this.speed = speed;
    this.isBoss = isBoss;
    this.color = isBoss ? '#8b0000' : '#8b4513';
    this.width = isBoss ? 90 : 60;
    this.height = isBoss ? 100 : 70;
    this.x = 640;
    this.y = row * 80 + (isBoss ? -15 : 5);
    this.attackCooldown = isBoss ? 1.5 : 1;
    this.attackTimer = 0;
    this.targetPlant = null;
  }

  update(dt, game) {
    if (this.attackTimer > 0) {
      this.attackTimer -= dt;
    }

    const plantInCell = game.plants.find(p => 
      p.row === this.row && 
      p.col === Math.floor(this.x / 80) && 
      p.alive
    );

    if (plantInCell && this.x <= plantInCell.x + plantInCell.width) {
      this.targetPlant = plantInCell;
      if (this.canAttack()) {
        this.attack(plantInCell);
        this.attackTimer = this.attackCooldown;
      }
    } else {
      this.targetPlant = null;
      this.x -= this.speed * dt;
      this.col = Math.floor(this.x / 80);
    }

    if (this.x < 80) {
      game.gameOver = true;
    }
  }

  canAttack() {
    return this.attackTimer <= 0;
  }

  attack(plant) {
    plant.takeDamage(this.isBoss ? 20 : 10);
  }

  draw(ctx) {
    // Body
    ctx.fillStyle = '#4a4a3a';
    ctx.fillRect(this.x + 10, this.y + 20, 40, 45);
    
    // Head
    ctx.fillStyle = '#5d5d4d';
    ctx.beginPath();
    ctx.arc(this.x + 30, this.y + 20, 18, 0, Math.PI * 2);
    ctx.fill();
    
    // Eyes
    ctx.fillStyle = '#ff4444';
    ctx.beginPath();
    ctx.arc(this.x + 24, this.y + 16, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x + 36, this.y + 16, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.x + 23, this.y + 15, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x + 35, this.y + 15, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Mouth
    ctx.fillStyle = '#2a2a1a';
    ctx.beginPath();
    ctx.arc(this.x + 30, this.y + 26, 6, 0, Math.PI);
    ctx.fill();
    // Teeth
    ctx.fillStyle = '#fff';
    ctx.fillRect(this.x + 26, this.y + 26, 2, 4);
    ctx.fillRect(this.x + 32, this.y + 26, 2, 4);
    
    // Arms
    ctx.fillStyle = '#4a4a3a';
    ctx.fillRect(this.x - 5, this.y + 30, 15, 8);
    ctx.fillRect(this.x + 50, this.y + 30, 15, 8);
    
    // Hands
    ctx.fillStyle = '#6b6b5b';
    ctx.beginPath();
    ctx.arc(this.x, this.y + 34, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x + 60, this.y + 34, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Legs
    ctx.fillStyle = '#3a3a2a';
    ctx.fillRect(this.x + 15, this.y + 60, 12, 15);
    ctx.fillRect(this.x + 33, this.y + 60, 12, 15);
    
    // Feet
    ctx.fillStyle = '#2a2a1a';
    ctx.fillRect(this.x + 12, this.y + 72, 18, 5);
    ctx.fillRect(this.x + 30, this.y + 72, 18, 5);
    
    // Boss label and crown
    if (this.isBoss) {
      ctx.fillStyle = '#ffd700';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('BOSS', this.x + this.width / 2, this.y - 6);
      // Crown
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.moveTo(this.x + this.width / 2, this.y - 26);
      ctx.lineTo(this.x + this.width / 2 - 14, this.y - 11);
      ctx.lineTo(this.x + this.width / 2 - 8, this.y - 11);
      ctx.lineTo(this.x + this.width / 2 - 8, this.y - 4);
      ctx.lineTo(this.x + this.width / 2, this.y - 9);
      ctx.lineTo(this.x + this.width / 2 + 8, this.y - 4);
      ctx.lineTo(this.x + this.width / 2 + 8, this.y - 11);
      ctx.lineTo(this.x + this.width / 2 + 14, this.y - 11);
      ctx.closePath();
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