// Rendering: top-down sheet, pebbled ice, house rings, stones with
// handles, brush trails, aim line with curl preview, scoreboard.
import { W, H, SHEET, HOUSE, HACK, STONE_R, TEAMS, ENDS, clamp } from './config.js';
import { scoreEnd } from './physics.js';

function ice(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#10283d'); g.addColorStop(1, '#0a1a29');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // boards and crowd dots
  for (let i = 0; i < 160; i++) {
    const x = (i * 173) % W, y = 18 + ((i * 97) % 96);
    ctx.fillStyle = ['#ffd98a', '#8fc3f2', '#ff9a7a', '#eaf4ff'][i % 4];
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t / 700 + i);
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // sheet
  const sg = ctx.createLinearGradient(SHEET.x, SHEET.y, SHEET.x, SHEET.y + SHEET.h);
  sg.addColorStop(0, '#eef7fc'); sg.addColorStop(0.5, '#d9edf7'); sg.addColorStop(1, '#c4e2f0');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.roundRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h, 18); ctx.fill();
  ctx.strokeStyle = '#7fb2cc'; ctx.lineWidth = 3; ctx.stroke();
  // pebble
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 420; i++) {
    const x = SHEET.x + ((i * 389) % SHEET.w), y = SHEET.y + ((i * 211) % SHEET.h);
    ctx.fillRect(x, y, 2, 2);
  }
  // lines: hog, tee, back, centre
  ctx.strokeStyle = 'rgba(37,99,168,.75)'; ctx.lineWidth = 4;
  line(ctx, 430, SHEET.y, 430, SHEET.y + SHEET.h);
  ctx.strokeStyle = 'rgba(198,59,42,.8)';
  line(ctx, HOUSE.x, SHEET.y, HOUSE.x, SHEET.y + SHEET.h);
  line(ctx, HOUSE.x + 150, SHEET.y, HOUSE.x + 150, SHEET.y + SHEET.h);
  ctx.strokeStyle = 'rgba(16,40,61,.28)'; ctx.lineWidth = 2;
  line(ctx, SHEET.x, HOUSE.y, SHEET.x + SHEET.w, HOUSE.y);
  // house rings
  const rings = ['#2563a8', '#ffffff', '#c63b2a', '#ffffff'];
  HOUSE.r.forEach((r, i) => {
    ctx.fillStyle = rings[i];
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(16,40,61,.35)'; ctx.lineWidth = 2; ctx.stroke();
  });
  ctx.fillStyle = '#10283d'; ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 5, 0, 7); ctx.fill();
  // hack
  ctx.fillStyle = '#33475c';
  ctx.beginPath(); ctx.roundRect(HACK.x - 26, HACK.y - 34, 14, 26, 4); ctx.fill();
  ctx.beginPath(); ctx.roundRect(HACK.x - 26, HACK.y + 8, 14, 26, 4); ctx.fill();
  label(ctx, 'HOG', 430, SHEET.y + 22, '#2563a8');
  label(ctx, 'TEE', HOUSE.x, SHEET.y + 22, '#c63b2a');
  label(ctx, 'BACK', HOUSE.x + 150, SHEET.y + 22, '#c63b2a');
}
function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function label(ctx, s, x, y, c) {
  ctx.fillStyle = c; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center'; ctx.fillText(s, x, y);
}

