function setup() {
  createCanvas(400, 400);
}

function draw() {
  background(220);
}
// 遊戲狀態管理
let gameState = 'START'; // START, QUIZ, RESULT

// 題庫與測驗變數
let questionsTable;
let questions = [];
let currentQuestionIndex = 0;
let score = 0;

// 按鈕與選項的區域
let startButton, tryAgainButton;
let optionBoxes = [];
let selectedOption = -1; // -1 表示未選擇
let hoverOption = -1; // 滑鼠懸停的選項

// 特效相關
let cursorParticles = [];
let selectionParticles = [];

// 顏色主題
const colors = {
    bg: '#34495e',
    text: '#ecf0f1',
    primary: '#3498db',
    correct: '#2ecc71',
    wrong: '#e74c3c',
    hover: '#5dade2'
};

// p5.js: 預載入函式，用於載入外部資源
function preload() {
    questionsTable = loadTable('questions.csv', 'csv', 'header');
}

// p5.js: 初始化函式，只會執行一次
function setup() {
    createCanvas(800, 600);
    
    // 解析 CSV 資料
    for (let row of questionsTable.rows) {
        let q = {
            question: row.get('question'),
            options: [
                row.get('option1'),
                row.get('option2'),
                row.get('option3'),
                row.get('option4')
            ],
            answer: parseInt(row.get('answer')) - 1 // CSV是1-4，陣列索引是0-3
        };
        questions.push(q);
    }

    // 定義按鈕區域
    startButton = { x: width / 2 - 100, y: height / 2 + 50, w: 200, h: 50 };
    tryAgainButton = { x: width / 2 - 100, y: height - 100, w: 200, h: 50 };

    // 定義選項按鈕區域
    for (let i = 0; i < 4; i++) {
        optionBoxes.push({
            x: 100,
            y: 200 + i * 80,
            w: width - 200,
            h: 60
        });
    }
}

// p5.js: 繪圖函式，會不斷重複執行
function draw() {
    background(colors.bg);
    
    // 根據遊戲狀態繪製不同畫面
    switch (gameState) {
        case 'START':
            drawStartScreen();
            break;
        case 'QUIZ':
            drawQuizScreen();
            break;
        case 'RESULT':
            drawResultScreen();
            break;
    }

    // 繪製並更新所有特效
    drawCursorEffect();
    drawSelectionEffect();
}

// --- 繪製不同遊戲狀態的畫面 ---

function drawStartScreen() {
    textAlign(CENTER, CENTER);
    fill(colors.text);
    textSize(48);
    text('互動測驗系統', width / 2, height / 2 - 50);

    // 繪製開始按鈕
    let isHover = isMouseInRect(startButton);
    fill(isHover ? colors.hover : colors.primary);
    noStroke();
    rect(startButton.x, startButton.y, startButton.w, startButton.h, 10);
    fill(colors.text);
    textSize(24);
    text('開始測驗', startButton.x + startButton.w / 2, startButton.y + startButton.h / 2);
}

function drawQuizScreen() {
    if (currentQuestionIndex >= questions.length) {
        // 如果題目都答完了，切換到結果畫面
        gameState = 'RESULT';
        return;
    }

    let q = questions[currentQuestionIndex];

    // 繪製問題
    textAlign(LEFT, TOP);
    fill(colors.text);
    textSize(28);
    text(`Q${currentQuestionIndex + 1}: ${q.question}`, 50, 80, width - 100);

    // 繪製選項
    hoverOption = -1;
    for (let i = 0; i < q.options.length; i++) {
        let box = optionBoxes[i];
        let isHover = isMouseInRect(box);
        if (isHover) {
            hoverOption = i;
        }

        // 根據狀態設定顏色
        if (selectedOption === i) {
            // 如果這個選項被選中了
            fill(i === q.answer ? colors.correct : colors.wrong);
        } else if (isHover) {
            fill(colors.hover);
        } else {
            fill(colors.primary);
        }
        
        noStroke();
        rect(box.x, box.y, box.w, box.h, 10);

        fill(colors.text);
        textSize(20);
        textAlign(LEFT, CENTER);
        text(q.options[i], box.x + 20, box.y + box.h / 2);
    }
}

function drawResultScreen() {
    let percentage = (score / questions.length) * 100;
    
    textAlign(CENTER, CENTER);
    fill(colors.text);
    textSize(48);
    text('測驗結束！', width / 2, 100);
    
    textSize(32);
    text(`你的分數: ${score} / ${questions.length} (${percentage.toFixed(1)}%)`, width / 2, 180);

    // 根據分數顯示不同動畫和訊息
    if (percentage >= 80) {
        drawPraiseAnimation(); // 稱讚動畫
        textSize(28);
        fill(colors.correct);
        text('太棒了！你真是個天才！', width / 2, height / 2 + 80);
    } else {
        drawEncourageAnimation(); // 鼓勵動畫
        textSize(28);
        fill(colors.primary);
        text('別氣餒，再試一次會更好！', width / 2, height / 2 + 80);
    }

    // 繪製重來按鈕
    let isHover = isMouseInRect(tryAgainButton);
    fill(isHover ? colors.hover : colors.correct);
    noStroke();
    rect(tryAgainButton.x, tryAgainButton.y, tryAgainButton.w, tryAgainButton.h, 10);
    fill(colors.text);
    textSize(24);
    text('再試一次', tryAgainButton.x + tryAgainButton.w / 2, tryAgainButton.y + tryAgainButton.h / 2);
}

