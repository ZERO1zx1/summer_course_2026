// ==========================================================
// Математик Мэдлэгийн График — Scene Engine v1
// Data-driven design: scene-ийн өгөгдлийг өөрчлөхөд engine
// код өөрчлөгдөхгүй. p5.js нь animation + canvas render-ийг хариуцна.
// ==========================================================

const mathNodes = [
  { id: "set", title: "Олонлог", short: "SET", category: "number", formula: "A ∪ B", description: "Математикийн бүх объектуудыг бүлэглэж, хоорондын харилцааг тодорхойлдог үндсэн хэл." },
  { id: "number", title: "Тоо", short: "NUM", category: "number", formula: "ℕ ⊂ ℤ ⊂ ℚ", description: "Тоолох, хэмжих, эрэмбэлэхэд ашигладаг математик хэлний хамгийн суурь нэгж." },
  { id: "prime", title: "Анхны тоо", short: "PRIME", category: "number", formula: "n = p₁p₂…", description: "Зөвхөн 1 болон өөртөө хуваагддаг тоо. Тооны бүтцийн атом шиг үндэс болдог." },
  { id: "probability", title: "Магадлал", short: "PROB", category: "number", formula: "P(A) = n(A)/n(S)", description: "Тодорхой бус үйл явдлын боломжийг 0-ээс 1 хүртэл хэмжих арга." },
  { id: "variable", title: "Хувьсагч", short: "VAR", category: "algebra", formula: "x ∈ ℝ", description: "Тодорхойгүй эсвэл өөрчлөгдөж болох утгыг төлөөлөх математик тэмдэг." },
  { id: "function", title: "Функц", short: "FUNC", category: "algebra", formula: "y = f(x)", description: "Оролт бүрийг ганц гаралттай холбож өгдөг дүрэм буюу хувиргалт." },
  { id: "equation", title: "Тэгшитгэл", short: "EQ", category: "algebra", formula: "ax + b = 0", description: "Хоёр илэрхийллийн тэнцүү байдлыг харуулж, үл мэдэгдэх утгыг хайдаг." },
  { id: "matrix", title: "Матриц", short: "MATRIX", category: "algebra", formula: "A = [aᵢⱼ]", description: "Тоонуудыг мөр, баганаар зохион байгуулж, олон хувьсагчийг нэг дор удирдана." },
  { id: "geometry", title: "Дүрс", short: "SHAPE", category: "geometry", formula: "A = πr²", description: "Орон зай, хэмжээ, хэлбэрийн харилцааг судалдаг салбарын гол объект." },
  { id: "angle", title: "Өнцөг", short: "ANGLE", category: "geometry", formula: "θ = s/r", description: "Хоёр шулууны хоорондох эргэлтийн хэмжээг тодорхойлно." },
  { id: "vector", title: "Вектор", short: "VECTOR", category: "geometry", formula: "v⃗ = (x, y)", description: "Чиглэл болон хэмжээг зэрэг илэрхийлдэг геометр, физикийн холбоос." },
  { id: "symmetry", title: "Симметр", short: "SYMM", category: "geometry", formula: "f(x) = f(−x)", description: "Хувиргалтын дараа хэлбэр, бүтэц өөрийн хэв шинжээ хадгалах шинж." },
  { id: "limit", title: "Хязгаар", short: "LIM", category: "calculus", formula: "lim x→a f(x)", description: "Хувьсагч тодорхой утгад дөхөхөд функцийн ойртож буй утгыг судална." },
  { id: "derivative", title: "Уламжлал", short: "DIFF", category: "calculus", formula: "f′(x) = dy/dx", description: "Функцийн тухайн цэг дэх өөрчлөлтийн хурд буюу налууг илэрхийлнэ." },
  { id: "integral", title: "Интеграл", short: "INT", category: "calculus", formula: "∫ f(x) dx", description: "Жижиг хэсгүүдийг нэгтгэн талбай, нийт хэмжээ, хуримтлагдсан утгыг олно." },
  { id: "series", title: "Цуваа", short: "SERIES", category: "calculus", formula: "Σ aₙ", description: "Дараалсан гишүүдийн нийлбэрээр тасралтгүй процессийг ойролцоо загварчилна." },
  { id: "logic", title: "Логик", short: "LOGIC", category: "number", formula: "P ⇒ Q", description: "Математик баталгааны зөв бүтэц, нөхцөл ба дүгнэлтийг тогтооно." },
  { id: "topology", title: "Топологи", short: "TOPO", category: "geometry", formula: "X ≃ Y", description: "Тасралтгүй хувиргалтын үед хадгалагдах орон зайн шинжийг судална." }
];

