// js/bot.js
export default class Bot {
    constructor(id, x, y) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.radius = 20;
        this.color = 'blue';
        this.speed = 1;
        this.active = true;

        this.targetX = x;
        this.targetY = y;

        this.health = 100;
        this.damage = 10;
        this.kills = 0;
        this.loyalty = 100;
        this.morality_influence = 0;
        this.parts = { weapon: null, armor: null, ai_chip: null };

        this.attackRange = 60;
        this.attackTarget = null;
        this.fireRate = 60; // 1 attack per second
        this.attackCooldown = 0;
    }

    setTarget(x, y) {
        this.targetX = x;
        this.targetY = y;
        this.attackTarget = null; // Clear attack target when given a move order
    }

    update(enemies) {
        if (!this.active) return;
        if (this.attackCooldown > 0) this.attackCooldown--;

        // If we have an attack target, prioritize it
        if (this.attackTarget && this.attackTarget.active) {
            const distance = Math.hypot(this.attackTarget.x - this.x, this.attackTarget.y - this.y);
            if (distance <= this.attackRange) {
                this.targetX = this.x; // Stop moving
                this.targetY = this.y;
                if (this.attackCooldown === 0) {
                    this.attackTarget.health -= this.damage;
                    if (this.attackTarget.health <= 0) {
                        this.attackTarget.active = false;
                        this.attackTarget = null;
                        this.kills++;
                    }
                    this.attackCooldown = this.fireRate;
                }
                return; // Don't do other logic while attacking
            } else {
                // Target is out of range, move towards it
                this.targetX = this.attackTarget.x;
                this.targetY = this.attackTarget.y;
            }
        } else {
            // Find a new target if we don't have one
            this.attackTarget = null;
            let closestEnemy = null;
            let minDistance = Infinity;
            for (const enemy of enemies) {
                if (enemy.active) {
                    const distance = Math.hypot(enemy.x - this.x, enemy.y - this.y);
                    if (distance < minDistance && distance < this.attackRange * 2) {
                        minDistance = distance;
                        closestEnemy = enemy;
                    }
                }
            }
            this.attackTarget = closestEnemy;
        }

        // Movement logic
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const moveDistance = Math.hypot(dx, dy);
        if (moveDistance > this.speed) {
            this.x += (dx / moveDistance) * this.speed;
            this.y += (dy / moveDistance) * this.speed;
        }
    }

    draw(context) {
        context.fillStyle = this.color;
        context.beginPath();
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        context.fill();

        // Health bar
        context.fillStyle = 'black';
        context.fillRect(this.x - this.radius, this.y - this.radius - 10, this.radius * 2, 8);
        context.fillStyle = 'green';
        context.fillRect(this.x - this.radius, this.y - this.radius - 10, this.radius * 2 * (this.health / 100), 8);
    }

    isClicked(mouseX, mouseY) {
        const distance = Math.hypot(mouseX - this.x, mouseY - this.y);
        return distance < this.radius;
    }
}
