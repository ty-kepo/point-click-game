// paint.js — every painted scene, drawn with canvas shapes and gradients:
// the storm, the sea, the Arunika creeping toward the reef, and the four
// rooms of the lighthouse. Each room's furniture is painted where
// rooms.js says its hotspots live, so what glows is what you can click.

import { shipStage } from './state.js';
import { hotspotsInRoom } from './rooms.js';

const W = 1280;
const H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function seeded(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function lightningFlash(t) {
  const cycle = t % 9;
  if (cycle < 0.1) return 0.5;
  if (cycle > 0.18 && cycle < 0.26) return 0.32;
  return 0;
}

// ---------------------------------------------------------------- storm
function paintSky(ctx, t, dawn) {
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  if (dawn) {
    g.addColorStop(0, '#7fa6c9'); g.addColorStop(0.55, '#d9a06b'); g.addColorStop(1, '#f2c98a');
  } else {
    g.addColorStop(0, '#0a1626'); g.addColorStop(0.6, '#12283f'); g.addColorStop(1, '#1b3a55');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 430);
  // scudding clouds
  ctx.fillStyle = dawn ? 'rgba(255,226,190,0.20)' : 'rgba(30,50,75,0.85)';
  for (let i = 0; i < 7; i += 1) {
    const cx = ((seeded(i * 3 + 1) * 1500 + t * (14 + i * 3)) % 1600) - 160;
    const cy = 30 + seeded(i * 7 + 2) * 130;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 150 + seeded(i) * 120, (dawn ? 12 : 26) + seeded(i * 5) * (dawn ? 8 : 16), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const flash = dawn ? 0 : lightningFlash(t);
  if (flash > 0) {
    ctx.fillStyle = `rgba(210,225,255,${flash})`;
    ctx.fillRect(0, 0, W, 430);
  }
}

function paintSea(ctx, t, top, dawn) {
  const g = ctx.createLinearGradient(0, top, 0, H);
  if (dawn) { g.addColorStop(0, '#5d8aa8'); g.addColorStop(1, '#33566e'); }
  else { g.addColorStop(0, '#14324c'); g.addColorStop(1, '#081a2c'); }
  ctx.fillStyle = g;
  ctx.fillRect(0, top, W, H - top);
  ctx.strokeStyle = dawn ? 'rgba(255,235,200,0.5)' : 'rgba(150,200,230,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row += 1) {
    const y = top + 16 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x / 55 + t * 1.6 + row * 1.7) * (3 + row);
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function paintRocks(ctx, t, x, y, scale) {
  ctx.fillStyle = '#0d1520';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 40 * scale, y - 46 * scale);
  ctx.lineTo(x + 95 * scale, y - 30 * scale);
  ctx.lineTo(x + 140 * scale, y - 58 * scale);
  ctx.lineTo(x + 190 * scale, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,255,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 10; i += 1) {
    const xx = x - 8 + i * 20 * scale;
    const yy = y + 2 + Math.sin(i * 1.3 + t * 2.4) * 3;
    if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
  }
  ctx.stroke();
}

// The Arunika: hull, funnel, lit portholes. Stage 0 is a distant speck;
// stage 4 looms over the reef; stage 5 she has turned away.
function shipPose(stage, t) {
  const poses = [
    { x: 300, y: 352, s: 0.45 },
    { x: 430, y: 360, s: 0.62 },
    { x: 560, y: 368, s: 0.8 },
    { x: 680, y: 376, s: 0.98 },
    { x: 790, y: 384, s: 1.15 },
    { x: 700, y: 372, s: 0.95 },
  ];
  const p = poses[Math.min(5, stage)];
  return { x: p.x, y: p.y + Math.sin(t * 1.1) * 3, s: p.s, turning: stage >= 5 };
}

function paintShip(ctx, t, stage, dawn) {
  const { x, y, s, turning } = shipPose(stage, t);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(turning ? -s : s, s);
  ctx.rotate(Math.sin(t * 0.9) * 0.02);
  // hull
  ctx.fillStyle = '#101c2a';
  ctx.beginPath();
  ctx.moveTo(-120, 0); ctx.lineTo(125, 0); ctx.lineTo(95, 30); ctx.lineTo(-88, 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1b2c42';
  ctx.fillRect(-95, -26, 185, 26);
  ctx.fillRect(-70, -44, 120, 18);
  // funnel + smoke
  ctx.fillStyle = '#0c1420';
  ctx.fillRect(28, -68, 20, 26);
  ctx.fillStyle = dawn ? 'rgba(240,240,240,0.5)' : 'rgba(160,175,195,0.4)';
  for (let i = 0; i < 4; i += 1) {
    const drift = (t * 12 + i * 17) % 60;
    ctx.beginPath();
    ctx.ellipse(38 - drift * 0.8, -72 - drift * 0.35, 7 + drift * 0.22, 5 + drift * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // masts + lights
  ctx.strokeStyle = '#0c1420'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-78, -26); ctx.lineTo(-78, -78); ctx.moveTo(82, -26); ctx.lineTo(82, -70); ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath(); ctx.arc(-82 + i * 20, -13, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(-78, -80, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff6b5e';
  ctx.beginPath(); ctx.arc(82, -72, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function paintRain(ctx, t, area) {
  ctx.strokeStyle = 'rgba(180,210,240,0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 90; i += 1) {
    const speed = 620 + seeded(i) * 260;
    const x = ((seeded(i * 3) * (W + 200) + t * 90) % (W + 200)) - 100;
    const y = ((seeded(i * 7) * (H + 120) + t * speed) % (H + 120)) - 60;
    if (area && (x < area.x || x > area.x + area.w || y < area.y || y > area.y + area.h)) continue;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 16);
  }
  ctx.stroke();
}

// A window onto the storm: sky, sea, reef and the ship at her stage.
function paintWindowView(ctx, t, state, x, y, w, h, round) {
  ctx.save();
  ctx.beginPath();
  if (round) ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
  else rr(ctx, x, y, w, h, 14);
  ctx.clip();
  ctx.translate(x, y);
  ctx.scale(w / 1280, h / 720);
  paintSky(ctx, t, state.flags.shipSafe);
  paintSea(ctx, t, 400, state.flags.shipSafe);
  paintRocks(ctx, t, 980, 430, 1.5);
  paintShip(ctx, t, shipStage(state), state.flags.shipSafe);
  if (state.flags.lampRotating) paintBeam(ctx, t, 120, 210, 1.1);
  paintRain(ctx, t, null);
  ctx.restore();
  ctx.strokeStyle = '#3a2a16';
  ctx.lineWidth = 8;
  ctx.beginPath();
  if (round) ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
  else rr(ctx, x, y, w, h, 14);
  ctx.stroke();
}

function paintBeam(ctx, t, x, y, strength) {
  const angle = t * 0.55;
  for (const dir of [0, Math.PI]) {
    const a = angle + dir;
    const len = 1500;
    const spread = 0.16;
    const g = ctx.createRadialGradient(x, y, 10, x, y, len);
    g.addColorStop(0, `rgba(255,230,160,${0.5 * strength})`);
    g.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a - spread) * len, y + Math.sin(a - spread) * len);
    ctx.lineTo(x + Math.cos(a + spread) * len, y + Math.sin(a + spread) * len);
    ctx.closePath();
    ctx.fill();
  }
}

// ------------------------------------------------------------- furniture
function woodFloor(ctx, top) {
  const g = ctx.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, '#4a3419'); g.addColorStop(1, '#2c1e0e');
  ctx.fillStyle = g;
  ctx.fillRect(0, top, W, H - top);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x - 30, H); ctx.stroke();
  }
}

