let x = 50;
let speed = 3;
let radius = 25;

function setup() {
  createCanvas(500, 300);
}

function draw() {
  background(235);

  fill(70, 180, 130);
  noStroke();
  circle(x, height / 2, radius * 2);

  x = x + speed;

  // Радиусыг тооцож захтай шүргэлцэх цэгийг зөв шалгана.
  if (x >= width - radius || x <= radius) {
    speed = speed * -1;
  }
}
