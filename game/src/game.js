// Game flow for Aurora Sheet: turns, throws, the moving stone, sweeping, ends and the
// match. The AI is a small heuristic: it takes out a stone in the house when it can, and
// otherwise draws toward the button with some curl.

import { HOUSE, SHEET, STONE, MATCH } from './config.js';
import { createRng } from './rng.js';
import { makeStone, moveStones, speedOf, houseScore, distanceToButton } from './sheet.js';

const TAU = Math.PI * 2;

export function createGame(seed = 1) {
  return {
    screen: 'title',
    scores: { player: 0, ai: 0 },
    end: 1,
    ends: MATCH.ends,
    hammer: 'player',
    stones: [],
    stonesThisEnd: 0,
    stonesPerEnd: MATCH.stonesPerEnd * 2,
    turn: 'ai',
    phase: 'aim',
    moving: [],
    brush: [],
    sweeping: false,
    pointer: { x: 640, y: 200, inside: false },
    power: 0,
    curl: 0,
    message: '',
    submessage: '',
    lastScorePlayer: 0,
    lastScoreAi: 0,
    scoringTimer: 0,
    endTimer: 0,
    aiTimer: 0,
    time: 0,
    seed,
    rng: createRng(seed),
    stoneId: 0,
    shot: null,
  };
}

function startEnd(state) {
  state.stones = [];
  state.stonesThisEnd = 0;
  state.moving = [];
  state.brush = [];
  state.power = 0;
  state.curl = 0;
  state.phase = 'aim';
  state.turn = state.hammer === 'player' ? 'ai' : 'player';
  state.message = state.turn === 'player' ? 'Your stone' : 'AI stone';
  state.submessage = '';
  state.aiTimer = 0.8;
}

export function startMatch(state) {
  state.screen = 'play';
  state.scores = { player: 0, ai: 0 };
  state.end = 1;
  state.hammer = 'player';
  state.lastScorePlayer = 0;
  state.lastScoreAi = 0;
  startEnd(state);
}

function throwStone(state, angle, power, curl, team) {
  if (state.phase !== 'aim' || state.turn !== team) return false;
  const speed = Math.max(140, Math.min(STONE.maxSpeed, power * STONE.maxSpeed));
  const stone = makeStone({
    x: SHEET.hack.x,
    y: SHEET.hack.y - 26,
    angle,
    speed,
    curl,
    team,
    id: ++state.stoneId,
  });
  state.stones.push(stone);
  state.moving = [stone];
  state.stonesThisEnd += 1;
  state.phase = 'moving';
  state.power = 0;
  state.curl = 0;
  state.brush = [];
  state.message = '';
  state.submessage = '';
  return true;
}

function computeAim(state, input) {
  let target;
  if (input.pointer.inside) target = input.pointer;
  else target = { x: HOUSE.cx + (input.left() ? -110 : input.right() ? 110 : 0), y: HOUSE.cy };
  const angle = Math.atan2(target.y - SHEET.hack.y, target.x - SHEET.hack.x);
  return { angle, target };
}

function aiThrow(state) {
  const opponents = state.stones.filter((s) => s.team !== 'ai');
  const inHouse = opponents.filter((s) => distanceToButton(s) < HOUSE.radii[0]);
  const aiHammer = state.hammer === 'ai';
  // Take out the opponent's closest stone when we have hammer or a clear shot;
  // otherwise draw toward the button, biased to the side with fewer stones.
  if (inHouse.length > 0 && (aiHammer || state.rng.next() < 0.6)) {
    const t = inHouse.sort((a, b) => distanceToButton(a) - distanceToButton(b))[0];
    const target = { x: t.x, y: t.y };
    throwStone(state, Math.atan2(target.y - SHEET.hack.y, target.x - SHEET.hack.x), 0.95, state.rng.range(-0.5, 0.5), 'ai');
    return;
  }
  const left = opponents.filter((s) => s.x < HOUSE.cx).length;
  const bias = left > opponents.length / 2 ? -45 : 45;
  const target = { x: HOUSE.cx + state.rng.range(bias - 35, bias + 35), y: HOUSE.cy + state.rng.range(-55, 55) };
  throwStone(state, Math.atan2(target.y - SHEET.hack.y, target.x - SHEET.hack.x), 0.78 + state.rng.range(0, 0.15), state.rng.range(-0.6, 0.6), 'ai');
}

function nextTurn(state) {
  state.turn = state.turn === 'player' ? 'ai' : 'player';
  state.phase = 'aim';
  state.message = state.turn === 'player' ? 'Your stone' : 'AI stone';
  state.submessage = '';
  state.power = 0;
  state.curl = 0;
  state.moving = [];
  state.brush = [];
  state.aiTimer = 0.7;
}

function scoreEnd(state) {
  const p = houseScore(state.stones, 'player');
  const a = houseScore(state.stones, 'ai');
  state.lastScorePlayer = p;
  state.lastScoreAi = a;
  if (p > a) state.scores.player += p;
  else if (a > p) state.scores.ai += a;
  state.message = p > a ? `You score ${p}` : a > p ? `AI scores ${a}` : 'Blank end';
  state.submessage = `End ${state.end} complete`;
  state.phase = 'endOver';
  state.endTimer = 2.4;
}

