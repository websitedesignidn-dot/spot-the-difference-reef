// scenes.js — the three reef scenes: object layouts and the 8 hidden
// differences in each. Panel space is 596 x 552 units; every difference
// names the object it changes so the two panels can never drift apart.

export const PANEL_W = 596;
export const PANEL_H = 552;
export const DIFFERENCES_PER_SCENE = 8;

// Object kinds painted by reef-art.js:
// fish, clownfish, jellyfish, turtle, octopus, seahorse, crab, starfish,
// shell, oyster, pearl, chest, bell, anchor, bottle, urchin, anemone,
// coralBranch, coralFan, brainCoral, kelp, rock, lantern, gem, key

export const SCENES = [
  {
    id: "reef",
    name: "Scene 1 · Coral Reef",
    seconds: 180,
    seed: 1103,
    sky: ["#0e7fa8", "#0a4d7a", "#062a52"],
    sand: "#e8c98a",
    glow: "#7ff3e0",
    objects: [
      { k: "rock", x: 70, y: 470, s: 1.5, c: "#274b63" },
      { k: "rock", x: 520, y: 478, s: 1.7, c: "#1f405a" },
      { k: "kelp", x: 34, y: 520, s: 1.25, c: "#1fae72" },
      { k: "kelp", x: 566, y: 524, s: 1.4, c: "#15965f" },
      { k: "coralBranch", x: 96, y: 516, s: 1.25, c: "#ff5d8f" },
      { k: "coralBranch", x: 470, y: 522, s: 1.1, c: "#ff8c42" },
      { k: "coralFan", x: 176, y: 500, s: 1.15, c: "#c084fc" },
      { k: "brainCoral", x: 400, y: 524, s: 1.1, c: "#f472b6" },
      { k: "anemone", x: 258, y: 520, s: 1.0, c: "#34d399" },
      { k: "anemone", x: 540, y: 430, s: 0.85, c: "#fbbf24" },
      { k: "turtle", x: 300, y: 150, s: 1.35, c: "#2fbf8f", flip: 1 },
      { k: "jellyfish", x: 468, y: 104, s: 1.15, c: "#f0abfc" },
      { k: "jellyfish", x: 108, y: 84, s: 0.8, c: "#67e8f9" },
      { k: "fish", x: 150, y: 196, s: 1.0, c: "#ffb020", flip: 1 },
      { k: "fish", x: 206, y: 232, s: 0.8, c: "#38bdf8", flip: 1 },
      { k: "fish", x: 430, y: 216, s: 0.9, c: "#fb7185", flip: -1 },
      { k: "fish", x: 492, y: 262, s: 0.75, c: "#a3e635", flip: -1 },
      { k: "clownfish", x: 262, y: 452, s: 0.95, c: "#ff7a1a", flip: 1 },
      { k: "octopus", x: 486, y: 452, s: 1.2, c: "#e879f9" },
      { k: "chest", x: 128, y: 486, s: 1.15, c: "#8a5a2b" },
      { k: "oyster", x: 330, y: 512, s: 1.05, c: "#94a3b8" },
      { k: "starfish", x: 214, y: 532, s: 0.9, c: "#fb923c" },
      { k: "seahorse", x: 382, y: 330, s: 1.0, c: "#facc15", flip: -1 },
      { k: "crab", x: 430, y: 536, s: 0.85, c: "#ef4444" },
      { k: "urchin", x: 66, y: 540, s: 0.8, c: "#312e81" },
      { k: "shell", x: 300, y: 542, s: 0.8, c: "#fda4af" },
      { k: "shell", x: 556, y: 536, s: 0.7, c: "#fde68a" },
      { k: "gem", x: 146, y: 446, s: 0.8, c: "#22d3ee" },
      { k: "bottle", x: 352, y: 478, s: 0.85, c: "#10b981" },
      { k: "fish", x: 88, y: 300, s: 0.7, c: "#f472b6", flip: 1 },
      { k: "fish", x: 524, y: 352, s: 0.8, c: "#facc15", flip: -1 },
    ],
    differences: [
      { id: "reef-fish-gone", kind: "remove", obj: 13, x: 150, y: 196, r: 44, label: "the amber fish vanished" },
      { id: "reef-jelly-colour", kind: "recolor", obj: 11, x: 468, y: 104, r: 52, alt: "#22d3ee", label: "the jellyfish turned cyan" },
      { id: "reef-pearl", kind: "add", x: 330, y: 500, r: 42, extra: { k: "pearl", x: 330, y: 500, s: 1.0, c: "#ffffff" }, label: "a pearl appeared in the oyster" },
      { id: "reef-starfish-moved", kind: "move", obj: 21, x: 214, y: 532, r: 46, dx: 58, dy: -6, label: "the starfish crawled right" },
      { id: "reef-clown-stripe", kind: "recolor", obj: 17, x: 262, y: 452, r: 44, alt: "#38bdf8", label: "the clownfish turned blue" },
      { id: "reef-gem-gone", kind: "remove", obj: 27, x: 146, y: 446, r: 40, label: "the teal gem is missing" },
      { id: "reef-seahorse-colour", kind: "recolor", obj: 22, x: 382, y: 330, r: 46, alt: "#fb7185", label: "the seahorse turned pink" },
      { id: "reef-extra-shell", kind: "add", x: 168, y: 544, r: 40, extra: { k: "shell", x: 168, y: 544, s: 0.85, c: "#c084fc" }, label: "a violet shell appeared" },
    ],
  },
  {
    id: "kelp",
    name: "Scene 2 · Kelp Cathedral",
    seconds: 165,
    seed: 2718,
    sky: ["#0b8a7a", "#075e63", "#04304a"],
    sand: "#d9bd7f",
    glow: "#a7f3d0",
    objects: [
      { k: "rock", x: 120, y: 486, s: 1.6, c: "#1d4a4a" },
      { k: "rock", x: 470, y: 492, s: 1.4, c: "#173f42" },
      { k: "kelp", x: 52, y: 530, s: 1.7, c: "#16a34a" },
      { k: "kelp", x: 140, y: 536, s: 1.45, c: "#22c55e" },
      { k: "kelp", x: 452, y: 532, s: 1.6, c: "#15803d" },
      { k: "kelp", x: 546, y: 528, s: 1.35, c: "#4ade80" },
      { k: "kelp", x: 250, y: 540, s: 1.2, c: "#65a30d" },
      { k: "coralBranch", x: 330, y: 524, s: 1.0, c: "#f43f5e" },
      { k: "coralFan", x: 210, y: 506, s: 1.0, c: "#fb923c" },
      { k: "anemone", x: 392, y: 528, s: 0.95, c: "#e879f9" },
      { k: "turtle", x: 410, y: 128, s: 1.1, c: "#34d399", flip: -1 },
      { k: "jellyfish", x: 170, y: 118, s: 1.0, c: "#fda4af" },
      { k: "jellyfish", x: 520, y: 196, s: 0.75, c: "#a5b4fc" },
      { k: "fish", x: 96, y: 240, s: 0.9, c: "#facc15", flip: 1 },
      { k: "fish", x: 300, y: 190, s: 0.85, c: "#fb7185", flip: 1 },
      { k: "fish", x: 356, y: 252, s: 0.7, c: "#38bdf8", flip: 1 },
      { k: "fish", x: 500, y: 308, s: 0.85, c: "#ffb020", flip: -1 },
      { k: "clownfish", x: 180, y: 392, s: 0.9, c: "#ff7a1a", flip: 1 },
      { k: "seahorse", x: 96, y: 380, s: 1.05, c: "#f472b6", flip: 1 },
      { k: "octopus", x: 300, y: 470, s: 1.05, c: "#818cf8" },
      { k: "anchor", x: 486, y: 470, s: 1.15, c: "#64748b" },
      { k: "lantern", x: 392, y: 356, s: 0.95, c: "#fbbf24" },
      { k: "starfish", x: 330, y: 544, s: 0.85, c: "#e879f9" },
      { k: "crab", x: 240, y: 540, s: 0.8, c: "#f97316" },
      { k: "urchin", x: 420, y: 540, s: 0.75, c: "#1e293b" },
      { k: "shell", x: 70, y: 544, s: 0.75, c: "#fde68a" },
      { k: "oyster", x: 540, y: 522, s: 0.9, c: "#a8a29e" },
      { k: "gem", x: 262, y: 320, s: 0.75, c: "#34d399" },
      { k: "bottle", x: 160, y: 478, s: 0.8, c: "#0ea5e9" },
      { k: "fish", x: 452, y: 392, s: 0.7, c: "#a3e635", flip: -1 },
    ],
    differences: [
      { id: "kelp-jelly-gone", kind: "remove", obj: 12, x: 520, y: 196, r: 44, label: "the small jellyfish vanished" },
      { id: "kelp-lantern-colour", kind: "recolor", obj: 21, x: 392, y: 356, r: 46, alt: "#22d3ee", label: "the lantern glows cyan" },
      { id: "kelp-anchor-moved", kind: "move", obj: 20, x: 486, y: 470, r: 52, dx: -62, dy: 4, label: "the anchor shifted left" },
      { id: "kelp-extra-pearl", kind: "add", x: 540, y: 510, r: 40, extra: { k: "pearl", x: 540, y: 510, s: 0.9, c: "#ffffff" }, label: "a pearl appeared" },
      { id: "kelp-fish-colour", kind: "recolor", obj: 14, x: 300, y: 190, r: 44, alt: "#a3e635", label: "the rose fish turned lime" },
      { id: "kelp-gem-gone", kind: "remove", obj: 27, x: 262, y: 320, r: 40, label: "the green gem is missing" },
      { id: "kelp-starfish-colour", kind: "recolor", obj: 22, x: 330, y: 544, r: 42, alt: "#38bdf8", label: "the starfish turned blue" },
      { id: "kelp-extra-fish", kind: "add", x: 210, y: 286, r: 44, extra: { k: "fish", x: 210, y: 286, s: 0.85, c: "#e879f9", flip: 1 }, label: "a magenta fish appeared" },
    ],
  },
  {
    id: "bell",
    name: "Scene 3 · The Sunken Bell",
    seconds: 150,
    seed: 4099,
    sky: ["#155e9e", "#0b2f66", "#050f33"],
    sand: "#cbb27e",
    glow: "#93c5fd",
    objects: [
      { k: "rock", x: 90, y: 478, s: 1.7, c: "#1e3a5f" },
      { k: "rock", x: 500, y: 484, s: 1.55, c: "#16294a" },
      { k: "bell", x: 298, y: 300, s: 1.7, c: "#d4a017" },
      { k: "kelp", x: 40, y: 528, s: 1.3, c: "#0d9488" },
      { k: "kelp", x: 558, y: 530, s: 1.45, c: "#14b8a6" },
      { k: "coralBranch", x: 120, y: 520, s: 1.15, c: "#ff5d8f" },
      { k: "coralBranch", x: 478, y: 526, s: 1.05, c: "#c084fc" },
      { k: "coralFan", x: 196, y: 504, s: 1.05, c: "#fb7185" },
      { k: "brainCoral", x: 404, y: 528, s: 1.0, c: "#f59e0b" },
      { k: "anemone", x: 262, y: 528, s: 0.95, c: "#22d3ee" },
      { k: "jellyfish", x: 120, y: 110, s: 1.1, c: "#67e8f9" },
      { k: "jellyfish", x: 486, y: 92, s: 0.9, c: "#f0abfc" },
      { k: "turtle", x: 452, y: 196, s: 1.0, c: "#2fbf8f", flip: -1 },
      { k: "fish", x: 160, y: 220, s: 0.9, c: "#ffb020", flip: 1 },
      { k: "fish", x: 224, y: 272, s: 0.75, c: "#38bdf8", flip: 1 },
      { k: "fish", x: 392, y: 300, s: 0.8, c: "#fb7185", flip: -1 },
      { k: "clownfish", x: 150, y: 420, s: 0.9, c: "#ff7a1a", flip: 1 },
      { k: "octopus", x: 452, y: 448, s: 1.15, c: "#f472b6" },
      { k: "chest", x: 96, y: 492, s: 1.05, c: "#7c4a21" },
      { k: "key", x: 338, y: 470, s: 0.95, c: "#fde047" },
      { k: "starfish", x: 520, y: 536, s: 0.85, c: "#fb923c" },
      { k: "seahorse", x: 352, y: 168, s: 0.95, c: "#a3e635", flip: -1 },
      { k: "crab", x: 196, y: 542, s: 0.8, c: "#ef4444" },
      { k: "urchin", x: 300, y: 542, s: 0.75, c: "#312e81" },
      { k: "shell", x: 420, y: 544, s: 0.75, c: "#fda4af" },
      { k: "oyster", x: 240, y: 486, s: 0.95, c: "#94a3b8" },
      { k: "lantern", x: 84, y: 330, s: 0.9, c: "#fbbf24" },
      { k: "gem", x: 508, y: 356, s: 0.8, c: "#e879f9" },
      { k: "bottle", x: 386, y: 420, s: 0.8, c: "#10b981" },
      { k: "anchor", x: 168, y: 340, s: 0.95, c: "#64748b" },
    ],
    differences: [
      { id: "bell-clapper-colour", kind: "recolor", obj: 2, x: 298, y: 300, r: 64, alt: "#94a3b8", label: "the great bell turned silver" },
      { id: "bell-key-gone", kind: "remove", obj: 19, x: 338, y: 470, r: 42, label: "the golden key is missing" },
      { id: "bell-jelly-colour", kind: "recolor", obj: 10, x: 120, y: 110, r: 52, alt: "#fbbf24", label: "the jellyfish turned amber" },
      { id: "bell-extra-pearl", kind: "add", x: 240, y: 474, r: 40, extra: { k: "pearl", x: 240, y: 474, s: 0.9, c: "#ffffff" }, label: "a pearl appeared" },
      { id: "bell-fish-moved", kind: "move", obj: 13, x: 160, y: 220, r: 48, dx: 54, dy: 34, label: "the amber fish darted away" },
      { id: "bell-gem-gone", kind: "remove", obj: 27, x: 508, y: 356, r: 40, label: "the violet gem is missing" },
      { id: "bell-seahorse-colour", kind: "recolor", obj: 21, x: 352, y: 168, r: 44, alt: "#38bdf8", label: "the seahorse turned blue" },
      { id: "bell-extra-star", kind: "add", x: 66, y: 452, r: 40, extra: { k: "starfish", x: 66, y: 452, s: 0.8, c: "#22d3ee" }, label: "a cyan starfish appeared" },
    ],
  },
];

