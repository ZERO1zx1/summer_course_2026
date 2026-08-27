function setup() {
  createCanvas(500, 300);
  background(250);
}

function draw() {
  // background(250); // Энэ мөрийг идэвхжүүлбэл мөр арилна.

  noStroke();
  fill(60, 120, 230, 80);
  circle(mouseX, mouseY, 32);

  fill(40);
  textSize(15);
  text('background() мөрийг comment/uncomment хийж ялгааг хараарай.', 15, 25);
}
