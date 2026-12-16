// game.js — Reef of Two Tides: state, input, HUD and overlays.
// Two near-identical reef panels, 8 differences per scene, 3 scenes,
// a giant found/remain counter, timer pressure, hints and mistakes.

import { SCENES, PANEL_W, PANEL_H, DIFFERENCES_PER_SCENE, validateScenes } from "./scenes.js";
import { drawPanel } from "./render.js";
import { ReefAudio } from "./audio.js";

const W = 1280, H = 720;
const PANEL_Y = 118;
const PANEL_X = [22, 662];
const HINTS_PER_SCENE = 3;
const MISTAKE_SECONDS = 5;

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const audio = new ReefAudio();

const state = {
  sceneIndex: 0,
  found: new Set(),
  freshId: null,
  freshUntil: 0,
  mistakes: [],
  mistakeCount: 0,
  hintsLeft: HINTS_PER_SCENE,
  hint: null,
  score: 0,
  sceneScore: 0,
  combo: 0,
  lastFindAt: -99,
  timeLeft: SCENES[0].seconds,
  mode: "playing", // playing | paused | help | sceneWin | victory | timeUp
  t: 0,
  frozen: false,
  shakeUntil: 0,
  cursor: { side: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  message: "",
  messageUntil: 0,
  totalMistakes: 0,
  totalHints: 0,
  startedAt: 0,
};

function scene() { return SCENES[state.sceneIndex]; }
function remain() { return DIFFERENCES_PER_SCENE - state.found.size; }

function startScene(index, keepScore = true) {
  state.sceneIndex = index;
  state.found = new Set();
  state.freshId = null;
  state.mistakes = [];
  state.mistakeCount = 0;
  state.hintsLeft = HINTS_PER_SCENE;
  state.hint = null;
  state.combo = 0;
  state.lastFindAt = -99;
  state.timeLeft = scene().seconds;
  state.sceneScore = 0;
  state.mode = "playing";
  if (!keepScore) {
    state.score = 0;
    state.totalMistakes = 0;
    state.totalHints = 0;
  }
  say(`${scene().name} — find all 8 differences!`, 2.6);
}

function say(text, seconds = 2) {
  state.message = text;
  state.messageUntil = state.t + seconds;
}

function useHint() {
  if (state.mode !== "playing") return;
  const unfound = scene().differences.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  if (state.hintsLeft <= 0) {
    say("No hints left in this scene!", 1.8);
    audio.playMistake();
    return;
  }
  state.hintsLeft--;
  state.totalHints++;
  state.score = Math.max(0, state.score - 100);
  const target = unfound[Math.floor(Math.random() * unfound.length)];
  state.hint = { x: target.x, y: target.y, until: state.t + 2.6 };
  say("Hint: look inside the pink ring…", 2.2);
  audio.ensureStarted();
  audio.playHint();
}

function registerFind(diff) {
  state.found.add(diff.id);
  state.freshId = diff.id;
  state.freshUntil = state.t + 1.4;
  state.combo = state.t - state.lastFindAt < 7 ? state.combo + 1 : 1;
  state.lastFindAt = state.t;
  const points = 150 + (state.combo - 1) * 40;
  state.score += points;
  state.sceneScore += points;
  if (state.hint && state.hint.x === diff.x && state.hint.y === diff.y) state.hint = null;
  audio.playFind(state.combo);
  if (remain() === 0) {
    const bonus = Math.round(state.timeLeft) * 5;
    state.score += bonus;
    state.sceneScore += bonus;
    if (state.sceneIndex === SCENES.length - 1) {
      state.mode = "victory";
      audio.playVictory();
    } else {
      state.mode = "sceneWin";
      audio.playSceneWin();
    }
  } else {
    say(`Found it — ${diff.label}!  +${points}${state.combo > 1 ? `  COMBO x${state.combo}` : ""}`, 2.4);
  }
}

function registerMistake(side, x, y) {
  state.mistakes.push({ side, x, y, at: state.t });
  state.mistakeCount++;
  state.totalMistakes++;
  state.combo = 0;
  state.score = Math.max(0, state.score - 50);
  state.timeLeft = Math.max(0, state.timeLeft - MISTAKE_SECONDS);
  state.shakeUntil = state.t + 0.35;
  say(`Not a difference — minus ${MISTAKE_SECONDS} seconds!`, 1.8);
  audio.playMistake();
  if (state.timeLeft <= 0) state.mode = "timeUp";
}

// A click in panel coordinates on either side.
export function clickPanel(side, x, y) {
  if (state.mode !== "playing") return "ignored";
  audio.ensureStarted();
  const hit = scene().differences.find((d) =>
    !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    registerFind(hit);
    return "found";
  }
  const already = scene().differences.some((d) =>
    state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (already) {
    say("Already found that one.", 1.4);
    return "already";
  }
  registerMistake(side, x, y);
  return "mistake";
}

const BUTTONS = [
  { id: "hint", label: "💡 HINT", x: 22, y: 678, w: 150, h: 36 },
  { id: "restart", label: "↻ RESTART", x: 184, y: 678, w: 150, h: 36 },
  { id: "sound", label: "🔊 SOUND", x: 946, y: 678, w: 150, h: 36 },
  { id: "help", label: "? HOW TO PLAY", x: 1108, y: 678, w: 150, h: 36 },
];

function pressButton(id) {
  audio.ensureStarted();
  if (id === "hint") useHint();
  if (id === "restart") startScene(state.sceneIndex);
  if (id === "sound") {
    audio.muted = !audio.muted;
    say(audio.muted ? "Sound off." : "Sound on.", 1.4);
  }
  if (id === "help") state.mode = state.mode === "help" ? "playing" : "help";
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener("pointerdown", (event) => {
  const p = canvasPoint(event);
  const button = BUTTONS.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (button) { pressButton(button.id); return; }
  if (state.mode === "sceneWin") { startScene(state.sceneIndex + 1); return; }
  if (state.mode === "victory" || state.mode === "timeUp") { startScene(0, false); return; }
  if (state.mode === "help" || state.mode === "paused") { state.mode = "playing"; return; }
  for (let side = 0; side < 2; side++) {
    const x = p.x - PANEL_X[side], y = p.y - PANEL_Y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) clickPanel(side, x, y);
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  audio.ensureStarted();
  if (key === "h") useHint();
  else if (key === "r") startScene(state.sceneIndex);
  else if (key === "m") pressButton("sound");
  else if (key === "?") pressButton("help");
  else if (key === "escape") {
    if (state.mode === "playing") state.mode = "paused";
    else if (state.mode === "paused" || state.mode === "help") state.mode = "playing";
  } else if (key === "enter") {
    if (state.mode === "sceneWin") startScene(state.sceneIndex + 1);
    else if (state.mode === "victory" || state.mode === "timeUp") startScene(0, false);
    else if (state.cursor.visible) clickPanel(state.cursor.side, state.cursor.x, state.cursor.y);
  } else if (key === " " && state.cursor.visible) {
    event.preventDefault();
    clickPanel(state.cursor.side, state.cursor.x, state.cursor.y);
  } else if (key === "tab") {
    event.preventDefault();
    state.cursor.side = 1 - state.cursor.side;
    state.cursor.visible = true;
  } else if (key.startsWith("arrow")) {
    event.preventDefault();
    const step = event.shiftKey ? 42 : 14;
    state.cursor.visible = true;
    if (key === "arrowleft") state.cursor.x -= step;
    if (key === "arrowright") state.cursor.x += step;
    if (key === "arrowup") state.cursor.y -= step;
    if (key === "arrowdown") state.cursor.y += step;
    state.cursor.x = Math.max(8, Math.min(PANEL_W - 8, state.cursor.x));
    state.cursor.y = Math.max(8, Math.min(PANEL_H - 8, state.cursor.y));
  }
});

// ---------- drawing the frame around the two panels ----------

function roundedRect(x, y, w, h, r, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function text(str, x, y, size, colour, align = "left", weight = 800) {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function drawHeader() {
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, "#082f4d");
  grad.addColorStop(0.5, "#0b3b66");
  grad.addColorStop(1, "#2a1454");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 104);
  text("🐙 REEF OF TWO TIDES", 24, 30, 24, "#a5f3fc");
  text(scene().name.toUpperCase(), 26, 62, 18, "#f0abfc");
  for (let i = 0; i < SCENES.length; i++) {
    ctx.beginPath();
    ctx.arc(34 + i * 24, 90, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < state.sceneIndex ? "#22c55e" : i === state.sceneIndex ? "#fde047" : "#334155";
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  text(`✗ mistakes ${state.mistakeCount}`, 1256, 94, 16, "#fca5a5", "right", 700);
  // The giant counter: readable shrunk to a thumbnail.
  const label = `FOUND ${state.found.size}/${DIFFERENCES_PER_SCENE} · ${remain()} REMAIN`;
  ctx.font = `900 46px "Segoe UI", system-ui, sans-serif`;
  const labelW = ctx.measureText(label).width;
  const pillX = W / 2 - labelW / 2 - 30;
  roundedRect(pillX, 14, labelW + 60, 76, 38, "#fde047", "#ffffff", 4);
  text(label, W / 2, 53, 46, "#172554", "center", 900);
  text(`SCORE ${String(state.score).padStart(5, "0")}`, 1256, 32, 27, "#ffffff", "right", 900);
  const urgent = state.timeLeft <= 30 && state.mode === "playing";
  text(`⏱ ${formatTime(state.timeLeft)}`, 1256, 72, 30, urgent ? "#f87171" : "#7ff3e0", "right", 900);
  // Timer bar.
  const fraction = Math.max(0, state.timeLeft / scene().seconds);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(0, 104, W, 10);
  ctx.fillStyle = fraction > 0.35 ? "#2dd4bf" : fraction > 0.16 ? "#fbbf24" : "#ef4444";
  ctx.fillRect(0, 104, W * fraction, 10);
}

function drawFooter() {
  ctx.fillStyle = "#051c30";
  ctx.fillRect(0, 674, W, 46);
  for (const b of BUTTONS) {
    const label = b.id === "hint" ? `💡 HINT ×${state.hintsLeft}`
      : b.id === "sound" ? (audio.muted ? "🔇 MUTED" : "🔊 SOUND") : b.label;
    roundedRect(b.x, b.y, b.w, b.h, 18, "#0e4a6e", "#5eead4", 2);
    text(label, b.x + b.w / 2, b.y + b.h / 2 + 1, 17, "#e0faff", "center", 800);
  }
  const centre = state.messageUntil > state.t ? state.message
    : "Click a difference in either picture · H hint · R restart · Esc pause";
  text(centre, W / 2, 697, 19, "#fef9c3", "center", 700);
}

function drawOverlayPanel(title, lines, accent) {
  ctx.fillStyle = "rgba(2,12,28,0.62)";
  ctx.fillRect(0, 104, W, 570);
  roundedRect(290, 196, 700, 330, 28, "rgba(6,36,62,0.96)", accent, 5);
  text(title, W / 2, 262, 52, accent, "center", 900);
  lines.forEach((line, i) => text(line, W / 2, 330 + i * 42, 25, "#e0faff", "center", 700));
}

function drawOverlay() {
  if (state.mode === "paused")
    drawOverlayPanel("⏸ PAUSED", ["The tide waits for you.", "Press Esc or click to keep hunting."], "#7ff3e0");
  else if (state.mode === "help")
    drawOverlayPanel("HOW TO PLAY", [
      "Two reef pictures hide 8 differences.",
      "Click a difference in EITHER picture to mark it.",
      "Wrong clicks cost 5 seconds and 50 points.",
      "H = hint ring · R = restart · M = sound · Esc = pause",
      "Arrow keys + Space play without a mouse. Tab swaps panel.",
      "Clear all 3 scenes before the tide clock runs out!",
    ], "#f0abfc");
  else if (state.mode === "sceneWin")
    drawOverlayPanel("🎉 SCENE CLEAR!", [
      `${scene().name} — all 8 differences found!`,
      `Scene score ${state.sceneScore} · Total ${state.score}`,
      `Mistakes ${state.mistakeCount} · Time left ${formatTime(state.timeLeft)}`,
      "Press Enter or click for the next scene →",
    ], "#fde047");
  else if (state.mode === "timeUp")
    drawOverlayPanel("🌊 THE TIDE CAME IN…", [
      `You found ${state.found.size} of 8 differences.`,
      `Score ${state.score} — the reef keeps its secrets.`,
      "Press Enter or click to dive again.",
    ], "#f87171");
  else if (state.mode === "victory") {
    // Confetti bubbles over the fully marked final scene.
    for (let i = 0; i < 60; i++) {
      const x = (i * 211) % W;
      const y = 120 + ((i * 137 + state.t * 60) % 540);
      ctx.beginPath();
      ctx.arc(x, y, 4 + (i % 5) * 2.4, 0, Math.PI * 2);
      ctx.strokeStyle = ["#fde047", "#5eead4", "#f0abfc", "#ffffff"][i % 4];
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    drawOverlayPanel("🏆 REEF MASTER!", [
      "All 3 scenes cleared — 24 differences found!",
      `FINAL SCORE ${state.score}`,
      `Mistakes ${state.totalMistakes} · Hints used ${state.totalHints}`,
      "Press Enter or click to play again.",
    ], "#fde047");
  }
}

function drawCursor() {
  if (!state.cursor.visible || state.mode !== "playing") return;
  const x = PANEL_X[state.cursor.side] + state.cursor.x;
  const y = PANEL_Y + state.cursor.y;
  ctx.save();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 30, y); ctx.lineTo(x - 12, y);
  ctx.moveTo(x + 12, y); ctx.lineTo(x + 30, y);
  ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 12);
  ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 30);
  ctx.stroke();
  ctx.restore();
}

function draw() {
  ctx.fillStyle = "#04182c";
  ctx.fillRect(0, 0, W, H);
  const shake = state.t < state.shakeUntil
    ? Math.sin(state.t * 70) * 7 * (state.shakeUntil - state.t) : 0;
  const view = {
    t: state.t,
    found: state.found,
    freshId: state.t < state.freshUntil ? state.freshId : null,
    hint: state.hint,
    mistakes: state.mistakes,
  };
  drawPanel(ctx, scene(), 0, PANEL_X[0] + shake, PANEL_Y, view);
  drawPanel(ctx, scene(), 1, PANEL_X[1] + shake, PANEL_Y, view);
  drawHeader();
  drawFooter();
  drawCursor();
  drawOverlay();
}

// ---------- main loop ----------

let lastStamp = performance.now();
let lastWholeSecond = -1;
function frame(stamp) {
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  if (!state.frozen) {
    state.t += dt;
    if (state.mode === "playing") {
      state.timeLeft -= dt;
      const whole = Math.ceil(state.timeLeft);
      if (whole !== lastWholeSecond) {
        lastWholeSecond = whole;
        if (whole <= 10 && whole > 0) audio.playTimeWarning();
      }
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.mode = "timeUp";
        audio.playMistake();
      }
    }
    state.mistakes = state.mistakes.filter((m) => state.t - m.at < 0.8);
  }
  draw();
  requestAnimationFrame(frame);
}

// Staged stills for screenshots: ?stage=cover|scene2|hint|victory freezes a
// real mid-game moment so the maker can photograph the game itself.
function applyStage(stage) {
  const findFirst = (n) => scene().differences.slice(0, n).forEach((d) => state.found.add(d.id));
  if (stage === "cover") {
    startScene(0, false);
    findFirst(3);
    state.score = 490; state.sceneScore = 490;
    state.timeLeft = 137; state.mistakeCount = 1; state.totalMistakes = 1;
    state.t = 12.4; state.frozen = true;
    say("Found it — the pearl appeared in the oyster!  +190", 999);
  } else if (stage === "scene2") {
    startScene(1, false);
    findFirst(4);
    state.score = 1240; state.sceneScore = 640;
    state.timeLeft = 96; state.t = 31.7; state.frozen = true;
    say("Scene 2 · Kelp Cathedral — 4 to go!", 999);
  } else if (stage === "hint") {
    startScene(2, false);
    findFirst(6);
    state.score = 2380; state.sceneScore = 980;
    state.timeLeft = 58; state.hintsLeft = 2; state.totalHints = 1;
    const target = scene().differences[6];
    state.t = 47.2; state.frozen = true;
    state.hint = { x: target.x, y: target.y, until: 9999 };
    say("Hint: look inside the pink ring…", 999);
  } else if (stage === "victory") {
    startScene(2, false);
    findFirst(8);
    state.score = 4120; state.sceneScore = 1510;
    state.timeLeft = 74; state.totalMistakes = 3; state.totalHints = 2;
    state.t = 63.5; state.frozen = true;
    state.mode = "victory";
  }
}

const problems = validateScenes();
if (problems.length) console.error("scene data problems:", problems);
const stage = new URLSearchParams(location.search).get("stage");
if (stage) applyStage(stage);
else startScene(0, false);

// Test hook: lets the maker's play-test read state without reaching inside.
window.__reef = {
  get found() { return state.found.size; },
  get mode() { return state.mode; },
  get score() { return state.score; },
  get sceneIndex() { return state.sceneIndex; },
  differences: () => scene().differences.map((d) => ({ id: d.id, x: d.x, y: d.y, r: d.r })),
  panelOrigin: (side) => ({ x: PANEL_X[side], y: PANEL_Y }),
};

requestAnimationFrame(frame);