// Validate the scene data the game and the tests both rely on.
export function validateScenes(scenes = SCENES) {
  const problems = [];
  scenes.forEach((scene, si) => {
    if (scene.differences.length !== DIFFERENCES_PER_SCENE)
      problems.push(`scene ${si} has ${scene.differences.length} differences`);
    const ids = new Set();
    scene.differences.forEach((d) => {
      if (ids.has(d.id)) problems.push(`duplicate difference id ${d.id}`);
      ids.add(d.id);
      if (!(d.x >= 0 && d.x <= PANEL_W && d.y >= 0 && d.y <= PANEL_H))
        problems.push(`${d.id} is outside the panel`);
      if (!(d.r >= 28 && d.r <= 72)) problems.push(`${d.id} radius ${d.r} is not sane`);
      if ((d.kind === "remove" || d.kind === "recolor" || d.kind === "move") &&
          !(d.obj >= 0 && d.obj < scene.objects.length))
        problems.push(`${d.id} points at missing object ${d.obj}`);
      if (d.kind === "add" && !d.extra) problems.push(`${d.id} adds nothing`);
      if (d.kind === "recolor" && !d.alt) problems.push(`${d.id} has no alternate colour`);
      if (d.kind === "move" && !(Math.abs(d.dx) + Math.abs(d.dy) >= 40))
        problems.push(`${d.id} barely moves`);
    });
    scene.objects.forEach((o, oi) => {
      if (!(o.x >= -40 && o.x <= PANEL_W + 40 && o.y >= -40 && o.y <= PANEL_H + 20))
        problems.push(`scene ${si} object ${oi} (${o.k}) is off-panel`);
    });
  });
  return problems;
}
