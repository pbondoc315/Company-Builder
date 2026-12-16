const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 700;

const MAX_UPGRADES_PER_TYPE = 10;
const STARTING_TASK_REWARD = 1;
const HR_STARTING_COST = 5;
const HR_COST_INCREASE = 2;
const STARTING_ADAM_INCOME = 5; // only after upgrading ADAM once
const ADAM_STARTING_COST = 25;
const ADAM_COST_INCREASE = 5;
const ADAM_INCOME_INTERVAL_SECONDS = 5;
const WARNING_FLAG_LEVEL = 10;
const FAIL_FLAG_LEVEL = 20;

const UPGRADE_DEF = [
  {
    id: "hrCert", branch: "HR", title: "Skill Certification",
    description: "+$5 per completed task (stacks when leveled)",
    startCost: HR_STARTING_COST, costIncrease: HR_COST_INCREASE
  },
  {
    id: "hrWorkflow", branch: "HR", title: "Workflow Optimization",
    description: "+3% task progress per click (stacks when leveled)",
    startCost: 20, costIncrease: 5
  },
  {
    id: "hrCombo", branch: "HR", title: "Team Momentum",
    description: "Quick consecutive tasks earn a streak bonus.",
    startCost: 30, costIncrease: 5
  },
  {
    id: "adamIncome", branch: "ADAM", title: "Passive Income",
    description: "$5 passive income per level every 5 seconds.",
    startCost: ADAM_STARTING_COST, costIncrease: ADAM_COST_INCREASE
  },
  {
    id: "adamAssistant", branch: "ADAM", title: "Automated Assistant",
    description: "Automatically fills the task meter; starts at 30 sec/task.",
    startCost: 35, costIncrease: 10
  },
  {
    id: "adamOptimization", branch: "ADAM", title: "Process Optimization",
    description: "+$2 per level for each assistant-completed task.",
    startCost: 45, costIncrease: 10
  }
]

// Game progression variables
let cash = 0;
let taskProgress = 0;

let hrUpgrades = 0;
let hrWorkflowUpgrades = 0;
let hrMomentumUpgrades = 0;
let hrStreak = 0;
let hrStreakTimer = 0;

let adamUpgrades = 0;
let adamAssistantUpgrades = 0;
let adamOptimizationUpgrades = 0;

let adamIncomeTimer = 0;
let takeoverWarning = false;
let adamWarning = false;
let lockedOut = false;
let hrWon = false;
let showUpgradeMenu = false;

let screenStatus = "title";

// tutorial variables
let tutorialActive = false;
let tutorialStage = "intro";
let firstTaskCompleted = false;
let tutorialMessageStartTime = 0;
const FIRST_TASK_MSG_DURATION = 4000;
let adamRevealStartTime = 0;
const TAKEOVER_WARNING_DURATION = 4000;
let takeoverWarningStartTime = 0;
let adamWarningStartTime = 0;

let titleImage;
let circuitImage;
let grassImage;
let brickImage;
let woodFloorImage;
let cubicleImage;

//assets
let startButton;
let creditsButton;
let upgradeButton;
let moneyTab;
let hrUp;
let adamUp;
let endCard;
let humanityTab;
let yellowTab;
let dialogueBox;

//adam sprites
let adamNeutral;
let adamEyesR;
let adamEyesL;
let adamEyesU;
let adamEyesD;
let adamEyesClosed;
let adamOvertaken;
let adamAngry;
let adamSad;
let adamNegative;
let adamDefeated;

//user sprites
let userStart;
let userNerve1;
let userNerve2;
let userMid;
let userSuccess;

