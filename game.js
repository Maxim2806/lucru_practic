// game.js - Cyberpunk Arena 2D
// Structură de bază pentru joc, OOP și animații pe canvas

// ... Codul complet va fi adăugat progresiv ...

window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Meniu animat
    const menu = document.getElementById('menu');
    const startBtn = document.getElementById('startBtn');
    const restartBtn = document.getElementById('restartBtn');
    const instructionsBtn = document.getElementById('instructionsBtn');
    const instructions = document.getElementById('instructions');
    const gameUI = document.getElementById('gameUI');

    // Variabile pentru personaj de test
    let player = null;
    let enemies = [];
    let projectiles = [];
    let score = 0;
    let hp = 100;
    let timer = 0;
    let fps = 0, lastFrame = performance.now(), frames = 0;
    let gameStarted = false;
    let enemySpawnInterval = 1200;
    let lastEnemySpawn = 0;
    let gameOver = false;

    class Player {
        constructor(x, y, radius = 32, color = '#0ff') {
            this.x = x;
            this.y = y;
            this.radius = radius;
            this.color = color;
            this.speed = 6;
            this.dx = 0;
            this.dy = 0;
        }
        shoot() {
            projectiles.push(new Projectile(this.x, this.y, 10, '#fff', 0, -10));
        }
        update() {
            this.x += this.dx;
            this.y += this.dy;
            this.x = Math.max(this.radius, Math.min(canvas.width - this.radius, this.x));
            this.y = Math.max(this.radius, Math.min(canvas.height - this.radius, this.y));
        }
        draw(ctx) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.shadowColor = '#0ff';
            ctx.shadowBlur = 20;
            ctx.fill();
            ctx.restore();
        }
    }

    class Enemy {
        constructor(x, y, radius = 28, color = '#f06') {
            this.x = x;
            this.y = y;
            this.radius = radius;
            this.color = color;
            this.speed = 2 + Math.random() * 2;
            this.angle = 0;
        }
        update() {
            if (player) {
                this.angle = Math.atan2(player.y - this.y, player.x - this.x);
                this.x += Math.cos(this.angle) * this.speed;
                this.y += Math.sin(this.angle) * this.speed;
            }
        }
        draw(ctx) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.shadowColor = '#f06';
            ctx.shadowBlur = 16;
            ctx.fill();
            ctx.restore();
        }
    }

    class Projectile {
        constructor(x, y, radius = 10, color = '#fff', dx = 0, dy = -10) {
            this.x = x;
            this.y = y;
            this.radius = radius;
            this.color = color;
            this.dx = dx;
            this.dy = dy;
            this.angle = 0;
        }
        update() {
            this.x += this.dx;
            this.y += this.dy;
            this.angle += 0.2;
        }
        draw(ctx) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.angle);
            ctx.beginPath();
            ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.shadowColor = '#fff';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.restore();
        }
    }

    class EnemyBoss extends Enemy {
        constructor(x, y) {
            super(x, y, 48, '#ff0');
            this.speed = 1.2;
        }
        draw(ctx) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.shadowColor = '#ff0';
            ctx.shadowBlur = 32;
            ctx.globalAlpha = 0.8;
            ctx.fill();
            ctx.restore();
        }
    }

    startBtn.onclick = () => {
        menu.style.display = 'none';
        gameUI.style.display = 'flex';
        player = new Player(canvas.width / 2, canvas.height / 2);
        enemies = [];
        projectiles = [];
        score = 0;
        hp = 100;
        timer = 0;
        gameStarted = true;
        gameOver = false;
        lastEnemySpawn = performance.now();
        // Ascunde și resetează stilul butonului restart
        restartBtn.style.display = 'none';
        restartBtn.style.position = '';
        restartBtn.style.left = '';
        restartBtn.style.top = '';
        restartBtn.style.transform = '';
        restartBtn.style.zIndex = '';
    };

    // Control tastatură pentru player și tragere
    const keys = {};
    window.addEventListener('keydown', (e) => {
        keys[e.key.toLowerCase()] = true;
        if ((e.key === ' ' || e.key === 'Spacebar') && player && !gameOver) {
            player.shoot();
        }
    });
    window.addEventListener('keyup', (e) => {
        keys[e.key.toLowerCase()] = false;
    });

    function handlePlayerInput() {
        if (!player) return;
        player.dx = 0;
        player.dy = 0;
        if (keys['w'] || keys['arrowup']) player.dy = -player.speed;
        if (keys['s'] || keys['arrowdown']) player.dy = player.speed;
        if (keys['a'] || keys['arrowleft']) player.dx = -player.speed;
        if (keys['d'] || keys['arrowright']) player.dx = player.speed;
    }
    restartBtn.onclick = () => {
        startBtn.onclick();
    };
    instructionsBtn.onclick = () => {
        instructions.style.display = instructions.style.display === 'none' ? 'block' : 'none';
    };

    // Fundal animat cu particule
    let particles = [];
    function drawAnimatedBackground() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Particule neon
        if (particles.length < 60) {
            for (let i = 0; i < 3; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    r: 2 + Math.random() * 4,
                    dx: -1 + Math.random() * 2,
                    dy: -1 + Math.random() * 2,
                    color: `hsl(${Math.random()*360},100%,60%)`
                });
            }
        }
        for (let p of particles) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = 0.3;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 16;
            ctx.fill();
            ctx.restore();
            p.x += p.dx; p.y += p.dy;
            if (p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height) {
                p.x = Math.random() * canvas.width;
                p.y = Math.random() * canvas.height;
            }
        }
    }

    function spawnEnemy() {
        // Toți inamicii vin doar din partea de sus
        let x = Math.random() * canvas.width;
        let y = 0;
        if (timer > 0 && timer % 30 === 0) {
            enemies.push(new EnemyBoss(x, y));
        } else {
            enemies.push(new Enemy(x, y));
        }
    }

    function drawUI() {
        document.getElementById('score').textContent = `Scor: ${score}`;
        document.getElementById('timer').textContent = `Timp: ${timer}s`;
        document.getElementById('fps').textContent = `FPS: ${fps}`;
        // HP bar
        let hpBar = document.getElementById('hpBar');
        hpBar.style.width = Math.max(0, hp) + '%';
        if (hp > 60) hpBar.style.background = 'linear-gradient(90deg,#0ff,#0f0)';
        else if (hp > 30) hpBar.style.background = 'linear-gradient(90deg,#ff0,#f90)';
        else hpBar.style.background = 'linear-gradient(90deg,#f00,#f06)';
    }

    function checkCollisions() {
        // Proiectil vs Enemy
        for (let i = projectiles.length - 1; i >= 0; i--) {
            for (let j = enemies.length - 1; j >= 0; j--) {
                let dx = projectiles[i].x - enemies[j].x;
                let dy = projectiles[i].y - enemies[j].y;
                let dist = Math.sqrt(dx*dx + dy*dy);
                if (dist < projectiles[i].radius + enemies[j].radius) {
                    projectiles.splice(i, 1);
                    enemies.splice(j, 1);
                    score += 10;
                    break;
                }
            }
        }
        // Enemy vs Player
        for (let enemy of enemies) {
            let dx = player.x - enemy.x;
            let dy = player.y - enemy.y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < player.radius + enemy.radius) {
                hp -= 10;
                // Efect vizual flash
                document.body.style.filter = 'brightness(2) blur(2px)';
                setTimeout(()=>{document.body.style.filter='';}, 120);
                // Îndepărtează inamicul
                enemies.splice(enemies.indexOf(enemy), 1);
                if (hp <= 0) {
                    gameOver = true;
                }
            }
        }
    }

    function gameLoop(now = performance.now()) {
        drawAnimatedBackground();
        if (gameStarted && player && !gameOver) {
            handlePlayerInput();
            player.update();
            player.draw(ctx);
            // Proiectile
            for (let p of projectiles) {
                p.update();
                p.draw(ctx);
            }
            // Inamici
            for (let e of enemies) {
                e.update();
                e.draw(ctx);
            }
            // Elimină proiectile ieșite din ecran
            projectiles = projectiles.filter(p => p.x > 0 && p.x < canvas.width && p.y > 0 && p.y < canvas.height);
            // Spawn inamici
            if (now - lastEnemySpawn > enemySpawnInterval) {
                spawnEnemy();
                lastEnemySpawn = now;
            }
            checkCollisions();
            // Timer și FPS
            if (Math.floor(now/1000) > timer) timer = Math.floor(now/1000);
            frames++;
            if (now - lastFrame > 1000) {
                fps = frames;
                frames = 0;
                lastFrame = now;
            }
            drawUI();
        } else if (gameOver) {
            ctx.save();
            ctx.font = 'bold 64px Orbitron, Arial';
            ctx.fillStyle = '#f06';
            ctx.textAlign = 'center';
            ctx.shadowColor = '#fff';
            ctx.shadowBlur = 20;
            ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2);
            ctx.font = '32px Orbitron, Arial';
            ctx.fillStyle = '#fff';
            ctx.shadowBlur = 0;
            ctx.fillText('Scor final: ' + score, canvas.width/2, canvas.height/2+60);
            ctx.restore();
            // Afișează butonul restart sub mesajul Game Over, centrat pe ecran
            restartBtn.style.display = 'block';
            restartBtn.style.position = 'absolute';
            restartBtn.style.left = '50%';
            restartBtn.style.top = (canvas.height/2 + 100) + 'px';
            restartBtn.style.transform = 'translate(-50%, 0)';
            restartBtn.style.zIndex = 10;
        } else {
            restartBtn.style.display = 'none';
        }
        requestAnimationFrame(gameLoop);
    }
    gameLoop();
});
