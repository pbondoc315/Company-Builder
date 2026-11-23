const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 700;

const MAX_UPGRADES_PER_TYPE = 10;
const STARTING_TASK_REWARD = 2;
const HR_STARTING_COST = 10;
const HR_COST_INCREASE = 2;
const STARTING_ADAM_INCOME = 5; // only after upgrading ADAM once
const ADAM_STARTING_COST = 25;
const ADAM_COST_INCREASE = 5;
const ADAM_INCOME_INTERVAL_SECONDS = 5;
const WARNING_FLAG_LEVEL = 10;
const FAIL_FLAG_LEVEL = 14;

// Game progression variables
let cash = 0;
let taskProgress = 0;
let hrUpgrades = 0;
let adamUpgrades = 0;
let takeoverTime = 0;
let adamIncomeTimer = 0;
let takeoverWarning = false;
let lockedOut = false;

let screenStatus = "title";

let titleImage;
let circuitImage;
let grassImage;
let brickImage;
let woodFloorImage;
let cubicleImage;

async function setup() {
  createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);

  titleImage = await loadImage("Title.png");
  circuitImage = await loadImage("circuit.png");
  grassImage = await loadImage("grass.png");
  brickImage = await loadImage("brick.png");
  woodFloorImage = await loadImage("wood.jpg");
  cubicleImage = await loadImage("office-cubicle.jpg");
}

function draw() {
  background(39, 43, 163);

  if (screenStatus === "title") {
    titleScreen();
  } else if (screenStatus === "main") {
    checkTakeoverState();
    updateGame();
    mainScreen();
  } else if (screenStatus === "creds") {
    creditsScreen();
  }

  if (lockedOut) {
    drawFailOverlay();
  } else if (takeoverWarning) {
    drawTakeoverWarning();
  }
}

function titleScreen() {
  image(titleImage, 250, 100, 500, 300);
  image(circuitImage, 0, 5, 500, 300);
  image(circuitImage, 0, 500, 500, 300);

  fill("#e0b626");
  strokeWeight(5);
  rect(350, 450, 300, 50, 12); // start button bg
  rect(850, 40, 100, 50, 12); // credits button bg

  textAlign(CENTER, CENTER);
  textSize(20);
  fill("white");
  text("Credits", 900, 65);
  text("Start Building", 500, 475);
  text("© Pauline B. and Naga Vyshnavi V.", 500, 670);
}

function creditsScreen() {
  // Back button
  fill("red");
  triangle(20, 30, 20, 50, 40, 50);

  fill("white");
  textSize(30);
  text("Class Credits", 500, 100);

  // Credits button background
  fill("#e0b626");
  rect(150, 200, 700, 300);

  // Credits text
  fill("white");
  textSize(36);
  text("This is the first prototype for", 500, 280);
  text("LMC 2700 Milestone 3.", 500, 320);
  text("Created by Naga Vyshnavi V.", 500, 360);
  text("and Pauline B.", 500, 400);
  text("Fall 2026.", 500, 440);
}

