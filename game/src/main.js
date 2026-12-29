// Hammer & House — game state and turn flow.
// 4 ends, 8 stones per team per end, hammer to the team that did
// not score (or kept it on a blank end). You are Ember; Skip Maren
// throws for Frost. Sweeping bends the line while a stone slides.
import { HACK, HOUSE, TEAMS, ENDS, STONES_PER_END, SHOTS, clamp } from './config.js';
import { stepStones, scoreEnd } from './physics.js';
import { planShot, commentary } from './ai.js';
import { draw } from './render.js';

const canvas = document.getElementById('ice');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed') || 7);
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

let state;
function freshMatch() {
  state = {
    end: 1, hammer: 0, turn: 1, thrown: 0, stones: [], score: [0, 0], ends: [],
    phase: 'aim', aim: 0, weight: SHOTS.draw.weight, spin: 1, shotKind: 'draw',
    charging: false, chargeDir: 1, sweeping: false, mouse: { x: HOUSE.x, y: HOUSE.y },
    banner: null, message: '', aiTimer: 0, muted: false, lastShot: null,
  };
  beginEnd();
}
function beginEnd() {
  state.stones = []; state.thrown = 0;
  state.turn = 1 - state.hammer; // hammer throws last
  state.phase = 'aim'; state.banner = null;
  state.message = commentary(state, null);
  if (state.turn === 1) state.aiTimer = 1.1;
}
function deliver(team, angle, weight, spin, kind) {
  const speed = 150 + weight * 430;
  state.stones.push({
    x: HACK.x, y: HACK.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    team, spin, angle: 0, live: true, out: false, trail: [], hit: 0, sweepable: true, sweeping: false,
  });
  state.thrown++;
  state.phase = 'slide';
  state.lastShot = { kind, team };
  state.message = team === 0 ? 'Sweep! Hold S or wiggle the mouse to bend it.' : 'Maren delivers…';
  tone(team === 0 ? 520 : 392, 0.08);
}
function endOfSlide() {
  const total = STONES_PER_END * 2;
  if (state.thrown >= total) return finishEnd();
  state.turn = 1 - state.turn;
  state.phase = 'aim';
  state.weight = SHOTS[state.shotKind].weight;
  state.message = commentary(state, state.lastShot);
  if (state.turn === 1) state.aiTimer = 1.0;
}
function finishEnd() {
  const result = scoreEnd(state.stones);
  const row = [0, 0];
  if (result.team >= 0) { row[result.team] = result.points; state.score[result.team] += result.points; }
  state.ends.push(row);
  if (result.team >= 0) state.hammer = 1 - result.team; // blank end: hammer stays
  if (state.end >= ENDS) {
    state.phase = 'over';
    state.banner = {
      title: state.score[0] > state.score[1] ? 'EMBER WINS' : state.score[0] < state.score[1] ? 'FROST WINS' : 'A DRAWN HOUSE',
      sub: `Final ${state.score[0]} – ${state.score[1]} over ${ENDS} ends · press R for the rematch`,
    };
    state.message = commentary(state, null);
    return;
  }
  state.banner = {
    title: result.team < 0 ? `End ${state.end}: blank` : `End ${state.end}: ${TEAMS[result.team].name} scores ${result.points}`,
    sub: `Ember ${state.score[0]} – ${state.score[1]} Frost · hammer to ${TEAMS[state.hammer].name} · click for end ${state.end + 1}`,
  };
  state.phase = 'between';
  state.end++;
}

// --- sound: tiny WebAudio clacks, no assets ---
let audio = null;
function tone(freq, dur) {
  if (state.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; o.type = 'triangle';
    g.gain.setValueAtTime(0.12, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}

// --- input ---
function toIce(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
}
let lastMouse = null, wiggle = 0;
canvas.addEventListener('mousemove', e => {
  const p = toIce(e);
  if (lastMouse) wiggle += Math.abs(p.x - lastMouse.x) + Math.abs(p.y - lastMouse.y);
  lastMouse = p; state.mouse = p;
  if (state.phase === 'aim' && state.turn === 0)
    state.aim = clamp(Math.atan2(p.y - HACK.y, p.x - HACK.x), -0.32, 0.32);
});
function press() {
  if (state.phase === 'between') { beginEnd(); return; }
  if (state.phase === 'over') { freshMatch(); return; }
  if (state.phase === 'aim' && state.turn === 0) { state.charging = true; state.weight = 0.12; }
}
function release() {
  if (state.charging && state.phase === 'aim' && state.turn === 0) {
    state.charging = false;
    deliver(0, state.aim, state.weight, state.spin, state.shotKind);
  }
}
canvas.addEventListener('mousedown', press);
window.addEventListener('mouseup', release);
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) press(); }
  if (e.key === 'q' || e.key === 'Q') state.spin = -1;
  if (e.key === 'e' || e.key === 'E') state.spin = 1;
  if (e.key === '1') setShot('draw');
  if (e.key === '2') setShot('takeout');
  if (e.key === '3') setShot('guard');
  if (e.key === 'r' || e.key === 'R') freshMatch();
  if (e.key === 'm' || e.key === 'M') state.muted = !state.muted;
});
window.addEventListener('keyup', e => {
  keys[e.key.toLowerCase()] = false;
  if (e.code === 'Space') release();
});
function setShot(kind) {
  state.shotKind = kind; state.weight = SHOTS[kind].weight;
  state.message = `${SHOTS[kind].label}: ${SHOTS[kind].note}. Aim, then hold to charge.`;
}

