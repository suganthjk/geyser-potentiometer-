const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

if (!context) {
  throw new Error("This browser could not create a 2D canvas context.");
}

let width = 0;
let height = 0;
let previousFrameTime = 0;
let elapsedTime = 0;
let powerSystemUpdate = null;
let resourceUpdateTime = 0;
let activeLevelNumber = 1;
let isErupting = false;
let blockedStationIndex = -1;
const maintenanceProbe = {
  xRatio: 0.35,
  yRatio: 0.78,
  vxRatio: 0.14,
  r: 10,
  hitTimer: 0
};

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  width = bounds.width;
  height = bounds.height;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  render();
}

function update(deltaTime) {
  elapsedTime += deltaTime;

  maintenanceProbe.xRatio += maintenanceProbe.vxRatio * deltaTime;
  if (maintenanceProbe.xRatio < 0.12) {
    maintenanceProbe.xRatio = 0.12;
    maintenanceProbe.vxRatio = Math.abs(maintenanceProbe.vxRatio);
  } else if (maintenanceProbe.xRatio > 0.88) {
    maintenanceProbe.xRatio = 0.88;
    maintenanceProbe.vxRatio = -Math.abs(maintenanceProbe.vxRatio);
  }
  if (maintenanceProbe.hitTimer > 0) {
    maintenanceProbe.hitTimer = Math.max(0, maintenanceProbe.hitTimer - deltaTime);
  }

  if (isErupting && blockedStationIndex >= 0 && width > 0 && height > 0) {
    const px = width * maintenanceProbe.xRatio;
    const py = height * maintenanceProbe.yRatio;
    const obstacles = getEruptionObstacles(blockedStationIndex);
    const hit = obstacles.some((obs) => Math.hypot(px - obs.x, py - obs.y) < maintenanceProbe.r + obs.r);
    if (hit && maintenanceProbe.hitTimer <= 0) {
      maintenanceProbe.vxRatio *= -1;
      maintenanceProbe.hitTimer = 0.45;
    }
  }

  if (powerSystemUpdate) {
    resourceUpdateTime += deltaTime;
    if (resourceUpdateTime >= 0.1) {
      powerSystemUpdate(resourceUpdateTime);
      resourceUpdateTime = 0;
    }
  }
}

function render() {
  context.clearRect(0, 0, width, height);
  drawSky();
  drawRidge([
    [0, 0.53], [0.12, 0.34], [0.2, 0.43], [0.34, 0.25], [0.47, 0.45],
    [0.62, 0.3], [0.75, 0.43], [0.88, 0.27], [1, 0.48]
  ], "#587b78", "#34565a");
  drawRidge([
    [0, 0.62], [0.13, 0.46], [0.25, 0.56], [0.39, 0.42], [0.56, 0.59],
    [0.7, 0.44], [0.85, 0.57], [1, 0.43]
  ], "#344f4c", "#233b3d");

  const ground = context.createLinearGradient(0, height * 0.53, 0, height);
  ground.addColorStop(0, "#344945");
  ground.addColorStop(0.48, "#283b38");
  ground.addColorStop(1, "#172a2b");
  context.fillStyle = ground;
  context.fillRect(0, height * 0.53, width, height * 0.47);

  drawSteam(width * 0.18, height * 0.58, height * 0.2, 0.3);
  drawSteam(width * 0.83, height * 0.56, height * 0.25, 2.1);
  if (activeLevelNumber === 2) {
    drawSteam(width * 0.34, height * 0.63, height * 0.18, 1.2);
    drawSteam(width * 0.68, height * 0.61, height * 0.22, 3.4);
    drawVolcanicFissures();
  }
  drawGeyser();
  drawPool();
  if (isErupting && blockedStationIndex >= 0) {
    drawRouteObstacles(blockedStationIndex);
  }
  drawMaintenanceProbe();
  drawForeground();
}

function getEruptionObstacles(stationIndex) {
  const baseX = stationIndex === 0 ? width * 0.24 : width * 0.76;
  const baseY = height * 0.78;
  return [
    { x: baseX - 26, y: baseY + 6, r: 16 },
    { x: baseX, y: baseY - 4, r: 21 },
    { x: baseX + 24, y: baseY + 8, r: 14 }
  ];
}

