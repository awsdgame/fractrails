const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const waveEl = document.getElementById("wave");

let score = 0;
let lives = 3;
let wave = 1;

const player = {
  x: canvas.width / 2,
  y: canvas.height - 60,
  width: 25,
  height: 25,
  speed: 5,
  bullets: []
};

class FractalEnemy {
  constructor(x, y, level = 1) {
    this.x = x;
    this.y = y;
    this.size = 30 / level;
    this.level = level; // fractal depth
    this.hp = 3; // weak point: symmetry core
    this.split = false;
  }

  draw() {
    ctx.strokeStyle = this.level % 2 === 0 ? "#6cf" : "#f66";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(this.x, this.y, this.size, this.size);
    ctx.stroke();
    ctx.closePath();
  }

  update() {
    this.y += 0.5 + 0.1 * wave;
    if (this.y > canvas.height - 40) {
      lives--;
      this.dead = true;
    }
    this.draw();
  }
}

let enemies = [];
function spawnWave() {
  enemies = [];
  for (let i = 0; i < 4 + wave; i++) {
    enemies.push(new FractalEnemy(Math.random() * (canvas.width - 50), 50, 1));
  }
}

const keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

function shoot() {
  player.bullets.push({ x: player.x + player.width/2 - 2, y: player.y, width: 4, height: 10 });
}

document.addEventListener("keydown", e => {
  if (e.code === "Space") shoot();
});

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Player movement
  if (keys["a"] || keys["ArrowLeft"]) player.x -= player.speed;
  if (keys["d"] || keys["ArrowRight"]) player.x += player.speed;
  player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));

  // Draw player
  ctx.fillStyle = "#fff";
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Update bullets
  player.bullets.forEach((b, bi) => {
    b.y -= 6;
    ctx.fillStyle = "#ff0";
    ctx.fillRect(b.x, b.y, b.width, b.height);

    // Collision with enemies
    enemies.forEach((enemy, ei) => {
      if (
        b.x < enemy.x + enemy.size &&
        b.x + b.width > enemy.x &&
        b.y < enemy.y + enemy.size &&
        b.y + b.height > enemy.y
      ) {
        player.bullets.splice(bi, 1);
        if (enemy.level === 1) {
          // Core destroyed
          enemies.splice(ei, 1);
          score += 10;
        } else if (!enemy.split) {
          // Wrong hit → split into smaller fractals
          enemy.split = true;
          enemies.splice(ei, 1);
          for (let j = 0; j < 2; j++) {
            enemies.push(new FractalEnemy(enemy.x + j * (enemy.size / 2), enemy.y, enemy.level - 1));
          }
        }
      }
    });

    if (b.y < 0) player.bullets.splice(bi, 1);
  });

  // Update enemies
  enemies.forEach(enemy => enemy.update());

  // Wave progression
  if (enemies.length === 0) {
    wave++;
    spawnWave();
  }

  // HUD
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  waveEl.textContent = wave;

  if (lives <= 0) {
    ctx.fillStyle = "#f00";
    ctx.font = "32px monospace";
    ctx.fillText("GAME OVER", canvas.width/2 - 80, canvas.height/2);
    return;
  }

  requestAnimationFrame(gameLoop);
}

spawnWave();
gameLoop();
