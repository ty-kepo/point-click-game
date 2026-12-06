// keeper.js — Wirya himself: a yellow oilskin silhouette with a lantern,
// drawn to read at a glance. He walks to whatever you click (quickly —
// nobody waits on an old man's knees), climbs the stool for the matches,
// and his lantern throws a small warm pool of light wherever he stands.

import { FLOOR_Y, WALK_MIN_X, WALK_MAX_X } from './rooms.js';

export function makeKeeper(x) {
  return {
    x,
    targetX: x,
    facing: 1,
    walking: false,
    walkPhase: 0,
    speed: 300,
    onStool: false,
    onArrive: null,
  };
}

export function walkTo(keeper, x, onArrive, hurry = false) {
  keeper.targetX = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, x));
  keeper.onArrive = onArrive ?? null;
  keeper.speed = hurry ? 950 : 300;
  keeper.walking = Math.abs(keeper.targetX - keeper.x) > 4;
  if (!keeper.walking) arrive(keeper);
}

function arrive(keeper) {
  keeper.walking = false;
  keeper.x = keeper.targetX;
  const callback = keeper.onArrive;
  keeper.onArrive = null;
  if (callback) callback();
}

export function updateKeeper(keeper, dt) {
  if (!keeper.walking) return;
  const dx = keeper.targetX - keeper.x;
  keeper.facing = dx >= 0 ? 1 : -1;
  const step = keeper.speed * dt;
  keeper.walkPhase += dt * (keeper.speed > 400 ? 16 : 10);
  if (Math.abs(dx) <= step) arrive(keeper);
  else keeper.x += Math.sign(dx) * step;
}

export function paintKeeper(ctx, keeper, t) {
  const lift = keeper.onStool ? 64 : 0;
  const bob = keeper.walking ? Math.abs(Math.sin(keeper.walkPhase)) * 4 : Math.sin(t * 1.8) * 1.5;
  const bootsY = FLOOR_Y - lift;
  const x = keeper.x;
  const f = keeper.facing;

  // lantern light pool
  const glow = ctx.createRadialGradient(x, bootsY - 70, 6, x, bootsY - 70, 170);
  glow.addColorStop(0, 'rgba(255,205,110,0.30)');
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 175, bootsY - 245, 350, 350);

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x, FLOOR_Y + 6, 42, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const hipY = bootsY - 58 - bob;
  const shoulderY = bootsY - 118 - bob;
  const swing = keeper.walking ? Math.sin(keeper.walkPhase) * 16 : 0;

  // legs and boots
  ctx.strokeStyle = '#2c2418';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 4, hipY);
  ctx.lineTo(x - 4 + swing, bootsY - 4);
  ctx.moveTo(x + 5, hipY);
  ctx.lineTo(x + 5 - swing, bootsY - 4);
  ctx.stroke();
  ctx.fillStyle = '#171008';
  ctx.fillRect(x - 13 + swing, bootsY - 8, 19, 8);
  ctx.fillRect(x - 4 - swing, bootsY - 8, 19, 8);

  // yellow oilskin coat
  const coat = ctx.createLinearGradient(x - 26, shoulderY, x + 26, hipY + 16);
  coat.addColorStop(0, '#e8b93c');
  coat.addColorStop(1, '#c08a1e');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 24, hipY + 18);
  ctx.lineTo(x - 19, shoulderY + 6);
  ctx.quadraticCurveTo(x, shoulderY - 8, x + 19, shoulderY + 6);
  ctx.lineTo(x + 24, hipY + 18);
  ctx.quadraticCurveTo(x, hipY + 26, x - 24, hipY + 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,10,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, shoulderY + 4); ctx.lineTo(x, hipY + 20); ctx.stroke();
  ctx.fillStyle = '#8a5f10';
  ctx.fillRect(x - 20, hipY + 2, 40, 6);

  // back arm — raised to reach when he stands on the stool
  ctx.strokeStyle = '#d9a92e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x - f * 16, shoulderY + 12);
  if (keeper.onStool) ctx.lineTo(x - f * 30, shoulderY - 42);
  else ctx.lineTo(x - f * 24, hipY + 8 - swing * 0.4);
  ctx.stroke();
  if (keeper.onStool) {
    ctx.fillStyle = '#e8b88a';
    ctx.beginPath(); ctx.arc(x - f * 31, shoulderY - 46, 6, 0, Math.PI * 2); ctx.fill();
  }

  // head, beard, sou'wester hat
  const headY = shoulderY - 20;
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath(); ctx.arc(x + f * 2, headY, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8d3c8';
  ctx.beginPath();
  ctx.arc(x + f * 4, headY + 8, 11, 0.15 * Math.PI, 0.95 * Math.PI);
  ctx.fill();
  ctx.fillStyle = '#e8b93c';
  ctx.beginPath();
  ctx.ellipse(x + f * 2, headY - 10, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + f * 2, headY - 11, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2c2418';
  ctx.beginPath(); ctx.arc(x + f * 9, headY - 2, 2, 0, Math.PI * 2); ctx.fill();

  // front arm holding the lantern
  const handX = x + f * 30;
  const handY = hipY + 4 + swing * 0.3;
  ctx.strokeStyle = '#e8b93c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + f * 15, shoulderY + 12);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  // lantern
  const sway = Math.sin(t * 2.2 + keeper.walkPhase * 0.4) * 3;
  const lx = handX + sway;
  const ly = handY + 14;
  ctx.strokeStyle = '#3a2a16'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(handX, handY); ctx.lineTo(lx, ly); ctx.stroke();
  ctx.fillStyle = '#2c2418';
  ctx.fillRect(lx - 9, ly, 18, 24);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.ellipse(lx, ly + 13, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#171008';
  ctx.fillRect(lx - 11, ly - 3, 22, 4);
}
