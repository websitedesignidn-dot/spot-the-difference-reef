// reef-art.js — every creature and prop, drawn as vector shapes on canvas.
// No images, no fonts, no network: the whole reef is code.

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function circle(ctx, x, y, r, fill) {
  ellipse(ctx, x, y, r, r, fill);
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokePath(ctx, points, colour, width, cap = "round") {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.lineJoin = "round";
  ctx.stroke();
}

// Deterministic pseudo-random stream so both panels share one reef.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function paintWater(ctx, scene, w, h, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, scene.sky[0]);
  grad.addColorStop(0.55, scene.sky[1]);
  grad.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // God rays slanting from the surface.
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 5; i++) {
    const sway = Math.sin(t * 0.35 + i * 1.7) * 14;
    const x = 40 + i * 128 + sway;
    const ray = ctx.createLinearGradient(x, 0, x + 90, h);
    ray.addColorStop(0, "rgba(190,255,240,0.20)");
    ray.addColorStop(1, "rgba(190,255,240,0)");
    ctx.fillStyle = ray;
    poly(ctx, [[x, 0], [x + 46, 0], [x + 150, h], [x + 40, h]], ray);
  }
  ctx.restore();
  // Distant reef silhouettes.
  ctx.fillStyle = "rgba(4,32,54,0.55)";
  ctx.beginPath();
  ctx.moveTo(0, h - 120);
  for (let x = 0; x <= w; x += 40)
    ctx.lineTo(x, h - 120 - Math.abs(Math.sin(x * 0.021 + scene.seed)) * 74);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  // Plankton sparkle, identical in both panels.
  const rand = seededRandom(scene.seed * 7 + 13);
  for (let i = 0; i < 90; i++) {
    const x = rand() * w, y = rand() * (h - 90), r = 0.8 + rand() * 1.9;
    ctx.fillStyle = `rgba(220,255,250,${0.16 + rand() * 0.3})`;
    circle(ctx, x, y, r, ctx.fillStyle);
  }
}

export function paintSand(ctx, scene, w, h) {
  const grad = ctx.createLinearGradient(0, h - 96, 0, h);
  grad.addColorStop(0, scene.sand);
  grad.addColorStop(1, "#a97f45");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, h - 66);
  for (let x = 0; x <= w; x += 32)
    ctx.lineTo(x, h - 66 - Math.sin(x * 0.017 + scene.seed) * 13);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  const rand = seededRandom(scene.seed * 3 + 5);
  for (let i = 0; i < 70; i++) {
    const x = rand() * w, y = h - 62 + rand() * 58;
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,240,200,0.5)" : "rgba(120,84,40,0.35)";
    ellipse(ctx, x, y, 2 + rand() * 4, 1.2 + rand() * 1.6, ctx.fillStyle);
  }
  // Seagrass tufts along the sand line.
  const grass = seededRandom(scene.seed * 11 + 2);
  ctx.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = grass() * w, base = h - 58 + grass() * 44, tall = 16 + grass() * 30;
    ctx.strokeStyle = grass() > 0.45 ? "rgba(34,197,94,0.85)" : "rgba(13,148,136,0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + 5, base - tall * 0.6, x + (grass() * 14 - 7), base - tall);
    ctx.stroke();
  }
}

export function paintBubbles(ctx, scene, w, h, t) {
  const rand = seededRandom(scene.seed * 17 + 9);
  for (let i = 0; i < 34; i++) {
    const baseX = rand() * w;
    const speed = 14 + rand() * 26;
    const y = h - ((rand() * h + t * speed) % (h + 30));
    const x = baseX + Math.sin(t * 1.6 + i * 2.3) * 5;
    const r = 2.5 + rand() * 6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(220,250,255,0.55)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, "rgba(255,255,255,0.75)");
  }
}