function stoneWall(ctx, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, 560);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  for (let row = 0; row < 8; row += 1) {
    const y = row * 72;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let col = 0; col < 9; col += 1) {
      const x = col * 150 + (row % 2) * 75;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 72); ctx.stroke();
    }
  }
}

function door(ctx, x, y, w, h, label, warm) {
  ctx.fillStyle = '#241708';
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = warm ? '#6b4a1e' : '#3d2c12';
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + 8 + (i * (w - 16)) / 4, y + 8); ctx.lineTo(x + 8 + (i * (w - 16)) / 4, y + h - 8); ctx.stroke();
  }
  ctx.fillStyle = '#d9b45c';
  ctx.beginPath(); ctx.arc(x + w - 22, y + h / 2, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,248,230,0.9)';
  ctx.font = '600 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y - 10);
}

function oilCan(ctx, x, y, full) {
  ctx.fillStyle = '#7a4a1c';
  rr(ctx, x, y + 18, 56, 52, 7); ctx.fill();
  ctx.fillStyle = '#96601f';
  rr(ctx, x + 6, y + 24, 44, 12, 5); ctx.fill();
  ctx.strokeStyle = '#5c380f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 48, y + 24); ctx.lineTo(x + 66, y + 6); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 14, y + 16, 10, Math.PI, 0); ctx.stroke();
  if (full) {
    ctx.fillStyle = '#ffd97a';
    ctx.font = '700 13px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('OIL', x + 28, y + 52);
  }
}

