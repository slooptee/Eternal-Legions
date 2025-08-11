// js/main.js
import Game from './game.js';

window.addEventListener('load', () => {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) {
        console.error('FATAL_ERROR: Canvas element with id "gameCanvas" not found in DOM.');
        return;
    }
    const ctx = canvas.getContext('2d');
    canvas.width = 1280;
    canvas.height = 720;

    const game = new Game(canvas.width, canvas.height);

    function animate() {
        game.update();
        game.draw(ctx);
        requestAnimationFrame(animate);
    }

    animate();
});
