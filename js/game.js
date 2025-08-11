// js/game.js
import Bot from './bot.js';
import HordeEnemy from './horde.js';

// Define scenes
const scenes = {
    MainMenu: {
        draw: (context, game) => {
            context.fillStyle = 'white';
            context.font = '50px Arial';
            context.textAlign = 'center';
            context.fillText('Eternal Legions', game.width / 2, game.height / 2 - 50);
            context.font = '30px Arial';
            context.fillText('Click anywhere to Start', game.width / 2, game.height / 2 + 20);
        }
    },
    GameWorld: {
        draw: (context, game) => { // World-space objects
            context.fillStyle = 'green';
            context.fillRect(game.basePosition.x - 10, game.basePosition.y - 50, 20, 100);
            game.bots.forEach(bot => bot.draw(context));
            game.hordes.forEach(horde => horde.draw(context));

            if(game.selectedBot){
                context.strokeStyle = 'yellow';
                context.lineWidth = 3;
                context.beginPath();
                context.arc(game.selectedBot.x, game.selectedBot.y, game.selectedBot.radius + 5, 0, Math.PI * 2);
                context.stroke();
            }
        },
        drawUI: (context, game) => { // Screen-space UI
            context.fillStyle = 'white';
            context.font = '24px Arial';
            context.textAlign = 'left';

            if (game.selectedBot) {
                const customBtnX = game.width - 250, customBtnY = 90;
                context.fillStyle = '#4a90e2';
                context.fillRect(customBtnX, customBtnY, 200, 50);
                context.fillStyle = 'white';
                context.font = '20px Arial';
                context.textAlign = 'center';
                context.fillText(`Customize ${game.selectedBot.id}`, customBtnX + 100, customBtnY + 32);
            }
        },
        update: (game) => {
            game.bots.forEach(bot => bot.update(game.hordes));
            game.hordes.forEach(horde => horde.update(game.bots));

            // Filter out destroyed units
            game.bots = game.bots.filter(b => b.active);
            game.hordes = game.hordes.filter(h => h.active);

            // Check for victory/defeat conditions
            if (game.initialHordesSpawned && game.hordes.length === 0) {
                console.log("Victory condition met.");
                game.setScene('Win');
            }
            if (game.bots.length === 0 && game.initialBotsSpawned) {
                console.log("Defeat condition met.");
                game.setScene('Lose');
            }
        },
        handleClick: (game, event) => {
            const rect = event.target.getBoundingClientRect();
            const screenX = event.clientX - rect.left;
            const screenY = event.clientY - rect.top;
            const worldX = screenX + game.camera.x;
            const worldY = screenY + game.camera.y;

            // UI Clicks are first priority
            const customBtnX = game.width - 250, customBtnY = 90;
            if (game.selectedBot && screenX > customBtnX && screenX < customBtnX + 200 && screenY > customBtnY && screenY < customBtnY + 50) {
                game.setScene('CustomizationMenu');
                return;
            }

            let botClicked = null;
            game.bots.forEach(bot => { if (bot.isClicked(worldX, worldY)) botClicked = bot; });

            if (botClicked) {
                game.selectedBot = botClicked;
            } else {
                if (game.selectedBot) {
                    // If no bot is clicked, it's a move order
                    game.selectedBot.setTarget(worldX, worldY);
                }
            }
        }
    },
    CustomizationMenu: {
        draw: (context, game) => {
            context.fillStyle = 'white';
            context.font = '30px Arial';
            context.textAlign = 'left';
            context.fillText('Bot Customization', 50, 50);
            context.textAlign = 'right';
            context.fillText(`Morality: ${game.morality}`, game.width - 50, 50);

            if (!game.selectedBot) {
                context.textAlign = 'center';
                context.fillText('No bot selected.', game.width/2, game.height/2);
                return;
            }

            const bot = game.selectedBot;
            context.font = '20px Arial';
            context.textAlign = 'left';
            context.fillText(`Unit: ${bot.id}`, 50, 100);
            context.fillText(`Health: ${bot.health.toFixed(0)}`, 50, 130);
            context.fillText(`Damage: ${bot.damage.toFixed(0)}`, 50, 160);

            if (game.promotionState === 'selecting_sacrifice') {
                context.fillStyle = 'yellow';
                context.fillText('Select another unit to discharge to complete the promotion.', 50, 220);

                const otherBots = game.bots.filter(b => b.id !== bot.id);
                otherBots.forEach((otherBot, index) => {
                    const btnX = 50, btnY = 260 + index * 60;
                    context.fillStyle = '#c9b037';
                    context.fillRect(btnX, btnY, 300, 50);
                    context.fillStyle = 'black';
                    context.font = '20px Arial';
                    context.textAlign = 'center';
                    context.fillText(`Discharge ${otherBot.id}`, btnX + 150, btnY + 32);
                });
            } else {
                // Default state: show Promote button
                const btnX = 50, btnY = 250;
                context.fillStyle = game.bots.length > 1 ? 'orange' : 'gray';
                context.fillRect(btnX, btnY, 200, 50);
                context.fillStyle = 'white';
                context.textAlign = 'center';
                context.font = '20px Arial';
                context.fillText('Field Promotion', btnX + 100, btnY + 32);
            }

            // Back Button is always there
            const backBtnX = 50, backBtnY = game.height - 100;
            context.fillStyle = 'gray';
            context.fillRect(backBtnX, backBtnY, 200, 50);
            context.fillStyle = 'white';
            context.textAlign = 'center';
            context.font = '25px Arial';
            context.fillText('Back to World', backBtnX + 100, backBtnY + 32);
        },
        handleClick: (game, event) => {
            const rect = event.target.getBoundingClientRect();
            const mouseX = event.clientX - rect.left;
            const mouseY = event.clientY - rect.top;

            // Back button logic
            const backBtnX = 50, backBtnY = game.height - 100;
            if (mouseX > backBtnX && mouseX < backBtnX + 200 && mouseY > backBtnY && mouseY < backBtnY + 50) {
                game.promotionState = null; // Reset state on exit
                game.setScene('GameWorld');
                return;
            }

            if (game.promotionState === 'selecting_sacrifice') {
                const otherBots = game.bots.filter(b => b.id !== game.selectedBot.id);
                otherBots.forEach((otherBot, index) => {
                    const btnX = 50, btnY = 260 + index * 60;
                    if (mouseX > btnX && mouseX < btnX + 300 && mouseY > btnY && mouseY < btnY + 50) {
                        // This is the bot to sacrifice
                        console.log(`Promoting ${game.selectedBot.id} by discharging ${otherBot.id}`);
                        game.selectedBot.health *= 1.25;
                        game.selectedBot.damage *= 1.25;

                        // Remove the discharged bot
                        game.bots = game.bots.filter(b => b.id !== otherBot.id);

                        game.morality -= 5; // Less of a hit than sacrifice
                        game.promotionState = null;
                        game.setScene('GameWorld');
                    }
                });
            } else {
                // Promote button logic
                if (!game.selectedBot) return;
                const btnX = 50, btnY = 250;
                if (game.bots.length > 1 && mouseX > btnX && mouseX < btnX + 200 && mouseY > btnY && mouseY < btnY + 50) {
                    game.promotionState = 'selecting_sacrifice';
                    console.log('Entering sacrifice selection mode for field promotion.');
                }
            }
        }
    },
    Win: {
        draw: (context, game) => {
            context.fillStyle = 'gold';
            context.font = '60px Arial';
            context.textAlign = 'center';
            context.fillText('VICTORY', game.width / 2, game.height / 2);
            context.font = '30px Arial';
            context.fillText('The legion is eternal!', game.width / 2, game.height / 2 + 50);
        }
    },
    Lose: {
        draw: (context, game) => {
            context.fillStyle = 'darkred';
            context.font = '60px Arial';
            context.textAlign = 'center';
            context.fillText('DEFEAT', game.width / 2, game.height / 2);
            context.font = '30px Arial';
            context.fillText('The legion has fallen.', game.width / 2, game.height / 2 + 50);
        }
    }
};

