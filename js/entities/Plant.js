import { Entity } from './Entity.js';

export class Plant extends Entity {
  constructor(col, row, config = {}) {
    super(col, row);
    this.type = 'plant';
    this.health = config.health || 100;
    this.maxHealth = this.health;
    this.cost = config.cost || 50;
    this._baseCooldown = config.cooldown || 0;
    this.cooldownTimer = 0;
    this.color = config.color || '#8f8';
  }

  get cooldown() {
    return this._baseCooldown || 0;
  }

  update(dt) {
    if (this.cooldownTimer > 0) {
      this.cooldownTimer -= dt;
    }
  }

  canAct() {
    return this.cooldownTimer <= 0;
  }

  resetCooldown() {
    this.cooldownTimer = this.cooldown;
  }
}