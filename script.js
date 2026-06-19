const gameArea = document.getElementById("game-area");
const ship = document.getElementById("ship");

const scoreElement = document.getElementById("score");
const livesElement = document.getElementById("lives");
const bestScoreElement = document.getElementById("best-score");

const startScreen = document.getElementById("start-screen");
const gameOverScreen = document.getElementById("game-over-screen");
const finalScoreElement = document.getElementById("final-score");
const finalBestScoreElement = document.getElementById("final-best-score");

let shipX = 420;
let shipY = 400;

let score = 0;
let bestScore = 0;
let lives = 3;

let difficultyLevel = 1;
let asteroidSpawnTime = 900;
let asteroidSpeedBonus = 0;
let crystalSpawnTime = 1400;

let gameRunning = false;
let gameOver = false;

let asteroids = [];
let crystals = [];

let keys = {};

let gameLoopInterval = null;
let asteroidInterval = null;
let crystalInterval = null;

const shipSpeed = 7;

function startGame() {
    if (gameRunning) {
        return;
    }

    clearIntervals();
    clearGameObjects();

    shipX = 420;
    shipY = 400;

    score = 0;
    lives = 3;

    difficultyLevel = 1;
    asteroidSpawnTime = 900;
    asteroidSpeedBonus = 0;
    crystalSpawnTime = 1400;

    asteroids = [];
    crystals = [];
    keys = {};

    gameRunning = true;
    gameOver = false;

    ship.classList.remove("ship-damage");

    startScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");

    updatePanel();
    updateShipPosition();

    gameLoopInterval = setInterval(gameLoop, 20);
    asteroidInterval = setInterval(createAsteroid, asteroidSpawnTime);
    crystalInterval = setInterval(createCrystal, crystalSpawnTime);
}

function restartGame() {
    clearIntervals();
    clearGameObjects();

    gameRunning = false;
    gameOver = false;

    shipX = 420;
    shipY = 400;

    score = 0;
    lives = 3;

    difficultyLevel = 1;
    asteroidSpawnTime = 900;
    asteroidSpeedBonus = 0;
    crystalSpawnTime = 1400;

    keys = {};

    ship.classList.remove("ship-damage");

    updatePanel();
    updateShipPosition();

    gameOverScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");
}

function gameLoop() {
    moveShip();
    moveObjects();
    checkCollisions();
}

function moveShip() {
    if (keys["arrowup"] || keys["w"] || keys["ц"]) {
        shipY -= shipSpeed;
    }

    if (keys["arrowdown"] || keys["s"] || keys["і"] || keys["ы"]) {
        shipY += shipSpeed;
    }

    if (keys["arrowleft"] || keys["a"] || keys["ф"]) {
        shipX -= shipSpeed;
    }

    if (keys["arrowright"] || keys["d"] || keys["в"]) {
        shipX += shipSpeed;
    }

    if (shipX < 0) {
        shipX = 0;
    }

    if (shipX > gameArea.clientWidth - ship.offsetWidth) {
        shipX = gameArea.clientWidth - ship.offsetWidth;
    }

    if (shipY < 0) {
        shipY = 0;
    }

    if (shipY > gameArea.clientHeight - ship.offsetHeight - 10) {
        shipY = gameArea.clientHeight - ship.offsetHeight - 10;
    }

    updateShipPosition();
}

function updateShipPosition() {
    ship.style.left = shipX + "px";
    ship.style.top = shipY + "px";
}

function createAsteroid() {
    if (!gameRunning || gameOver) {
        return;
    }

    const asteroid = document.createElement("div");
    asteroid.classList.add("asteroid");

    const size = Math.floor(Math.random() * 28) + 34;
    asteroid.style.width = size + "px";
    asteroid.style.height = size + "px";

    const x = Math.floor(Math.random() * (gameArea.clientWidth - size));
    const y = -size;

    asteroid.style.left = x + "px";
    asteroid.style.top = y + "px";

    gameArea.appendChild(asteroid);

    asteroids.push({
        element: asteroid,
        x: x,
        y: y,
        size: size,
        speed: Math.floor(Math.random() * 3) + 3 + asteroidSpeedBonus
    });
}

