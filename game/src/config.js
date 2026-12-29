// Hammer & House: sheet geometry and match shape, in one place.
export const W = 1280, H = 720;
export const SHEET = { x: 70, y: 150, w: 1140, h: 430 };
export const HOUSE = { x: 1035, y: 365, r: [118, 82, 46, 16] }; // 12ft, 8ft, 4ft, button
export const HACK = { x: 185, y: 365 };
export const STONE_R = 17;
export const ENDS = 4;              // a short campaign, not one throw
export const STONES_PER_END = 8;    // per team, alternating
export const TEAMS = [
  { id: 'ember', name: 'Ember', skip: 'You', color: '#c63b2a', dark: '#7e2115', light: '#ff9a7a' },
  { id: 'frost', name: 'Frost', skip: 'Skip Maren', color: '#2563a8', dark: '#123a66', light: '#8fc3f2' },
];
export const SHOTS = {
  draw:    { label: 'Draw',    weight: 0.52, note: 'settle on the button' },
  takeout: { label: 'Takeout', weight: 0.86, note: 'hit and stay' },
  guard:   { label: 'Guard',   weight: 0.40, note: 'park in front of the house' },
};
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