export function updateGame(state, dt, input) {
  state.time += dt;

  if (state.screen === 'title') {
    if (input.takeActions() & 1) startMatch(state);
    return;
  }
  if (state.screen === 'over') {
    const actions = input.takeActions();
    if ((actions & 1) || input.keys.has('KeyR')) startMatch(state);
    return;
  }
  if (state.screen !== 'play') return;

  if (state.phase === 'aim') {
    if (state.turn === 'ai') {
      state.aiTimer -= dt;
      if (state.aiTimer <= 0) aiThrow(state);
      return;
    }
    if (input.charging()) state.power = Math.min(1, state.power + dt / 1.15);
    else state.power = Math.max(0, state.power - dt * 2.2);
    const targetCurl = input.left() ? -0.6 : input.right() ? 0.6 : 0;
    state.curl += (targetCurl - state.curl) * Math.min(1, dt * 12);
    state.aim = computeAim(state, input);
    const actions = input.takeActions();
    const release = input.takeRelease();
    if ((actions & 1) || release) throwStone(state, state.aim.angle, Math.max(state.power, 0.25), state.curl, 'player');
    return;
  }

  if (state.phase === 'moving') {
    const sweepingSet = new Set();
    if (input.sweeping()) {
      for (const s of state.moving) if (s.team === 'player') sweepingSet.add(s.id);
    }
    state.sweeping = sweepingSet.size > 0;
    if (state.sweeping && state.moving.length > 0) {
      const s = state.moving[0];
      state.brush.push({ x: s.x + 70, y: s.y + 70 });
      if (state.brush.length > 46) state.brush.shift();
    } else if (state.brush.length > 0) {
      state.brush.shift();
    }
    moveStones(state.stones, dt, sweepingSet);
    state.moving = state.stones.filter((s) => speedOf(s) > 6);
    if (state.moving.length === 0) {
      state.phase = 'scoring';
      state.scoringTimer = 1.1;
      state.message = state.stonesThisEnd >= state.stonesPerEnd ? 'End complete' : 'Stone played';
    }
    return;
  }

  if (state.phase === 'scoring') {
    state.scoringTimer -= dt;
    if (state.scoringTimer <= 0) {
      if (state.stonesThisEnd >= state.stonesPerEnd) scoreEnd(state);
      else nextTurn(state);
    }
    return;
  }

  if (state.phase === 'endOver') {
    state.endTimer -= dt;
    if (state.endTimer <= 0) {
      if (state.scores.player >= MATCH.target || state.scores.ai >= MATCH.target || state.end > state.ends) {
        state.screen = 'over';
        state.phase = 'over';
      } else {
        state.end += 1;
        state.hammer = state.hammer === 'player' ? 'ai' : 'player';
        startEnd(state);
      }
    }
  }
}

function placeHouseStones(state, spec) {
  let id = state.stoneId + 1;
  for (const s of spec) {
    state.stones.push(makeStone({ x: s.x, y: s.y, angle: 0, speed: 0, team: s.team, id: id++ }));
  }
  state.stoneId = id - 1;
}

// Deterministic setups for the screenshot modes: a mid-end with both teams and a brush
// trail, an end-over card, and the final score.
export function applyShotMode(state, mode, seed = 1) {
  state.seed = seed;
  state.rng = createRng(seed);
  state.shot = mode;
  if (mode === 'start') {
    state.screen = 'title';
    state.phase = 'aim';
    return;
  }
  state.screen = 'play';
  state.scores = { player: 0, ai: 0 };
  state.end = 1;
  state.hammer = 'player';
  state.stones = [];
  state.stonesThisEnd = 0;
  state.stonesPerEnd = 8;
  state.lastScorePlayer = 0;
  state.lastScoreAi = 0;
  state.power = 0;
  state.curl = 0;
  state.moving = [];
  state.brush = [];
  state.sweeping = false;

  if (mode === 'play') {
    placeHouseStones(state, [
      { x: 640, y: 196, team: 'player' },
      { x: 598, y: 222, team: 'player' },
      { x: 690, y: 168, team: 'player' },
      { x: 616, y: 146, team: 'ai' },
      { x: 706, y: 246, team: 'ai' },
    ]);
    state.stoneId = 5;
    const mover = makeStone({
      x: 742, y: 430, angle: Math.atan2(196 - 430, 640 - 742),
      speed: 560, curl: 0.4, team: 'player', id: ++state.stoneId,
    });
    state.stones.push(mover);
    state.moving = [mover];
    state.stonesThisEnd = 6;
    state.phase = 'moving';
    state.turn = 'player';
    state.sweeping = true;
    state.power = 0.62;
    state.curl = 0.4;
    state.brush = Array.from({ length: 16 }, (_, i) => ({ x: 742 + i * 20, y: 430 - i * 22 }));
    state.message = 'Sweeping to bend the path';
    state.submessage = 'Stone 6 of 8';
    state.pointer = { x: 640, y: 200, inside: true };
  } else if (mode === 'end') {
    placeHouseStones(state, [
      { x: 640, y: 196, team: 'player' },
      { x: 600, y: 214, team: 'player' },
      { x: 676, y: 178, team: 'player' },
      { x: 628, y: 160, team: 'ai' },
      { x: 700, y: 232, team: 'ai' },
      { x: 664, y: 240, team: 'ai' },
    ]);
    state.stoneId = 6;
    state.stonesThisEnd = 8;
    state.scores = { player: 2, ai: 1 };
    state.lastScorePlayer = 2;
    state.lastScoreAi = 1;
    state.phase = 'endOver';
    state.endTimer = 9999;
    state.message = 'You score 2';
    state.submessage = 'End 1 complete';
    state.turn = 'ai';
  } else if (mode === 'over') {
    placeHouseStones(state, [
      { x: 640, y: 196, team: 'player' },
      { x: 610, y: 210, team: 'player' },
      { x: 672, y: 182, team: 'player' },
      { x: 626, y: 166, team: 'ai' },
      { x: 694, y: 224, team: 'ai' },
    ]);
    state.stoneId = 5;
    state.stonesThisEnd = 8;
    state.scores = { player: 3, ai: 2 };
    state.phase = 'over';
    state.screen = 'over';
    state.message = 'Match over';
  }
}