const edgePairs = [
  ["set", "number"], ["set", "logic"], ["number", "prime"], ["number", "probability"],
  ["number", "variable"], ["variable", "function"], ["variable", "equation"], ["function", "equation"],
  ["function", "matrix"], ["function", "limit"], ["equation", "matrix"], ["geometry", "angle"],
  ["geometry", "vector"], ["geometry", "symmetry"], ["geometry", "topology"], ["angle", "vector"],
  ["limit", "derivative"], ["limit", "integral"], ["derivative", "integral"], ["integral", "series"],
  ["logic", "series"], ["matrix", "vector"]
];

// ===== artPlan: scene-ийн бүх өөрчлөгдөх өгөгдөл =====
const artPlan = {
  title: "Математик Мэдлэгийн График",
  background: "#080b16",
  palette: ["#8cf0d0", "#6ca9ff", "#f7c873"],
  shape: "circle",
  count: 16,
  speed: 1.2,
  minSize: 14,
  maxSize: 26,
  topic: "all",
  showLabels: true
};

let particles = [];
let graphEdges = [];
let hoveredParticle = null;
let selectedParticle = null;
let isPointerDown = false;
let draggedParticle = null;
let handledByNativePointer = false;
let lastBuildAt = 0;

const categoryColor = {
  number: "#8cf0d0",
  algebra: "#6ca9ff",
  geometry: "#f7c873",
  calculus: "#ff91c8"
};

function setup() {
  const canvas = createCanvas(getCanvasWidth(), getCanvasHeight());
  canvas.parent("canvas-container");
  canvas.elt.setAttribute("aria-label", "Математикийн ойлголтуудын хөдөлгөөнт график");
  setupCanvasInteractions(canvas.elt);
  buildScene(artPlan);
  setupControls();
}

function getCanvasWidth() {
  const container = document.getElementById("canvas-container");
  return Math.max(320, Math.min(1000, container ? container.clientWidth : 900));
}

function getCanvasHeight() {
  return window.innerWidth < 720 ? 520 : 620;
}

// ===== buildScene: plan-аас array of objects + edge graph үүсгэнэ =====
function buildScene(plan) {
  particles = [];
  const visibleNodes = mathNodes.filter((node) => plan.topic === "all" || node.category === plan.topic);
  const nodePool = [...visibleNodes].sort(() => random(-1, 1)).slice(0, Math.min(plan.count, visibleNodes.length));
  const center = { x: width * 0.52, y: height * 0.5 };
  const radiusX = Math.max(100, width * 0.35);
  const radiusY = Math.max(130, height * 0.37);

  nodePool.forEach((node, index) => {
    const angle = (TWO_PI * index) / nodePool.length - HALF_PI + random(-0.18, 0.18);
    const distance = random(0.48, 1);
    particles.push({
      ...node,
      x: center.x + Math.cos(angle) * radiusX * distance,
      y: center.y + Math.sin(angle) * radiusY * distance,
      baseX: center.x + Math.cos(angle) * radiusX * distance,
      baseY: center.y + Math.sin(angle) * radiusY * distance,
      size: random(plan.minSize, plan.maxSize),
      vx: random(-0.45, 0.45),
      vy: random(-0.45, 0.45),
      phase: random(TWO_PI),
      pulse: random(TWO_PI),
      color: categoryColor[node.category] || plan.palette[index % plan.palette.length]
    });
  });

  graphEdges = edgePairs
    .map(([from, to]) => ({ from: particles.find((node) => node.id === from), to: particles.find((node) => node.id === to) }))
    .filter((edge) => edge.from && edge.to);

  selectedParticle = null;
  hoveredParticle = null;
  lastBuildAt = millis();
  updateStats();
  updateSelectedCard(null);
}

