// 4. JavaScript state
let score = 0; // Тоглогчийн оноо
let lives = 3; // Үлдсэн амь
let targetX; // Байны X байрлал
let targetY; // Байны Y байрлал
let targetSize = 100; // Байны хэмжээ (анхны утга Easy)
let gameState = "waiting"; // Тоглоомын төлөв: "waiting", "playing", "gameOver"
let deerList = []; // Deer array
let deerCount = 0; // Current deer count
let maxDeer = 5; // Maximum deer on screen

// 6. DOM element-үүдийг авах
  scoreElement = document.querySelector("#score-value");
  livesElement = document.querySelector("#lives-value");
  difficultySelect = document.querySelector("#difficulty-select");
  startButton = document.querySelector("#start-button");
  resetButton = document.querySelector("#reset-button");

function setup() {
  // 5. setup() хийх
  const canvas = createCanvas(600, 400);
  canvas.parent("canvas-container");

// 6. DOM element-үүдийг авах
  scoreElement = document.querySelector("#score-value");
  livesElement = document.querySelector("#lives-value");
  difficultySelect = document.querySelector("#difficulty-select");
  startButton = document.querySelector("#start-button");
  resetButton = document.querySelector("#reset-button");

  // 7. Start button event
  startButton.addEventListener("click", () => {
    score = 0;
    lives = 3;
    gameState = "playing";
    updateScoreAndLives();
    setTargetSize();
    moveTarget();
    deerList = [];
    deerCount = 0;
    updateDeerCount();
  });

  // 16. Reset button event
  resetButton.addEventListener("click", () => {
    score = 0;
    lives = 3;
    gameState = "waiting";
    difficultySelect.value = "easy";
    updateScoreAndLives();
    deerList = [];
    deerCount = 0;
    updateDeerCount();
  });


  // Add deer button event
  addDeerButton.addEventListener("click", () => {
    if (deerCount < maxDeer) {
      deerList.push({
        x: random(-50, -10),
        y: random(0, height),
        size: random(20, 40),
        speed: random(0.5, 2),
        color: color(139, 69, 19)
      });
      deerCount++;
      updateDeerCount();
    }
  });
}

function draw() {
  background(220);

  // 9. draw() хийх & 15. Game Over
  if (gameState === "waiting") {
    textAlign(CENTER, CENTER);
    textSize(32);
    fill(0);
    text("Press Start", width / 2, height / 2);
  } else if (gameState === "playing") {
    fill(255, 0, 0);
    circle(targetX, targetY, targetSize);

    // Draw deer
    deerList.forEach(d => {
      d.x -= d.speed;
      if (d.x < -d.size) {
        d.x = width + d.size;
        d.y = random(0, height);
      }
      fill(d.color);
      circle(d.x, d.y, d.size);
    });
  } else if (gameState === "gameOver") {
    textAlign(CENTER, CENTER);
    textSize(48);
    fill(255, 0, 0);
    text("GAME OVER", width / 2, height / 2 - 20);
    textSize(32);
    fill(0);
    text(`Final Score: ${score}`, width / 2, height / 2 + 30);
  }
}

// 10. Difficulty selector
function setTargetSize() {
  let diff = difficultySelect.value;
  if (diff === "easy") {
    targetSize = 100;
  } else if (diff === "medium") {
    targetSize = 70;
  } else if (diff === "hard") {
    targetSize = 45;
  }
}

// 8. Random target position & 13. Custom function
function moveTarget() {
  targetX = random(targetSize / 2, width - targetSize / 2);
  targetY = random(targetSize / 2, height - targetSize / 2);
}

// 11. Mouse click шалгах
function mousePressed() {
  if (gameState !== "playing") {
    return;
  }

  // 12. Target дээр дарсан эсэх
  let distanceToTarget = dist(mouseX, mouseY, targetX, targetY);

  if (distanceToTarget < targetSize / 2) {
    // 13. Зөв дарсан үед
    score++;
    moveTarget();
  } else {
    // 14. Буруу дарсан үед
    lives--;
    if (lives <= 0) {
      gameState = "gameOver";
    }
  }

  // Check deer click
  deerList.forEach((d, i) => {
    let dDist = dist(mouseX, mouseY, d.x, d.y);
    if (dDist < d.size / 2) {
      score += 2; // Bonus points for deer
      deerList.splice(i, 1);
      deerCount--;
      updateDeerCount();
    }
  });

  updateScoreAndLives();
}

// Helper function to update HTML
function updateScoreAndLives() {
  scoreElement.textContent = score;
  livesElement.textContent = lives;
}

// Update deer count in UI
function updateDeerCount() {
  deerCountElement.textContent = deerCount;
}