function stoolShape(ctx, x, y) {
  ctx.fillStyle = '#8a5a24';
  rr(ctx, x, y, 92, 14, 5); ctx.fill();
  ctx.fillStyle = '#6e4517';
  ctx.fillRect(x + 8, y + 14, 11, 48);
  ctx.fillRect(x + 72, y + 14, 11, 48);
  ctx.fillRect(x + 40, y + 14, 11, 48);
  ctx.fillRect(x + 8, y + 40, 75, 7);
}

// ------------------------------------------------------------- lamp room
function paintLampRoom(ctx, t, state) {
  const f = state.flags;
  stoneWall(ctx, '#22364c', 'rgba(8,16,28,0.55)');
  woodFloor(ctx, 560);

  paintWindowView(ctx, t, state, 70, 105, 320, 280, false);
  ctx.fillStyle = 'rgba(255,248,230,0.92)';
  ctx.font = '600 15px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('THE REEF', 230, 408);

  // logbook table
  ctx.fillStyle = '#4a3419';
  ctx.fillRect(165, 470, 140, 12);
  ctx.fillRect(178, 482, 12, 78); ctx.fillRect(282, 482, 12, 78);
  ctx.fillStyle = '#7a2e22';
  rr(ctx, 185, 442, 100, 30, 4); ctx.fill();
  ctx.fillStyle = '#f3e9d2';
  rr(ctx, 192, 446, 86, 22, 3); ctx.fill();
  ctx.strokeStyle = '#9a8a6a'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.moveTo(198, 452 + i * 6); ctx.lineTo(272, 452 + i * 6); ctx.stroke();
  }

  if (!f.canTaken) oilCan(ctx, 305, 505, false);

  // the great lamp: pedestal, lens drum, flame
  const lx = 730; const ly = 295;
  if (f.lampRotating) paintBeam(ctx, t, lx, ly, 0.85);
  if (f.lampLit) {
    const glow = ctx.createRadialGradient(lx, ly, 10, lx, ly, 330);
    glow.addColorStop(0, 'rgba(255,214,120,0.55)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 340, ly - 340, 680, 680);
  }
  ctx.fillStyle = '#16222f';
  ctx.beginPath();
  ctx.moveTo(lx - 95, 560); ctx.lineTo(lx - 60, 440); ctx.lineTo(lx + 60, 440); ctx.lineTo(lx + 95, 560);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#22364c';
  rr(ctx, lx - 85, 425, 170, 22, 6); ctx.fill();
  // lens drum
  const drum = ctx.createLinearGradient(lx - 130, 0, lx + 130, 0);
  drum.addColorStop(0, 'rgba(140,190,220,0.25)');
  drum.addColorStop(0.5, f.lampLit ? 'rgba(255,220,150,0.85)' : 'rgba(170,210,235,0.4)');
  drum.addColorStop(1, 'rgba(140,190,220,0.25)');
  ctx.fillStyle = drum;
  rr(ctx, lx - 130, 165, 260, 260, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,255,0.65)'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(lx, 205 + i * 46, 118 - Math.abs(i - 2) * 12, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#0e1826'; ctx.lineWidth = 6;
  rr(ctx, lx - 130, 165, 260, 260, 26); ctx.stroke();
  ctx.fillStyle = '#0e1826';
  ctx.beginPath(); ctx.moveTo(lx - 120, 165); ctx.lineTo(lx, 118); ctx.lineTo(lx + 120, 165); ctx.closePath(); ctx.fill();
  if (f.lampLit) {
    const flicker = 1 + Math.sin(t * 13) * 0.08;
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath(); ctx.ellipse(lx, ly + 18, 17 * flicker, 34 * flicker, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9d3c';
    ctx.beginPath(); ctx.ellipse(lx, ly + 30, 9, 18 * flicker, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#31465e';
    ctx.fillRect(lx - 7, ly + 6, 14, 34);
    ctx.fillStyle = '#10161f';
    ctx.fillRect(lx - 4, ly - 4, 8, 12);
  }
  if (!f.wickInstalled) {
    ctx.fillStyle = '#ff8a7a'; ctx.font = '700 14px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('wick burnt out', lx, 492);
  } else if (!f.oilPoured) {
    ctx.fillStyle = '#ffd97a'; ctx.font = '700 14px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('wick fitted — needs oil', lx, 492);
  } else if (!f.lampLit) {
    ctx.fillStyle = '#ffd97a'; ctx.font = '700 14px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ready — strike a match', lx, 492);
  }

  // crank wheel
  const cx = 985; const cy = 445;
  ctx.fillStyle = '#16222f';
  ctx.fillRect(cx - 14, cy + 40, 28, 80);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(f.lampRotating ? t * 0.55 : 0.4);
  ctx.strokeStyle = f.crankOiled ? '#c98d3d' : '#7a4a1c';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 9;
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 78, Math.sin(a) * 78); ctx.stroke();
  }
  ctx.fillStyle = '#d9b45c';
  ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a24';
  ctx.beginPath(); ctx.arc(78, 0, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (!f.crankOiled && f.lampLit) {
    ctx.fillStyle = '#ff8a7a'; ctx.font = '700 14px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('rusted fast', cx, cy + 125);
  }

  door(ctx, 1115, 285, 130, 320, 'STAIRS ↓', true);
}