function draw() {
  background(artPlan.background);
  drawAtmosphere();
  drawGrid();
  drawEdges();
  for (const particle of particles) {
    updateParticle(particle);
    drawParticle(particle, artPlan.shape);
  }
  drawCursorHint();
  updateLiveStats();
}

function drawAtmosphere() {
  noStroke();
  const glow = color(artPlan.palette[1]);
  glow.setAlpha(18);
  fill(glow);
  ellipse(width * 0.52, height * 0.48, width * 0.75, height * 0.7);
  const warmGlow = color(artPlan.palette[2]);
  warmGlow.setAlpha(9);
  fill(warmGlow);
  ellipse(width * 0.82, height * 0.2, width * 0.42, height * 0.4);
}

function drawGrid() {
  stroke(120, 160, 220, 13);
  strokeWeight(1);
  const spacing = 44;
  for (let x = 0; x < width; x += spacing) line(x, 0, x, height);
  for (let y = 0; y < height; y += spacing) line(0, y, width, y);
  noStroke();
  fill(160, 190, 255, 36);
  for (let x = 22; x < width; x += spacing * 2) {
    for (let y = 22; y < height; y += spacing * 2) circle(x, y, 2);
  }
}

function drawEdges() {
  for (const edge of graphEdges) {
    const alpha = edge.from === hoveredParticle || edge.to === hoveredParticle ? 160 : 76;
    stroke(150, 188, 255, alpha);
    strokeWeight(edge.from === hoveredParticle || edge.to === hoveredParticle ? 1.8 : 1);
    line(edge.from.x, edge.from.y, edge.to.x, edge.to.y);
    if (edge.from === hoveredParticle || edge.to === hoveredParticle) {
      const midpointX = (edge.from.x + edge.to.x) / 2;
      const midpointY = (edge.from.y + edge.to.y) / 2;
      noStroke();
      fill(195, 215, 255, 185);
      textFont("DM Mono");
      textSize(9);
      text("LINK", midpointX + 6, midpointY - 5);
    }
  }
}

// ===== updateParticle: хөдөлгөөн + boundary logic =====
function updateParticle(particle) {
  const drift = artPlan.speed * 0.022;
  particle.x += particle.vx * artPlan.speed + Math.cos(frameCount * 0.012 + particle.phase) * drift;
  particle.y += particle.vy * artPlan.speed + Math.sin(frameCount * 0.01 + particle.phase) * drift;
  particle.vx += (particle.baseX - particle.x) * 0.0007;
  particle.vy += (particle.baseY - particle.y) * 0.0007;

  const margin = particle.size + 12;
  if (particle.x < margin || particle.x > width - margin) {
    particle.vx *= -1;
    particle.x = constrain(particle.x, margin, width - margin);
  }
  if (particle.y < margin || particle.y > height - margin) {
    particle.vy *= -1;
    particle.y = constrain(particle.y, margin, height - margin);
  }
  particle.pulse += 0.035 * artPlan.speed;
}

// ===== drawParticle: shape-аар render + label хийх =====
function drawParticle(particle, shape) {
  const isActive = particle === hoveredParticle || particle === selectedParticle;
  const pulseSize = particle.size + Math.sin(particle.pulse) * 2;
  const nodeColor = color(particle.color);

  noStroke();
  const aura = color(particle.color);
  aura.setAlpha(isActive ? 55 : 25);
  fill(aura);
  circle(particle.x, particle.y, pulseSize * (isActive ? 2.7 : 2.1));

  fill(nodeColor);
  stroke(artPlan.background);
  strokeWeight(3);
  if (shape === "square") {
    rectMode(CENTER);
    square(particle.x, particle.y, pulseSize);
  } else if (shape === "triangle") {
    const s = pulseSize * 0.62;
    triangle(particle.x, particle.y - s, particle.x - s, particle.y + s * 0.75, particle.x + s, particle.y + s * 0.75);
  } else {
    circle(particle.x, particle.y, pulseSize);
  }

  if (isActive) {
    noFill();
    stroke(255, 255, 255, 210);
    strokeWeight(1.2);
    circle(particle.x, particle.y, pulseSize + 12);
  }

  if (artPlan.showLabels || isActive) {
    noStroke();
    fill(238, 244, 255, isActive ? 245 : 178);
    textFont("DM Mono");
    textSize(isActive ? 11 : 9);
    textAlign(CENTER, TOP);
    text(particle.short, particle.x, particle.y + pulseSize * 0.75 + 5);
  }
}

