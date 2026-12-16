export class Entity {
  constructor(col, row) {
    this.col = col;
    this.row = row;
    this.x = col * 80;
    this.y = row * 80;
    this.width = 80;
    this.height = 80;
    this.health = 1;
    this.maxHealth = 1;
    this.alive = true;
    this.type = 'entity';
  }

  update(dt) {}

  draw(ctx) {
    ctx.fillStyle = this.color || '#fff';
    ctx.fillRect(this.x, this.y, this.width, this.height);
    
    if (this.health < this.maxHealth) {
      const barWidth = this.width * (this.health / this.maxHealth);
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(this.x, this.y - 10, this.width, 6);
      ctx.fillStyle = '#00ff00';
      ctx.fillRect(this.x, this.y - 10, barWidth, 6);
    }
  }

  takeDamage(amount) {
    this.health -= amount;
    if (this.health <= 0) {
      this.alive = false;
      this.onDeath();
    }
  }

  onDeath() {}
}