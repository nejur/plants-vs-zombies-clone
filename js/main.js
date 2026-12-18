import { Peashooter } from "./entities/Peashooter.js";
import { Sunflower } from "./entities/Sunflower.js";
import { Wallnut } from "./entities/Wallnut.js";
import { Zombie } from "./entities/Zombie.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const GRID_COLS = 8,
  GRID_ROWS = 3;
const CELL_SIZE = 80;
canvas.width = GRID_COLS * CELL_SIZE;
canvas.height = GRID_ROWS * CELL_SIZE;

const game = {
  plants: [],
  zombies: [],
  projectiles: [],
  mergeTexts: [],
  mergeSource: null,
  sun: 50,
  selectedPlant: 'peashooter',
  selectedTool: null,
  laneY: [0, 1, 2].map((r) => r * CELL_SIZE + CELL_SIZE / 2),
  gameOver: false,
  win: false,
  paused: false,
  zombieSpawnTimer: 0,
  wave: 1,
  zombiesRemaining: 0,
};

let lastTime = 0;
function gameLoop(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.1);
  lastTime = time;

  if (!game.gameOver && !game.win && !game.paused) {
    update(dt);
  }
  draw();
  requestAnimationFrame(gameLoop);
}

function update(dt) {
  game.plants.forEach((p) => p.update(dt, game));
  game.projectiles.forEach((p) => p.update(dt, game));
  game.zombies.forEach((z) => z.update(dt, game));

  // Update merge texts
  game.mergeTexts.forEach(t => { t.life -= dt; t.y -= dt * 30; });
  game.mergeTexts = game.mergeTexts.filter(t => t.life > 0);

  game.plants = game.plants.filter((p) => p.alive);
  game.projectiles = game.projectiles.filter((p) => p.alive);
  game.zombies = game.zombies.filter((z) => z.alive);

  spawnZombies(dt);
  checkWinCondition();
  updateSunCounter();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawGrid();
  drawLawn();

  game.plants.forEach((p) => p.draw(ctx));
  game.projectiles.forEach((p) => p.draw(ctx));
  game.zombies.forEach((z) => z.draw(ctx));

  // Draw merge texts
  game.mergeTexts.forEach(t => {
    ctx.fillStyle = t.color;
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.min(t.life, 1);
    ctx.fillText(t.text, t.x, t.y);
    ctx.globalAlpha = 1;
  });

  drawUI();
}

function drawGrid() {
  ctx.strokeStyle = "rgba(0,0,0,0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= GRID_COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * CELL_SIZE, 0);
    ctx.lineTo(x * CELL_SIZE, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= GRID_ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * CELL_SIZE);
    ctx.lineTo(canvas.width, y * CELL_SIZE);
    ctx.stroke();
  }
  
  // Column indicators at top
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.font = '12px Arial';
  ctx.textAlign = 'center';
  for (let col = 1; col < GRID_COLS; col++) {
    ctx.fillText(col, col * CELL_SIZE + CELL_SIZE/2, 15);
  }
}

function drawLawn() {
  // Sky gradient
  const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  skyGradient.addColorStop(0, '#87ceeb');
  skyGradient.addColorStop(1, '#b0e0e6');
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Sun in sky
  const sunGradient = ctx.createRadialGradient(700, 50, 0, 700, 50, 40);
  sunGradient.addColorStop(0, '#fff8cc');
  sunGradient.addColorStop(1, '#ffd700');
  ctx.fillStyle = sunGradient;
  ctx.beginPath();
  ctx.arc(700, 50, 40, 0, Math.PI * 2);
  ctx.fill();
  
  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  drawCloud(100, 80);
  drawCloud(300, 60);
  drawCloud(550, 100);
  
  // Lawn area
  const lawnGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  lawnGradient.addColorStop(0, '#7cfc00');
  lawnGradient.addColorStop(0.5, '#6bc500');
  lawnGradient.addColorStop(1, '#5aad00');
  ctx.fillStyle = lawnGradient;
  ctx.fillRect(0, 0, 80, canvas.height);
  
  // Grass pattern
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 1; col < GRID_COLS; col++) {
      if ((row + col) % 2 === 0) {
        ctx.fillStyle = '#5aad00';
        ctx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      } else {
        ctx.fillStyle = '#6bc500';
        ctx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }
      
      // Grass blades
      ctx.strokeStyle = 'rgba(0,100,0,0.3)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        const gx = col * CELL_SIZE + 15 + i * 20;
        const gy = row * CELL_SIZE + CELL_SIZE - 5;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx - 2, gy - 15);
        ctx.stroke();
      }
    }
  }
}

function drawCloud(x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.arc(x + 25, y - 5, 15, 0, Math.PI * 2);
  ctx.arc(x + 45, y, 20, 0, Math.PI * 2);
  ctx.arc(x + 25, y + 15, 15, 0, Math.PI * 2);
  ctx.fill();
}

