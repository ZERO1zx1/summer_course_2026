let x = 0;
let speed = 2;

function setup() {
  createCanvas(500, 300);
}

function draw() {
  background(235);

  fill(240, 90, 95);
  noStroke();
  circle(x, height / 2, 50);

  x = x + speed;

  // Бөмбөг баруун захад хүрэхэд эхлэл рүү буцна.
  if (x > width + 25) {
    x = -25;
  }
}
