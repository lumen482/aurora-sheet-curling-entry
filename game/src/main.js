// Bootstrap for Aurora Sheet: fixed 1280x720 canvas, input, the shot modes used for the
// dossier screenshots, and the render loop.

import { createGame, startMatch, updateGame, applyShotMode } from './game.js';
import { createInput } from './input.js';
import { render } from './render.js';

const canvas = document.getElementById('game');
canvas.width = 1280;
canvas.height = 720;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1);

const state = createGame(seed);
const input = createInput(window, canvas);

if (shot) applyShotMode(state, shot, seed);
else startMatch(state);

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (!shot) updateGame(state, dt, input);
  render(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);