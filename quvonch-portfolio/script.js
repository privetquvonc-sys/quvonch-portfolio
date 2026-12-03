const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!open));
  menuButton.setAttribute("aria-label", open ? "Menyuni ochish" : "Menyuni yopish");
  navLinks.classList.toggle("is-open", !open);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navLinks.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Menyuni ochish");
  }
});

document.getElementById("year").textContent = new Date().getFullYear();

let gameState = "idle";
let clicks = 0;
let timeLeft = 10;
let best = Number(localStorage.getItem("quvonchBest") || 0);
let timer;

const clickCount = document.getElementById("clickCount");
const timeEl = document.getElementById("timeLeft");
const bestEl = document.getElementById("bestScore");
const gameBtn = document.getElementById("gameBtn");
const gameText = document.getElementById("gameBtnText");
const gameMsg = document.getElementById("gameMsg");
bestEl.textContent = best;

function startGame() {
  gameState = "playing";
  clicks = 0;
  timeLeft = 10;
  clickCount.textContent = "0";
  timeEl.textContent = "10";
  gameMsg.textContent = "Diqqat! Bosing.";
  gameText.textContent = "BOSING";
  timer = setInterval(() => {
    timeLeft -= 1;
    timeEl.textContent = timeLeft;
    if (timeLeft <= 0) endGame();
  }, 1000);
}

function endGame() {
  clearInterval(timer);
  gameState = "done";
  if (clicks > best) {
    best = clicks;
    localStorage.setItem("quvonchBest", String(best));
    bestEl.textContent = best;
    gameMsg.textContent = `Yangi rekord — ${clicks} bosish!`;
  } else {
    gameMsg.textContent = `${clicks} bosish. Rekord: ${best}`;
  }
  gameText.textContent = "Qayta boshlash";
}

gameBtn.addEventListener("click", () => {
  if (gameState === "idle") {
    startGame();
  } else if (gameState === "playing") {
    clicks += 1;
    clickCount.textContent = clicks;
    gameBtn.classList.add("clicked");
    setTimeout(() => gameBtn.classList.remove("clicked"), 90);
  } else {
    gameState = "idle";
    clicks = 0;
    timeLeft = 10;
    clickCount.textContent = "0";
    timeEl.textContent = "10";
    gameMsg.textContent = "";
    gameText.textContent = "Boshlash uchun bosing";
  }
});