// --- screenshot presets: real states of this same game ---
function preset(shot) {
  freshMatch();
  const put = (x, y, team) => state.stones.push({ x, y, vx: 0, vy: 0, team, spin: 0, angle: x / 90, live: true, out: false, trail: [], hit: 0, sweepable: false, sweeping: false });
  if (shot === 'start') {
    state.turn = 0; state.aiTimer = 999;
    state.banner = { title: 'HAMMER & HOUSE', sub: '4 ends · 8 stones each · you hold the hammer — aim with the mouse' };
    state.message = 'Ember (you) vs Frost (Skip Maren)';
  } else if (shot === 'play') {
    put(HOUSE.x - 18, HOUSE.y - 24, 0); put(HOUSE.x + 44, HOUSE.y + 30, 1);
    put(HOUSE.x - 168, HOUSE.y + 12, 0); put(HOUSE.x - 60, HOUSE.y + 64, 1);
    put(HOUSE.x + 8, HOUSE.y + 58, 0);
    state.thrown = 5; state.turn = 0; state.score = [2, 1]; state.ends = [[2, 0], [0, 1]];
    state.end = 3; state.hammer = 0; state.aim = -0.02; state.weight = 0.62;
    state.message = 'End 3: Ember sits one. Draw around the guard, or take Maren out?';
    const slider = { x: 640, y: 352, vx: 210, vy: -14, team: 0, spin: 1, angle: 0.4, live: true, out: false, trail: [], hit: 0, sweepable: true, sweeping: true };
    for (let i = 0; i < 26; i++) slider.trail.push({ x: 430 + i * 8, y: 372 - i * 0.8 });
    state.stones.push(slider); state.phase = 'slide'; state.sweeping = true; state.frozen = true;
  } else if (shot === 'end') {
    put(HOUSE.x - 10, HOUSE.y - 8, 0); put(HOUSE.x + 30, HOUSE.y + 26, 0);
    put(HOUSE.x - 52, HOUSE.y + 40, 1); put(HOUSE.x + 72, HOUSE.y - 34, 1);
    put(HOUSE.x - 150, HOUSE.y - 6, 0);
    state.thrown = 16; state.score = [5, 3]; state.ends = [[2, 0], [0, 2], [1, 1], [2, 0]];
    state.end = 4; state.hammer = 1; state.phase = 'over';
    state.banner = { title: 'EMBER WINS', sub: 'Final 5 – 3 over 4 ends · press R for the rematch' };
    state.message = commentary(state, null);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (state.charging) {
    state.weight += state.chargeDir * dt * 0.75;
    if (state.weight > 1) { state.weight = 1; state.chargeDir = -1; }
    if (state.weight < 0.1) { state.weight = 0.1; state.chargeDir = 1; }
  }
  if (state.phase === 'aim' && state.turn === 1) {
    state.aiTimer -= dt;
    if (state.aiTimer <= 0) {
      const plan = planShot(state, rand);
      deliver(1, plan.angle, plan.weight, plan.spin, plan.kind);
    }
  }
  if (state.phase === 'slide' && !state.frozen) {
    wiggle *= 0.82;
    state.sweeping = !!(keys['s'] || wiggle > 26);
    const active = state.stones[state.stones.length - 1];
    if (active) active.sweeping = state.sweeping && active.sweepable;
    const moving = stepStones(state.stones, dt, state.sweeping);
    if (state.stones.clack) { tone(180 + state.stones.clack * 500, 0.07); state.stones.clack = 0; }
    for (const s of state.stones) if (s.hit > 0) s.hit = Math.max(0, s.hit - dt * 2.4);
    if (!moving) endOfSlide();
  }
  draw(ctx, state, now);
  requestAnimationFrame(frame);
}

const shot = params.get('shot');
if (shot) preset(shot); else freshMatch();
requestAnimationFrame(frame);