function drawMaintenanceProbe() {
  const px = width * maintenanceProbe.xRatio;
  const py = height * maintenanceProbe.yRatio;
  const isHit = maintenanceProbe.hitTimer > 0;

  context.save();
  if (isHit) {
    context.beginPath();
    context.arc(px, py, maintenanceProbe.r + 8, 0, Math.PI * 2);
    context.strokeStyle = "rgb(240 123 105 / 85%)";
    context.lineWidth = 2;
    context.stroke();
  }
  context.beginPath();
  context.arc(px, py, maintenanceProbe.r, 0, Math.PI * 2);
  context.fillStyle = isHit ? "#f07b69" : "#65d8c0";
  context.fill();
  context.lineWidth = 2;
  context.strokeStyle = "#101820";
  context.stroke();
  context.restore();
}

function drawRouteObstacles(stationIndex) {
  const baseX = stationIndex === 0 ? width * 0.24 : width * 0.76;
  const baseY = height * 0.78;
  context.save();
  context.fillStyle = "#3b2c2a";
  context.strokeStyle = "rgb(240 123 105 / 75%)";
  context.lineWidth = 2;

  getEruptionObstacles(stationIndex).forEach(({ x, y, r }) => {
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  });

  context.fillStyle = "#ffb4a6";
  context.font = "700 11px system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText("ROUTE BLOCKED", baseX, baseY - 30);
  context.restore();
}

function drawVolcanicFissures() {
  const pulse = 0.45 + 0.35 * Math.sin(elapsedTime * 2.4);
  context.save();
  context.strokeStyle = `rgb(240 132 72 / ${pulse})`;
  context.lineWidth = 2.5;
  context.shadowColor = "rgb(240 110 50 / 70%)";
  context.shadowBlur = 10;

  const fissures = [
    [[0.12, 0.72], [0.19, 0.75], [0.24, 0.73]],
    [[0.74, 0.78], [0.81, 0.74], [0.88, 0.79]]
  ];
  fissures.forEach((pts) => {
    context.beginPath();
    context.moveTo(width * pts[0][0], height * pts[0][1]);
    for (let i = 1; i < pts.length; i += 1) {
      context.lineTo(width * pts[i][0], height * pts[i][1]);
    }
    context.stroke();
  });
  context.restore();
}

function drawSky() {
  const sky = context.createLinearGradient(0, 0, 0, height * 0.72);
  if (activeLevelNumber === 2) {
    sky.addColorStop(0, "#1d2738");
    sky.addColorStop(0.52, "#4a4358");
    sky.addColorStop(1, "#c7744b");
  } else {
    sky.addColorStop(0, "#375e70");
    sky.addColorStop(0.52, "#82a49b");
    sky.addColorStop(1, "#e1b580");
  }
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height * 0.68);

  const sunX = width * 0.77;
  const sunY = height * 0.24;
  const glow = context.createRadialGradient(sunX, sunY, 2, sunX, sunY, height * 0.22);
  glow.addColorStop(0, "rgb(255 224 171 / 48%)");
  glow.addColorStop(1, "rgb(255 224 171 / 0%)");
  context.fillStyle = glow;
  context.fillRect(sunX - height * 0.22, sunY - height * 0.22, height * 0.44, height * 0.44);

  context.beginPath();
  context.arc(sunX, sunY, height * 0.045, 0, Math.PI * 2);
  context.fillStyle = "#ffe4b2";
  context.fill();
}

function drawRidge(points, topColor, bottomColor) {
  const ridge = context.createLinearGradient(0, height * 0.25, 0, height * 0.65);
  ridge.addColorStop(0, topColor);
  ridge.addColorStop(1, bottomColor);
  context.beginPath();
  context.moveTo(0, height);
  points.forEach(([x, y]) => context.lineTo(width * x, height * y));
  context.lineTo(width, height);
  context.closePath();
  context.fillStyle = ridge;
  context.fill();
}

