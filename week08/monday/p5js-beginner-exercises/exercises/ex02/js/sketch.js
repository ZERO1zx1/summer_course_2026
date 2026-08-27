function setup() {
  createCanvas(500, 300);
  background(220);

  // Байшин
  fill(245, 190, 120);
  rect(170, 130, 160, 110);
  fill(170, 70, 60);
  triangle(150, 130, 250, 55, 350, 130);

  // Нар, цонх, хаалга
  fill(255, 210, 55);
  circle(80, 70, 55);
  fill(100, 180, 235);
  rect(195, 155, 35, 35);
  rect(270, 155, 35, 35);
  fill(90, 60, 45);
  rect(235, 180, 30, 60);

  stroke(40);
  line(0, 240, width, 240);
}