function drawCursorHint() {
  if (!hoveredParticle || isPointerDown) return;
  const tooltipWidth = Math.min(190, width * 0.4);
  const tooltipX = constrain(hoveredParticle.x + 18, 10, width - tooltipWidth - 10);
  const tooltipY = constrain(hoveredParticle.y - 58, 10, height - 92);
  fill(9, 14, 28, 235);
  stroke(140, 184, 255, 120);
  strokeWeight(1);
  rect(tooltipX, tooltipY, tooltipWidth, 62, 8);
  noStroke();
  fill(236, 241, 255);
  textAlign(LEFT, TOP);
  textFont("Manrope");
  textStyle(BOLD);
  textSize(11);
  text(hoveredParticle.title, tooltipX + 10, tooltipY + 9);
  textStyle(NORMAL);
  fill(157, 178, 215);
  textFont("DM Mono");
  textSize(10);
  text(hoveredParticle.formula, tooltipX + 10, tooltipY + 29);
  text("CLICK TO INSPECT", tooltipX + 10, tooltipY + 45);
}

function getParticleAt(x, y) {
  for (let index = particles.length - 1; index >= 0; index -= 1) {
    const particle = particles[index];
    if (dist(x, y, particle.x, particle.y) < particle.size + 13) return particle;
  }
  return null;
}

function getCanvasPointerPosition(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  return {
    x: constrain((event.clientX - rect.left) * (width / rect.width), 0, width),
    y: constrain((event.clientY - rect.top) * (height / rect.height), 0, height)
  };
}

function moveParticleToPointer(particle, point) {
  particle.x = constrain(point.x, particle.size + 8, width - particle.size - 8);
  particle.y = constrain(point.y, particle.size + 8, height - particle.size - 8);
  particle.baseX = particle.x;
  particle.baseY = particle.y;
}

// Native pointer events account for CSS-scaled canvas dimensions on responsive screens.
function setupCanvasInteractions(canvasElement) {
  canvasElement.addEventListener("pointermove", (event) => {
    const point = getCanvasPointerPosition(event);
    hoveredParticle = getParticleAt(point.x, point.y);
    if (draggedParticle) moveParticleToPointer(draggedParticle, point);
    canvasElement.style.cursor = hoveredParticle || draggedParticle ? "pointer" : "default";
  });

  canvasElement.addEventListener("pointerdown", (event) => {
    handledByNativePointer = true;
    window.setTimeout(() => { handledByNativePointer = false; }, 0);
    const point = getCanvasPointerPosition(event);
    const clickedParticle = getParticleAt(point.x, point.y);
    if (clickedParticle) {
      selectedParticle = clickedParticle;
      draggedParticle = clickedParticle;
      isPointerDown = true;
      canvasElement.setPointerCapture?.(event.pointerId);
      updateSelectedCard(clickedParticle);
    } else {
      buildScene(artPlan);
    }
  });

  canvasElement.addEventListener("pointerup", (event) => {
    isPointerDown = false;
    draggedParticle = null;
    canvasElement.releasePointerCapture?.(event.pointerId);
  });
  canvasElement.addEventListener("pointercancel", () => {
    isPointerDown = false;
    draggedParticle = null;
  });
}

function mouseMoved() {
  if (handledByNativePointer) return false;
  hoveredParticle = getParticleAt(mouseX, mouseY);
  cursor(hoveredParticle ? HAND : ARROW);
}