// ---------------------------------------------------------- keeper’s room
function paintKeeperRoom(ctx, t, state) {
  const f = state.flags;
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#3d2c1a'); wall.addColorStop(1, '#2a1e10');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 560);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 106) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 560); ctx.stroke();
  }
  woodFloor(ctx, 560);
  // rug
  ctx.fillStyle = '#6e2a22';
  rr(ctx, 400, 585, 430, 62, 10); ctx.fill();
  ctx.strokeStyle = '#c98d3d'; ctx.lineWidth = 3;
  rr(ctx, 415, 595, 400, 42, 8); ctx.stroke();

  paintWindowView(ctx, t, state, 330, 90, 150, 150, true);

  // bed
  ctx.fillStyle = '#4a3419';
  rr(ctx, 55, 455, 270, 60, 8); ctx.fill();
  ctx.fillRect(55, 395, 18, 120); ctx.fillRect(307, 395, 18, 120);
  ctx.fillStyle = '#31556e';
  rr(ctx, 73, 445, 234, 42, 8); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  rr(ctx, 82, 428, 66, 26, 8); ctx.fill();
  ctx.fillStyle = '#7a3b2e';
  rr(ctx, 150, 452, 157, 34, 8); ctx.fill();

  if (!f.stoolTaken) stoolShape(ctx, 258, 505);

  // photograph of Sari
  ctx.fillStyle = '#6e4517';
  rr(ctx, 515, 185, 140, 175, 6); ctx.fill();
  const photo = ctx.createLinearGradient(0, 195, 0, 350);
  photo.addColorStop(0, '#a8c4d8'); photo.addColorStop(1, '#5d7d94');
  ctx.fillStyle = photo;
  rr(ctx, 527, 197, 116, 151, 4); ctx.fill();
  ctx.fillStyle = '#274b63';
  ctx.beginPath(); ctx.arc(585, 258, 26, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(545, 348); ctx.lineTo(560, 292); ctx.lineTo(610, 292); ctx.lineTo(625, 348);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c98a';
  ctx.beginPath(); ctx.arc(585, 252, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a16';
  ctx.beginPath(); ctx.arc(585, 240, 18, Math.PI, 0); ctx.fill();
  ctx.fillStyle = 'rgba(255,248,230,0.95)';
  ctx.font = '600 13px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SARI, 16', 585, 372);

  // desk, radio, drawer
  ctx.fillStyle = '#4a3419';
  ctx.fillRect(795, 400, 260, 16);
  ctx.fillRect(808, 416, 16, 144); ctx.fillRect(1032, 416, 16, 144);
  // radio
  ctx.fillStyle = '#22364c';
  rr(ctx, 845, 315, 185, 85, 10); ctx.fill();
  ctx.strokeStyle = '#9fd8e8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(1010, 315); ctx.lineTo(1052, 238); ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.arc(1052, 238, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0e1826';
  rr(ctx, 858, 330, 90, 40, 5); ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(866 + ((t * 7) % 60), 344, 4, 12);
  ctx.strokeStyle = 'rgba(255,217,122,0.7)';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.moveTo(866 + i * 26, 334); ctx.lineTo(866 + i * 26, 366); ctx.stroke();
  }
  ctx.fillStyle = '#c98d3d';
  ctx.beginPath(); ctx.arc(975, 340, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1005, 340, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9fd8e8'; ctx.font = '600 12px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('RADIO', 937, 392);
  if (!f.radioHeard) {
    ctx.strokeStyle = `rgba(159,216,232,${0.5 + Math.sin(t * 4) * 0.3})`;
    ctx.lineWidth = 2.5;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath(); ctx.arc(1052, 238, i * 12 + (t * 20) % 12, -0.6, 0.9); ctx.stroke();
    }
  }
  // drawer
  ctx.fillStyle = '#5c3d15';
  rr(ctx, 810, 425, 215, 95, 6); ctx.fill();
  if (f.drawerOpen) {
    ctx.fillStyle = '#2a1a08';
    rr(ctx, 824, 438, 187, 40, 4); ctx.fill();
    if (!f.wickTaken) {
      ctx.fillStyle = '#e8dcc0';
      rr(ctx, 880, 446, 70, 22, 8); ctx.fill();
    }
  } else {
    ctx.strokeStyle = '#2a1a08'; ctx.lineWidth = 3;
    rr(ctx, 824, 438, 187, 69, 4); ctx.stroke();
    ctx.fillStyle = '#d9b45c';
    ctx.beginPath(); ctx.arc(917, 462, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(914, 462, 6, 12);
  }
  ctx.fillStyle = '#d9b45c';
  ctx.beginPath(); ctx.arc(917, 500, 6, 0, Math.PI * 2); ctx.fill();

  door(ctx, 30, 300, 105, 280, 'CELLAR ↓', false);
  door(ctx, 1115, 285, 130, 320, 'STAIRS ↑', true);
}

