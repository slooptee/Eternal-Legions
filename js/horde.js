// js/horde.js
export default class HordeEnemy {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.originalX = x;
        this.originalY = y;
        this.radius = 15;
        this.color = 'red';
        this.health = 20;
        this.speed = 0.7;
        this.active = true;

        this.aggroRadius = 250;
        this.targetBot = null;

        this.attackRange = 40;
        this.damage = 5;
        this.fireRate = 75;
        this.attackCooldown = 0;
    }

    update(playerBots) {
        if (!this.active) return;
        if (this.attackCooldown > 0) this.attackCooldown--;

        // If we have a target, check if it's still valid
        if (this.targetBot && !this.targetBot.active) {
            this.targetBot = null;
        }

        // If we have a target, see if it's in attack range
        if (this.targetBot) {
            const distance = Math.hypot(this.targetBot.x - this.x, this.targetBot.y - this.y);
            if (distance <= this.attackRange) {
                // In range: stop and attack
                if (this.attackCooldown === 0) {
                    this.targetBot.health -= this.damage;
                    if (this.targetBot.health <= 0) {
                        this.targetBot.active = false;
                        this.targetBot = null; // Find a new target next frame
                    }
                    this.attackCooldown = this.fireRate;
                }
            } else {
                // Out of range: move towards target
                const dx = this.targetBot.x - this.x;
                const dy = this.targetBot.y - this.y;
                this.x += (dx / distance) * this.speed;
                this.y += (dy / distance) * this.speed;
            }
        } else {
            // Find new target (aggro logic)
            for (const bot of playerBots) {
                if (bot.active) {
                    const distance = Math.hypot(bot.x - this.x, bot.y - this.y);
                    if (distance < this.aggroRadius) {
                        this.targetBot = bot;
                        break;
                    }
                }
            }
        }
    }

    draw(context) {
        context.fillStyle = this.color;
        context.beginPath();
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        context.fill();

        // Health bar
        context.fillStyle = 'black';
        context.fillRect(this.x - this.radius, this.y - this.radius - 8, this.radius * 2, 5);
        context.fillStyle = 'red';
        context.fillRect(this.x - this.radius, this.y - this.radius - 8, this.radius * 2 * (this.health / 20), 5);
    }
}
