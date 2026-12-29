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
  drawGeyser();
  drawPool();
  drawForeground();
}

function drawSky() {
  const sky = context.createLinearGradient(0, 0, 0, height * 0.72);
  sky.addColorStop(0, "#375e70");
  sky.addColorStop(0.52, "#82a49b");
  sky.addColorStop(1, "#e1b580");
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
  const pulse = (Math.sin(elapsedTime * 1.3) + 1) / 2;
  const plumeHeight = height * (0.18 + pulse * 0.075);
  const plumeWidth = width * 0.065;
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
  const powerInput = document.querySelector("[data-shared-power]");
  const powerReadout = document.querySelector("#shared-power-value");
  const reserveMeter = document.querySelector("[data-voltage-reserve-meter]");
  const reserveReadout = reserveMeter && reserveMeter.querySelector("[data-voltage-reserve]");
  const reserveFill = reserveMeter && reserveMeter.querySelector("[data-voltage-reserve-fill]");
  const balanceInput = document.querySelector("[data-voltage-balance]");
  const balanceReadout = document.querySelector("#voltage-balance-value");
  const powerFeed = document.querySelector(".power-feed");
  const pressureGauge = document.querySelector("[data-pressure-gauge]");
  const pressureReadout = pressureGauge && pressureGauge.querySelector("[data-pressure-value]");
  const pressureState = pressureGauge && pressureGauge.querySelector("[data-pressure-state]");
  const pressureNeedle = pressureGauge && pressureGauge.querySelector("[data-pressure-needle]");
  const stations = [...document.querySelectorAll("[data-station]")];
  const levelTimer = document.querySelector("[data-level-timer]");
  const levelProgress = document.querySelector("[data-level-progress]");
  const levelModal = document.querySelector("[data-level-modal]");
  const levelModalEyebrow = document.querySelector("[data-level-modal-eyebrow]");
  const levelModalTitle = document.querySelector("[data-level-modal-title]");
  const levelModalMessage = document.querySelector("[data-level-modal-message]");
  const levelRestartButton = document.querySelector("[data-level-restart]");

  if (
    !powerInput || !powerReadout || !reserveMeter || !reserveReadout || !reserveFill ||
    !balanceInput || !balanceReadout || !powerFeed ||
    !pressureGauge || !pressureReadout || !pressureState || !pressureNeedle || stations.length !== 2
  ) {
    throw new Error("The resource system requires a voltage reserve, potentiometer, pressure gauge, and two motors.");
  }

  const SAFE_HOLD_TARGET = 15;
  let voltageReserve = 100;
  let steamPressure = 2.4;
  let safeHoldTime = 0;
  let levelState = "playing";
  const motors = stations.map((station, index) => {
    const voltageOutput = station.querySelector("[data-station-voltage]");
    const rpmReadout = station.querySelector("[data-rpm]");
    const dialReadout = station.querySelector("[data-rpm-dial]");
    const stateReadout = station.querySelector("[data-running-state]");
    const toggleButton = station.querySelector("[data-motor-toggle]");

    if (!voltageOutput || !rpmReadout || !dialReadout || !stateReadout || !toggleButton) {
      throw new Error("A motor station is missing one or more required controls.");
    }

    return { station, index, voltageOutput, rpmReadout, dialReadout, stateReadout, toggleButton };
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
    if (levelTimer) {
      levelTimer.value = `${safeHoldTime.toFixed(1)} / ${SAFE_HOLD_TARGET.toFixed(1)} s`;
    }
    if (levelProgress) {
      levelProgress.style.width = `${Math.min(100, (safeHoldTime / SAFE_HOLD_TARGET) * 100)}%`;
    }
  }

  function endLevel(outcome, message) {
    levelState = outcome;
    if (!levelModal) return;
    levelModal.dataset.outcome = outcome;
    if (levelModalEyebrow) {
      levelModalEyebrow.textContent = outcome === "won" ? "LEVEL 1 COMPLETE" : "LEVEL 1 FAILED";
    }
    if (levelModalTitle) {
      levelModalTitle.textContent = outcome === "won" ? "Basin Stabilized" : "System Failure";
    }
    if (levelModalMessage) {
      levelModalMessage.textContent = message;
    }
    if (levelRestartButton) {
      levelRestartButton.textContent = outcome === "won" ? "Play Again" : "Retry Level 1";
    }
    levelModal.hidden = false;
  }

  function restartLevel() {
    voltageReserve = 100;
    steamPressure = 2.4;
    safeHoldTime = 0;
    levelState = "playing";
    if (levelModal) {
      levelModal.hidden = true;
      delete levelModal.dataset.outcome;
    }
    updateLevelHud();
    updatePowerBus(0);
  }

  function updatePowerBus(deltaTime = 0) {
    if (levelState !== "playing") {
      return;
    }
    const outputPercent = Number(powerInput.value);
    const motorOneShare = Number(balanceInput.value);
    const motorTwoShare = 100 - motorOneShare;
    const requestedVoltage = 12 * outputPercent / 100;

    if (deltaTime > 0) {
      const voltageBeforeUpdate = requestedVoltage * voltageReserve / 100;
      const activeLoad = motors.reduce((load, motor) => {
        const isRunning = motor.toggleButton.getAttribute("aria-pressed") === "true";
        const share = motor.index === 0 ? motorOneShare : motorTwoShare;
        return load + (isRunning ? voltageBeforeUpdate * share / 100 / 12 : 0);
      }, 0);

      voltageReserve = activeLoad > 0
        ? Math.max(0, voltageReserve - activeLoad * 0.8 * deltaTime)
        : Math.min(100, voltageReserve + 4 * deltaTime);
    }

    const totalVoltage = requestedVoltage * voltageReserve / 100;
    const reservePercent = Math.round(voltageReserve);

    powerReadout.value = `${totalVoltage.toFixed(2)} V`;
    powerInput.setAttribute("aria-valuetext", `${outputPercent} percent setting, ${totalVoltage.toFixed(2)} volts available`);
    reserveReadout.value = String(reservePercent);
    reserveMeter.setAttribute("aria-valuenow", String(reservePercent));
    reserveMeter.setAttribute("aria-valuetext", `${reservePercent} percent`);
    reserveMeter.dataset.level = voltageReserve < 15 ? "critical" : voltageReserve < 35 ? "warning" : "safe";
    reserveFill.style.width = `${voltageReserve}%`;
    balanceReadout.value = `${motorOneShare}% / ${motorTwoShare}%`;
    balanceInput.setAttribute(
      "aria-valuetext",
      `${motorOneShare} percent to motor one, ${motorTwoShare} percent to motor two`
    );
    powerFeed.style.setProperty("--motor-power", `${outputPercent}%`);
    powerFeed.style.setProperty("--motor-one-share", `${motorOneShare}%`);

    const activeMotorVoltages = [];
    motors.forEach(({ station, index, voltageOutput, rpmReadout, dialReadout, stateReadout, toggleButton }) => {
      const share = index === 0 ? motorOneShare : motorTwoShare;
      const motorVoltage = totalVoltage * share / 100;
      const motorPower = motorVoltage / 12 * 100;
      const isRunning = toggleButton.getAttribute("aria-pressed") === "true";
      activeMotorVoltages[index] = isRunning ? motorVoltage : 0;
      const rpm = isRunning ? Math.round(motorPower / 100 * 3000) : 0;
      const formattedRpm = rpm.toLocaleString();

      voltageOutput.value = `${motorVoltage.toFixed(2)} V`;
      rpmReadout.value = formattedRpm;
      dialReadout.textContent = formattedRpm;
      stateReadout.textContent = !isRunning ? "STOPPED" : motorVoltage > 0 ? "ONLINE" : "NO POWER";
      stateReadout.classList.toggle("is-stopped", !isRunning || motorVoltage === 0);
      toggleButton.textContent = isRunning ? "Stop motor" : "Start motor";
      toggleButton.setAttribute("aria-pressed", String(isRunning));
      station.style.setProperty("--motor-power", `${motorPower}%`);
      station.style.setProperty("--motor-output", `${isRunning ? motorPower : 0}%`);
    });

    if (deltaTime > 0) {
      const pumpPressureRate = (activeMotorVoltages[0] - activeMotorVoltages[1]) / 12 * 0.8;
      const naturalPressureRecovery = (2.4 - steamPressure) * 0.03;
      steamPressure = Math.max(
        0,
        Math.min(10, steamPressure + (pumpPressureRate + naturalPressureRecovery) * deltaTime)
      );

      if (steamPressure < 4) {
        safeHoldTime = Math.min(SAFE_HOLD_TARGET, safeHoldTime + deltaTime);
      } else {
        safeHoldTime = 0;
      }
      updateLevelHud();

      if (steamPressure >= 10) {
        endLevel("lost", "Overpressure blowout! Chamber pressure reached 10.0 bar.");
      } else if (voltageReserve <= 0) {
        endLevel("lost", "Power blackout! 12 V DC reserve reached 0%.");
      } else if (safeHoldTime >= SAFE_HOLD_TARGET) {
        endLevel("won", "Chamber pressure held in the Safe zone for 15.0 seconds.");
      }
    }

    updatePressureGauge(steamPressure);
  }

  if (levelRestartButton) {
    levelRestartButton.addEventListener("click", restartLevel);
  }

  powerInput.addEventListener("input", updatePowerBus);
  balanceInput.addEventListener("input", updatePowerBus);
  motors.forEach(({ toggleButton }) => {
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