function mainScreen() {
  image(grassImage, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Decorative brick patches
  image(brickImage, 0, 0, 200, 100);
  image(brickImage, 800, 0, 200, 100);
  image(brickImage, 0, 600, 200, 100);
  image(brickImage, 800, 600, 200, 100);
  
  // Back button
  fill("red");
  strokeWeight(3);
  triangle(20, 30, 20, 50, 40, 50);
  
  drawHud();
  drawOfficeEnvironment();
  drawTaskMeter();
  drawUpgradeButtons();
}

function mouseClicked() {
  if (screenStatus === "title") {
    handleTitleClick();
  } else if (screenStatus === "creds") {
    backButtonClick();
  } else if (screenStatus === "main") {
    handleMainClick();
  }
}

function handleTitleClick() {
  if (inside(mouseX, mouseY, 350, 450, 300, 50)) {
    screenStatus = "main";
  } else if (inside(mouseX, mouseY, 850, 40, 100, 50)) {
    screenStatus = "creds";
  }
}

function backButtonClick() {
  if (inside(mouseX, mouseY, 20, 30, 20, 20)) {
    screenStatus = "title";
  }
}

function handleMainClick() {
  if (lockedOut) return;
  
  if (inside(mouseX, mouseY, 20, 30, 20, 20)) {
    screenStatus = "title";
    return;
  }

  if (inside(mouseX, mouseY, 400, 261, 200, 200)) {
    taskClicker();
  }

  if (inside(mouseX, mouseY, 220, 610, 260, 70)) {
    buyHR();
    return;
  }

  if (inside(mouseX, mouseY, 520, 610, 260, 70)) {
    buyAdam();
    return;
  }
}

function inside(mx, my, x, y, w, h) {
  return mx >= x && mx <= x + w &&
         my >= y && my <= y + h;
}

// Interaction UI
function drawHud() {
  fill("#d9d4d4");
  // ADAM passive income tracker
  rect(75, 40, 200, 50, 12);
  // Humanity tracker
  rect(725, 40, 200, 50, 12);
  // Money tracker
  fill("#feeb71");
  rect(350, 40, 300, 50, 12);

  // Passive income text
  fill("black");
  textSize(12);
  text("ADAM Profits", 175, 53);
  text("$" + (STARTING_ADAM_INCOME * adamUpgrades) + " /5 sec", 175, 73);

  // Money text
  text("MONEY", 500, 53);
  text("$" + Math.floor(cash), 500, 73);

  drawHumanityMeter();
}

function drawOfficeEnvironment() {
  fill("#168330");
  rect(235, 132, 530, 458);

  fill("#424242");
  rect(253, 150, 494, 422, 24);

  image(woodFloorImage, 275, 172, 450, 378);
  image(cubicleImage, 400, 261, 200, 200);
}

function drawTaskMeter() {
  const x = 398;
  const y = 180;
  const w = 204;
  const h = 32;
  const progress = Math.max(0, Math.min(taskProgress, 100)) / 100;

  fill("#514436");
  rect(x, y, w, h, 8);
  fill("#d7d2c8");
  rect(x + 6, y + 6, w - 12, h - 12, 4);

  if (progress > 0) {
    fill("#d14a36");
    rect(x + 6, y + 6, (w - 12) * progress, h - 12, 4);
  }
}

function drawUpgradeButtons() {
  push();
  textAlign(CENTER, CENTER);

  const hrCost = hrUpgradeCost();
  const adamCost = adamUpgradeCost();
  const hrMaxed = hrUpgrades >= MAX_UPGRADES_PER_TYPE;
  const adamMaxed = adamUpgrades >= MAX_UPGRADES_PER_TYPE;
  const canBuyHR = !lockedOut && !hrMaxed && cash >= hrCost;
  const canBuyAdam = !lockedOut && !adamMaxed && cash >= adamCost;

  fill(canBuyHR ? "#1db43b" : "#777777");
  stroke("#15842b");
  strokeWeight(2);
  rect(220, 610, 260, 70, 10);

  fill("white");
  stroke("#15842b");
  strokeWeight(1);
  textSize(16);
  text("HR UPGRADE", 350, 625);
  textSize(13);
  text("Level: " + hrUpgrades + " / " + MAX_UPGRADES_PER_TYPE, 350, 644);
  text(hrMaxed ? "MAX LEVEL" : "Next cost: $" + hrCost.toFixed(2), 350, 662);

  // ADAM button
  fill(canBuyAdam ? "#26769a" : "#777777");
  stroke("#183c4d");
  strokeWeight(2);
  rect(520, 610, 260, 70, 10);

  fill("white");
  stroke("#183c4d");
  strokeWeight(1);
  textSize(16);
  text("ADAM UPGRADE", 650, 625);
  textSize(13);
  text("Level: " + adamUpgrades + " / " + MAX_UPGRADES_PER_TYPE, 650, 644);
  text(adamMaxed ? "MAX LEVEL" : "Next cost: $" + adamCost.toFixed(2), 650, 662);

  pop();
}

// Warning Screen
function drawTakeoverWarning() {
  push();
  fill("#f0a52b");
  stroke("#7a3d12");
  strokeWeight(3);
  rect(200, 520, 600, 60, 10);

  fill("black");
  stroke("white");
  textAlign(CENTER, CENTER);
  textSize(18);
  text("Warning: ADAM is gaining control! Invest in HR!", 500, 550);
  pop();
}

// Fail Screen
function drawFailOverlay() {
  push();
  fill(150, 0, 0, 190);
  stroke(150, 0, 0, 190);
  stroke(1);
  rect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  fill("black");
  stroke("white");
  textAlign(CENTER, CENTER);
  textSize(38);
  text("ADAM HAS TAKEN OVER", 500, 325);
  textSize(22);
  text("Game Over", 500, 370);
  pop();
}

function drawHumanityMeter() {
  const total = hrUpgrades + adamUpgrades;
  const hrShare = total === 0 ? 0.5 : hrUpgrades / total;
  const hrPercent = Math.round(hrShare * 100);
  const adamPercent = 100 - hrPercent;

  const x = 745;
  const y = 62;
  const w = 160;
  const h = 12;

  push();
  textAlign(CENTER, CENTER);

  const borderColor = lockedOut
    ? "#ba1f1f"
    : takeoverWarning
      ? "#f0a52b"
      : "#333333";

  fill("black");
  stroke("black");
  strokeWeight(1);
  textSize(11);
  text(takeoverWarning ? "ADAM LEADING" : "HUMANITY", 825, 51);

  // The full bar is ADAM-red; HR fills its share in green.
  fill("#851c1c");
  stroke(borderColor);
  strokeWeight(2);
  rect(x, y, w, h, 6);

  fill("#55af55");
  stroke("#55af55");
  rect(x, y, w * hrShare, h, 6);

  // Marks the 50/50 balance point used by the fail check.
  stroke("white");
  strokeWeight(2);
  line(x + w / 2, y - 2, x + w / 2, y + h + 2);

  fill("black");
  stroke("black");
  strokeWeight(1);
  textSize(9);
  text("HR " + hrPercent + "%  |  ADAM " + adamPercent + "%", 825, 82);

  pop();
}

// Game Mechanics
function taskClicker() {
  if (lockedOut) {
    return;
  }

  if (taskProgress >= 100) {
    taskProgress = 0;
  }

  taskProgress = Math.min(taskProgress + 20, 100);

  if (taskProgress >= 100) {
    cash += STARTING_TASK_REWARD + hrUpgrades * 5;
    taskProgress = 0;
  }
}
// note to self: add a sound effect when completing a task?

function hrUpgradeCost() {
  return HR_STARTING_COST + hrUpgrades * HR_COST_INCREASE;
}

function adamUpgradeCost() {
  return ADAM_STARTING_COST + adamUpgrades * ADAM_COST_INCREASE;
}

function buyHR() {
  const cost = hrUpgradeCost();
  if (lockedOut || hrUpgrades >= MAX_UPGRADES_PER_TYPE || cash < cost) {
    return;
  }
  cash -= cost;
  hrUpgrades++;
}

function buyAdam() {
  const cost = adamUpgradeCost();
  if (lockedOut || adamUpgrades >= MAX_UPGRADES_PER_TYPE || cash < cost) {
    return;
  }
  if (adamUpgrades === 0) {
    adamIncomeTimer = 0;
  }
  cash -= cost;
  adamUpgrades++;
}

function checkTakeoverState() {
  const totalLevels = hrUpgrades + adamUpgrades;
  const adamLead = adamUpgrades - hrUpgrades;

  takeoverWarning = totalLevels >= WARNING_FLAG_LEVEL && totalLevels < FAIL_FLAG_LEVEL && adamLead > 0;
  if (totalLevels >= FAIL_FLAG_LEVEL && adamLead > 0) {
    lockedOut = true;
    takeoverWarning = false;
    return;
  }
  const levelsRemaining = FAIL_FLAG_LEVEL - totalLevels;

  if (totalLevels >= WARNING_FLAG_LEVEL && adamLead > levelsRemaining) {
    lockedOut = true;
    takeoverWarning = false;
  }
}

function updateGame() {
  if (lockedOut || adamUpgrades === 0) {
    return;
  }
  adamIncomeTimer += deltaTime / 1000;
  while (adamIncomeTimer >= ADAM_INCOME_INTERVAL_SECONDS) {
    cash += STARTING_ADAM_INCOME * adamUpgrades;
    adamIncomeTimer -= ADAM_INCOME_INTERVAL_SECONDS;
  }
}