function createCrystal() {
    if (!gameRunning || gameOver) {
        return;
    }

    const crystal = document.createElement("div");
    crystal.classList.add("crystal");

    const x = Math.floor(Math.random() * (gameArea.clientWidth - 30));
    const y = -40;

    crystal.style.left = x + "px";
    crystal.style.top = y + "px";

    gameArea.appendChild(crystal);

    crystals.push({
        element: crystal,
        x: x,
        y: y,
        size: 28,
        speed: Math.floor(Math.random() * 2) + 3
    });
}

function moveObjects() {
    for (let i = asteroids.length - 1; i >= 0; i--) {
        asteroids[i].y += asteroids[i].speed;
        asteroids[i].element.style.top = asteroids[i].y + "px";

        if (asteroids[i].y > gameArea.clientHeight + 60) {
            asteroids[i].element.remove();
            asteroids.splice(i, 1);
        }
    }

    for (let i = crystals.length - 1; i >= 0; i--) {
        crystals[i].y += crystals[i].speed;
        crystals[i].element.style.top = crystals[i].y + "px";

        if (crystals[i].y > gameArea.clientHeight + 60) {
            crystals[i].element.remove();
            crystals.splice(i, 1);
        }
    }
}

function checkCollisions() {
    const shipRect = ship.getBoundingClientRect();

    for (let i = asteroids.length - 1; i >= 0; i--) {
        const asteroidRect = asteroids[i].element.getBoundingClientRect();

        if (isCollision(shipRect, asteroidRect)) {
            asteroids[i].element.remove();
            asteroids.splice(i, 1);

            loseLife();
        }
    }

    for (let i = crystals.length - 1; i >= 0; i--) {
        const crystalRect = crystals[i].element.getBoundingClientRect();

        if (isCollision(shipRect, crystalRect)) {
            crystals[i].element.remove();
            crystals.splice(i, 1);

            addScore(10);
        }
    }
}

function isCollision(rect1, rect2) {
    return !(
        rect1.right < rect2.left ||
        rect1.left > rect2.right ||
        rect1.bottom < rect2.top ||
        rect1.top > rect2.bottom
    );
}

function addScore(points) {
    score += points;

    if (score > bestScore) {
        bestScore = score;
    }

    checkDifficulty();
    updatePanel();
}

function checkDifficulty() {
    const newDifficultyLevel = Math.floor(score / 100) + 1;

    if (newDifficultyLevel > difficultyLevel) {
        difficultyLevel = newDifficultyLevel;

        asteroidSpeedBonus += 1;

        asteroidSpawnTime -= 100;

        if (asteroidSpawnTime < 350) {
            asteroidSpawnTime = 350;
        }

        clearInterval(asteroidInterval);
        asteroidInterval = setInterval(createAsteroid, asteroidSpawnTime);
    }
}

function blinkShipRed() {
    ship.classList.remove("ship-damage");

  
    void ship.offsetWidth;

    ship.classList.add("ship-damage");

    setTimeout(function () {
        ship.classList.remove("ship-damage");
    }, 1800);
}

function loseLife() {
    lives--;

    blinkShipRed();

    if (lives <= 0) {
        lives = 0;
        endGame();
    }

    updatePanel();
}

function updatePanel() {
    scoreElement.textContent = score;
    livesElement.textContent = lives;
    bestScoreElement.textContent = bestScore;
}

function endGame() {
    gameOver = true;
    gameRunning = false;

    clearIntervals();

    finalScoreElement.textContent = score;
    finalBestScoreElement.textContent = bestScore;

    gameOverScreen.classList.remove("hidden");
}

function clearIntervals() {
    clearInterval(gameLoopInterval);
    clearInterval(asteroidInterval);
    clearInterval(crystalInterval);
}

function clearGameObjects() {
    for (let asteroid of asteroids) {
        asteroid.element.remove();
    }

    for (let crystal of crystals) {
        crystal.element.remove();
    }

    asteroids = [];
    crystals = [];
}

document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (key === " " && !gameRunning && !gameOver) {
        startGame();
    }

    keys[key] = true;
});

document.addEventListener("keyup", function(event) {
    const key = event.key.toLowerCase();
    keys[key] = false;
});

updatePanel();
updateShipPosition();