function drawSteam(x, baseY, size, phase) {
  const drift = Math.sin(elapsedTime * 0.45 + phase) * size * 0.1;
  const steam = context.createLinearGradient(x, baseY - size, x, baseY);
  steam.addColorStop(0, "rgb(236 242 226 / 0%)");
  steam.addColorStop(0.48, "rgb(236 242 226 / 24%)");
  steam.addColorStop(1, "rgb(236 242 226 / 5%)");

  context.fillStyle = steam;
  context.beginPath();
  context.moveTo(x - size * 0.12, baseY);
  context.bezierCurveTo(
    x - size * 0.25 + drift, baseY - size * 0.34,
    x + size * 0.28 + drift, baseY - size * 0.58,
    x + size * 0.02 + drift, baseY - size
  );
  context.bezierCurveTo(
    x + size * 0.45 + drift, baseY - size * 0.62,
    x + size * 0.15, baseY - size * 0.3,
    x + size * 0.16, baseY
  );
  context.closePath();
  context.fill();
}

function drawGeyser() {
  const ventX = width * 0.51;
  const ventY = height * 0.75;
  const pulse = (Math.sin(elapsedTime * (isErupting ? 3.2 : 1.3)) + 1) / 2;
  const plumeHeight = height * ((isErupting ? 0.3 : 0.18) + pulse * (isErupting ? 0.12 : 0.075));
  const plumeWidth = width * (isErupting ? 0.095 : 0.065);
  const plumeTop = ventY - plumeHeight;
  const shimmer = Math.sin(elapsedTime * 2) * width * 0.008;
  const spray = context.createLinearGradient(ventX, plumeTop, ventX, ventY);
  spray.addColorStop(0, "rgb(224 247 239 / 18%)");
  spray.addColorStop(0.38, "rgb(204 241 229 / 62%)");
  spray.addColorStop(1, "rgb(119 211 205 / 88%)");

  context.beginPath();
  context.moveTo(ventX - plumeWidth * 0.42, ventY);
  context.bezierCurveTo(
    ventX - plumeWidth * 0.8, ventY - plumeHeight * 0.28,
    ventX - plumeWidth * 0.2 + shimmer, plumeTop + plumeHeight * 0.23,
    ventX - shimmer, plumeTop
  );
  context.bezierCurveTo(
    ventX + plumeWidth * 0.24, plumeTop + plumeHeight * 0.18,
    ventX + plumeWidth * 0.75, ventY - plumeHeight * 0.28,
    ventX + plumeWidth * 0.46, ventY
  );
  context.closePath();
  context.fillStyle = spray;
  context.fill();

  drawSteam(ventX - width * 0.015, plumeTop + height * 0.06, height * 0.17, 1.4);
  drawSteam(ventX + width * 0.02, plumeTop + height * 0.08, height * 0.14, 3.2);
}

function drawPool() {
  const poolX = width * 0.51;
  const poolY = height * 0.8;
  const poolWidth = width * 0.24;
  const poolHeight = height * 0.075;

  context.beginPath();
  context.ellipse(poolX, poolY, poolWidth * 0.72, poolHeight * 1.65, 0, 0, Math.PI * 2);
  context.fillStyle = "#3e4c40";
  context.fill();

  const water = context.createRadialGradient(
    poolX - poolWidth * 0.18, poolY - poolHeight * 0.5, 1,
    poolX, poolY, poolWidth
  );
  water.addColorStop(0, "#f3d48f");
  water.addColorStop(0.22, "#92d2bc");
  water.addColorStop(0.72, "#42a9a4");
  water.addColorStop(1, "#235f66");
  context.beginPath();
  context.ellipse(poolX, poolY, poolWidth * 0.54, poolHeight, 0, 0, Math.PI * 2);
  context.fillStyle = water;
  context.fill();

  context.beginPath();
  context.ellipse(poolX, poolY + poolHeight * 0.08, poolWidth * 0.38, poolHeight * 0.56, 0, 0, Math.PI * 2);
  context.strokeStyle = "rgb(219 244 211 / 54%)";
  context.lineWidth = Math.max(1, height * 0.004);
  context.stroke();
}

