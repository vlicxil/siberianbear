import { CONFIG } from "./config.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const SEGMENT_FILLS = ["#eaf2ec", "#dce8dd", "#f3eadb", "#cfe0d2", "#e7f0e9", "#d6e5da", "#efe3cf", "#c8dccd"];
const SPIN_TURNS = 5;
const SPIN_DURATION = 4200;

let wheel = null;
let rotation = 0;
let spinning = false;

// Угол 0 — верх колеса, положительное направление — по часовой стрелке.
function polar(cx, cy, radius, angle) {
  const rad = angle * Math.PI / 180;
  return { x: cx + radius * Math.sin(rad), y: cy - radius * Math.cos(rad) };
}

function rotationForIndex(index, count) {
  const segment = 360 / count;
  return -(index * segment + segment / 2);
}

export function buildRoulette(state, today) {
  wheel = document.querySelector("#roulette-wheel");
  if (!wheel) return;

  const count = CONFIG.roulette.length;
  const segment = 360 / count;
  const cx = 100;
  const cy = 100;
  const radius = 96;

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 200 200");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Колесо бонусов");

  for (let i = 0; i < count; i++) {
    const start = i * segment;
    const end = start + segment;
    const p0 = polar(cx, cy, radius, start);
    const p1 = polar(cx, cy, radius, end);

    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute(
      "d",
      `M ${cx} ${cy} L ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A ${radius} ${radius} 0 0 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} Z`
    );
    path.setAttribute("fill", SEGMENT_FILLS[i % SEGMENT_FILLS.length]);
    path.setAttribute("stroke", "#ffffff");
    path.setAttribute("stroke-width", "1.5");
    svg.append(path);

    const point = polar(cx, cy, 63, start + segment / 2);
    const text = document.createElementNS(SVG_NS, "text");
    text.setAttribute("x", point.x.toFixed(2));
    text.setAttribute("y", point.y.toFixed(2));
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("dominant-baseline", "central");
    text.setAttribute("fill", "#285b45");
    text.setAttribute("font-size", "12");
    text.setAttribute("font-weight", "800");
    text.setAttribute("font-family", "Manrope, sans-serif");
    text.textContent = CONFIG.roulette[i].label;
    svg.append(text);
  }

  wheel.replaceChildren(svg);

  const used = state.lastSpinDate === today;
  rotation = used ? rotationForIndex(state.lastSpinIndex ?? 0, count) : 0;
  wheel.style.transition = "none";
  wheel.style.transform = `rotate(${rotation}deg)`;
  void wheel.offsetWidth;
  wheel.style.transition = "";
}

export function isSpinning() {
  return spinning;
}

// Докручивает колесо до выбранного сегмента и резолвится после анимации.
export function spinTo(index) {
  if (!wheel || spinning) return Promise.resolve();

  const count = CONFIG.roulette.length;
  const segment = 360 / count;
  const mid = index * segment + segment / 2;
  const current = ((rotation % 360) + 360) % 360;
  const target = (360 - (mid % 360)) % 360;
  let delta = target - current;
  if (delta < 0) delta += 360;
  rotation += 360 * SPIN_TURNS + delta;

  const reduced = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;
  const duration = reduced ? 150 : SPIN_DURATION;

  spinning = true;
  wheel.style.transition = `transform ${duration}ms cubic-bezier(.12,.72,.16,1)`;
  wheel.style.transform = `rotate(${rotation}deg)`;

  return new Promise(resolve => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      spinning = false;
      wheel.removeEventListener("transitionend", onEnd);
      resolve();
    };
    const onEnd = event => {
      if (event.propertyName === "transform") done();
    };
    wheel.addEventListener("transitionend", onEnd);
    setTimeout(done, duration + 250);
  });
}