export default class Game {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.currentScene = 'MainMenu';
        this.scenes = scenes;

        this.bots = [];
        this.hordes = [];
        this.selectedBot = null;
        this.basePosition = { x: 100, y: 360 };
        this.morality = 50;
        this.promotionState = null;
        this.initialBotsSpawned = false;
        this.initialHordesSpawned = false;

        this.tileSize = 40;
        this.cols = Math.ceil(this.width / this.tileSize);
        this.rows = Math.ceil(this.height / this.tileSize);
        this.tilemap = [];

        this.camera = { x: 0, y: 0, speed: 5 };
        this.keys = {};

        window.addEventListener('keydown', (e) => { this.keys[e.key.toLowerCase()] = true; });
        window.addEventListener('keyup', (e) => { this.keys[e.key.toLowerCase()] = false; });
        window.addEventListener('click', (event) => { this.scenes[this.currentScene].handleClick?.(this, event); });
        window.addEventListener('contextmenu', (event) => {
            event.preventDefault();
        });

        this.setScene('MainMenu');
        this.generateMap();
    }

    createEncampment(x, y, count) {
        for (let i = 0; i < count; i++) {
            const enemyX = x + (Math.random() - 0.5) * 100;
            const enemyY = y + (Math.random() - 0.5) * 100;
            this.hordes.push(new HordeEnemy(enemyX, enemyY));
        }
    }

    setScene(sceneName) {
        if (!this.scenes[sceneName]) return;
        this.currentScene = sceneName;
        if(sceneName !== 'CustomizationMenu'){
            this.promotionState = null; // Reset promotion state when leaving the menu
        }
        if (sceneName === 'GameWorld' && !this.initialBotsSpawned) {
            this.bots.push(new Bot('Drone-01', 200, 300));
            this.bots.push(new Bot('Tank-01', 200, 420));
            this.initialBotsSpawned = true;

            // Create encampments
            this.createEncampment(800, 360, 3);
            this.createEncampment(1200, 200, 5);
            this.createEncampment(1200, 520, 5);
            if (this.hordes.length > 0) {
                this.initialHordesSpawned = true;
            }
        }
    }

    update() {
        if (this.currentScene === 'GameWorld') this.updateCamera();
        this.scenes[this.currentScene].update?.(this);
    }

    updateCamera() {
        if (this.keys['w']) this.camera.y -= this.camera.speed;
        if (this.keys['s']) this.camera.y += this.camera.speed;
        if (this.keys['a']) this.camera.x -= this.camera.speed;
        if (this.keys['d']) this.camera.x += this.camera.speed;
    }

    draw(context) {
        context.clearRect(0, 0, this.width, this.height);
        context.save();
        if (this.currentScene === 'GameWorld') {
            context.translate(-this.camera.x, -this.camera.y);
        }
        if (this.currentScene === 'GameWorld') this.drawMap(context);
        this.scenes[this.currentScene].draw?.(context, this);
        context.restore();
        this.scenes[this.currentScene].drawUI?.(context, this);
    }

    generateMap() {
        for (let row = 0; row < this.rows; row++) {
            this.tilemap[row] = [];
            for (let col = 0; col < this.cols; col++) {
                const rand = Math.random();
                if (rand < 0.8) this.tilemap[row][col] = 0;
                else if (rand < 0.95) this.tilemap[row][col] = 1;
                else this.tilemap[row][col] = 2;
            }
        }
    }

    drawMap(context) {
        const tileColors = { 0: '#2a5a2a', 1: '#1a3a1a', 2: '#5a5a5a' };
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                context.fillStyle = tileColors[this.tilemap[row][col]];
                context.fillRect(col * this.tileSize, row * this.tileSize, this.tileSize, this.tileSize);
            }
        }
    }
}