function drawForeground() {
  context.beginPath();
  context.moveTo(0, height * 0.86);
  context.lineTo(width * 0.13, height * 0.78);
  context.lineTo(width * 0.28, height * 0.83);
  context.lineTo(width * 0.38, height * 0.79);
  context.lineTo(width * 0.29, height);
  context.lineTo(0, height);
  context.closePath();
  context.fillStyle = "#1c3030";
  context.fill();

  context.beginPath();
  context.moveTo(width, height * 0.83);
  context.lineTo(width * 0.87, height * 0.77);
  context.lineTo(width * 0.73, height * 0.84);
  context.lineTo(width * 0.82, height);
  context.lineTo(width, height);
  context.closePath();
  context.fillStyle = "#1b2e2f";
  context.fill();

  for (let index = 0; index < 7; index += 1) {
    const side = index % 2 === 0 ? 1 : -1;
    const x = side === 1 ? width * (0.04 + index * 0.035) : width * (0.96 - index * 0.035);
    const y = height * (0.9 + (index % 3) * 0.025);
    const size = height * (0.025 + (index % 2) * 0.012);
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x - size * 0.4, y - size);
    context.lineTo(x + size * 0.15, y - size * 0.65);
    context.lineTo(x + size * 0.42, y - size * 1.18);
    context.lineTo(x + size * 0.5, y);
    context.closePath();
    context.fillStyle = index % 2 === 0 ? "#52674f" : "#74815b";
    context.fill();
  }
}

function gameLoop(timestamp) {
  const deltaTime = previousFrameTime
    ? Math.min((timestamp - previousFrameTime) / 1000, 0.05)
    : 0;
  previousFrameTime = timestamp;

  update(deltaTime);
  render();
  window.requestAnimationFrame(gameLoop);
}

