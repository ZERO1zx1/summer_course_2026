let bgColor = 220;
let circleColor = [70, 130, 230];

function setup() {
  createCanvas(500, 300);
}

function draw() {
  background(bgColor);

  noStroke();
  fill(circleColor[0], circleColor[1], circleColor[2]);
  circle(width / 2, height / 2, 110);

  fill(35);
  textAlign(CENTER);
  textSize(16);
  text('Canvas дээр дарж өнгө солино уу', width / 2, 35);
}

function mousePressed() {
  bgColor = random(180, 245);
  circleColor = [random(60, 240), random(60, 240), random(60, 240)];
}