// -------------------------------------------------------------- oil store
function paintStore(ctx, t, state) {
  const f = state.flags;
  stoneWall(ctx, '#2c2c30', 'rgba(0,0,0,0.5)');
  woodFloor(ctx, 560);

  // lantern glow
  const glow = ctx.createRadialGradient(587, 205, 8, 587, 205, 300);
  glow.addColorStop(0, 'rgba(255,200,110,0.4)');
  glow.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(280, 0, 620, 520);
  ctx.strokeStyle = '#14100a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(587, 0); ctx.lineTo(587, 150); ctx.stroke();
  ctx.fillStyle = '#1c1408';
  rr(ctx, 562, 150, 50, 78, 8); ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.ellipse(587, 196, 11, 20 + Math.sin(t * 11) * 2, 0, 0, Math.PI * 2); ctx.fill();

  // high shelf with the matchbox
  ctx.fillStyle = '#4a3419';
  ctx.fillRect(690, 205, 360, 14);
  ctx.fillRect(706, 150, 12, 55); ctx.fillRect(1022, 150, 12, 55);
  ctx.fillStyle = '#5c3d15';
  rr(ctx, 716, 158, 56, 47, 4); ctx.fill();
  rr(ctx, 940, 150, 66, 55, 4); ctx.fill();
  ctx.fillStyle = '#31556e';
  rr(ctx, 800, 168, 44, 37, 4); ctx.fill();
  if (!f.matchesTaken) {
    ctx.fillStyle = '#c33d2e';
    rr(ctx, 862, 172, 62, 33, 4); ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.font = '700 13px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 893, 193);
    const glint = 0.5 + Math.sin(t * 3.2) * 0.4;
    ctx.fillStyle = `rgba(255,240,190,${glint})`;
    ctx.beginPath(); ctx.arc(893, 160, 4, 0, Math.PI * 2); ctx.fill();
  }
  if (f.stoolPlaced) stoolShape(ctx, 800, 545);

  // oil barrel
  ctx.fillStyle = '#6e4517';
  rr(ctx, 205, 390, 160, 175, 16); ctx.fill();
  ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 6;
  for (const y of [420, 475, 530]) {
    ctx.beginPath(); ctx.moveTo(205, y); ctx.lineTo(365, y); ctx.stroke();
  }
  ctx.fillStyle = '#1c1408';
  ctx.beginPath(); ctx.ellipse(285, 392, 78, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,214,120,0.35)';
  ctx.beginPath(); ctx.ellipse(285, 392, 62, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd97a'; ctx.font = '700 15px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('LAMP OIL', 285, 485);

  // rope coil
  ctx.strokeStyle = '#a8874f'; ctx.lineWidth = 9;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.ellipse(537, 512, 58 - i * 13, 22 - i * 5, 0, 0, Math.PI * 2); ctx.stroke();
  }

  door(ctx, 30, 300, 105, 280, 'PIER →', false);
  door(ctx, 1115, 285, 130, 320, 'STAIRS ↑', true);
}

