// Stone physics: ice friction, curl that grows as the stone slows,
// sweeping that stretches the slide and bends the line, elastic hits.
import { SHEET, STONE_R, clamp } from './config.js';

export function stepStones(stones, dt, sweeping) {
  let moving = false;
  for (const s of stones) {
    if (!s.live) continue;
    const speed = Math.hypot(s.vx, s.vy);
    if (speed < 2.5) { s.vx = 0; s.vy = 0; s.spin = 0; continue; }
    moving = true;
    // Curl: lateral acceleration, strongest late in the slide.
    const curl = s.spin * clamp(46 - speed * 0.09, 6, 40);
    const px = -s.vy / speed, py = s.vx / speed;
    s.vx += px * curl * dt;
    s.vy += py * curl * dt;
    // Sweeping warms the ice: less friction, and the line bends
    // toward the sweep side instead of curling away.
    const friction = sweeping && s.sweepable ? 26 : 52;
    if (sweeping && s.sweepable) { s.vx -= px * curl * 0.55 * dt; s.vy -= py * curl * 0.55 * dt; }
    const ns = Math.max(0, speed - friction * dt);
    s.vx *= ns / speed; s.vy *= ns / speed;
    s.x += s.vx * dt; s.y += s.vy * dt;
    s.angle += s.spin * dt * 1.6;
    s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > 90) s.trail.shift();
    // Out of the sheet or through the back: stone is removed.
    if (s.x > SHEET.x + SHEET.w + 30 || s.y < SHEET.y - 6 || s.y > SHEET.y + SHEET.h + 6 || s.x < SHEET.x - 40) {
      s.live = false; s.out = true; s.vx = 0; s.vy = 0;
    }
  }
  // Stone-on-stone: equal masses, near-elastic, slight energy loss.
  for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
    const a = stones[i], b = stones[j];
    if (!a.live || !b.live) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = STONE_R * 2;
    if (d === 0 || d >= min) continue;
    const nx = dx / d, ny = dy / d, overlap = (min - d) / 2;
    a.x -= nx * overlap; a.y -= ny * overlap;
    b.x += nx * overlap; b.y += ny * overlap;
    const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (rel >= 0) continue;
    const impulse = -(1.92) * rel / 2;
    a.vx -= impulse * nx; a.vy -= impulse * ny;
    b.vx += impulse * nx; b.vy += impulse * ny;
    a.hit = b.hit = 1;
    if (Math.abs(rel) > 40) stones.clack = Math.min(1, Math.abs(rel) / 260);
  }
  return moving;
}

export function scoreEnd(stones) {
  // Only the team closest to the button scores, one per stone
  // nearer than the opponent's best, and only inside the house.
  const inHouse = stones.filter(s => s.live && Math.hypot(s.x - 1035, s.y - 365) <= 118 + STONE_R)
    .map(s => ({ team: s.team, d: Math.hypot(s.x - 1035, s.y - 365) }))
    .sort((a, b) => a.d - b.d);
  if (!inHouse.length) return { team: -1, points: 0, counting: [] };
  const winner = inHouse[0].team;
  const counting = [];
  for (const s of inHouse) { if (s.team !== winner) break; counting.push(s); }
  return { team: winner, points: counting.length, counting };
}
