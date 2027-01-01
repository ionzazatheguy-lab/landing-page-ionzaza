const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. CLIPS: load a video only when it is near the screen.
// Until it loads, the cover image shows.
const watcher = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    let video = target.querySelector("video");
    if (isIntersecting && !video) {
      video = document.createElement("video");
      video.muted = video.loop = video.playsInline = true;
      video.controls = calm;
      video.hidden = true;
      video.onloadeddata = () => (video.hidden = false);
      video.src = target.dataset.clip;
      target.append(video);
    }
    if (!video || calm) continue;
    if (isIntersecting) video.play().catch(() => {});
    else video.pause();
  }
}, { rootMargin: "200px" });
document.querySelectorAll("[data-clip]").forEach((el) => watcher.observe(el));

// 2. SPRAY PAINT: drag on the intro to paint it.
const wall = document.getElementById("wall");
const canvas = document.getElementById("paint");
const clean = document.getElementById("clean");
const ctx = canvas.getContext("2d");
const cans = ["#d8ff1f", "#5a1fd1", "#ff8fcf", "#0a12b0", "#ffffff"]; // spray colors
let can = 0;
let last = null;

function resize() {
  if (canvas.width === wall.clientWidth && canvas.height === wall.clientHeight) return;
  canvas.width = wall.clientWidth;
  canvas.height = wall.clientHeight;
  clean.hidden = true;
}

function puff(x, y) {
  for (let i = 0; i < 45; i++) {
    const angle = Math.random() * Math.PI * 2;
    const far = Math.random() * Math.random() * 42;
    const size = Math.random() * 2.2 + 0.4;
    ctx.fillRect(x + Math.cos(angle) * far, y + Math.sin(angle) * far, size, size);
  }
  if (Math.random() < 0.04) ctx.fillRect(x, y, 3, 30 + Math.random() * 90); // a drip
}

function spot(e) {
  const box = wall.getBoundingClientRect();
  return { x: e.clientX - box.left, y: e.clientY - box.top };
}

wall.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 || e.target.closest("a, button")) return;
  last = spot(e);
  ctx.fillStyle = cans[can++ % cans.length]; // new color for each stroke
  if (e.pointerType === "mouse") puff(last.x, last.y);
});
addEventListener("pointermove", (e) => {
  if (!last) return;
  const now = spot(e);
  const steps = Math.ceil(Math.hypot(now.x - last.x, now.y - last.y) / 7);
  for (let i = 1; i <= steps; i++) {
    puff(last.x + ((now.x - last.x) * i) / steps, last.y + ((now.y - last.y) * i) / steps);
  }
  last = now;
  clean.hidden = false;
});
addEventListener("pointerup", () => (last = null));
addEventListener("pointercancel", () => (last = null));
addEventListener("resize", resize);
clean.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  clean.hidden = true;
});
resize();
document.querySelector(".hint").hidden = false;