// ------------------------------------------------------------------ pier
function paintPier(ctx, t, state) {
  const f = state.flags;
  const dawn = f.shipSafe;
  paintSky(ctx, t, dawn);
  paintSea(ctx, t, 400, dawn);
  paintRocks(ctx, t, 980, 430, 1.5);
  paintShip(ctx, t, shipStage(state), dawn);
  if (f.lampRotating) paintBeam(ctx, t, 60, 150, 0.9);

  // lighthouse tower edge, left
  ctx.fillStyle = dawn ? '#8a4a3a' : '#5c2e24';
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.lineTo(0, 120); ctx.lineTo(120, 120); ctx.lineTo(150, 720);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = dawn ? '#e8dcc0' : '#c9b896';
  ctx.fillRect(0, 260, 132, 46); ctx.fillRect(0, 430, 142, 46);

  // pier planks
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(120, 560, 1160, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3;
  for (let x = 140; x < 1280; x += 76) {
    ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x - 16, 720); ctx.stroke();
  }
  ctx.fillStyle = '#241708';
  for (const x of [220, 520, 820, 1120]) ctx.fillRect(x, 520, 16, 120);

  // key post
  ctx.fillStyle = '#4a3419';
  ctx.fillRect(212, 300, 14, 270);
  ctx.fillRect(186, 300, 66, 12);
  if (!f.keyTaken) {
    ctx.strokeStyle = '#d9b45c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(220, 332, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(220, 343); ctx.lineTo(220, 372); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(220, 360); ctx.lineTo(233, 360); ctx.moveTo(220, 372); ctx.lineTo(231, 372); ctx.stroke();
    const glint = 0.5 + Math.sin(t * 3.6) * 0.4;
    ctx.fillStyle = `rgba(255,240,190,${glint})`;
    ctx.beginPath(); ctx.arc(208, 322, 4, 0, Math.PI * 2); ctx.fill();
  }

  // little boat, hauled up
  ctx.fillStyle = '#31556e';
  ctx.beginPath();
  ctx.moveTo(375, 505); ctx.lineTo(675, 505); ctx.lineTo(625, 555); ctx.lineTo(425, 555);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3419';
  ctx.fillRect(375, 492, 300, 14);
  ctx.strokeStyle = '#a8874f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(400, 505); ctx.lineTo(360, 545); ctx.moveTo(650, 505); ctx.lineTo(700, 545); ctx.stroke();

  // fog bell
  ctx.fillStyle = '#4a3419';
  ctx.fillRect(838, 250, 16, 320); ctx.fillRect(936, 250, 16, 320);
  ctx.fillRect(820, 238, 150, 18);
  const swing = f.bellRung ? Math.sin(t * 2.2) * 0.05 : 0;
  ctx.save();
  ctx.translate(895, 262);
  ctx.rotate(swing);
  const bellGrad = ctx.createLinearGradient(-55, 0, 55, 0);
  bellGrad.addColorStop(0, '#8a6a24'); bellGrad.addColorStop(0.5, '#e3b954'); bellGrad.addColorStop(1, '#8a6a24');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-14, 0); ctx.lineTo(14, 0);
  ctx.quadraticCurveTo(30, 60, 52, 118);
  ctx.lineTo(-52, 118);
  ctx.quadraticCurveTo(-30, 60, -14, 0);
  ctx.fill();
  ctx.fillRect(-58, 118, 116, 12);
  ctx.fillStyle = '#5c4510';
  ctx.beginPath(); ctx.arc(0, 140, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#a8874f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(895, 402); ctx.lineTo(895, 470); ctx.stroke();

  // anchor
  ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(1080, 478); ctx.lineTo(1080, 545); ctx.stroke();
  ctx.beginPath(); ctx.arc(1080, 468, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1032, 520); ctx.quadraticCurveTo(1080, 560, 1128, 520);
  ctx.stroke();

  if (!dawn) paintRain(ctx, t, null);
  door(ctx, 1115, 285, 130, 320, 'LIGHTHOUSE', true);
}