// --- 動畫與特效 ---

function drawCursorEffect() {
    // 新增粒子
    cursorParticles.push(new Particle(mouseX, mouseY, color(colors.primary), 3));

    // 更新並繪製粒子
    for (let i = cursorParticles.length - 1; i >= 0; i--) {
        cursorParticles[i].update();
        cursorParticles[i].show();
        if (cursorParticles[i].isFinished()) {
            cursorParticles.splice(i, 1);
        }
    }
}

function drawSelectionEffect() {
    // 更新並繪製點擊特效粒子
    for (let i = selectionParticles.length - 1; i >= 0; i--) {
        selectionParticles[i].update();
        selectionParticles[i].show();
        if (selectionParticles[i].isFinished()) {
            selectionParticles.splice(i, 1);
        }
    }
}

function createSelectionBurst(x, y, burstColor) {
    for (let i = 0; i < 50; i++) {
        selectionParticles.push(new Particle(x, y, burstColor, random(2, 6), true));
    }
}

// 稱讚動畫 (五彩紙屑)
function drawPraiseAnimation() {
    if (frameCount % 5 === 0) { // 每 5 幀產生一次
        let x = random(width);
        let c = color(random(255), random(255), random(255));
        selectionParticles.push(new Particle(x, 0, c, random(4, 8)));
    }
}

// 鼓勵動畫 (溫和的泡泡)
function drawEncourageAnimation() {
    if (frameCount % 10 === 0) { // 每 10 幀產生一次
        let x = random(width);
        let c = color(colors.primary);
        c.setAlpha(150);
        selectionParticles.push(new Particle(x, height, c, random(10, 30), false, true));
    }
}

// --- 事件處理 ---

function mousePressed() {
    if (gameState === 'START') {
        if (isMouseInRect(startButton)) {
            gameState = 'QUIZ';
        }
    } else if (gameState === 'QUIZ') {
        if (selectedOption !== -1) return; // 如果已經選擇，防止重複點擊

        for (let i = 0; i < optionBoxes.length; i++) {
            if (isMouseInRect(optionBoxes[i])) {
                selectedOption = i;
                let isCorrect = (i === questions[currentQuestionIndex].answer);
                
                if (isCorrect) {
                    score++;
                    createSelectionBurst(mouseX, mouseY, color(colors.correct));
                } else {
                    createSelectionBurst(mouseX, mouseY, color(colors.wrong));
                }

                // 延遲 1.5 秒後進入下一題
                setTimeout(() => {
                    currentQuestionIndex++;
                    selectedOption = -1;
                }, 1500);
                break;
            }
        }
    } else if (gameState === 'RESULT') {
        if (isMouseInRect(tryAgainButton)) {
            resetQuiz();
        }
    }
}

// --- 輔助函式與類別 ---

// 檢查滑鼠是否在矩形內
function isMouseInRect(rect) {
    return mouseX > rect.x && mouseX < rect.x + rect.w &&
           mouseY > rect.y && mouseY < rect.y + rect.h;
}

// 重置測驗
function resetQuiz() {
    score = 0;
    currentQuestionIndex = 0;
    selectedOption = -1;
    selectionParticles = []; // 清空結果動畫的粒子
    gameState = 'START';
}

// 粒子類別 (用於所有特效)
class Particle {
    constructor(x, y, c, size, isBurst = false, isBubble = false) {
        this.pos = createVector(x, y);
        this.color = c;
        this.size = size;
        this.lifespan = 255;
        this.isBubble = isBubble;

        if (isBurst) {
            // 爆炸效果
            this.vel = p5.Vector.random2D().mult(random(1, 6));
            this.acc = createVector(0, 0.1); // 輕微重力
        } else if (isBubble) {
            // 泡泡上升效果
            this.vel = createVector(random(-0.5, 0.5), random(-1, -3));
            this.acc = createVector(0, 0);
        } else {
            // 預設游標拖尾效果
            this.vel = createVector(0, 0);
            this.acc = createVector(0, 0);
        }
    }

    update() {
        this.vel.add(this.acc);
        this.pos.add(this.vel);
        if (!this.isBubble) {
            this.lifespan -= 5;
        } else {
            this.lifespan -= 1.5;
        }
    }

    show() {
        noStroke();
        this.color.setAlpha(this.lifespan);
        fill(this.color);
        if (this.isBubble) {
            stroke(255, this.lifespan);
            strokeWeight(2);
            circle(this.pos.x, this.pos.y, this.size);
        } else {
            ellipse(this.pos.x, this.pos.y, this.size);
        }
    }

    isFinished() {
        return this.lifespan < 0;
    }
}