function checkWinCondition() {
  if (game.wave === 7 && game.zombies.length === 0 && game.zombiesRemaining === 0) {
    game.win = true;
  }
}

function drawUI() {
  ctx.fillStyle = "#fff";
  ctx.font = "16px Arial";
  ctx.textAlign = "left";
  const waveText = game.wave === 7 ? 'Wave: BOSS' : `Wave: ${game.wave}/6`;
  ctx.fillText(waveText, 10, 25);

  if (game.selectedPlant) {
    ctx.fillStyle = "rgba(255,215,0,0.3)";
    const col = Math.floor(game.mouseX / CELL_SIZE);
    const row = Math.floor(game.mouseY / CELL_SIZE);
    if (col >= 1 && col < GRID_COLS && row >= 0 && row < GRID_ROWS) {
      ctx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
    }
  }

  if (game.selectedTool === 'shovel') {
    ctx.fillStyle = "rgba(255,100,0,0.3)";
    const col = Math.floor(game.mouseX / CELL_SIZE);
    const row = Math.floor(game.mouseY / CELL_SIZE);
    if (col >= 1 && col < GRID_COLS && row >= 0 && row < GRID_ROWS) {
      const plant = game.plants.find(p => p.col === col && p.row === row);
      if (plant) {
        ctx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        ctx.fillStyle = "#ff6600";
        ctx.font = "32px Arial";
        ctx.textAlign = "center";
        ctx.fillText("🔧", col * CELL_SIZE + CELL_SIZE/2, row * CELL_SIZE + CELL_SIZE/2 + 10);
      }
    }
  }

  if (game.gameOver) {
    drawGameOver();
  } else if (game.win) {
    drawWin();
  } else if (game.paused) {
    drawPause();
  }
}

function drawPause() {
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = "48px Arial";
  ctx.textAlign = "center";
  ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2 - 20);
  ctx.font = "18px Arial";
  ctx.fillText("Press Space or click ▶️ to resume", canvas.width / 2, canvas.height / 2 + 30);
}

function drawGameOver() {
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ff4444";
  ctx.font = "48px Arial";
  ctx.textAlign = "center";
  ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 20);
  ctx.fillStyle = "#fff";
  ctx.font = "20px Arial";
  ctx.fillText("Zombies reached your house!", canvas.width / 2, canvas.height / 2 + 30);
  ctx.fillText("Refresh to play again", canvas.width / 2, canvas.height / 2 + 60);
}

function drawWin() {
  ctx.fillStyle = "rgba(0,100,0,0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#44ff44";
  ctx.font = "48px Arial";
  ctx.textAlign = "center";
  ctx.fillText("BOSS DEFEATED!", canvas.width / 2, canvas.height / 2 - 40);
  ctx.fillStyle = "#fff";
  ctx.font = "24px Arial";
  ctx.fillText("You saved your garden!", canvas.width / 2, canvas.height / 2 + 10);
  ctx.fillText("Total waves: 7 (6 + Boss)", canvas.width / 2, canvas.height / 2 + 40);
  ctx.font = "18px Arial";
  ctx.fillText("Refresh to play again", canvas.width / 2, canvas.height / 2 + 80);
}