function setupPowerBus() {
  const potentiometers = [...document.querySelectorAll("[data-potentiometer]")].map((unit) => ({
    unit,
    input: unit.querySelector("[data-potentiometer-input]"),
    readout: unit.querySelector("[data-potentiometer-value]")
  }));
  const reserveMeter = document.querySelector("[data-voltage-reserve-meter]");
  const reserveReadout = reserveMeter && reserveMeter.querySelector("[data-voltage-reserve]");
  const reserveFill = reserveMeter && reserveMeter.querySelector("[data-voltage-reserve-fill]");
  const powerFeed = document.querySelector(".power-feed");
  const pressureGauge = document.querySelector("[data-pressure-gauge]");
  const pressureReadout = pressureGauge && pressureGauge.querySelector("[data-pressure-value]");
  const pressureState = pressureGauge && pressureGauge.querySelector("[data-pressure-state]");
  const pressureNeedle = pressureGauge && pressureGauge.querySelector("[data-pressure-needle]");
  const stations = [...document.querySelectorAll("[data-station]")];
  const levelTimer = document.querySelector("[data-level-timer]");
  const levelProgress = document.querySelector("[data-level-progress]");
  const levelBadge = document.querySelector("[data-level-badge]");
  const levelTitle = document.querySelector("[data-level-title]");
  const levelInstruction = document.querySelector("[data-level-instruction]");
  const levelWinText = document.querySelector("[data-level-win-text]");
  const levelLoseText = document.querySelector("[data-level-lose-text]");
  const sceneLocation = document.querySelector("[data-scene-location]");
  const levelSelectButtons = [...document.querySelectorAll("[data-level-select]")];
  const levelModal = document.querySelector("[data-level-modal]");
  const levelModalEyebrow = document.querySelector("[data-level-modal-eyebrow]");
  const levelModalTitle = document.querySelector("[data-level-modal-title]");
  const levelModalMessage = document.querySelector("[data-level-modal-message]");
  const levelRestartButton = document.querySelector("[data-level-restart]");
  const levelNextButton = document.querySelector("[data-level-next]");
  const eruptionStatus = document.querySelector("[data-eruption-status]");
  const eruptionReadout = document.querySelector("[data-eruption-readout]");
  const scoreReadout = document.querySelector("[data-score-value]");
  const warningBanner = document.querySelector("[data-warning-banner]");
  const warningText = document.querySelector("[data-warning-text]");

  if (
    potentiometers.length !== 2 || potentiometers.some((p) => !p.input || !p.readout) ||
    !reserveMeter || !reserveReadout || !reserveFill || !powerFeed ||
    !pressureGauge || !pressureReadout || !pressureState || !pressureNeedle || stations.length !== 2
  ) {
    throw new Error("The resource system requires a voltage reserve, two potentiometers, pressure gauge, and two motors.");
  }

  const LEVELS = {
    1: {
      badge: "LEVEL 1",
      title: "Basin Stabilization",
      location: "Upper Geyser Basin",
      instruction: "Adjust the potentiometer and motor voltage split to balance Circulation Pump (01) and Vent Regulator (02). Stop both motors to recharge reserve.",
      winText: "Keep pressure in Safe for 15s",
      loseText: "Pressure reaches 10 bar or Reserve hits 0%",
      targetHold: 15,
      startPressure: 2.4,
      startReserve: 100,
      surgeRate: 0,
      eruptionPeriod: 14,
      eruptionDuration: 3.5,
      eruptionBoost: 0.45
    },
    2: {
      badge: "LEVEL 2",
      title: "Caldera Deep Surge",
      location: "Caldera Deep Basin",
      instruction: "Geothermal fissures are driving pressure upward! Prioritize Vent Regulator (02) to bleed pressure while keeping reserve above 0%.",
      winText: "Keep pressure in Safe for 20s",
      loseText: "Pressure reaches 10 bar or Reserve hits 0%",
      targetHold: 20,
      startPressure: 4.5,
      startReserve: 85,
      surgeRate: 0.32,
      eruptionPeriod: 10,
      eruptionDuration: 4.0,
      eruptionBoost: 0.75
    }
  };

  let voltageReserve = LEVELS[1].startReserve;
  let steamPressure = LEVELS[1].startPressure;
  let safeHoldTime = 0;
  let eruptionCycleTime = 0;
  let eruptionCount = 0;
  let score = 0;
  let levelState = "playing";
  const motors = stations.map((station, index) => {
    const voltageOutput = station.querySelector("[data-station-voltage]");
    const rpmReadout = station.querySelector("[data-rpm]");
    const dialReadout = station.querySelector("[data-rpm-dial]");
    const stateReadout = station.querySelector("[data-running-state]");
    const toggleButton = station.querySelector("[data-motor-toggle]");
    const twinSplitInput = station.querySelector("[data-twin-split]");
    const twinSplitValue = station.querySelector("[data-twin-split-value]");
    const voltageAOut = station.querySelector("[data-voltage-a]");
    const voltageBOut = station.querySelector("[data-voltage-b]");
    const rpmAOut = station.querySelector("[data-rpm-a]");
    const rpmBOut = station.querySelector("[data-rpm-b]");

    if (!voltageOutput || !rpmReadout || !dialReadout || !stateReadout || !toggleButton) {
      throw new Error("A motor station is missing one or more required controls.");
    }

    return {
      station,
      index,
      voltageOutput,
      rpmReadout,
      dialReadout,
      stateReadout,
      toggleButton,
      twinSplitInput,
      twinSplitValue,
      voltageAOut,
      voltageBOut,
      rpmAOut,
      rpmBOut
    };
  });

  function updatePressureGauge(pressure) {
    const level = pressure < 4 ? "safe" : pressure < 7 ? "warning" : "critical";
    const angle = -90 + pressure / 10 * 180;
    const formattedPressure = pressure.toFixed(1);

    pressureReadout.value = formattedPressure;
    pressureState.textContent = level.toUpperCase();
    pressureGauge.dataset.level = level;
    pressureGauge.setAttribute("aria-valuenow", formattedPressure);
    pressureGauge.setAttribute("aria-valuetext", `${formattedPressure} bar, ${level}`);
    pressureNeedle.setAttribute("transform", `rotate(${angle} 110 108)`);
  }

  function updateLevelHud() {
    const target = LEVELS[activeLevelNumber].targetHold;
    if (levelTimer) {
      levelTimer.value = `${safeHoldTime.toFixed(1)} / ${target.toFixed(1)} s`;
    }
    if (levelProgress) {
      levelProgress.style.width = `${Math.min(100, (safeHoldTime / target) * 100)}%`;
    }
  }

  function applyLevelMetadata() {
    const cfg = LEVELS[activeLevelNumber];
    if (levelBadge) levelBadge.textContent = cfg.badge;
    if (levelTitle) levelTitle.textContent = cfg.title;
    if (levelInstruction) levelInstruction.textContent = cfg.instruction;
    if (levelWinText) levelWinText.textContent = cfg.winText;
    if (levelLoseText) levelLoseText.textContent = cfg.loseText;
    if (sceneLocation) sceneLocation.textContent = cfg.location;
    levelSelectButtons.forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.levelSelect) === activeLevelNumber);
    });
  }

  function endLevel(outcome, message) {
    levelState = outcome;
    if (!levelModal) return;
    levelModal.dataset.outcome = outcome;
    const isFinalVictory = outcome === "won" && activeLevelNumber === 2;
    if (levelModalEyebrow) {
      levelModalEyebrow.textContent = isFinalVictory
        ? "ALL LEVELS COMPLETE"
        : outcome === "won"
          ? `LEVEL ${activeLevelNumber} COMPLETE`
          : `LEVEL ${activeLevelNumber} FAILED`;
    }
    if (levelModalTitle) {
      levelModalTitle.textContent = isFinalVictory
        ? "Final Victory!"
        : outcome === "won"
          ? "Basin Stabilized"
          : "System Failure";
    }
    if (levelModalMessage) {
      levelModalMessage.textContent = isFinalVictory
        ? `You stabilized both geothermal basins! Final Score: ${Math.floor(score)}`
        : message;
    }
    if (levelRestartButton) {
      levelRestartButton.textContent = isFinalVictory
        ? "Restart Campaign (Level 1)"
        : outcome === "won"
          ? "Play Again"
          : `Retry Level ${activeLevelNumber}`;
    }
    if (levelNextButton) {
      levelNextButton.hidden = !(outcome === "won" && activeLevelNumber === 1);
    }
    levelModal.hidden = false;
  }

  function startLevel(levelNumber) {
    activeLevelNumber = levelNumber;
    const cfg = LEVELS[activeLevelNumber];
    voltageReserve = cfg.startReserve;
    steamPressure = cfg.startPressure;
    safeHoldTime = 0;
    eruptionCycleTime = 0;
    eruptionCount = 0;
    score = 0;
    isErupting = false;
    blockedStationIndex = -1;
    maintenanceProbe.xRatio = 0.35;
    maintenanceProbe.hitTimer = 0;
    levelState = "playing";
    potentiometers.forEach(({ input }) => {
      input.value = "29";
    });
    motors.forEach(({ toggleButton, twinSplitInput }) => {
      toggleButton.setAttribute("aria-pressed", "true");
      if (twinSplitInput) twinSplitInput.value = "50";
    });
    if (scoreReadout) scoreReadout.textContent = "0";
    if (warningBanner) warningBanner.hidden = true;
    if (levelModal) {
      levelModal.hidden = true;
      delete levelModal.dataset.outcome;
    }
    applyLevelMetadata();
    updateLevelHud();
    updatePowerBus(0);
  }

  function restartLevel() {
    if (levelState === "won" && activeLevelNumber === 2) {
      startLevel(1);
    } else {
      startLevel(activeLevelNumber);
    }
  }

  function updatePowerBus(deltaTime = 0) {
    if (levelState !== "playing") {
      return;
    }

    if (deltaTime > 0) {
      const activeLoad = motors.reduce((load, motor) => {
        const isRunning = motor.toggleButton.getAttribute("aria-pressed") === "true";
        const potPercent = Number(potentiometers[motor.index].input.value);
        const motorVoltageBefore = (12 * potPercent / 100) * voltageReserve / 100;
        return load + (isRunning ? motorVoltageBefore / 12 : 0);
      }, 0);

      voltageReserve = activeLoad > 0
        ? Math.max(0, voltageReserve - activeLoad * 0.8 * deltaTime)
        : Math.min(100, voltageReserve + 4 * deltaTime);
    }

    const reservePercent = Math.round(voltageReserve);
    reserveReadout.value = String(reservePercent);
    reserveMeter.setAttribute("aria-valuenow", String(reservePercent));
    reserveMeter.setAttribute("aria-valuetext", `${reservePercent} percent`);
    reserveMeter.dataset.level = voltageReserve < 15 ? "critical" : voltageReserve < 35 ? "warning" : "safe";
    reserveFill.style.width = `${voltageReserve}%`;

    const activeMotorVoltages = [];
    let distributionPenaltyRate = 0;
    motors.forEach(({
      station, index, voltageOutput, rpmReadout, dialReadout, stateReadout, toggleButton,
      twinSplitInput, twinSplitValue, voltageAOut, voltageBOut, rpmAOut, rpmBOut
    }) => {
      const pot = potentiometers[index];
      const outputPercent = Number(pot.input.value);
      const requestedVoltage = 12 * outputPercent / 100;
      const motorVoltage = requestedVoltage * voltageReserve / 100;
      const motorPower = motorVoltage / 12 * 100;
      const isRunning = toggleButton.getAttribute("aria-pressed") === "true";
      activeMotorVoltages[index] = isRunning ? motorVoltage : 0;
      const rpm = isRunning ? Math.round(motorPower / 100 * 3000) : 0;
      const formattedRpm = rpm.toLocaleString();

      const shareA = twinSplitInput ? Number(twinSplitInput.value) : 50;
      const shareB = 100 - shareA;
      const imbalance = Math.abs(shareA - 50) / 50;
      const isImbalanced = isRunning && motorVoltage > 0 && imbalance > 0.2;
      if (isImbalanced) {
        distributionPenaltyRate += imbalance * (motorVoltage / 12) * 0.6;
      }
      station.classList.toggle("is-imbalanced", isImbalanced);
      const voltageA = motorVoltage * shareA / 100;
      const voltageB = motorVoltage * shareB / 100;
      const rpmA = isRunning ? Math.round((voltageA / 12) * 3000) : 0;
      const rpmB = isRunning ? Math.round((voltageB / 12) * 3000) : 0;

      if (twinSplitValue) twinSplitValue.value = `${shareA}% / ${shareB}%`;
      if (voltageAOut) voltageAOut.value = `${voltageA.toFixed(2)} V`;
      if (voltageBOut) voltageBOut.value = `${voltageB.toFixed(2)} V`;
      if (rpmAOut) rpmAOut.value = rpmA.toLocaleString();
      if (rpmBOut) rpmBOut.value = rpmB.toLocaleString();

      pot.readout.value = `${motorVoltage.toFixed(2)} V`;
      pot.input.setAttribute("aria-valuetext", `${outputPercent} percent setting, ${motorVoltage.toFixed(2)} volts`);
      pot.unit.style.setProperty("--motor-power", `${outputPercent}%`);

      const isBlocked = isErupting && index === blockedStationIndex;
      toggleButton.disabled = isBlocked;
      if (twinSplitInput) twinSplitInput.disabled = isBlocked;
      station.classList.toggle("is-blocked", isBlocked);

      voltageOutput.value = `${motorVoltage.toFixed(2)} V`;
      rpmReadout.value = formattedRpm;
      dialReadout.textContent = formattedRpm;
      stateReadout.textContent = isBlocked ? "BLOCKED" : !isRunning ? "STOPPED" : motorVoltage > 0 ? "ONLINE" : "NO POWER";
      stateReadout.classList.toggle("is-stopped", isBlocked || !isRunning || motorVoltage === 0);
      toggleButton.textContent = isRunning ? "Stop motor" : "Start motor";
      toggleButton.setAttribute("aria-pressed", String(isRunning));
      station.style.setProperty("--motor-power", `${motorPower}%`);
      station.style.setProperty("--motor-output", `${isRunning ? motorPower : 0}%`);
    });

    if (deltaTime > 0) {
      const cfg = LEVELS[activeLevelNumber];
      const wasErupting = isErupting;
      eruptionCycleTime = (eruptionCycleTime + deltaTime) % cfg.eruptionPeriod;
      const calmDuration = cfg.eruptionPeriod - cfg.eruptionDuration;
      isErupting = eruptionCycleTime >= calmDuration;
      if (isErupting && !wasErupting) {
        blockedStationIndex = eruptionCount % 2;
        eruptionCount += 1;
      } else if (!isErupting) {
        blockedStationIndex = -1;
      }
      const eruptionRate = isErupting ? cfg.eruptionBoost : 0;

      if (eruptionStatus && eruptionReadout) {
        eruptionStatus.classList.toggle("is-erupting", isErupting);
        if (isErupting) {
          const remaining = (cfg.eruptionPeriod - eruptionCycleTime).toFixed(1);
          eruptionReadout.textContent = `ERUPTING! (${remaining}s)`;
        } else {
          const untilNext = (calmDuration - eruptionCycleTime).toFixed(1);
          eruptionReadout.textContent = `Calm (${untilNext}s)`;
        }
      }

      const pumpPressureRate = (activeMotorVoltages[0] - activeMotorVoltages[1]) / 12 * 0.8;
      const naturalPressureRecovery = (2.4 - steamPressure) * 0.03;
      steamPressure = Math.max(
        0,
        Math.min(
          10,
          steamPressure + (pumpPressureRate + naturalPressureRecovery + cfg.surgeRate + eruptionRate + distributionPenaltyRate) * deltaTime
        )
      );

      if (steamPressure < 4) {
        safeHoldTime = Math.min(cfg.targetHold, safeHoldTime + deltaTime);
        score += (activeLevelNumber === 2 ? 20 : 10) * deltaTime;
      } else {
        safeHoldTime = 0;
      }
      if (scoreReadout) {
        scoreReadout.textContent = String(Math.floor(score));
      }
      if (warningBanner && warningText) {
        const hasImbalance = motors.some((m) => m.station.classList.contains("is-imbalanced"));
        let msg = "";
        if (steamPressure >= 7) {
          msg = "CRITICAL: Chamber pressure nearing blowout!";
        } else if (voltageReserve < 20) {
          msg = "LOW RESERVE: 12 V DC reserve below 20%!";
        } else if (isErupting) {
          msg = `WARNING: Eruption active — Station 0${blockedStationIndex + 1} route blocked!`;
        } else if (hasImbalance) {
          msg = "WARNING: Twin voltage distribution imbalanced!";
        }
        warningBanner.hidden = !msg;
        if (msg) warningText.textContent = msg;
      }
      updateLevelHud();

      if (steamPressure >= 10) {
        endLevel("lost", "Overpressure blowout! Chamber pressure reached 10.0 bar.");
      } else if (voltageReserve <= 0) {
        endLevel("lost", "Power blackout! 12 V DC reserve reached 0%.");
      } else if (safeHoldTime >= cfg.targetHold) {
        endLevel("won", `Chamber pressure held in the Safe zone for ${cfg.targetHold.toFixed(1)} seconds.`);
      }
    }

    updatePressureGauge(steamPressure);
  }

  if (levelRestartButton) {
    levelRestartButton.addEventListener("click", restartLevel);
  }
  if (levelNextButton) {
    levelNextButton.addEventListener("click", () => startLevel(2));
  }
  levelSelectButtons.forEach((btn) => {
    btn.addEventListener("click", () => startLevel(Number(btn.dataset.levelSelect)));
  });
  applyLevelMetadata();

  potentiometers.forEach(({ input, unit }) => {
    input.addEventListener("input", () => updatePowerBus());
    unit.addEventListener("wheel", (event) => {
      event.preventDefault();
      const step = event.shiftKey ? 12 : 4;
      const delta = event.deltaY < 0 ? step : -step;
      input.value = String(Math.max(0, Math.min(100, Number(input.value) + delta)));
      updatePowerBus();
    }, { passive: false });
    unit.addEventListener("dblclick", () => {
      input.value = "50";
      updatePowerBus();
    });
  });

  window.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLInputElement && event.target.type === "range") {
      return;
    }
    const step = event.shiftKey ? 15 : 5;
    const key = event.key.toLowerCase();
    if (key === "q" || key === "a") {
      const pot = potentiometers[0].input;
      pot.value = String(Math.max(0, Math.min(100, Number(pot.value) + (key === "q" ? step : -step))));
      updatePowerBus();
    } else if (key === "e" || key === "d") {
      const pot = potentiometers[1].input;
      pot.value = String(Math.max(0, Math.min(100, Number(pot.value) + (key === "e" ? step : -step))));
      updatePowerBus();
    } else if (key === "1" || key === "2") {
      const motor = motors[Number(key) - 1];
      if (motor && !motor.toggleButton.disabled) {
        motor.toggleButton.click();
      }
    }
  });
  motors.forEach(({ toggleButton, twinSplitInput }) => {
    if (twinSplitInput) {
      twinSplitInput.addEventListener("input", () => updatePowerBus());
    }
    toggleButton.addEventListener("click", () => {
      const isRunning = toggleButton.getAttribute("aria-pressed") === "true";
      toggleButton.setAttribute("aria-pressed", String(!isRunning));
      updatePowerBus();
    });
  });
  updatePowerBus();
  powerSystemUpdate = updatePowerBus;
}

setupPowerBus();
const resizeObserver = new ResizeObserver(resizeCanvas);
resizeObserver.observe(canvas);
window.requestAnimationFrame(gameLoop);
