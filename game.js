const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");

if (!context) {
  throw new Error("This browser could not create a 2D canvas context.");
}

let width = 0;
let height = 0;
let previousFrameTime = 0;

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
  // Update game state here.
  void deltaTime;
}

function render() {
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#14252c";
  context.fillRect(0, 0, width, height);

  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#edf4f2";
  context.font = "600 20px system-ui, sans-serif";
  context.fillText("Your game starts here", width / 2, height / 2 - 12);

  context.fillStyle = "#9eb4b6";
  context.font = "14px system-ui, sans-serif";
  context.fillText("The canvas and game loop are ready.", width / 2, height / 2 + 18);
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

const resizeObserver = new ResizeObserver(resizeCanvas);
resizeObserver.observe(canvas);
window.requestAnimationFrame(gameLoop);
