let scene = {
    size: 100,
    color: "blue",
    shape: "circle"
};

function setup() {
    const canvas = createCanvas(600, 400);
    canvas.parent("canvas-container");

    // DOM
    const sizeSlider = document.querySelector('#size-slider');
    const colorInput = document.querySelector('#color-input');
    const shapeSelector = document.querySelector('#shape-select');

    // event listener function for color input
    colorInput.addEventListener('input', function () {
        scene.color = colorInput.value;
    });

    // event listener function for size slider
    sizeSlider.addEventListener('input', function () {
        scene.size = Number(sizeSlider.value);
    });

    // event listener function for shape selector
    shapeSelector.addEventListener('change', function () {
        scene.shape = shapeSelector.value;
    });
}

function draw() {
    background('#f5f5f5');
    drawShape(width / 2, height / 2, scene.size, scene.color, scene.shape);
}

function drawShape(x, y, size, color, shape) {
    fill(color);
    noStroke();
    if (shape === "square") {
        rectMode(CENTER);
        square(x, y, size);
    } else if (shape === "circle") {
        circle(x, y, size);
    }
}