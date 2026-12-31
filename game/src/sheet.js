// Physics and scoring for one curling sheet.
//
// A stone is a disc with a velocity. It slides, decelerates by friction, bends sideways by
// its curl, and collides with other stones. Stones that stop before the hog line, or that
// leave the sheet, are removed. An end is scored by counting a team's stones that are closer
// to the button than every stone of the other team.

import { FIELD, HOUSE, SHEET, STONE } from './config.js';

const R = STONE.radius;

export function makeStone({ x, y, angle = 0, speed = 0, curl = 0, team = 'player', id = 0 }) {
  return {
    x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    curl, team, id, radius: R, sweeping: false,
  };
}

export function speedOf(s) { return Math.hypot(s.vx, s.vy); }

export function moveStones(stones, dt, sweeping) {
  // Integrate each stone, then resolve pair collisions, repeatedly so a heavy cluster
  // settles in one step instead of overlapping.
  for (let iter = 0; iter < 2; iter++) {
    for (const s of stones) {
      const sweepingNow = sweeping.has(s.id);
      const friction = STONE.friction * (sweepingNow ? STONE.sweepFactor : 1);
      const speed = speedOf(s);
      if (speed > 0.001) {
        const drop = Math.min(speed, friction * dt);
        s.vx *= (1 - drop / speed);
        s.vy *= (1 - drop / speed);
      }
      // Curl bends the path sideways; the effect is modest at rest and stronger while moving.
      if (speed > 1) {
        const nx = -s.vy / speed;
        const ny = s.vx / speed;
        const bend = STONE.curl * s.curl * Math.min(1, speed / 320) * dt;
        s.vx += nx * bend;
        s.vy += ny * bend;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.sweeping = sweepingNow;
    }
    resolveCollisions(stones);
  }
  // Remove stones that left the sheet or never crossed the hog line.
  for (let i = stones.length - 1; i >= 0; i--) {
    const s = stones[i];
    if (s.x < R - 1 || s.x > FIELD.width - R + 1 || s.y < R - 1 || s.y > FIELD.height - R + 1) {
      stones.splice(i, 1);
      continue;
    }
    if (speedOf(s) < 6 && s.y > SHEET.hogLine) stones.splice(i, 1);
  }
}

function resolveCollisions(stones) {
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      let dx = b.x - a.x, dy = b.y - a.y;
      let d2 = dx * dx + dy * dy;
      const min = a.radius + b.radius;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2);
      dx /= d; dy /= d;
      // Separate the overlap.
      const overlap = (min - d) / 2;
      a.x -= dx * overlap; a.y -= dy * overlap;
      b.x += dx * overlap; b.y += dy * overlap;
      // Equal masses: exchange the normal velocity components.
      const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
      const velAlongNormal = rvx * dx + rvy * dy;
      if (velAlongNormal > 0) continue;
      const impulse = -velAlongNormal; // equal masses, restitution 1
      a.vx -= impulse * dx; a.vy -= impulse * dy;
      b.vx += impulse * dx; b.vy += impulse * dy;
    }
  }
}

export function distanceToButton(s) {
  return Math.hypot(s.x - HOUSE.cx, s.y - HOUSE.cy);
}

export function houseScore(stones, team) {
  const mine = stones.filter((s) => s.team === team).map(distanceToButton).sort((a, b) => a - b);
  const theirs = stones.filter((s) => s.team !== team).map(distanceToButton).sort((a, b) => a - b);
  if (mine.length === 0) return 0;
  const bestMine = mine[0];
  if (theirs.length === 0 || bestMine < theirs[0]) {
    let n = 0;
    for (const d of mine) if (d < theirs[0]) n++; else break;
    return n;
  }
  return 0;
}

export function closestStones(stones) {
  return [...stones].sort((a, b) => distanceToButton(a) - distanceToButton(b)).slice(0, 4);
}

// Place a stone for a screenshot/setup mode: a draw to the button with a little curl.
export function drawStone(rng, team, id, opts = {}) {
  const target = opts.target ?? { x: HOUSE.cx + rng.range(-20, 20), y: HOUSE.cy + rng.range(-30, 30) };
  const start = { x: SHEET.hack.x + rng.range(-40, 40), y: SHEET.hack.y - 8 };
  const angle = Math.atan2(target.y - start.y, target.x - start.x);
  const speed = opts.speed ?? 720;
  return makeStone({ x: start.x, y: start.y, angle, speed, curl: opts.curl ?? rng.range(-1, 1), team, id });
}

// Place a stone for a takeout: a harder angle aimed at an existing stone.
export function takeoutStone(rng, team, id, target) {
  const start = { x: SHEET.hack.x + rng.range(-30, 30), y: SHEET.hack.y - 6 };
  const angle = Math.atan2(target.y - start.y, target.x - start.x);
  return makeStone({ x: start.x, y: start.y, angle, speed: 980, curl: rng.range(-0.4, 0.4), team, id });
}