// Skip Maren, the Frost AI: reads the house before every stone.
// She draws when the house is empty or hers, takes out your shot
// stone when you sit on the button, and guards a lead late.
import { HOUSE, HACK, clamp } from './config.js';
import { scoreEnd } from './physics.js';

export function planShot(state, rand) {
  const mine = state.stones.filter(s => s.live && s.team === 1);
  const yours = state.stones.filter(s => s.live && s.team === 0)
    .sort((a, b) => Math.hypot(a.x - HOUSE.x, a.y - HOUSE.y) - Math.hypot(b.x - HOUSE.x, b.y - HOUSE.y));
  const standing = scoreEnd(state.stones);
  const late = state.thrown >= 12;
  let kind = 'draw', tx = HOUSE.x, ty = HOUSE.y + (rand() - 0.5) * 26;
  if (yours.length && Math.hypot(yours[0].x - HOUSE.x, yours[0].y - HOUSE.y) < 70 && standing.team === 0) {
    kind = 'takeout'; tx = yours[0].x; ty = yours[0].y;
  } else if (late && standing.team === 1 && standing.points >= 2 && mine.length) {
    kind = 'guard'; tx = HOUSE.x - 165; ty = HOUSE.y + (rand() - 0.5) * 40;
  } else if (yours.length && yours[0].x > HOUSE.x - 150 && yours[0].x < HOUSE.x - 60) {
    // Your guard is in the way: draw around it, wide side.
    ty = HOUSE.y + (yours[0].y > HOUSE.y ? -58 : 58);
  }
  const angle = Math.atan2(ty - HACK.y, tx - HACK.x);
  const base = { draw: 0.52, takeout: 0.88, guard: 0.40 }[kind];
  const weight = clamp(base + (rand() - 0.5) * 0.055, 0.2, 1);
  const spin = (rand() < 0.5 ? -1 : 1) * (kind === 'takeout' ? 0.35 : 0.8);
  return { kind, angle: angle + (rand() - 0.5) * 0.012, weight, spin };
}

export function commentary(state, last) {
  const standing = scoreEnd(state.stones);
  if (state.phase === 'over') return state.score[0] > state.score[1]
    ? 'Ember takes the hammer home. Maren applauds with her broom.'
    : 'Frost keeps the house. Maren is already chalking the rematch.';
  if (last && last.kind === 'takeout') return 'Takeout weight — the house just got louder.';
  if (standing.team === 0 && standing.points >= 2) return `Ember sits ${standing.points}. Maren is staring at the guard.`;
  if (standing.team === 1 && standing.points >= 2) return `Frost counts ${standing.points} for now. The hammer matters.`;
  if (state.hammer === 0) return 'You hold the hammer this end: last stone, last word.';
  return 'Maren holds the hammer. Steal the end if you can.';
}
