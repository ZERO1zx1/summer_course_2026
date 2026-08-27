# Математик Мэдлэгийн График

**Математик Мэдлэгийн График** нь математик ойлголтуудын хоорондын хамаарлыг хөдөлгөөнт зангилаа, холбоосоор харуулдаг data-driven p5.js интерактив туршлага юм. Хэрэглэгч зангилааны тоо, хурд, хэлбэр, сэдвийн бүлэг болон өнгөний палитрыг өөрчилж, шинэ arrangement үүсгэнэ.

## Онцлох боломжууд

Мэдлэгийн график нь “Олонлог”, “Тоо”, “Функц”, “Тэгшитгэл”, “Вектор”, “Хязгаар”, “Уламжлал”, “Интеграл” зэрэг ойлголтуудыг ангилалтайгаар дүрслэнэ. Зангилааг дарахад сонгосон ойлголтын тодорхойлолт, томьёо гарна. Зангилааг чирж байрлалыг нь судлах боломжтой бөгөөд canvas-ийн сул хэсэг дээр дарахад scene дахин random arrangement-тайгаар build хийнэ.

Графикийн зүүн талын удирдлагын хэсгээс 8–24 хүртэлх зангилааны тоо, хөдөлгөөний хурд, circle/square/triangle хэлбэр, мэдлэгийн бүлэг, тайлбарын харагдац, гурван өнгийн палитр болон background-ийг өөрчилнө. “График шинэчлэх” нь `artPlan`-аас scene-ийг дахин байгуулж, “PNG хадгалах” нь canvas-ийг зураг болгон татна.

## 2D ба 3D view

Графикийн гарчгийн хэсгийн **2D VIEW / 3D VIEW** switcher-ээр хоёр өөр харагдацын хооронд шилжинэ. 2D view нь өмнөх node/link arrangement, click-to-rebuild болон node drag interaction-ийг хадгална. 3D view нь node бүрт `z` ба `baseZ` координат оноож, perspective projection, depth sorting, orbital grid болон гүний хөдөлгөөнөөр spatial knowledge map үүсгэнэ. 3D canvas дээр drag хийхэд camera-ийн x/y rotation өөрчлөгдөж, node дээр дарахад тухайн ойлголтын formula ба description selected card-д гарна.

## Engine flow

```text
artPlan (өгөгдөл)
   ↓
buildScene(plan)       — nodePool-оос particles array үүсгэнэ
   ↓
particles[]            — position, velocity, category, formula бүхий object-ууд
   ↓
updateParticle(p)      — drift, spring motion, boundary bounce
   ↓
drawEdges()           — математик ойлголтын холбоосуудыг зурна
   ↓
drawParticle(p)      — circle / square / triangle + labels
   ↓
Canvas
```

Гол зарчим нь engine-ийн логикийг байнга өөрчлөхгүйгээр `artPlan` болон математик өгөгдлийн хүснэгтийг өөрчлөн өөр scene үүсгэхэд оршино.

## Required concepts

Төсөл нь data-driven design, object configuration, array of objects, loops, functions, parameters, conditionals, DOM events болон p5.js animation-ийг ашиглана. `buildScene()`, `updateParticle()`, `drawParticle()`, `drawEdges()`, `draw3DScene()`, `project3D()` зэрэг функцүүд тус тусын responsibility-тай. `mousePressed()`, `mouseDragged()`, native pointer events, range input, select, checkbox, color input болон button event-ууд нь scene болон UI-г удирдана.

## Project structure

```text
project04/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── p5.js
│   └── script.js
├── screenshots/
│   └── result.png
└── README.md
```

## Ажиллуулах

`index.html` нь p5.js-ийн local хувилбарыг ашигладаг тул project04-ийн хавтсыг local static server-ээр нээхийг зөвлөж байна.

```bash
cd project/projects/project04
npx --yes serve .
```

Дараа нь терминалд гарсан local URL-ийг browser-оор нээнэ.

## Юу хийсэн

Өмнөх Generative Art Studio scene engine-ийг математикийн мэдлэгийн сүлжээ болгон өргөтгөсөн. Particle бүрийг математик ойлголтын object болгож, category, formula, description, холбоосын өгөгдөл нэмсэн. График нь зөвхөн чимэглэл биш, ойлголтуудын хоорондын relationship-ийг харах боломжтой болсон.

## Юу сурсан

Object болон array of objects-ийг visual relationship-тэй холбож, нэг data source-оос node болон edge-ийг зэрэг байгуулах арга сурсан. Мөн p5.js-ийн animation loop, DOM controls, mouse interaction, responsive canvas resize болон CSS-ийн dark editorial layout-ийг нэг туршлагад уялдуулсан.

## Ямар асуудал шийдсэн

Controls өөрчлөх үед хуучин scene-ийн төлөв үлдэх асуудлыг `buildScene()` эхэнд particles болон graphEdges-ийг дахин байгуулах замаар шийдсэн. Topic filter идэвхжихэд тухайн category-ийн node-ууд үлдэж, холбоосууд зөвхөн харагдаж буй зангилаануудын хооронд үүснэ. Canvas-ийн захад particle гарахаас сэргийлж size-based boundary logic нэмсэн. Responsive canvas масштаблагдсан үед node selection алдагдахгүй байлгахын тулд native pointer coordinate mapping ашигласан. 3D view-д depth sorting болон perspective projection нэмсэн бөгөөд canvas-ийн гаднах controls дээр дарахад mouse rebuild ажиллахгүй; 2D canvas-ийн сул хэсэгт дарахад arrangement шинэчлэгдэнэ.

## Submission

- **Student Name:** [Нэрээ оруулна уу]
- **GitHub Repository:** https://github.com/ZERO1zx1/summer_course_2026
- **Project path:** `project/projects/project04`
- **Firebase Live Demo:** [Deploy хийсний дараа URL оруулна уу]
- **Final Commit:** [Final commit hash оруулна уу]