function spawnZombies(dt) {
  if (game.wave > 7) return;

  game.zombieSpawnTimer -= dt;

  let zombieSpeed, zombieHealth, spawnCount;
  
  switch (game.wave) {
    case 1: zombieSpeed = 25; zombieHealth = 150; spawnCount = 1; break;
    case 2: zombieSpeed = 30; zombieHealth = 150; spawnCount = 1; break;
    case 3: zombieSpeed = 35; zombieHealth = 150; spawnCount = 1; break;
    case 4: zombieSpeed = 40; zombieHealth = 200; spawnCount = 2; break;
    case 5: zombieSpeed = 50; zombieHealth = 275; spawnCount = 3; break;
    case 6: zombieSpeed = 65; zombieHealth = 375; spawnCount = 4; break;
    case 7: zombieSpeed = 25; zombieHealth = 7500; spawnCount = 1; break;
    default: zombieSpeed = 25; zombieHealth = 150; spawnCount = 1;
  }

  if (game.zombieSpawnTimer <= 0 && game.zombiesRemaining > 0) {
    const count = Math.min(spawnCount, game.zombiesRemaining);
    for (let i = 0; i < count; i++) {
      const row = Math.floor(Math.random() * GRID_ROWS);
      game.zombies.push(new Zombie(row, zombieSpeed, zombieHealth, game.wave === 7));
      game.zombiesRemaining--;
    }
    game.zombieSpawnTimer = 3 + Math.random() * 4;
  }

  if (game.zombiesRemaining === 0 && game.zombies.length === 0 && game.wave < 7) {
    game.wave++;
    if (game.wave <= 3) {
      game.zombiesRemaining = game.wave * 3;
    } else if (game.wave === 4) {
      game.zombiesRemaining = 30;
    } else if (game.wave === 5) {
      game.zombiesRemaining = 60;
    } else if (game.wave === 6) {
      game.zombiesRemaining = 120;
    } else if (game.wave === 7) {
      game.zombiesRemaining = 1;
    }
    game.zombieSpawnTimer = 2;
  }
}

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const col = Math.floor(x / CELL_SIZE);
  const row = Math.floor(y / CELL_SIZE);

  const uiRect = document.getElementById('ui');
  if (uiRect) {
    const uiBounds = uiRect.getBoundingClientRect();
    const canvasX = e.clientX;
    const canvasY = e.clientY;
    if (canvasX >= uiBounds.left && canvasX <= uiBounds.right && canvasY >= uiBounds.top && canvasY <= uiBounds.bottom) {
      return;
    }
  }

  if (col >= 1 && col < GRID_COLS && row >= 0 && row < GRID_ROWS) {
    const plantIndex = game.plants.findIndex((p) => p.col === col && p.row === row);
    const existingPlant = plantIndex !== -1 ? game.plants[plantIndex] : null;
    
    if (game.selectedTool === 'shovel') {
      if (plantIndex !== -1) {
        game.plants.splice(plantIndex, 1);
        game.mergeSource = null;
      }
    } else if (game.selectedPlant === 'peashooter') {
      if (existingPlant && existingPlant.type === 'peashooter') {
        if (game.mergeSource && game.mergeSource !== existingPlant) {
          // Merge source into target
          existingPlant.merge();
          // Remove source
          const sourceIndex = game.plants.indexOf(game.mergeSource);
          if (sourceIndex !== -1) game.plants.splice(sourceIndex, 1);
          
          // Floating merge text
          if (!game.mergeTexts) game.mergeTexts = [];
          game.mergeTexts.push({
            x: existingPlant.x + 40,
            y: existingPlant.y + 10,
            text: `Level ${existingPlant.mergeLevel}!`,
            life: 1.5,
            color: '#ffd700'
          });
          
          game.mergeSource = null;
        } else if (!game.mergeSource) {
          // Select as merge source
          game.mergeSource = existingPlant;
        }
      } else if (!existingPlant) {
        // Place new peashooter
        if (game.sun >= 75) {
          game.plants.push(new Peashooter(col, row));
          game.sun -= 75;
          updateSunCounter();
        }
        game.mergeSource = null;
      } else {
        // Clicked non-peashooter, cancel merge
        game.mergeSource = null;
      }
    } else if (game.selectedPlant) {
      // Other plants - place normally
      if (!existingPlant) {
        let plant = null;
        let cost = 0;
        
        switch (game.selectedPlant) {
          case 'sunflower':
            cost = 15;
            if (game.sun >= cost) plant = new Sunflower(col, row);
            break;
          case 'wallnut':
            cost = 50;
            if (game.sun >= cost) plant = new Wallnut(col, row);
            break;
        }
        
        if (plant) {
          game.plants.push(plant);
          game.sun -= cost;
          updateSunCounter();
        }
      }
      game.mergeSource = null;
    }
  }
});

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  game.mouseX = e.clientX - rect.left;
  game.mouseY = e.clientY - rect.top;
});

document.querySelectorAll('.seed-packet').forEach(packet => {
  packet.addEventListener('click', () => {
    console.log('Seed packet clicked:', packet.dataset.plant || packet.dataset.tool);
    document.querySelectorAll('.seed-packet').forEach(p => p.classList.remove('selected'));
    packet.classList.add('selected');
    
    if (packet.dataset.tool) {
      game.selectedTool = packet.dataset.tool;
      game.selectedPlant = null;
    } else {
      game.selectedPlant = packet.dataset.plant;
      game.selectedTool = null;
    }
  });
});

function togglePause() {
  if (game.gameOver || game.win) return;
  game.paused = !game.paused;
  const btn = document.getElementById('pause-btn');
  if (btn) btn.textContent = game.paused ? '▶️' : '⏸️';
}

document.getElementById('pause-btn')?.addEventListener('click', togglePause);

document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !game.gameOver && !game.win) {
    e.preventDefault();
    togglePause();
  }
});

function updateSunCounter() {
  const counter = document.getElementById('sun-counter');
  if (counter) counter.textContent = `☀️ ${game.sun}`;
}

setInterval(() => {
  game.sun += 25;
  updateSunCounter();
}, 5000);

updateSunCounter();
requestAnimationFrame(gameLoop);
