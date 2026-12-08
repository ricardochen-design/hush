const root = document.documentElement;
const scenes = [...document.querySelectorAll(".scene")];
const $ = (selector) => document.querySelector(selector);

const noise = [
  "deadline", "emails", "what if", "should have", "tomorrow", "unread",
  "rent", "exam", "too late", "not enough", "replies", "overthinking",
  "pressure", "meeting", "behind", "notifications", "expectations", "again",
];
const hidden = ["you", "are", "okay"];

const pointer = { x: innerWidth / 2, y: innerHeight / 2, travel: 0, speed: 0, down: false };

let index = 0;
let progress = 0;
let found = 0;
let sceneStart = performance.now();
let visitStart = performance.now();

const rand = (min, max) => min + Math.random() * (max - min);
const clamp = (value) => Math.min(1, Math.max(0, value));

function scatter(parent, words, decorate) {
  parent.replaceChildren(...words.map((word) => {
    const span = document.createElement("span");
    const left = rand(4, 88);
    const top = rand(6, 88);
    span.textContent = word;
    span.style.setProperty("--l", `${left}%`);
    span.style.setProperty("--t", `${top}%`);
    decorate?.(span, left, top);
    return span;
  }));
}

const enter = {
  dark() {
    found = 0;
    const words = [...noise, ...hidden].sort(() => Math.random() - 0.5);
    scatter($(".field"), words, (span) => {
      if (hidden.includes(span.textContent)) span.className = "word";
    });
    $("[data-scene=dark] .hint").textContent = "something kind is hiding here";
  },
  end() {
    const seconds = Math.round((performance.now() - visitStart) / 1000);
    $(".time").textContent = `${seconds} seconds`;
  },
};

const behaviour = {
  still(dt, p) {
    const moving = pointer.speed > 0.4;
    root.style.setProperty("--blur", `${(1 - p) * 14 + Math.min(pointer.speed, 30) * 0.6}px`);
    return p + (moving ? -dt : dt / 3);
  },

  noise(dt, p) {
    return p + (pointer.down ? dt / 2.5 : -dt);
  },

  dark() {
    return found / hidden.length;
  },

  breath(dt, p, now) {
    const t = ((now - sceneStart) / 1000) * (Math.PI / 4);
    const growing = Math.sin(t) > 0;
    $(".lung").style.setProperty("--s", (1 - Math.cos(t)) / 2);
    return p + (pointer.down === growing ? dt / 16 : -dt / 24);
  },

  end(dt, p) {
    return pointer.down ? p + dt / 2 : 0;
  },
};

function go(next) {
  index = next % scenes.length;
  progress = 0;
  sceneStart = performance.now();
  if (index === 0) visitStart = sceneStart;

  const name = scenes[index].dataset.scene;
  scenes.forEach((scene, i) => scene.classList.toggle("on", i === index));
  document.body.classList.toggle("night", name === "dark" || name === "breath");
  enter[name]?.();
}

function frame(now) {
  const dt = Math.min((now - frame.last) / 1000, 0.1) || 0;
  frame.last = now;

  pointer.speed += (pointer.travel - pointer.speed) * 0.15;
  pointer.travel = 0;

  progress = clamp(behaviour[scenes[index].dataset.scene](dt, progress, now));
  root.style.setProperty("--p", progress);
  if (progress === 1) go(index + 1);

  requestAnimationFrame(frame);
}

function track({ clientX, clientY }) {
  pointer.travel += Math.hypot(clientX - pointer.x, clientY - pointer.y);
  pointer.x = clientX;
  pointer.y = clientY;
  root.style.setProperty("--x", `${clientX}px`);
  root.style.setProperty("--y", `${clientY}px`);
}

function hold(state) {
  pointer.down = state;
  document.body.classList.toggle("holding", state);
}

addEventListener("pointermove", track);
addEventListener("pointerdown", (event) => { track(event); hold(true); });
addEventListener("pointerup", () => hold(false));
addEventListener("pointercancel", () => hold(false));
addEventListener("keydown", (event) => event.code === "Space" && hold(true));
addEventListener("keyup", (event) => event.code === "Space" && hold(false));

$(".field").addEventListener("click", ({ target }) => {
  if (!target.matches(".word:not(.found)")) return;
  target.classList.add("found");
  found += 1;
  $("[data-scene=dark] .hint").textContent = `${found} of ${hidden.length}`;
});

scatter($(".swarm"), [...noise, ...noise], (span, left, top) => {
  span.style.setProperty("--d", `${rand(1.5, 4)}s`);
  span.style.setProperty("--dx", `${rand(-30, 30)}px`);
  span.style.setProperty("--dy", `${rand(-30, 30)}px`);
  span.style.setProperty("--fx", `${(left - 46) * 1.4}vw`);
  span.style.setProperty("--fy", `${(top - 47) * 1.4}vh`);
});

go(0);
requestAnimationFrame(frame);
