function setup() {
  createCanvas(500, 300);
}

function draw() {
  background(230);

  // Хулганы байрлалаар тойргийн төвийг удирдана.
  noStroke();
  fill(80, 140, 240, 190);
  circle(mouseX, mouseY, 55);

  // Хулганын x байрлалаас хамаарч өнгө өөрчлөгдөнө.
  fill(40, 50, 70);
  textSize(16);
  textAlign(CENTER);
  text('mouseX: ' + mouseX + '  mouseY: ' + mouseY, width / 2, height - 20);
}