async function setup() {
  createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);

  titleImage = await loadImage("Title.png");
  circuitImage = await loadImage("circuit.png");
  grassImage = await loadImage("grass.png");
  brickImage = await loadImage("brick.png");
  woodFloorImage = await loadImage("wood.jpg");
  cubicleImage = await loadImage("office-cubicle.jpg");

  startButton = await loadImage("start button.png");
  creditsButton = await loadImage("credits button.png");
  upgradeButton = await loadImage("upgrade.png");
  moneyTab = await loadImage("money tab.png");
  hrUp = await loadImage("hr upgrade.png");
  adamUp = await loadImage("adam upgrade.png");
  endCard = await loadImage("ending screen.png");
  humanityTab = await loadImage("humanity.png");
  yellowTab = await loadImage("tab.png");
  dialogueBox = await loadImage("textbox.png");

  // ADAM sprites
  adamNeutral = await loadImage("adam sprites/neutral adam.png");
  adamEyesR = await loadImage("adam sprites/eyes right adam.png");
  adamEyesL = await loadImage("adam sprites/eyes left adam.png");
  adamEyesU = await loadImage("adam sprites/eyes up adam.png");
  adamEyesD = await loadImage("adam sprites/eyes down adam.png");
  adamEyesClosed = await loadImage("adam sprites/closed eyes adam.png");
  adamOvertaken = await loadImage("adam sprites/overtaken adam.png");
  adamAngry = await loadImage("adam sprites/angry adam.png");
  adamSad = await loadImage("adam sprites/sad adam.png");
  adamNegative = await loadImage("adam sprites/negative advice adam.png");
  adamDefeated = await loadImage("adam sprites/defeated adam.png");
  
  // User sprites
  userStart = await loadImage("user sprites/user (start).png");
  userNerve1 = await loadImage("user sprites/user (nervous v1).png");
  userNerve2 = await loadImage("user sprites/user (nervous v2).png");
  // this one might go unused depending on progress
  userMid = await loadImage("user sprites/user (company progress).png");
  userSuccess = await loadImage("user sprites/user (success).png");
}

function draw() {
  background(39, 43, 163);

  if (screenStatus === "title") {
    titleScreen();
  } else if (screenStatus === "creds") {
    creditsScreen();
  } else if (screenStatus === "main") {
    if (!tutorialActive) {
      checkTakeoverState();
    }

    updateGame();
    updateTutorialProgress();
    mainScreen();

    if (showUpgradeMenu && !lockedOut && !hrWon) {
      drawUpgradeMenu();
    }

    if (tutorialActive) {
      drawTutorialOverlay();
    } else if (lockedOut) {
      drawFailOverlay();
    } else if (hrWon) {
      drawSuccessOverlay();
    } else if (takeoverWarning && millis() - takeoverWarningStartTime < TAKEOVER_WARNING_DURATION) {
      drawTakeoverWarning();
    } else if (adamWarning && millis() - adamWarningStartTime < TAKEOVER_WARNING_DURATION) {
      drawADAMWarning();
    }
  }
}

function titleScreen() {
  image(titleImage, 240, 100, 510, 300);
  image(circuitImage, 0, 5, 500, 300);
  image(circuitImage, 0, 500, 500, 300);

  fill("#e0b626");
  strokeWeight(5);

  image(startButton,350, 450, 300, 80);
  image(creditsButton,850, 40, 100, 50);

  textAlign(CENTER, CENTER);
  textSize(20);
  fill("white");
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
  image(yellowTab,150, 200, 700, 300);

  // Credits text
  fill("white");
  textSize(36);
  text("This is the alpha build for", 500, 280);
  text("LMC 2700 Milestone 4.", 500, 320);
  text("Created by Naga Vyshnavi V.", 500, 360);
  text("and Pauline B.", 500, 400);
  text("Fall 2026.", 500, 440);
}

