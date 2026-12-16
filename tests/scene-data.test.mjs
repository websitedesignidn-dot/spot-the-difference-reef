// scene-data.test.mjs — integrity tests for the difference data.
// Run: node tests/scene-data.test.mjs
import { SCENES, PANEL_W, PANEL_H, DIFFERENCES_PER_SCENE, validateScenes }
  from "../game/src/scenes.js";
import { panelObjects } from "../game/src/render.js";

let passed = 0, failed = 0;
function check(name, condition) {
  if (condition) { passed++; }
  else { failed++; console.error(`FAIL: ${name}`); }
}

check("validateScenes reports no problems", validateScenes().length === 0);
check("three scenes", SCENES.length === 3);

for (const scene of SCENES) {
  check(`${scene.id}: 8 differences`, scene.differences.length === DIFFERENCES_PER_SCENE);
  check(`${scene.id}: timer is sane`, scene.seconds >= 90 && scene.seconds <= 300);
  check(`${scene.id}: at least 28 objects`, scene.objects.length >= 28);
  const kinds = new Set(scene.differences.map((d) => d.kind));
  check(`${scene.id}: uses at least 3 difference kinds`, kinds.size >= 3);
  for (const d of scene.differences) {
    check(`${d.id}: inside panel`, d.x >= 0 && d.x <= PANEL_W && d.y >= 0 && d.y <= PANEL_H);
    check(`${d.id}: radius sane`, d.r >= 28 && d.r <= 72);
    check(`${d.id}: has a label`, typeof d.label === "string" && d.label.length > 8);
    if (d.kind === "remove" || d.kind === "recolor" || d.kind === "move") {
      const target = scene.objects[d.obj];
      check(`${d.id}: click point sits on its object`,
        Math.hypot(target.x - d.x, target.y - d.y) <= 14);
    }
    if (d.kind === "recolor")
      check(`${d.id}: alternate colour differs`, d.alt !== scene.objects[d.obj].c);
    if (d.kind === "add")
      check(`${d.id}: added object at click point`,
        Math.hypot(d.extra.x - d.x, d.extra.y - d.y) <= 14);
  }
  // No two differences overlap so much that one click could mean both.
  for (let i = 0; i < scene.differences.length; i++)
    for (let j = i + 1; j < scene.differences.length; j++) {
      const a = scene.differences[i], b = scene.differences[j];
      check(`${scene.id}: ${a.id} and ${b.id} are separable`,
        Math.hypot(a.x - b.x, a.y - b.y) > Math.min(a.r, b.r));
    }
  // The right panel really differs: object count changes by adds/removes.
  const left = panelObjects(scene, 0), right = panelObjects(scene, 1);
  const adds = scene.differences.filter((d) => d.kind === "add").length;
  const removes = scene.differences.filter((d) => d.kind === "remove").length;
  check(`${scene.id}: right panel count = left + adds - removes`,
    right.length === left.length + adds - removes);
  check(`${scene.id}: panels are not identical`,
    JSON.stringify(left) !== JSON.stringify(right));
}

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
