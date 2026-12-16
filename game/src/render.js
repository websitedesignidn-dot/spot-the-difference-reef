// render.js — draws one panel of the reef (left original or right altered),
// the found markers, hint rings and mistake flashes on top of it.

import { PANEL_W, PANEL_H } from "./scenes.js";
import { paintWater, paintSand, paintBubbles, paintObject, seededRandom } from "./reef-art.js";

// The object list for one side: the right panel applies every difference.
export function panelObjects(scene, side) {
  if (side === 0) return scene.objects;
  const removed = new Set();
  const recoloured = new Map();
  const moved = new Map();
  const added = [];
  for (const d of scene.differences) {
    if (d.kind === "remove") removed.add(d.obj);
    if (d.kind === "recolor") recoloured.set(d.obj, d.alt);
    if (d.kind === "move") moved.set(d.obj, d);
    if (d.kind === "add") added.push(d.extra);
  }
  const out = [];
  scene.objects.forEach((o, i) => {
    if (removed.has(i)) return;
    let next = o;
    if (recoloured.has(i)) next = { ...next, c: recoloured.get(i) };
    if (moved.has(i)) {
      const d = moved.get(i);
      next = { ...next, x: next.x + d.dx, y: next.y + d.dy };
    }
    out.push(next);
  });
  return out.concat(added);
}

// Small identical dressing: shells, pebbles and grass the eye must ignore.
function paintDressing(ctx, scene) {
  const rand = seededRandom(scene.seed * 23 + 4);
  const colours = ["#fda4af", "#fde68a", "#c084fc", "#7dd3fc", "#fca5a5"];
  for (let i = 0; i < 22; i++) {
    const x = 18 + rand() * (PANEL_W - 36);
    const y = PANEL_H - 58 + rand() * 48;
    paintObject(ctx, { k: "shell", x, y, s: 0.34 + rand() * 0.3, c: colours[i % colours.length] }, 0);
  }
  for (let i = 0; i < 10; i++) {
    const x = 30 + rand() * (PANEL_W - 60);
    const y = 60 + rand() * 300;
    paintObject(ctx, {
      k: "fish", x, y, s: 0.32 + rand() * 0.22,
      c: colours[(i + 2) % colours.length], flip: rand() > 0.5 ? 1 : -1,
    }, 0);
  }
}

export function drawFoundMarker(ctx, x, y, t, fresh) {
  const pulse = fresh ? 1 + Math.sin(t * 10) * 0.08 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 7;
  ctx.shadowColor = "rgba(253,224,71,0.9)";
  ctx.shadowBlur = 16;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // Check badge at the top-right of the ring.
  ctx.beginPath();
  ctx.arc(30, -30, 15, 0, Math.PI * 2);
  ctx.fillStyle = "#22c55e";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(22, -30);
  ctx.lineTo(28, -23);
  ctx.lineTo(39, -37);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4.4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

export function drawHintRing(ctx, x, y, t) {
  const r = 52 + Math.sin(t * 6) * 9;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "#f0abfc";
  ctx.lineWidth = 6;
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = -t * 60;
  ctx.shadowColor = "rgba(240,171,252,0.95)";
  ctx.shadowBlur = 18;
  ctx.stroke();
  ctx.restore();
}

export function drawMistakeMark(ctx, x, y, age) {
  const alpha = Math.max(0, 1 - age / 0.7);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(239,68,68,0.9)";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(-18, -18); ctx.lineTo(18, 18);
  ctx.moveTo(18, -18); ctx.lineTo(-18, 18);
  ctx.stroke();
  ctx.restore();
}

// Draw a whole panel into the rectangle (px, py, PANEL_W, PANEL_H).
export function drawPanel(ctx, scene, side, px, py, view) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, PANEL_W, PANEL_H, 18);
  ctx.clip();
  ctx.translate(px, py);
  paintWater(ctx, scene, PANEL_W, PANEL_H, view.t);
  paintSand(ctx, scene, PANEL_W, PANEL_H);
  paintDressing(ctx, scene);
  for (const object of panelObjects(scene, side)) paintObject(ctx, object, view.t);
  paintBubbles(ctx, scene, PANEL_W, PANEL_H, view.t);
  // Vignette so the panel edges read as a framed picture.
  const vig = ctx.createRadialGradient(
    PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42,
    PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.85);
  vig.addColorStop(0, "rgba(2,16,32,0)");
  vig.addColorStop(1, "rgba(2,16,32,0.34)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  if (view.hint && view.hint.until > view.t)
    drawHintRing(ctx, view.hint.x, view.hint.y, view.t);
  for (const d of scene.differences)
    if (view.found.has(d.id))
      drawFoundMarker(ctx, d.x, d.y, view.t, view.freshId === d.id);
  for (const m of view.mistakes)
    if (m.side === side) drawMistakeMark(ctx, m.x, m.y, view.t - m.at);
  ctx.restore();
  // Frame.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, PANEL_W, PANEL_H, 18);
  ctx.strokeStyle = side === 0 ? "#5eead4" : "#f0abfc";
  ctx.lineWidth = 5;
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 18;
  ctx.stroke();
  ctx.restore();
}
