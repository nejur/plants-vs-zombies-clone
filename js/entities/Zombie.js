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
    this.width = isBoss ? 120 : 60;
    this.height = isBoss ? 240 : 70;
    this.x = 640;
    this.y = isBoss ? 0 : row * 80 + 5;
    this.attackCooldown = isBoss ? 1.5 : 1;
    this.attackTimer = 0;
    this.targetPlant = null;
  }

  update(dt, game) {
    if (this.attackTimer > 0) {
      this.attackTimer -= dt;
    }

    if (this.isBoss) {
      const col = Math.floor(this.x / 80);
      const plantsInColumn = game.plants.filter((p) => p.col === col && p.alive);

      if (plantsInColumn.length > 0) {
        this.targetPlant = plantsInColumn[0];
        if (this.canAttack()) {
          plantsInColumn.forEach((plant) => this.attack(plant));
          this.attackTimer = this.attackCooldown;
        }
      } else {
        this.targetPlant = null;
        this.x -= this.speed * dt;
        this.col = Math.floor(this.x / 80);
      }
    } else {
      const plantInCell = game.plants.find(
        (p) =>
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
    if (this.isBoss) {
      this.drawBoss(ctx);
      return;
    }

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

    // Health bar
    if (this.health < this.maxHealth) {
      const barWidth = this.width * (this.health / this.maxHealth);
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(this.x, this.y - 10, this.width, 6);
      ctx.fillStyle = '#00ff00';
      ctx.fillRect(this.x, this.y - 10, barWidth, 6);
    }
  }

  drawBoss(ctx) {
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;

    // Big body spanning all three lanes
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Darker top section for depth
    ctx.fillStyle = '#5a0000';
    ctx.fillRect(this.x, this.y, this.width, this.height * 0.25);

    // Face (centered vertically across all lanes)
    ctx.fillStyle = '#5d5d4d';
    ctx.beginPath();
    ctx.arc(cx, cy, 45, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#ff4444';
    ctx.beginPath();
    ctx.arc(cx - 18, cy - 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 18, cy - 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx - 20, cy - 10, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 20, cy - 10, 3, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    ctx.fillStyle = '#2a2a1a';
    ctx.beginPath();
    ctx.arc(cx, cy + 10, 20, 0, Math.PI);
    ctx.fill();
    // Teeth
    ctx.fillStyle = '#fff';
    ctx.fillRect(cx - 6, cy + 10, 4, 6);
    ctx.fillRect(cx + 2, cy + 10, 4, 6);

    // Arms (spanning outward)
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(this.x - 20, cy - 15, 25, 30);
    ctx.fillRect(this.x + this.width - 5, cy - 15, 25, 30);

    // Hands
    ctx.fillStyle = '#6b6b5b';
    ctx.beginPath();
    ctx.arc(this.x - 8, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x + this.width + 2, cy, 10, 0, Math.PI * 2);
    ctx.fill();

    // Boss label and crown
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('BOSS', cx, this.y - 12);

    // Crown
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.moveTo(cx, this.y - 40);
    ctx.lineTo(cx - 24, this.y - 20);
    ctx.lineTo(cx - 16, this.y - 20);
    ctx.lineTo(cx - 16, this.y - 8);
    ctx.lineTo(cx, this.y - 16);
    ctx.lineTo(cx + 16, this.y - 8);
    ctx.lineTo(cx + 16, this.y - 20);
    ctx.lineTo(cx + 24, this.y - 20);
    ctx.closePath();
    ctx.fill();

    // Health bar at top of boss
    if (this.health < this.maxHealth) {
      const barWidth = this.width * (this.health / this.maxHealth);
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(this.x, this.y - 20, this.width, 10);
      ctx.fillStyle = '#00ff00';
      ctx.fillRect(this.x, this.y - 20, barWidth, 10);
    }
  }
}