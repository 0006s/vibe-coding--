// Three states: idle → traveling → arrived
let state = "idle";
let travelTimeout = null;
let countdownInterval = null;
let remainingSeconds = 0;
const travelLog = [];

// DOM refs
const travelBtn = document.getElementById("travel-btn");
const secondsInput = document.getElementById("seconds-input");
const presetBtns = document.querySelectorAll(".preset-btn");
const countdownDisplay = document.getElementById("countdown-display");
const countdownNumber = document.getElementById("countdown-number");
const resultDisplay = document.getElementById("result-display");
const resultText = document.getElementById("result-text");
const logList = document.getElementById("log-list");
const clearLogBtn = document.getElementById("clear-log-btn");
const closeBtn = document.getElementById("close-btn");
const app = document.getElementById("app");

// Preset buttons
presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (state !== "idle") return;
    presetBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    secondsInput.value = btn.dataset.seconds;
  });
});

// Enter key to travel
secondsInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && state === "idle") startTravel();
});

// Travel button
travelBtn.addEventListener("click", startTravel);

// Close button
closeBtn.addEventListener("click", () => {
  window.close();
});

// Clear log
clearLogBtn.addEventListener("click", () => {
  travelLog.length = 0;
  renderLog();
});

function getSeconds() {
  const preset = document.querySelector(".preset-btn.active");
  if (preset) return parseInt(preset.dataset.seconds);
  const val = parseInt(secondsInput.value);
  if (!isNaN(val) && val > 0) return val;
  return null;
}

function startTravel() {
  const secs = getSeconds();
  if (secs === null) {
    resultText.textContent = "⚠ 请选择或输入有效秒数";
    showResult();
    setTimeout(hideResult, 2000);
    return;
  }

  state = "traveling";
  remainingSeconds = secs;
  travelBtn.disabled = true;
  travelBtn.textContent = "⏳ 时空穿梭中...";
  presetBtns.forEach((b) => b.classList.remove("active"));

  hideResult();
  updateCountdown(remainingSeconds);
  showCountdown();

  // Particle burst on start
  createParticleBurst();

  // Start travel: glitch effect
  app.classList.add("glitch");
  setTimeout(() => app.classList.remove("glitch"), 900);

  // Countdown
  countdownInterval = setInterval(() => {
    remainingSeconds--;
    updateCountdown(remainingSeconds);
    if (remainingSeconds <= 3 && remainingSeconds > 0) {
      app.classList.add("glitch");
      setTimeout(() => app.classList.remove("glitch"), 300);
    }
    if (remainingSeconds <= 0) {
      clearInterval(countdownInterval);
      countdownInterval = null;
      arrive(secs);
    }
  }, 1000);

  // Safety timeout (slightly longer)
  travelTimeout = setTimeout(() => {
    if (state === "traveling") {
      arrive(secs);
    }
  }, (secs + 2) * 1000);
}

function arrive(secs) {
  if (state !== "traveling") return;
  state = "arrived";

  if (travelTimeout) { clearTimeout(travelTimeout); travelTimeout = null; }
  if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }

  hideCountdown();

  const now = new Date();
  const timeStr = now.toLocaleString("zh-CN", { hour12: false });
  resultText.textContent = `✦ 穿越成功！你已抵达 ${secs} 秒后的未来 ✦\n${timeStr}`;

  app.classList.add("flash");
  setTimeout(() => app.classList.remove("flash"), 600);
  createParticleBurst();

  showResult();

  travelLog.unshift({
    seconds: secs,
    time: timeStr,
    timestamp: now.getTime(),
  });
  renderLog();

  setTimeout(() => {
    resetToIdle();
  }, 4000);
}

function resetToIdle() {
  state = "idle";
  travelBtn.disabled = false;
  travelBtn.textContent = "🚀 启动时空穿梭";
  hideCountdown();
  hideResult();
}

// Emergency return via ESC
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && state === "traveling") {
    if (travelTimeout) { clearTimeout(travelTimeout); travelTimeout = null; }
    if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
    resultText.textContent = "⏎ 紧急返回成功";
    showResult();
    setTimeout(() => resetToIdle(), 1500);
  }
});

// Display helpers
function showCountdown() {
  countdownDisplay.className = "countdown-visible";
}
function hideCountdown() {
  countdownDisplay.className = "countdown-hidden";
}
function updateCountdown(secs) {
  countdownNumber.textContent = String(secs).padStart(2, "0");
  if (secs <= 3) {
    countdownNumber.className = "led-flicker";
    countdownNumber.style.color = "var(--pink)";
    countdownNumber.style.textShadow = "var(--glow-pink)";
  } else {
    countdownNumber.className = "";
    countdownNumber.style.color = "";
    countdownNumber.style.textShadow = "";
  }
}
function showResult() {
  resultDisplay.className = "result-visible";
}
function hideResult() {
  resultDisplay.className = "result-hidden";
}

// Log rendering
function renderLog() {
  logList.innerHTML = travelLog
    .map(
      (entry) =>
        `<div class="log-entry">
          <span class="pink-highlight">[${entry.time}]</span>
          穿越 <span class="highlight">${entry.seconds} 秒</span> 抵达未来
        </div>`
    )
    .join("");
}

// Canvas particle effect
const canvas = document.getElementById("particle-canvas");
const ctx = canvas.getContext("2d");
let particles = [];
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

class Particle {
  constructor(x, y, color, burst = false) {
    this.x = x;
    this.y = y;
    this.size = burst ? Math.random() * 4 + 2 : Math.random() * 2 + 0.5;
    const angle = burst ? Math.random() * Math.PI * 2 : Math.random() * Math.PI * 2;
    const speed = burst ? Math.random() * 4 + 2 : Math.random() * 0.3 + 0.1;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.life = 1;
    this.decay = burst ? 0.01 + Math.random() * 0.02 : 0.002 + Math.random() * 0.003;
    this.color = color;
    this.burst = burst;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.02;
    this.life -= this.decay;
    this.size *= 0.995;
  }
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.shadowBlur = this.burst ? 15 : 5;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, Math.max(this.size, 0.1), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

const colors = ["#00f0ff", "#ff00ff", "#00ff88", "#ffaa00"];
function createParticleBurst() {
  for (let i = 0; i < 60; i++) {
    const color = colors[Math.floor(Math.random() * colors.length)];
    particles.push(new Particle(canvas.width / 2, canvas.height / 2, color, true));
  }
}

// Ambient particles
for (let i = 0; i < 40; i++) {
  particles.push(
    new Particle(
      Math.random() * canvas.width,
      Math.random() * canvas.height,
      colors[Math.floor(Math.random() * colors.length)],
      false
    )
  );
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].draw(ctx);
    if (particles[i].life <= 0 || particles[i].size < 0.1) {
      if (particles[i].burst) {
        particles.splice(i, 1);
      } else {
        particles[i] = new Particle(
          Math.random() * canvas.width,
          Math.random() * canvas.height,
          colors[Math.floor(Math.random() * colors.length)],
          false
        );
      }
    }
  }
  requestAnimationFrame(animate);
}
animate();