const PAINTERS = {
  fish(ctx, o, t) {
    const wiggle = Math.sin(t * 5 + o.x * 0.05) * 4;
    poly(ctx, [[-24, 0], [-42, -15 + wiggle], [-42, 15 + wiggle]], o.c);
    ellipse(ctx, 0, 0, 30, 16, o.c);
    ellipse(ctx, 6, 5, 20, 9, "rgba(255,255,255,0.35)");
    poly(ctx, [[-6, -14], [8, -26], [14, -12]], o.c);
    circle(ctx, 17, -4, 4.4, "#ffffff");
    circle(ctx, 18.5, -4, 2.4, "#0f172a");
    strokePath(ctx, [[8, -11], [4, 0], [8, 11]], "rgba(15,23,42,0.35)", 3);
  },
  clownfish(ctx, o, t) {
    PAINTERS.fish(ctx, o, t);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 16, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-2, -17, 11, 34);
    ctx.fillRect(-24, -17, 8, 34);
    ctx.restore();
    circle(ctx, 17, -4, 4.4, "#ffffff");
    circle(ctx, 18.5, -4, 2.4, "#0f172a");
  },
  jellyfish(ctx, o, t) {
    const pulse = 1 + Math.sin(t * 2.2 + o.x * 0.04) * 0.07;
    ctx.save();
    ctx.scale(pulse, 2 - pulse);
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(0, 0, 34, Math.PI, 0);
    ctx.quadraticCurveTo(20, 16, 0, 12);
    ctx.quadraticCurveTo(-20, 16, -34, 0);
    ctx.closePath();
    const grad = ctx.createRadialGradient(-8, -20, 4, 0, 0, 42);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.35, o.c);
    grad.addColorStop(1, o.c);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
    for (let i = -2; i <= 2; i++) {
      const sway = Math.sin(t * 2.6 + i * 1.4 + o.y * 0.03) * 7;
      strokePath(ctx, [[i * 12, 12], [i * 13 + sway, 38], [i * 11 - sway, 66]], o.c, 4.5);
    }
    circle(ctx, -11, -14, 3.4, "rgba(255,255,255,0.85)");
    circle(ctx, 9, -22, 2.6, "rgba(255,255,255,0.7)");
  },
  turtle(ctx, o, t) {
    const paddle = Math.sin(t * 2.4 + o.x * 0.03) * 8;
    ellipse(ctx, -34, 22 + paddle * 0.4, 20, 9, "#1d8a68", 0.7);
    ellipse(ctx, 30, 24 - paddle * 0.4, 20, 9, "#1d8a68", -0.6);
    ellipse(ctx, 0, 0, 52, 34, o.c);
    ellipse(ctx, 0, -3, 42, 26, "#177a5b");
    for (const [x, y, r] of [[-20, -8, 11], [4, -13, 12], [24, -4, 10], [-6, 8, 11], [18, 12, 8]])
      circle(ctx, x, y, r, "rgba(167,243,208,0.5)");
    circle(ctx, 58, -8, 15, "#2fbf8f");
    circle(ctx, 64, -12, 3.4, "#0f172a");
    strokePath(ctx, [[66, -2], [72, 0]], "#0f5132", 2.6);
  },
  octopus(ctx, o, t) {
    for (let i = 0; i < 6; i++) {
      const x = -38 + i * 15;
      const sway = Math.sin(t * 3 + i * 1.2) * 6;
      strokePath(ctx, [[x, 18], [x + sway, 40], [x - sway, 56]], o.c, 11);
    }
    ctx.beginPath();
    ctx.arc(0, 4, 40, Math.PI, 0);
    ctx.quadraticCurveTo(38, 30, 0, 28);
    ctx.quadraticCurveTo(-38, 30, -40, 4);
    ctx.closePath();
    ctx.fillStyle = o.c;
    ctx.fill();
    ellipse(ctx, -12, -22, 15, 9, "rgba(255,255,255,0.35)", -0.5);
    circle(ctx, -14, 2, 6.5, "#ffffff");
    circle(ctx, 14, 2, 6.5, "#ffffff");
    circle(ctx, -13, 3, 3.4, "#1e1b4b");
    circle(ctx, 15, 3, 3.4, "#1e1b4b");
    ctx.beginPath();
    ctx.arc(0, 12, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = "#581c87";
    ctx.lineWidth = 3;
    ctx.stroke();
    circle(ctx, -26, 12, 5, "rgba(255,255,255,0.45)");
    circle(ctx, 26, 12, 5, "rgba(255,255,255,0.45)");
  },
  seahorse(ctx, o, t) {
    const bob = Math.sin(t * 2 + o.x * 0.05) * 3;
    ctx.translate(0, bob);
    strokePath(ctx, [[2, -30], [-6, -8], [4, 12], [-4, 30], [10, 42], [22, 34]], o.c, 13);
    poly(ctx, [[4, -34], [26, -28], [28, -20], [8, -20]], o.c);
    circle(ctx, 10, -30, 3.6, "#0f172a");
    poly(ctx, [[-8, -34], [-16, -48], [-2, -42]], o.c);
    ellipse(ctx, -14, 2, 13, 7, "rgba(255,255,255,0.45)", -0.7);
    for (let i = 0; i < 4; i++)
      strokePath(ctx, [[-4 + i * 2, -16 + i * 13], [8 + i * 2, -16 + i * 13]], "rgba(120,53,15,0.45)", 3);
  },
  crab(ctx, o) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        strokePath(ctx, [[side * 20, 6 + i * 4], [side * 40, 14 + i * 7], [side * 50, 26 + i * 4]], o.c, 5);
      circle(ctx, side * 36, -18, 13, o.c);
      poly(ctx, [[side * 36, -30], [side * 52, -38], [side * 44, -20]], o.c);
    }
    ellipse(ctx, 0, 0, 30, 19, o.c);
    ellipse(ctx, 0, -5, 20, 11, "rgba(255,255,255,0.3)");
    circle(ctx, -9, -20, 4.6, "#ffffff");
    circle(ctx, 9, -20, 4.6, "#ffffff");
    circle(ctx, -9, -20, 2.4, "#0f172a");
    circle(ctx, 9, -20, 2.4, "#0f172a");
  },
  starfish(ctx, o) {
    ctx.save();
    ctx.rotate(0.35);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 27 : 12;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = o.c;
    ctx.fill();
    ctx.restore();
    for (const [x, y] of [[0, 0], [-10, -6], [10, -6], [-7, 9], [8, 9]])
      circle(ctx, x, y, 2.8, "rgba(255,255,255,0.75)");
  },
  shell(ctx, o) {
    ctx.beginPath();
    ctx.arc(0, 8, 24, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = o.c;
    ctx.fill();
    for (let i = -3; i <= 3; i++)
      strokePath(ctx, [[0, 8], [i * 7, 11 - Math.sqrt(Math.max(0, 576 - i * i * 49))]], "rgba(120,53,15,0.4)", 2.6);
    ellipse(ctx, 0, 10, 24, 6, "rgba(120,53,15,0.35)");
  },
  oyster(ctx, o) {
    ellipse(ctx, 0, 12, 34, 15, o.c);
    ctx.save();
    ctx.rotate(-0.42);
    ellipse(ctx, -6, -8, 34, 14, "#cbd5e1");
    ellipse(ctx, -6, -10, 26, 9, "#e2e8f0");
    ctx.restore();
    ellipse(ctx, 2, 8, 24, 9, "#f8fafc");
  },
  pearl(ctx, o, t) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
    glow.addColorStop(0, "rgba(255,255,255,0.95)");
    glow.addColorStop(0.45, "rgba(255,240,250,0.55)");
    glow.addColorStop(1, "rgba(255,240,250,0)");
    circle(ctx, 0, 0, 30, glow);
    circle(ctx, 0, 0, 13 + Math.sin(t * 3) * 0.7, "#ffffff");
    circle(ctx, -4, -5, 4, "#fdf4ff");
  },
  chest(ctx, o) {
    ctx.fillStyle = o.c;
    ctx.fillRect(-42, -8, 84, 42);
    ctx.beginPath();
    ctx.arc(0, -8, 42, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = "#a06a35";
    ctx.fill();
    ctx.fillStyle = "#5b3a1a";
    ctx.fillRect(-42, -12, 84, 8);
    ctx.fillRect(-30, -44, 9, 78);
    ctx.fillRect(21, -44, 9, 78);
    for (const [x, y, c] of [[-22, -26, "#fde047"], [-6, -34, "#facc15"], [10, -28, "#fde047"], [24, -20, "#facc15"]])
      circle(ctx, x, y, 8, c);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(-8, -16, 16, 20);
    circle(ctx, 0, -8, 4, "#451a03");
  },
  bell(ctx, o, t) {
    const sway = Math.sin(t * 0.9) * 0.03;
    ctx.save();
    ctx.rotate(sway);
    ctx.fillStyle = "#475569";
    ctx.fillRect(-58, -92, 116, 14);
    ctx.fillRect(-6, -112, 12, 24);
    const grad = ctx.createLinearGradient(-58, 0, 58, 0);
    grad.addColorStop(0, o.c);
    grad.addColorStop(0.45, o.c);
    grad.addColorStop(1, o.c);
    ctx.beginPath();
    ctx.moveTo(-22, -78);
    ctx.quadraticCurveTo(-52, -30, -60, 34);
    ctx.lineTo(60, 34);
    ctx.quadraticCurveTo(52, -30, 22, -78);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.fillStyle = "rgba(69,26,3,0.55)";
    ctx.fillRect(-62, 30, 124, 12);
    circle(ctx, 0, 56, 13, "#92400e");
    ellipse(ctx, -18, -34, 13, 34, "rgba(255,255,255,0.35)", 0.18);
    strokePath(ctx, [[-44, -6], [44, -6]], "rgba(69,26,3,0.4)", 5);
    strokePath(ctx, [[-38, -44], [38, -44]], "rgba(69,26,3,0.35)", 5);
    ctx.restore();
  },
  anchor(ctx, o) {
    ctx.save();
    ctx.rotate(0.28);
    strokePath(ctx, [[0, -52], [0, 44]], o.c, 11);
    strokePath(ctx, [[-34, -30], [34, -30]], o.c, 9);
    ctx.beginPath();
    ctx.arc(0, 6, 44, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = o.c;
    ctx.lineWidth = 11;
    ctx.stroke();
    poly(ctx, [[-48, 22], [-30, 20], [-42, 40]], o.c);
    poly(ctx, [[48, 22], [30, 20], [42, 40]], o.c);
    ctx.beginPath();
    ctx.arc(0, -64, 13, 0, Math.PI * 2);
    ctx.strokeStyle = o.c;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();
  },
  bottle(ctx, o) {
    ctx.save();
    ctx.rotate(1.25);
    ctx.fillStyle = o.c;
    ctx.globalAlpha = 0.88;
    ctx.fillRect(-13, -18, 26, 52);
    ctx.fillRect(-6, -40, 12, 24);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#d6a35c";
    ctx.fillRect(-7, -48, 14, 10);
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(-9, -4, 18, 26);
    strokePath(ctx, [[-5, 4], [5, 4]], "#92400e", 2.4);
    strokePath(ctx, [[-5, 12], [5, 12]], "#92400e", 2.4);
    ctx.restore();
  },
  urchin(ctx, o) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      strokePath(ctx, [[0, 0], [Math.cos(a) * 30, Math.sin(a) * 30]], o.c, 3.6);
    }
    circle(ctx, 0, 0, 16, o.c);
    circle(ctx, -5, -5, 4, "rgba(255,255,255,0.5)");
  },
  anemone(ctx, o, t) {
    ellipse(ctx, 0, 16, 30, 13, o.c);
    for (let i = 0; i < 13; i++) {
      const x = -26 + i * 4.4;
      const sway = Math.sin(t * 2.8 + i * 1.1 + o.x * 0.04) * 5;
      strokePath(ctx, [[x, 12], [x + sway, -14 - (i % 3) * 6]], o.c, 6);
      circle(ctx, x + sway, -16 - (i % 3) * 6, 4.6, "#ffffff");
    }
  },
  coralBranch(ctx, o) {
    const branch = (x, y, len, angle, width, depth) => {
      const x2 = x + Math.cos(angle) * len, y2 = y + Math.sin(angle) * len;
      strokePath(ctx, [[x, y], [x2, y2]], o.c, width);
      circle(ctx, x2, y2, width * 0.62, "#ffffff");
      if (depth === 0) return;
      branch(x2, y2, len * 0.72, angle - 0.55, width * 0.72, depth - 1);
      branch(x2, y2, len * 0.72, angle + 0.5, width * 0.72, depth - 1);
    };
    branch(0, 24, 46, -Math.PI / 2, 13, 3);
  },
  coralFan(ctx, o) {
    ctx.save();
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.quadraticCurveTo(-52, -6, -38, -52);
    ctx.quadraticCurveTo(0, -74, 38, -52);
    ctx.quadraticCurveTo(52, -6, 0, 30);
    ctx.closePath();
    ctx.fillStyle = o.c;
    ctx.fill();
    ctx.restore();
    for (let i = -3; i <= 3; i++)
      strokePath(ctx, [[0, 28], [i * 13, -52 + Math.abs(i) * 7]], "rgba(255,255,255,0.55)", 2.4);
    for (const y of [-34, -14, 6])
      strokePath(ctx, [[-36, y + 8], [0, y], [36, y + 8]], "rgba(255,255,255,0.4)", 2);
  },
  brainCoral(ctx, o) {
    ctx.beginPath();
    ctx.arc(0, 14, 40, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = o.c;
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(0, 14, 34 - i * 8, Math.PI * 1.05, Math.PI * 1.95);
      ctx.strokeStyle = "rgba(131,24,67,0.55)";
      ctx.lineWidth = 3.4;
      ctx.stroke();
    }
  },
  kelp(ctx, o, t) {
    for (let i = -1; i <= 1; i++) {
      const sway = Math.sin(t * 1.4 + i * 1.6 + o.x * 0.03) * 12;
      ctx.beginPath();
      ctx.moveTo(i * 13, 0);
      ctx.bezierCurveTo(i * 13 + sway, -70, i * 13 - sway, -140, i * 13 + sway * 1.4, -205);
      ctx.strokeStyle = o.c;
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.stroke();
      for (let j = 1; j <= 4; j++) {
        const y = -j * 46;
        ellipse(ctx, i * 13 + Math.sin(j + i) * 12, y, 17, 7, o.c, j % 2 ? 0.6 : -0.6);
      }
    }
  },
  rock(ctx, o) {
    poly(ctx, [[-62, 34], [-44, -18], [-12, -38], [26, -30], [54, -6], [64, 34]], o.c);
    poly(ctx, [[-44, -18], [-12, -38], [8, -4], [-20, 20]], "rgba(255,255,255,0.14)");
    circle(ctx, -24, 8, 5, "rgba(255,255,255,0.25)");
    circle(ctx, 30, 14, 4, "rgba(255,255,255,0.2)");
  },
  lantern(ctx, o, t) {
    const flicker = 0.85 + Math.sin(t * 7 + o.x) * 0.15;
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
    glow.addColorStop(0, `rgba(253,224,71,${0.75 * flicker})`);
    glow.addColorStop(1, "rgba(253,224,71,0)");
    circle(ctx, 0, 0, 62, glow);
    ctx.fillStyle = "#334155";
    ctx.fillRect(-20, -34, 40, 8);
    ctx.fillRect(-20, 26, 40, 8);
    ctx.fillRect(-22, -28, 6, 56);
    ctx.fillRect(16, -28, 6, 56);
    ellipse(ctx, 0, 0, 13, 20, o.c);
    ellipse(ctx, 0, 0, 6, 11, "#fff7cc");
    ctx.beginPath();
    ctx.arc(0, -42, 10, Math.PI, 0);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 5;
    ctx.stroke();
  },
  gem(ctx, o, t) {
    const sparkle = 0.6 + Math.sin(t * 4 + o.x) * 0.4;
    poly(ctx, [[0, -30], [22, -8], [0, 32], [-22, -8]], o.c);
    poly(ctx, [[0, -30], [22, -8], [-22, -8]], "rgba(255,255,255,0.55)");
    poly(ctx, [[0, -8], [12, 12], [0, 32]], "rgba(255,255,255,0.3)");
    ctx.save();
    ctx.globalAlpha = sparkle;
    strokePath(ctx, [[-30, -26], [-18, -26]], "#ffffff", 3);
    strokePath(ctx, [[-24, -32], [-24, -20]], "#ffffff", 3);
    ctx.restore();
  },
  key(ctx, o) {
    ctx.save();
    ctx.rotate(-0.5);
    ctx.beginPath();
    ctx.arc(-22, 0, 16, 0, Math.PI * 2);
    ctx.strokeStyle = o.c;
    ctx.lineWidth = 9;
    ctx.stroke();
    strokePath(ctx, [[-8, 0], [38, 0]], o.c, 9);
    strokePath(ctx, [[26, 0], [26, 16]], o.c, 8);
    strokePath(ctx, [[38, 0], [38, 20]], o.c, 8);
    ctx.restore();
  },
};

export function paintObject(ctx, object, t) {
  const painter = PAINTERS[object.k];
  if (!painter) return;
  ctx.save();
  ctx.translate(object.x, object.y);
  ctx.scale((object.flip || 1) * object.s, object.s);
  // Soft contact shadow for things resting near the sand.
  if (object.y > 420) ellipse(ctx, 0, 30, 34, 8, "rgba(3,20,36,0.28)");
  painter(ctx, object, t);
  ctx.restore();
}
