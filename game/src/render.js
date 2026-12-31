// Drawing for Aurora Sheet. Everything is drawn in the fixed 1280x720 logical space; the
// canvas is that size and the CSS scales it to the window.

import { FIELD, HOUSE, SHEET, STONE, PALETTE, FONT } from './config.js';

const R = STONE.radius;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawIce(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, PALETTE.iceTop);
  g.addColorStop(1, PALETTE.iceBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Sheet borders and playing lines.
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 3;
  ctx.strokeRect(SHEET.left, 0, SHEET.right - SHEET.left, FIELD.height);
  ctx.beginPath();
  ctx.moveTo(SHEET.left, SHEET.hogLine);
  ctx.lineTo(SHEET.right, SHEET.hogLine);
  ctx.strokeStyle = PALETTE.hog;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(SHEET.left, SHEET.backLine);
  ctx.lineTo(SHEET.right, SHEET.backLine);
  ctx.strokeStyle = PALETTE.back;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Center line and the hack.
  ctx.strokeStyle = 'rgba(120, 140, 155, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(HOUSE.cx, SHEET.hogLine);
  ctx.lineTo(HOUSE.cx, FIELD.height);
  ctx.stroke();
  ctx.fillStyle = 'rgba(120, 140, 155, 0.8)';
  ctx.fillRect(SHEET.hack.x - 26, SHEET.hack.y - 10, 52, 20);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = `600 18px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('HACK', SHEET.hack.x, SHEET.hack.y - 22);
}

export function drawHouse(ctx) {
  ctx.save();
  for (let i = 0; i < HOUSE.radii.length; i++) {
    ctx.beginPath();
    ctx.arc(HOUSE.cx, HOUSE.cy, HOUSE.radii[i], 0, Math.PI * 2);
    ctx.strokeStyle = i === 0 ? 'rgba(90, 110, 125, 0.8)' : i === HOUSE.radii.length - 1 ? 'rgba(90, 110, 125, 0.75)' : 'rgba(90, 110, 125, 0.65)';
    ctx.lineWidth = i === 0 ? 6 : i === HOUSE.radii.length - 1 ? 4 : 3;
    ctx.stroke();
  }
  // A subtle frosty gradient inside the house.
  const g = ctx.createRadialGradient(HOUSE.cx, HOUSE.cy, 10, HOUSE.cx, HOUSE.cy, HOUSE.radii[0]);
  g.addColorStop(0, 'rgba(255,255,255,0.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(HOUSE.cx, HOUSE.cy, HOUSE.radii[0], 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawStone(ctx, s) {
  ctx.save();
  // Shadow.
  ctx.beginPath();
  ctx.arc(s.x + 3, s.y + 4, R, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 35, 45, 0.25)';
  ctx.fill();
  // Body.
  const grad = ctx.createRadialGradient(s.x - R * 0.35, s.y - R * 0.35, R * 0.2, s.x, s.y, R * 1.1);
  const base = s.team === 'player' ? PALETTE.red : PALETTE.blue;
  const dark = s.team === 'player' ? PALETTE.redDark : PALETTE.blueDark;
  grad.addColorStop(0, '#e8756d');
  grad.addColorStop(0.55, base);
  grad.addColorStop(1, dark);
  ctx.beginPath();
  ctx.arc(s.x, s.y, R, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = PALETTE.stoneStroke;
  ctx.stroke();
  // Specular highlight so the stone reads as a polished granite disc.
  ctx.beginPath();
  ctx.arc(s.x - R * 0.35, s.y - R * 0.4, R * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.fill();
  // Handle and ring.
  ctx.beginPath();
  ctx.arc(s.x, s.y, R * 0.45, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(s.x, s.y, R * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(30, 40, 50, 0.55)';
  ctx.fill();
  ctx.restore();
}

export function drawStones(ctx, stones) {
  for (const s of stones) drawStone(ctx, s);
}

export function drawBrush(ctx, state) {
  if (!state.brush || state.brush.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 1; i < state.brush.length; i++) {
    const a = state.brush[i - 1], b = state.brush[i];
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 22;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSweepingBroom(ctx, state) {
  if (!state.sweeping || state.screen !== 'play') return;
  const stone = state.stones.find((s) => s.sweeping) ?? state.moving?.[0];
  if (!stone) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(60, 45, 30, 0.9)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(stone.x + 120, stone.y + 120);
  ctx.lineTo(stone.x + 40, stone.y + 40);
  ctx.stroke();
  ctx.fillStyle = 'rgba(220, 210, 190, 0.95)';
  ctx.beginPath();
  ctx.ellipse(stone.x + 40, stone.y + 40, 34, 16, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, state) {
  ctx.save();
  ctx.globalAlpha = 0.88;
  roundRect(ctx, 18, 16, 470, 118, 14);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(40, 60, 80, 0.25)';
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 28px ${FONT}`;
  ctx.fillText(`YOU ${state.scores.player}  -  ${state.scores.ai} AI`, 40, 54);
  ctx.font = `600 18px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`END ${state.end} / ${state.ends}`, 40, 84);
  ctx.fillText(`HAMMER: ${state.hammer === 'player' ? 'YOU' : 'AI'}`, 40, 110);
  ctx.fillText(`STONES LEFT: ${Math.max(0, state.stonesPerEnd - state.stonesThisEnd)}`, 270, 110);
  ctx.restore();

  // Message / score flash.
  if (state.message) {
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, FIELD.width / 2 - 330, 150, 660, 64, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40, 60, 80, 0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 26px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(state.message, FIELD.width / 2, 192);
    ctx.restore();
  }
}

export function drawAim(ctx, state) {
  if (state.screen !== 'play' || state.phase !== 'aim' || state.turn !== 'player') return;
  const target = state.pointer ?? { x: HOUSE.cx, y: HOUSE.cy };
  const start = SHEET.hack;
  ctx.save();
  ctx.strokeStyle = 'rgba(30, 50, 70, 0.45)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(start.x, start.y - 18);
  ctx.lineTo(target.x, target.y);
  ctx.stroke();
  ctx.setLineDash([]);
  // Power arc.
  const power = state.power ?? 0;
  ctx.beginPath();
  ctx.arc(start.x, start.y - 18, 46 + power * 60, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * power);
  ctx.strokeStyle = 'rgba(190, 60, 50, 0.9)';
  ctx.lineWidth = 8;
  ctx.stroke();
  // Curl indicator.
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 16px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`CURL ${state.curl > 0.1 ? 'RIGHT' : state.curl < -0.1 ? 'LEFT' : 'STRAIGHT'}`, 24, FIELD.height - 34);
  ctx.restore();
}

export function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 14, 22, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 76px ${FONT}`;
  ctx.fillText('AURORA SHEET', FIELD.width / 2, 270);
  ctx.font = `600 26px ${FONT}`;
  ctx.fillStyle = '#bcd3e0';
  ctx.fillText('a curling match of ends, hammer and last stone', FIELD.width / 2, 318);
  // Mini house.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 4;
  for (const r of [120, 84, 48, 14]) {
    ctx.beginPath();
    ctx.arc(FIELD.width / 2, 470, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.arc(FIELD.width / 2, 470, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `600 24px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Click or press Space to start', FIELD.width / 2, 640);
  ctx.font = `500 20px ${FONT}`;
  ctx.fillStyle = '#bcd3e0';
  ctx.fillText('Mouse to aim  •  hold Space to charge  •  release to throw  •  A/D curl  •  Shift to sweep', FIELD.width / 2, 682);
  ctx.restore();
}

export function drawEndOver(ctx, state) {
  if (state.screen !== 'play' || state.phase !== 'endOver') return;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 14, 22, 0.15)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 54px ${FONT}`;
  ctx.fillText(`END ${state.end} COMPLETE`, FIELD.width / 2, 300);
  ctx.font = `700 38px ${FONT}`;
  ctx.fillStyle = state.lastScorePlayer > state.lastScoreAi ? '#ff8b82' : state.lastScoreAi > state.lastScorePlayer ? '#82b6ff' : '#ffffff';
  ctx.fillText(`YOU ${state.lastScorePlayer}  -  ${state.lastScoreAi} AI`, FIELD.width / 2, 360);
  ctx.font = `600 24px ${FONT}`;
  ctx.fillStyle = '#bcd3e0';
  ctx.fillText('Next end...', FIELD.width / 2, 420);
  ctx.restore();
}

export function drawOver(ctx, state) {
  if (state.screen !== 'over') return;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 14, 22, 0.15)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 64px ${FONT}`;
  ctx.fillText('MATCH OVER', FIELD.width / 2, 280);
  ctx.font = `700 44px ${FONT}`;
  const win = state.scores.player > state.scores.ai ? 'YOU WIN' : state.scores.ai > state.scores.player ? 'AI WINS' : 'DRAW';
  ctx.fillStyle = win === 'YOU WIN' ? '#ff8b82' : win === 'AI WINS' ? '#82b6ff' : '#ffffff';
  ctx.fillText(win, FIELD.width / 2, 350);
  ctx.font = `600 34px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`FINAL  YOU ${state.scores.player}  -  ${state.scores.ai} AI`, FIELD.width / 2, 410);
  ctx.font = `600 24px ${FONT}`;
  ctx.fillStyle = '#bcd3e0';
  ctx.fillText('Click or press R to play again', FIELD.width / 2, 500);
  ctx.restore();
}

export function render(ctx, state) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawIce(ctx);
  drawHouse(ctx);
  drawBrush(ctx, state);
  drawStones(ctx, state.stones);
  drawSweepingBroom(ctx, state);
  drawHud(ctx, state);
  drawAim(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.phase === 'endOver') drawEndOver(ctx, state);
  if (state.screen === 'over') drawOver(ctx, state);
}