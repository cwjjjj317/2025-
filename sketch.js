let video;
let handPose;
let hands = [];
let painting;
let px = 0;
let py = 0;
let rockColor, paperColor;
let gestureText = "";
let currentColor = null;
let balls = [];

function setup() {
  createCanvas(640, 480);
  colorMode(HSB);

  // 建立繪畫圖層
  painting = createGraphics(640, 480);
  painting.colorMode(HSB);
  painting.clear();

  // 設定手勢顏色
  rockColor = color(344, 100, 93); // 石頭 → 紅色
  paperColor = color(197, 82, 95); // 布 → 藍色

  // 啟用攝影機
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();

  // 初始化 HandPose 模型
  console.log("載入 HandPose 模型...");
  handPose = ml5.handpose(video, modelReady);
  handPose.on("predict", gotHands);

  // 生成隨機球球
  for (let i = 0; i < 10; i++) {
    balls.push(new Ball(random(width), random(height), random(10, 30), random(360), random(1, 3)));
  }

  document.getElementById("clearButton").addEventListener("click", clearCanvas);
}

function modelReady() {
  console.log("✅ HandPose 模型載入成功！");
}

function gotHands(results) {
  hands = results;
}

function draw() {
  background(0, 0, 10, 120); // 透明度效果

  // 顯示鏡像影像
  push();
  translate(width, 0);
  scale(-1, 1);
  image(video, 0, 0);
  pop();

  // 移動並顯示彩色球球
  for (let ball of balls) {
    ball.move();
    ball.display();
  }

  // 顯示繪圖層
  image(painting, 0, 0);

  if (hands.length > 0) {
    let showText = false;

    for (let hand of hands) {
      const landmarks = hand.landmarks;
      let index = getLandmark(landmarks, 8);
      let middle = getLandmark(landmarks, 12);

      if (isRock(landmarks)) {
        currentColor = rockColor;
      } else if (isPaper(landmarks)) {
        currentColor = paperColor;
      } else if (isScissors(landmarks)) {
        showText = true;
        currentColor = null;
      }

      if (currentColor) {
        painting.stroke(currentColor);
        painting.strokeWeight(8);
        painting.line(width - px, py, width - index.x, index.y);
      }

      px = index.x;
      py = index.y;
    }

    if (showText) {
      fill(255);
      textSize(24);
      textAlign(CENTER, CENTER);
      text("🎓 教育科技學系 🎓", width / 2, height - 40);
    }
  }
}

// **清除畫布功能**
function clearCanvas() {
  painting.clear();
  console.log("🎨 畫布已清除！");
}

// 彩色球球類別
class Ball {
  constructor(x, y, size, hue, speed) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.hue = hue;
    this.speedX = random(-speed, speed);
    this.speedY = random(-speed, speed);
  }

  move() {
    this.x += this.speedX;
    this.y += this.speedY;

    // 邊界反彈
    if (this.x < 0 || this.x > width) this.speedX *= -1;
    if (this.y < 0 || this.y > height) this.speedY *= -1;
  }

  display() {
    fill(this.hue, 80, 100, 150); // 加入透明效果
    noStroke();
    ellipse(this.x, this.y, this.size);
  }
}

// 工具函式：將 landmark array 轉換為座標物件
function getLandmark(landmarks, index) {
  return {
    x: landmarks[index][0],
    y: landmarks[index][1]
  };
}

// 手勢判定
function isRock(landmarks) {
  let thumbTip = landmarks[4][1];
  let otherFingers = [8, 12, 16, 20].map(i => landmarks[i][1]);
  return otherFingers.every(fingerY => fingerY > thumbTip);
}

function isPaper(landmarks) {
  let thumbTip = landmarks[4][1];
  let otherFingers = [8, 12, 16, 20].map(i => landmarks[i][1]);
  return otherFingers.every(fingerY => fingerY < thumbTip);
}

function isScissors(landmarks) {
  let indexY = landmarks[8][1];
  let middleY = landmarks[12][1];
  let ringY = landmarks[16][1];
  let pinkyY = landmarks[20][1];
  return indexY < ringY && middleY < ringY && pinkyY > ringY;
}













