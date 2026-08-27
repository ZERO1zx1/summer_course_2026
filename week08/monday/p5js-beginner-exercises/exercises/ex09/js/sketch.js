let x = 250;
let y = 150;
let step = 3;
let size = 40;

function setup() {
  createCanvas(500, 300);
}

function draw() {
  background(230);

  if (keyIsDown(LEFT_ARROW)) x -= step;
  if (keyIsDown(RIGHT_ARROW)) x += step;
  if (keyIsDown(UP_ARROW)) y -= step;
  if (keyIsDown(DOWN_ARROW)) y += step;

  // Дүрсийг canvas-аас гаргахгүй барина.
  x = constrain(x, size / 2, width - size / 2);
  y = constrain(y, size / 2, height - size / 2);

  fill(120, 80, 210);
  noStroke();
  rectMode(CENTER);
  rect(x, y, size, size, 8);

  fill(35);
  rectMode(CORNER);
  text('Сумны товчоор хөдөлгөнө үү', 15, 25);
}
