let sunX = 80;
let sunSpeed = 1.5;
let flowerX = 250;
let flowerY = 210;
let flowerColor;

function setup() {
  createCanvas(500, 300);
  flowerColor = color(235, 100, 150);
}

function draw() {
  // Дэвсгэр, газар, нар.
  background(170, 220, 250);
  noStroke();
  fill(100, 190, 110);
  rect(0, 235, width, 65);
  fill(255, 210, 55);
  circle(sunX, 65, 60);

  sunX += sunSpeed;
  if (sunX > width + 30 || sunX < -30) {
    sunSpeed *= -1;
  }

  // Хулганаар цэцгийн байрлалыг сонгоно.
  flowerX = constrain(mouseX, 70, width - 70);
  flowerY = constrain(mouseY, 150, 220);

  // Цэцгийн иш, навч, дэлбээ, гол.
  stroke(45, 135, 70);
  strokeWeight(6);
  line(flowerX, flowerY, flowerX, 240);
  noStroke();
  fill(70, 170, 90);
  ellipse(flowerX - 18, 225, 35, 15);
  ellipse(flowerX + 18, 215, 35, 15);
  fill(flowerColor);
  circle(flowerX - 23, flowerY, 30);
  circle(flowerX + 23, flowerY, 30);
  circle(flowerX, flowerY - 23, 30);
  circle(flowerX, flowerY + 23, 30);
  fill(255, 205, 60);
  circle(flowerX, flowerY, 30);

  fill(35);
  textSize(15);
  text('Mouse-оо хөдөлгөж цэцгийг байрлуулна. Click хийж өнгийг солино.', 15, 25);
}

function mousePressed() {
  flowerColor = color(random(220, 255), random(70, 180), random(100, 220));
}