function mainScreen() {
  image(grassImage, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Decorative brick patches.
  image(brickImage, 0, 0, 200, 100);
  image(brickImage, 800, 0, 200, 100);
  image(brickImage, 0, 600, 200, 100);
  image(brickImage, 800, 600, 200, 100);

  // Keep the black outline on the back button.
  push();
  fill("red");
  stroke("black");
  strokeWeight(3);
  triangle(20, 30, 20, 50, 40, 50);
  pop();

  const setupStages = ["intro", "intro2", "intro3"];
  const showingSetup = tutorialActive && setupStages.includes(tutorialStage);

  // Reveal the playable office after the setup dialogue.
  if (!showingSetup) {
    drawHud();
    drawOfficeEnvironment();
    drawTaskMeter();
  }

  // Show the upgrade button only when the tutorial needs it.
  const upgradeButtonStages = [
    "upgradesUnlock",
    "openADAM",
    "waitForADAM"
  ];

  if (!tutorialActive || upgradeButtonStages.includes(tutorialStage)) {
    drawUpgradeMenuButton();
  }

  // During the tutorial, the overlay draws the correct character and expression.
  if (!tutorialActive) {
    image(adamNeutral, 15, 445, 200, 250);
  }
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
  if (inside(mouseX, mouseY, 350, 450, 300, 80)) {
    screenStatus = "main";
    tutorialActive = true;
    tutorialStage = "intro";
    firstTaskCompleted = false;
    tutorialMessageStartTime = 0;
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
  if (lockedOut || hrWon) return;

  // Let the player close the upgrade menu whenever it is open.
  if (showUpgradeMenu && inside(mouseX, mouseY, 900, 72, 60, 34)) {
    showUpgradeMenu = false;

    // Closing before purchase returns the tutorial to the menu prompt.
    if (tutorialStage === "buyHR") {
      tutorialStage = "upgradesUnlock";
    } else if (tutorialStage === "buyADAM") {
      tutorialStage = "openADAM";
    } else if (tutorialStage === "humanityIntro") {
      tutorialStage = "humanity";
    }
    return;
  }

  // The back button remains usable outside the upgrade menu.
  if (!showUpgradeMenu && inside(mouseX, mouseY, 20, 30, 20, 20)) {
    screenStatus = "title";
    return;
  }

  // Tutorial stages can consume clicks or let normal gameplay handle them.
  if (tutorialActive && handleTutorialClick()) {
    return;
  }

  if (showUpgradeMenu) {
    UPGRADE_DEF.forEach(function (upgrade) {
      const position = getUpgradeCardPosition(upgrade);

      if (inside(
        mouseX,
        mouseY,
        position.x + 300,
        position.y + 112,
        132,
        32
      )) {
        buyUpgrade(upgrade.id);
      }
    });
    return;
  }

  if (inside(mouseX, mouseY, 850, 590, 120, 110)) {
    showUpgradeMenu = true;
  } else if (inside(mouseX, mouseY, 400, 261, 200, 200)) {
    taskClicker();
  }
}

// AI helper function that sorts upgrade menu into columns for HR and ADAM upgrades
function getUpgradeCardPosition(upgrade) {
  const branchUpgrades = UPGRADE_DEF.filter(function (item) {
    return item.branch === upgrade.branch;
  });
  const row = branchUpgrades.findIndex(function (item) {
    return item.id === upgrade.id;
  });

  return {
    x: upgrade.branch === "HR" ? 35 : 515,
    y: 130 + row * 175
  };
}

function inside(mx, my, x, y, w, h) {
  return mx >= x && mx <= x + w &&
         my >= y && my <= y + h;
}

// Interaction UI
function drawHud() {
  fill("#d9d4d4");
  // ADAM passive income tracker
  // only shows up after first upgrade
  if (adamUpgrades > 0) {
    image(humanityTab, 80, 40, 200, 50);
    // Passive income text
    fill("white");
    textSize(18);
    text("ADAM Profits", 180, 55);
    text("$" + (STARTING_ADAM_INCOME * adamUpgrades) + " /5 sec", 180, 75);
  }
  
  // Money tracker
  image(moneyTab,350, 20, 300, 90);
  textSize(15);
  fill("white");
  text("BALANCE",450, 45);
  textSize(30);
  text(Math.floor(cash), 445, 70);
  
  // Humanity tracker
  const humanityTutorialStages = ["humanityIntro", "humanity", "humanity2"];
  if (!tutorialActive || humanityTutorialStages.includes(tutorialStage)) {
    image(humanityTab, 725, 40, 200, 50);
    drawHumanityMeter();
  }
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

// Warning Screens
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

// when the adamWarning is activated, call this to encourage adam investment.
function drawADAMWarning(){
  push();
  fill("#f0a52b");
  stroke("#7a3d12");
  strokeWeight(3);
  rect(200, 520, 600, 60, 10);

  fill("black");
  stroke("white");
  textAlign(CENTER, CENTER);
  textSize(18);
  text("ADAM here: I can help you instead! Trust in me!", 500, 550);
  pop();
}

// Fail Screen
function drawFailOverlay() {
  push();
  fill(150, 0, 0, 190);
  stroke(150, 0, 0, 190);
  stroke(1);
  rect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  image(endCard,150,50,700,600);
  fill("black");
  stroke("white");
  textAlign(CENTER, CENTER);
  textSize(38);
  //text("ADAM HAS TAKEN OVER", 500, 325);
  //textSize(22);
  //text("Game Over", 500, 370);
  pop();
}

function drawSuccessOverlay(){
  push();
  fill(69,199,52,190);
  stroke(69,199,52,190);
  stroke(1);
  rect(0,0, CANVAS_WIDTH, CANVAS_HEIGHT);

   fill("black");
  stroke("white");
  textAlign(CENTER, CENTER);
  textSize(38);
  text("YOU STOPPED ADAM!", 500, 325);
  text("THE COMPANY IS SAVED", 500, 370);
  textSize(22);
  text("Game Over", 500, 420);
  pop();
}

function drawUpgradeMenuButton() {
  image(upgradeButton, 850, 590, 120, 110);
}

function drawUpgradeMenu() {
  push();

  // grays out screen to focus on menu
  fill("#000000AA");
  stroke("#000000AA");
  strokeWeight(1);
  rect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  fill("#f3edda");
  stroke("#343434");
  strokeWeight(3);
  rect(25, 55, 950, 615, 16);

  fill("#242b34");
  stroke("#242b34");
  strokeWeight(1);
  textAlign(CENTER, CENTER);
  textSize(26);
  text("COMPANY UPGRADES", 500, 88);
  textSize(15);
  text("$" + cash.toFixed(2), 500, 112);

  fill("#e0b626");
  stroke("#795f17");
  strokeWeight(2);
  //rect(900, 72, 60, 34, 8);
  image(yellowTab,895, 72, 70, 34);

  fill("black");
  stroke("black");
  strokeWeight(1);
  textSize(13);
  text("CLOSE", 930, 89);
  
  //hr upgrades
  image(hrUp, 140, 70, 50, 50);
  textSize(35);
  fill("green");
  text("HR", 240, 95);

  //adam upgrades
  image(adamUp,820, 70, 50, 50);
  textSize(35);
  fill("blue");
  text("ADAM", 740, 95);

  UPGRADE_DEF.forEach(function (upgrade) {
    const position = getUpgradeCardPosition(upgrade);
    drawUpgradeCard(upgrade, position.x, position.y);
  });

  pop();
}

function drawUpgradeCard(upgrade, x, y) {
  const level = getUpgradeLevel(upgrade.id);
  const maxed = level >= MAX_UPGRADES_PER_TYPE;
  const cost = upgradeCost(upgrade.id);
  const tutorialLocked = !tutorialAllowsUpgrade(upgrade.id);
  const canBuy = !tutorialLocked && !lockedOut && !hrWon && !maxed && cash >= cost;
  const cardColor = upgrade.branch === "HR" ? "#2c8a4c" : "#26769a";
  const disabledColor = upgrade.branch === "HR" ? "#9bc8a3" : "#8fb8cc";

  push();

  fill("white");
  stroke(cardColor);
  strokeWeight(2);
  rect(x, y, 450, 155, 10);

  fill("#242b34");
  stroke("#242b34");
  strokeWeight(1);
  textAlign(LEFT, CENTER);
  textSize(17);
  text(upgrade.title, x + 18, y + 23);
  textSize(12);
  text(upgrade.description, x + 18, y + 49);
  text("Level " + level + " / " + MAX_UPGRADES_PER_TYPE, x + 18, y + 76);

  fill("#d7d2c8");
  stroke("#555555");
  rect(x + 18, y + 88, 265, 13, 6);

  fill(cardColor);
  stroke(cardColor);
  rect(x + 18, y + 88, 265 * level / MAX_UPGRADES_PER_TYPE, 13, 6);

  fill(canBuy ? cardColor : disabledColor);
  stroke(cardColor);
  rect(x + 300, y + 112, 132, 32, 7);

  fill("white");
  stroke("white");
  textAlign(CENTER, CENTER);
  textSize(12);
  text(maxed ? "MAX LEVEL" : tutorialLocked ? "LOCKED" : "BUY $" + cost.toFixed(2), x + 366, y + 128);
  
  pop();
}

function drawHumanityMeter() {
  const hrLevels = hrUpgrades + hrWorkflowUpgrades + hrMomentumUpgrades;
  const adamLevels = adamUpgrades + adamAssistantUpgrades + adamOptimizationUpgrades;
  const total = hrLevels + adamLevels;
  const hrShare = total === 0 ? 0.5 : hrLevels / total;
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
  const controlLabel = 
    takeoverWarning ? "ADAM IS TAKING OVER" 
    : adamWarning ? "YOU'RE IN CONTROL" 
    : "CONTROL";
  text(controlLabel, 825, 51);

  // The full bar is ADAM in blue; HR fills its share in green.
  fill("#26769a");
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

// Tutorial functions
function tutorialMessage() {
  switch (tutorialStage) {
    case "intro":
      return "Welcome to the world of Company Builder! I am ADAM, your Artificial Decision Augment Machine!"
    case "intro2":
      // ADAM sprite changes to eyes up adam
      return "Wait, that might not be clear..."
    case "intro3":
      // ADAM sprite goes back to neutral
      return "I'm your new AI assistant! I'm here to help you learn the basics and build up your new company!"
    case "taskIntro":
      return "To get started, click on the highlighted cubicle!"
    case "taskIntro2":
      return "Keep clicking on it to fill up the meter above!"
    case "taskIntro3":
      // ADAM sprite changes to eyes closed adam
      return "Nice job!! You made your first dollar! Keep going, and I'll let you know when there are more useful tips!"
    case "upgradesUnlock":
      return "You've earned enough money for your first upgrade! Open up the upgrades menu and check it out!"
    case "buyHR":
      return "Skill Certification, pretty simple! It increases how much money you earn each time you finish a task!"
    case "openADAM":
      return "Hey boss! I've been working on something new in the upgrades menu. Come check it out!!"
    case "buyADAM":
      // ADAM sprite changes to eyes closed adam and pulses once to showcase excitement
      return "TADA!!! With all the progress you've made, I've learned a lot. Now, I can put those skills to use."
    case "buyADAM2":
      // returns to default state (neutral adam)
      return "Passive Income is just as the tin says. I can invest your profits and make even more money with it!"
    case "humanityIntro":
      // dialogue box appears but it is tinted a different color (green) to signify events that only occur to you
      return "While ADAM tunes out, you notice a new meter in your vision."
    case "humanity":
      // user only thought
      return "Humanity Meter: shows your current upgrades split between HR and ADAM. While ADAM is friendly, don't let him get carried away..."
    case "humanity2":
      // user only thought
      return "You might end up regretting it."
    default:
      return "";
  }
}

function tutorialCharacterImg() {
  if (tutorialStage === "intro2") return adamEyesU;
  if (tutorialStage === "taskIntro3") return adamEyesClosed;
  if (tutorialStage === "buyADAM2") return adamNeutral;

  if (tutorialStage === "humanity" || tutorialStage === "humanity2") return userNerve1;

  return adamNeutral;
}

function tutorialTarget() {
  switch (tutorialStage) {
    case "taskIntro":
    case "taskIntro2":
    case "taskIntro3":
    case "earnHR":
      return { x: 400, y: 261, w: 200, h: 200 };

    case "upgradesUnlock":
    case "openADAM":
      return { x: 850, y: 590, w: 120, h: 110 };

    case "buyHR":
      return { x: 335, y: 242, w: 132, h: 32 };

    case "buyADAM":
      return { x: 815, y: 242, w: 132, h: 32 };

    case "humanityIntro":
      return { x: 690, y: 615, w: 100, h: 40 };

    case "humanity":
      return { x: 725, y: 40, w: 200, h: 50 };

    default:
      return null;
  }
}

function drawTutorialOverlay() {
  if (tutorialStage === "earnHR" || tutorialStage === "waitForADAM") {
    return;
  }

  const target = tutorialTarget();

  // draws highlight w/ an outline
  if (target) {
    push();
    noFill();
    stroke("#ffe05b");
    strokeWeight(4);
    rect(target.x - 5, target.y - 5, target.w + 10, target.h + 10, 8);
    pop();
  }

  // tints dialogue box to distinguish MC's thoughts
  push();
  if (tutorialStage === "humanityIntro") {
    tint("#6eaa75");
  } else if (tutorialStage === "humanity" || tutorialStage === "humanity2") {
    tint("#48754d");
  }
  image(dialogueBox, 200, 490, 620, 180);
  noTint();
  pop();

  drawTutorialCharacter();

  // dark outline on text to maintain readability
  push();
  fill("#fff8dc");
  stroke("#29313b");
  strokeWeight(2);
  textAlign(LEFT, TOP);
  textSize(22);
  textLeading(28);
  text(tutorialMessage(), 250, 520, 530, 100);
  pop();

  // stages advance as the player clicks the button
  const hasContinueButton = [
    "intro",
    "intro2",
    "intro3",
    "buyADAM2",
    "humanityIntro",
    "humanity",
    "humanity2"
  ].includes(tutorialStage);

  if (hasContinueButton) {
    push();
    fill("#26769a");
    stroke("#183c4d");
    strokeWeight(2);
    rect(690, 615, 100, 40, 8);

    fill("white");
    stroke("white");
    textAlign(CENTER, CENTER);
    textSize(14);
    text(tutorialStage === "humanity2" ? "FINISH" : "CONTINUE", 740, 635);
    pop();
  }
}

function drawTutorialCharacter() {
  const sprite = tutorialCharacterImg();

  // ADAM pulses once when the Passive Income purchase is revealed.
  let pulseScale = 1;
  if (tutorialStage === "buyADAM2" && adamRevealStartTime > 0) {
    const progress = constrain((millis() - adamRevealStartTime) / 700, 0, 1);
    pulseScale = 1 + 0.12 * Math.sin(Math.PI * progress);
  }

  const characterWidth = 165 * pulseScale;
  const characterHeight = 190 * pulseScale;

  // centers the enlarged sprite on its usual position while it pulses
  if (tutorialStage === "humanity" || tutorialStage === "humanity2") {
    image(sprite, 15, 445, 139, 250);
  } else {
    image(sprite, 25 - (characterWidth - 165) / 2, 480 - (characterHeight - 190) / 2, characterWidth, characterHeight);
  }
}

function handleTutorialClick() {
  // Setup dialogue advances one page at a time.
  if (tutorialStage === "intro") {
    if (inside(mouseX, mouseY, 690, 615, 100, 40)) {
      tutorialStage = "intro2";
    }
    return true;
  }

  if (tutorialStage === "intro2") {
    if (inside(mouseX, mouseY, 690, 615, 100, 40)) {
      tutorialStage = "intro3";
    }
    return true;
  }

  if (tutorialStage === "intro3") {
    if (inside(mouseX, mouseY, 690, 615, 100, 40)) {
      tutorialStage = "taskIntro";
    }
    return true;
  }

  // The first cubicle click starts the task-meter instructions.
  if (tutorialStage === "taskIntro") {
    if (inside(mouseX, mouseY, 400, 261, 200, 200)) {
      const taskCompleted = taskClicker();

      if (taskCompleted) {
        finishFirstTutorialTask();
      } else {
        tutorialStage = "taskIntro2";
      }
    }
    return true;
  }

  // Keep clicking until the meter completes the first task.
  if (tutorialStage === "taskIntro2") {
    if (inside(mouseX, mouseY, 400, 261, 200, 200)) {
      if (taskClicker()) {
        finishFirstTutorialTask();
      }
    }
    return true;
  }

  // The congratulations message stays up for the configured duration.
  if (tutorialStage === "taskIntro3" || tutorialStage === "earnHR") {
    return false;
  }

  // upgrade menu opens when clicked
  if (tutorialStage === "upgradesUnlock") {
    if (inside(mouseX, mouseY, 850, 590, 120, 110)) {
      showUpgradeMenu = true;
      tutorialStage = "buyHR";
    }
    return true;
  }

  if (tutorialStage === "buyHR") {
    if (inside(mouseX, mouseY, 335, 242, 132, 32)) {
      const oldLevel = hrUpgrades;
      buyUpgrade("hrCert");

      if (hrUpgrades > oldLevel) {
        // Keep the menu open so the player can explore it.
        tutorialStage = "waitForADAM";
      }
    }
    return true;
  }

  // During this saving period, normal task clicks and menu browsing are allowed.
  if (tutorialStage === "waitForADAM") {
    return false;
  }

  if (tutorialStage === "openADAM") {
    if (inside(mouseX, mouseY, 850, 590, 120, 110)) {
      showUpgradeMenu = true;
      tutorialStage = "buyADAM";
    }
    return true;
  }

  if (tutorialStage === "buyADAM") {
    if (inside(mouseX, mouseY, 815, 242, 132, 32)) {
      const oldLevel = adamUpgrades;
      buyUpgrade("adamIncome");

      if (adamUpgrades > oldLevel) {
        adamRevealStartTime = millis();
        tutorialStage = "buyADAM2";
      }
    }
    return true;
  }

  // Continue from ADAM's reveal into the player's Humanity Meter thoughts.
  if (tutorialStage === "buyADAM2") {
    if (inside(mouseX, mouseY, 690, 615, 100, 40)) {
      tutorialStage = "humanityIntro";
    }
    return true;
  }

  if (tutorialStage === "humanityIntro") {
    if (inside(mouseX, mouseY, 690, 615, 100, 40)) {
      showUpgradeMenu = false;
      tutorialStage = "humanity";
    }
    return true;
  }
  
  if (tutorialStage === "humanity") {
    if (inside(mouseX, mouseY, 690, 615, 100, 40)) {
      tutorialStage = "humanity2";
    }
    return true;
  }

  if (tutorialStage === "humanity2") {
    if (inside(mouseX, mouseY, 690, 615, 100, 40)) {
      tutorialActive = false;
      tutorialStage = "complete";
    }
    return true;
  }

  // Consume other tutorial-stage clicks unless they are meant for gameplay.
  return true;
}

function finishFirstTutorialTask() {
  // Record the first completion and start the congratulations timer.
  if (firstTaskCompleted) return;

  firstTaskCompleted = true;
  tutorialStage = "taskIntro3";
  tutorialMessageStartTime = millis();
}

function updateTutorialProgress() {
  // After the congratulations, hide dialogue while the player earns $5.0
  if (
    tutorialStage === "taskIntro3" &&
    millis() - tutorialMessageStartTime >= FIRST_TASK_MSG_DURATION
  ) {
    tutorialStage = "earnHR";
  }

  // Bring back the dialogue when the first HR upgrade is affordable.
  if (tutorialStage === "earnHR" && cash >= HR_STARTING_COST) {
    tutorialStage = "upgradesUnlock";
  }

  // Once ADAM's upgrade is affordable, direct the player to buy it.
  if (
    tutorialStage === "waitForADAM" &&
    cash >= ADAM_STARTING_COST
  ) {
    tutorialStage = showUpgradeMenu ? "buyADAM" : "openADAM";
  }
}

function tutorialAllowsUpgrade(id) {
  if (!tutorialActive) return true;

  if (tutorialStage === "buyHR") {
    return id === "hrCert";
  }

  if (tutorialStage === "buyADAM") {
    return id === "adamIncome";
  }

  // While saving, let the player buy HR upgrades but not ADAM upgrades.
  if (tutorialStage === "waitForADAM") {
    return !id.startsWith("adam");
  }

  // Other tutorial stages don't allow purchases.
  return false;
}

// Game Mechanics
function getUpgradeLevel(id) {
  switch (id) {
    case "hrCert": return hrUpgrades;
    case "hrWorkflow": return hrWorkflowUpgrades;
    case "hrCombo": return hrMomentumUpgrades;
    case "adamIncome": return adamUpgrades;
    case "adamAssistant": return adamAssistantUpgrades;
    case "adamOptimization": return adamOptimizationUpgrades;
    default: return 0;
  }
}

function upgradeCost(id) {
  const upgrade = UPGRADE_DEF.find(function (item) {
    return item.id === id;
  });

  if (!upgrade) return 0;

  return upgrade.startCost + getUpgradeLevel(id) * upgrade.costIncrease;
}

function buyUpgrade(id) {
  const upgrade = UPGRADE_DEF.find(function (item) {
    return item.id === id;
  });

  if (!upgrade || lockedOut || hrWon) return;

  if (!tutorialAllowsUpgrade(id)) return;
  
  const level = getUpgradeLevel(id);
  const cost = upgradeCost(id);
  if (level >= MAX_UPGRADES_PER_TYPE || cash < cost) return;

  cash -= cost;

  switch(id) {
    case "hrCert": hrUpgrades++; break;
    case "hrWorkflow": hrWorkflowUpgrades++; break;
    case "hrCombo": hrMomentumUpgrades++; break;
    case "adamIncome": adamUpgrades++; break;
    case "adamAssistant": adamAssistantUpgrades++; break;
    case "adamOptimization": adamOptimizationUpgrades++; break;
  }
}

function taskReward() {
  return STARTING_TASK_REWARD + hrUpgrades * 5;
}

function taskProgressPerClick() {
  return Math.min(50, 20 + hrWorkflowUpgrades * 3);
}

function autoTaskDurationSeconds() {
  return Math.max(12, 30 - (adamAssistantUpgrades - 1) * 2);
}

function taskClicker() {
  if (lockedOut || hrWon) return false;

  taskProgress = Math.min(
    taskProgress + taskProgressPerClick(),
    100
  );

  if (taskProgress >= 100) {
    if (hrMomentumUpgrades > 0) {
      hrStreak = hrStreakTimer > 0 ? hrStreak + 1 : 1;
      hrStreakTimer = 5;
    }

    const streakBonus = hrStreak > 1 ? hrMomentumUpgrades : 0;
    cash += taskReward() + streakBonus;
    taskProgress = 0;
    return true;
  }

  return false;
}
// note to self: add a sound effect when completing a task?

function checkTakeoverState() {
  if (lockedOut || hrWon) {
    takeoverWarning = false;
    adamWarning = false;
    return;
  }
  
  const hrLevels = hrUpgrades + hrWorkflowUpgrades + hrMomentumUpgrades;
  const adamLevels = adamUpgrades + adamAssistantUpgrades + adamOptimizationUpgrades;
  const totalLevels = hrLevels + adamLevels;
  const adamLead = adamLevels - hrLevels;
  const hrLead = hrLevels - adamLevels;

  // Adam takeover warning (fail-state midpoint)
  if (totalLevels >= WARNING_FLAG_LEVEL
    && totalLevels < FAIL_FLAG_LEVEL
    && adamLead > 0 && !takeoverWarning) {
    takeoverWarningStartTime = millis();
  }
  takeoverWarning = totalLevels >= WARNING_FLAG_LEVEL
    && totalLevels < FAIL_FLAG_LEVEL
    && adamLead > 0;
  
  // HR lead warning from adam (win-state midpoint)
  if (totalLevels >= WARNING_FLAG_LEVEL
    && totalLevels < FAIL_FLAG_LEVEL
    && hrLead > 0 && !adamWarning) {
    adamWarningStartTime = millis();
  }
  adamWarning = 
    totalLevels >= WARNING_FLAG_LEVEL
    && totalLevels < FAIL_FLAG_LEVEL
    && hrLead > 0;

  //Used GitHub Copilot to understand, study,and adapt the failure state code to create the success state 
  if (totalLevels >= WARNING_FLAG_LEVEL) {
    const levelsRemaining = Math.max(0, FAIL_FLAG_LEVEL - totalLevels);

    if (adamLead > levelsRemaining) {
      lockedOut = true;
      takeoverWarning = false;
      adamWarning = false;
    } else if (hrLead > levelsRemaining) {
      hrWon = true;
      takeoverWarning = false;
      adamWarning = false;
    }
  }
}

function updateGame() {
  if (lockedOut || hrWon) return;
  const seconds = deltaTime / 1000;

  // streak timer
  if (hrStreakTimer > 0) {
    hrStreakTimer = Math.max(0, hrStreakTimer - seconds);
    if (hrStreakTimer === 0) {
      hrStreak = 0;
    }
  }

  if (adamUpgrades > 0) {
    adamIncomeTimer += seconds;
    while (adamIncomeTimer >= ADAM_INCOME_INTERVAL_SECONDS) {
      cash += STARTING_ADAM_INCOME * adamUpgrades;
      adamIncomeTimer -= ADAM_INCOME_INTERVAL_SECONDS;
    }
  }

  if (adamAssistantUpgrades > 0) {
    taskProgress += seconds * 100 / autoTaskDurationSeconds();

    while (taskProgress >= 100) {
      taskProgress -= 100;
      cash += taskReward() + adamOptimizationUpgrades * 2;
    }
  }
}
  