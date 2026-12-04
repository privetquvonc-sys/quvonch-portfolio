const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const topbar = document.querySelector(".topbar");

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

const updateNav = () => topbar.classList.toggle("scrolled", window.scrollY > 24);
updateNav();
window.addEventListener("scroll", updateNav, { passive: true });

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((item) => revealObserver.observe(item));

const canvas = document.getElementById("orbCanvas");
const ctx = canvas.getContext("2d");
const art = canvas.parentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const points = [];
const latitudeSteps = 13;
const longitudeSteps = 28;
let width = 0;
let height = 0;
let pixelRatio = 1;
let frame = 0;
let visible = true;
let targetX = 0;
let targetY = 0;
let dragX = 0;
let dragY = 0;
let rotation = 0;
let tilt = -.14;
let pressed = false;
let pulse = 0;

for (let lat = 1; lat < latitudeSteps; lat += 1) {
  const latitude = Math.PI * (lat / latitudeSteps - .5);
  for (let lon = 0; lon < longitudeSteps; lon += 1) {
    const longitude = Math.PI * 2 * lon / longitudeSteps;
    points.push({
      x: Math.cos(latitude) * Math.cos(longitude),
      y: Math.sin(latitude),
      z: Math.cos(latitude) * Math.sin(longitude),
      lat,
      lon
    });
  }
}

function resizeCanvas() {
  const bounds = art.getBoundingClientRect();
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = bounds.width;
  height = bounds.height;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  draw();
}

function rotatePoint(point, angleY, angleX) {
  const x = point.x * Math.cos(angleY) - point.z * Math.sin(angleY);
  const z = point.x * Math.sin(angleY) + point.z * Math.cos(angleY);
  return {
    x,
    y: point.y * Math.cos(angleX) - z * Math.sin(angleX),
    z: point.y * Math.sin(angleX) + z * Math.cos(angleX)
  };
}

function draw() {
  ctx.clearRect(0, 0, width, height);
  if (!width || !height) return;

  const centerX = width * .5;
  const centerY = height * .5;
  const radius = Math.min(width * .36, height * .34, 235) * (1 + pulse * .025);
  const globeGlow = ctx.createRadialGradient(centerX - radius * .32, centerY - radius * .38, 2, centerX, centerY, radius * 1.38);
  globeGlow.addColorStop(0, "rgba(228, 185, 255, .96)");
  globeGlow.addColorStop(.2, "rgba(151, 110, 228, .95)");
  globeGlow.addColorStop(.55, "rgba(92, 83, 169, .93)");
  globeGlow.addColorStop(.82, "rgba(35, 57, 91, .92)");
  globeGlow.addColorStop(1, "rgba(22, 34, 54, .08)");
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * 1.02, 0, Math.PI * 2);
  ctx.fillStyle = globeGlow;
  ctx.fill();

  const projected = points.map((point) => {
    const rotated = rotatePoint(point, rotation + dragX, tilt + dragY);
    const perspective = 1 / (1.45 - rotated.z * .42);
    return {
      x: centerX + rotated.x * radius * perspective,
      y: centerY + rotated.y * radius * perspective,
      z: rotated.z,
      alpha: .12 + Math.max(0, rotated.z) * .68
    };
  });

  ctx.lineWidth = .65;
  ctx.strokeStyle = "rgba(229, 221, 255, .2)";
  ctx.beginPath();
  for (let lat = 1; lat < latitudeSteps; lat += 1) {
    for (let lon = 0; lon < longitudeSteps; lon += 1) {
      const index = (lat - 1) * longitudeSteps + lon;
      const nextLon = (lat - 1) * longitudeSteps + (lon + 1) % longitudeSteps;
      const here = projected[index];
      const across = projected[nextLon];
      if (here.z > -.4 && across.z > -.4) {
        ctx.moveTo(here.x, here.y);
        ctx.lineTo(across.x, across.y);
      }
      if (lat < latitudeSteps - 1) {
        const down = projected[lat * longitudeSteps + lon];
        if (here.z > -.25 && down.z > -.25) {
          ctx.moveTo(here.x, here.y);
          ctx.lineTo(down.x, down.y);
        }
      }
    }
  }
  ctx.stroke();

  projected.forEach((point, index) => {
    const sparkle = (Math.sin(index * 9.17 + rotation * 5) + 1) / 2;
    const size = point.z > 0 ? 1 + sparkle * 1.1 : .65;
    ctx.beginPath();
    ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
    ctx.fillStyle = point.z > 0 ? `rgba(228, 244, 255, ${point.alpha})` : "rgba(174, 158, 220, .2)";
    ctx.fill();
  });

  for (let i = 0; i < 7; i += 1) {
    const angle = rotation * .35 + i * Math.PI * 2 / 7;
    const orbitX = centerX + Math.cos(angle) * radius * 1.16;
    const orbitY = centerY + Math.sin(angle) * radius * .39;
    ctx.beginPath();
    ctx.arc(orbitX, orbitY, i % 3 === 0 ? 2 : 1.2, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 === 0 ? "#d7ff70" : "rgba(239,231,255,.76)";
    ctx.shadowColor = i % 3 === 0 ? "#d7ff70" : "#c5adff";
    ctx.shadowBlur = i % 3 === 0 ? 12 : 7;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

function animate() {
  if (!visible || document.hidden) {
    frame = 0;
    return;
  }
  if (!reduceMotion) {
    rotation += .0028;
    dragX += (targetX - dragX) * .035;
    dragY += (targetY - dragY) * .035;
    pulse *= .94;
  }
  draw();
  frame = requestAnimationFrame(animate);
}

function startAnimation() {
  if (!frame && visible && !document.hidden) {
    frame = requestAnimationFrame(animate);
  }
}

canvas.addEventListener("pointermove", (event) => {
  const bounds = canvas.getBoundingClientRect();
  targetX = ((event.clientX - bounds.left) / bounds.width - .5) * 1.2;
  targetY = ((event.clientY - bounds.top) / bounds.height - .5) * .65;
});
canvas.addEventListener("pointerleave", () => {
  targetX = 0;
  targetY = 0;
  pressed = false;
});
canvas.addEventListener("pointerdown", () => {
  pressed = true;
  pulse = 1;
});
canvas.addEventListener("pointerup", () => {
  if (pressed) pulse = 1;
  pressed = false;
});
window.addEventListener("resize", resizeCanvas, { passive: true });
document.addEventListener("visibilitychange", startAnimation);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) startAnimation();
  else if (frame) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
}, { threshold: 0 }).observe(art);
resizeCanvas();
startAnimation();