function stone(ctx, s, t) {
  const team = TEAMS[s.team];
  // brush trail
  if (s.trail.length > 2) {
    ctx.strokeStyle = s.sweeping ? 'rgba(255,190,80,.85)' : 'rgba(120,170,200,.45)';
    ctx.lineWidth = s.sweeping ? 9 : 5; ctx.lineCap = 'round';
    ctx.beginPath();
    s.trail.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.stroke();
  }
  ctx.save(); ctx.translate(s.x, s.y);
  ctx.fillStyle = 'rgba(16,40,61,.28)';
  ctx.beginPath(); ctx.ellipse(4, 6, STONE_R, STONE_R * 0.82, 0, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(-6, -7, 3, 0, 0, STONE_R + 3);
  g.addColorStop(0, '#f4f7f9'); g.addColorStop(0.65, '#b9c6cf'); g.addColorStop(1, '#7d919f');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, STONE_R, 0, 7); ctx.fill();
  ctx.strokeStyle = '#546a78'; ctx.lineWidth = 2; ctx.stroke();
  ctx.rotate(s.angle || 0);
  ctx.fillStyle = team.color;
  ctx.beginPath(); ctx.roundRect(-13, -5, 26, 10, 5); ctx.fill();
  ctx.fillStyle = team.dark; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, 7); ctx.fill();
  ctx.fillStyle = team.light; ctx.beginPath(); ctx.arc(-8, 0, 3, 0, 7); ctx.fill();
  ctx.restore();
  if (s.hit > 0) { ctx.strokeStyle = `rgba(255,217,138,${s.hit})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 8 * (1 - s.hit), 0, 7); ctx.stroke(); }
}

function board(ctx, state) {
  ctx.fillStyle = 'rgba(9,24,38,.88)';
  ctx.beginPath(); ctx.roundRect(70, 596, 1140, 104, 12); ctx.fill();
  ctx.strokeStyle = '#2b4a63'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 30px Georgia';
  ctx.fillText('HAMMER & HOUSE', 96, 638);
  ctx.font = '18px Georgia'; ctx.fillStyle = '#b9d2e6';
  ctx.fillText(`End ${Math.min(state.end, ENDS)} of ${ENDS} · hammer: ${TEAMS[state.hammer].name} · stone ${Math.min(state.thrown + 1, 16)} of 16`, 96, 668);
  TEAMS.forEach((team, i) => {
    const x = 560 + i * 300;
    ctx.fillStyle = team.color; ctx.beginPath(); ctx.arc(x, 626, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#eaf4ff'; ctx.font = 'bold 24px Georgia';
    ctx.fillText(`${team.name}  ${state.score[i]}`, x + 24, 635);
    ctx.font = '16px Georgia'; ctx.fillStyle = '#b9d2e6';
    ctx.fillText(state.ends.map(e => e[i]).join('  ·  ') || '—', x + 24, 662);
    // stones remaining pips
    const thrownBy = state.stones.filter(s => s.team === i).length;
    for (let k = 0; k < 8; k++) {
      ctx.fillStyle = k < 8 - thrownBy ? team.light : 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.arc(x + 28 + k * 20, 684, 6, 0, 7); ctx.fill();
    }
  });
  const standing = scoreEnd(state.stones);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffd98a'; ctx.font = 'italic 19px Georgia';
  ctx.fillText(standing.points ? `counting: ${TEAMS[standing.team].name} ${standing.points}` : 'house is empty', 1184, 638);
}

export function draw(ctx, state, t) {
  ice(ctx, t);
  // aim preview with curl bend
  if (state.phase === 'aim' && state.turn === 0) {
    ctx.strokeStyle = 'rgba(198,59,42,.75)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
    ctx.beginPath();
    let x = HACK.x, y = HACK.y, vx = Math.cos(state.aim) * 100, vy = Math.sin(state.aim) * 100;
    ctx.moveTo(x, y);
    for (let i = 0; i < 46; i++) {
      const sp = Math.hypot(vx, vy), curl = state.spin * clamp(46 - sp * 0.35, 4, 30);
      vx += (-vy / sp) * curl * 0.09; vy += (vx / sp) * curl * 0.09;
      x += vx * 0.09; y += vy * 0.09; ctx.lineTo(x, y);
    }
    ctx.stroke(); ctx.setLineDash([]);
    // weight bar
    ctx.fillStyle = 'rgba(9,24,38,.8)'; ctx.beginPath(); ctx.roundRect(96, 470, 26, 120, 8); ctx.fill();
    const h = state.weight * 112;
    ctx.fillStyle = state.weight > 0.8 ? '#c63b2a' : state.weight > 0.55 ? '#e8a13a' : '#57a773';
    ctx.beginPath(); ctx.roundRect(100, 586 - h, 18, h, 6); ctx.fill();
    label(ctx, 'WEIGHT', 109, 462, '#10283d');
    label(ctx, state.shotKind.toUpperCase(), 109, 612, '#10283d');
  }
  for (const s of state.stones) if (s.live) stone(ctx, s, t);
  if (state.phase === 'aim') {
    stone(ctx, { x: HACK.x, y: HACK.y, team: state.turn, angle: state.spin * 0.6, trail: [], hit: 0 }, t);
    // sweeper figure beside the sheet
    const sx = 250 + Math.sin(t / 160) * 8;
    ctx.strokeStyle = '#10283d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    line(ctx, sx, 500, sx + 34, 548); line(ctx, sx + 34, 548, sx + 74, 540);
    ctx.fillStyle = TEAMS[state.turn].color; ctx.beginPath(); ctx.arc(sx - 4, 492, 11, 0, 7); ctx.fill();
  }
  board(ctx, state);
  // banner / commentary
  ctx.textAlign = 'center';
  if (state.banner) {
    ctx.fillStyle = 'rgba(9,24,38,.78)';
    ctx.beginPath(); ctx.roundRect(290, 236, 700, 118, 16); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 44px Georgia';
    ctx.fillText(state.banner.title, 640, 292);
    ctx.fillStyle = '#eaf4ff'; ctx.font = '21px Georgia';
    ctx.fillText(state.banner.sub, 640, 330);
  } else {
    ctx.fillStyle = '#10283d'; ctx.font = 'italic 21px Georgia';
    ctx.fillText(state.message, 640, 140);
  }
}