function mousePressed() {
  if (handledByNativePointer) return false;
  const clickedParticle = getParticleAt(mouseX, mouseY);
  if (clickedParticle) {
    selectedParticle = clickedParticle;
    draggedParticle = clickedParticle;
    isPointerDown = true;
    updateSelectedCard(clickedParticle);
    return false;
  }
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) buildScene(artPlan);
}

function mouseDragged() {
  if (!draggedParticle || handledByNativePointer) return false;
  moveParticleToPointer(draggedParticle, { x: mouseX, y: mouseY });
  return false;
}

function mouseReleased() {
  isPointerDown = false;
  draggedParticle = null;
}

function windowResized() {
  resizeCanvas(getCanvasWidth(), getCanvasHeight());
  buildScene(artPlan);
}

function setupControls() {
  const countInput = document.getElementById("countInput");
  const countValue = document.getElementById("countValue");
  countInput.addEventListener("input", () => {
    artPlan.count = parseInt(countInput.value, 10);
    countValue.textContent = artPlan.count;
    buildScene(artPlan);
  });

  const speedInput = document.getElementById("speedInput");
  const speedValue = document.getElementById("speedValue");
  speedInput.addEventListener("input", () => {
    artPlan.speed = parseFloat(speedInput.value);
    speedValue.textContent = artPlan.speed.toFixed(1);
  });

  document.getElementById("shapeSelect").addEventListener("change", (event) => {
    artPlan.shape = event.target.value;
  });

  document.getElementById("topicSelect").addEventListener("change", (event) => {
    artPlan.topic = event.target.value;
    buildScene(artPlan);
  });

  document.getElementById("labelsInput").addEventListener("change", (event) => {
    artPlan.showLabels = event.target.checked;
  });

  document.getElementById("bgInput").addEventListener("input", (event) => {
    artPlan.background = event.target.value;
  });

  ["color1", "color2", "color3"].forEach((id, index) => {
    document.getElementById(id).addEventListener("input", (event) => {
      artPlan.palette[index] = event.target.value;
      buildScene(artPlan);
    });
  });

  document.getElementById("rebuildBtn").addEventListener("click", () => {
    buildScene(artPlan);
    setStatus("Шинэ arrangement үүслээ");
  });

  document.getElementById("saveBtn").addEventListener("click", () => {
    saveCanvas("math-knowledge-graph", "png");
    setStatus("PNG файл хадгалагдлаа");
  });
}

function updateSelectedCard(particle) {
  const card = document.getElementById("selectedCard");
  const title = document.getElementById("selectedTitle");
  const description = document.getElementById("selectedDescription");
  const formula = document.getElementById("selectedFormula");
  const index = document.getElementById("selectedIndex");

  if (!particle) {
    card.style.setProperty("--node-color", artPlan.palette[1]);
    index.textContent = "—";
    title.textContent = "Зангилаа сонгоно уу";
    description.textContent = "Canvas дээрх ойлголтын зангилаан дээр дарахад тухайн сэдвийн дэлгэрэнгүй мэдээлэл энд гарна.";
    formula.textContent = "∅";
    return;
  }

  card.style.setProperty("--node-color", particle.color);
  index.textContent = particle.short;
  title.textContent = particle.title;
  description.textContent = particle.description;
  formula.textContent = particle.formula;
}

function updateStats() {
  document.getElementById("nodeCount").textContent = particles.length;
  document.getElementById("edgeCount").textContent = graphEdges.length;
  const score = particles.length ? (graphEdges.length / particles.length).toFixed(2) : "0.00";
  document.getElementById("connectionScore").textContent = score;
}

function updateLiveStats() {
  const frameDisplay = document.getElementById("frameCount");
  if (frameDisplay && frameCount % 8 === 0) frameDisplay.textContent = frameCount;
  if (frameCount % 30 === 0 && millis() - lastBuildAt > 600) setStatus("Систем идэвхтэй");
}

function setStatus(message) {
  const status = document.getElementById("sceneStatus");
  if (!status) return;
  status.textContent = message;
  window.clearTimeout(setStatus.timer);
  setStatus.timer = window.setTimeout(() => { status.textContent = "Систем идэвхтэй"; }, 1800);
}
