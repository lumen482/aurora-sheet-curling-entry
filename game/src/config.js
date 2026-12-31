// Tuning and colours for Aurora Sheet. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

// The sheet: ice from the top of the window to the bottom. The hack (player's delivery
// point) sits near the bottom; the house sits near the top.
export const SHEET = {
  left: 40,
  right: 1240,
  backLine: 44, // stones past this line are out of play
  hogLine: 430, // a stone must cross this line to count
  hack: { x: 640, y: 686 },
};

// The house: four rings around the button at the top of the sheet.
export const HOUSE = {
  cx: 640,
  cy: 196,
  radii: [118, 82, 46, 12], // 12-foot, 8-foot, 4-foot, button
};

export const STONE = {
  radius: 17,
  mass: 1,
  friction: 26, // px/s^2 of deceleration on the ice
  sweepFactor: 0.72, // sweeping reduces friction to this fraction
  curl: 15, // px/s^2 lateral acceleration at full curl
  maxSpeed: 980,
  minSpeed: 40,
};

export const SHOT = {
  maxPower: 1,
  powerTime: 1.15, // seconds to reach full power
  minPower: 0.18,
};

export const MATCH = {
  stonesPerEnd: 4, // per team
  ends: 3,
  target: 4, // match ends when a team reaches this
};

export const PALETTE = {
  iceTop: '#cfe3ef',
  iceBottom: '#a9c4d6',
  sheet: '#e8f1f6',
  line: '#7f97a8',
  hog: '#c9534a',
  back: '#7f97a8',
  ringOuter: 'rgba(120, 140, 155, 0.55)',
  ringMid: 'rgba(120, 140, 155, 0.45)',
  ringInner: 'rgba(120, 140, 155, 0.4)',
  button: 'rgba(120, 140, 155, 0.5)',
  red: '#c8443c',
  redDark: '#8f2f2a',
  blue: '#2f6fb3',
  blueDark: '#1f4b7d',
  stoneStroke: 'rgba(20, 30, 40, 0.35)',
  text: '#16212b',
  muted: '#41525f',
  panel: 'rgba(255, 255, 255, 0.82)',
  brush: 'rgba(255, 255, 255, 0.75)',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';