// ------------------------------------------------------------ hotspot glow
export function paintHotspots(ctx, t, state, hoverId, tabId) {
  for (const spot of hotspotsInRoom(state)) {
    const isHover = spot.id === hoverId || spot.id === tabId;
    const pulse = 0.16 + Math.sin(t * 2.6 + spot.x * 0.01) * 0.06;
    ctx.save();
    if (isHover) {
      ctx.fillStyle = 'rgba(255,217,122,0.20)';
      rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,217,122,0.95)';
      ctx.lineWidth = 3;
      rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12);
      ctx.stroke();
    } else {
      ctx.strokeStyle = `rgba(255,217,122,${pulse + 0.18})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 6]);
      rr(ctx, spot.x, spot.y, spot.w, spot.h, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // a soft sparkle marks things that can be taken
    if (spot.verb === 'take') {
      const sx = spot.x + spot.w - 12;
      const sy = spot.y + 14 + Math.sin(t * 3 + spot.x) * 3;
      ctx.fillStyle = 'rgba(255,240,190,0.9)';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 8); ctx.lineTo(sx + 2.5, sy - 2.5); ctx.lineTo(sx + 8, sy);
      ctx.lineTo(sx + 2.5, sy + 2.5); ctx.lineTo(sx, sy + 8); ctx.lineTo(sx - 2.5, sy + 2.5);
      ctx.lineTo(sx - 8, sy); ctx.lineTo(sx - 2.5, sy - 2.5);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}

export function paintScene(ctx, t, state) {
  ctx.clearRect(0, 0, W, H);
  switch (state.room) {
    case 'lamp': paintLampRoom(ctx, t, state); break;
    case 'keeper': paintKeeperRoom(ctx, t, state); break;
    case 'store': paintStore(ctx, t, state); break;
    case 'pier': paintPier(ctx, t, state); break;
    default: paintLampRoom(ctx, t, state);
  }
}
