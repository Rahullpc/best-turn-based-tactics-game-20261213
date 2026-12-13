// BENTENG PASANG — enemy AI: BFS approach (tide-aware), target selection,
// healer support, boss telegraphed AoE (red tiles explode next round).
window.BP = window.BP || {};
// Pick a target hero by behavior: hunters/brutes take the weakest in reach
// of their senses, others the nearest; healers look at wounded allies.
BP.aiChooseTarget = function aiChooseTarget(state, unit) {
  const heroes = BP.livingUnits(state, "hero");
  if (!heroes.length) return null;
  const byDist = heroes.slice().sort((a, b) =>
    BP.manhattan(unit.x, unit.y, a.x, a.y) - BP.manhattan(unit.x, unit.y, b.x, b.y));
  if (unit.behavior === "hunter" || unit.behavior === "boss")
    return heroes.slice().sort((a, b) => a.hp - b.hp)[0];
  return byDist[0];
};
// Best reachable tile: closest to target while (for ranged) keeping range,
// preferring cover and dry high ground, avoiding flood unless amphibious.
BP.aiChooseMoveTile = function aiChooseMoveTile(state, unit, target) {
  const reach = BP.reachableTiles(state, unit);
  const range = BP.effectiveRange(state, unit);
  let best = { x: unit.x, y: unit.y }, bestScore = -Infinity;
  const candidates = [{ x: unit.x, y: unit.y }].concat(
    Object.keys(reach.dist).map(k => { const [x, y] = k.split(",").map(Number); return { x, y }; }));
  candidates.forEach(c => {
    const d = BP.manhattan(c.x, c.y, target.x, target.y);
    const tile = BP.tileAt(state.board, c.x, c.y);
    let score = 0;
    if (unit.range >= 3) score -= Math.abs(d - range) * 10;   // ranged keeps distance
    else score -= d * 10;
    if (d <= range) score += 60;                              // can attack from here
    score += BP.TERRAIN_BY_ID[tile.terrain].cover * 0.4;      // prefer cover
    score += tile.elev * 4;                                   // prefer high ground
    if (BP.isTileFlooded(state, tile) && !unit.amphibious) score -= 80;
    if (state.telegraph.some(t => t.x === c.x && t.y === c.y)) score -= 50;
    if (score > bestScore) { bestScore = score; best = c; }
  });
  return best;
};
// Bosses telegraph a 3x3 AoE on the densest hero cluster every 3rd round;
// it explodes at the start of the boss's next turn (red tiles = move!).
BP.bossTelegraph = function bossTelegraph(state, boss) {
  const heroes = BP.livingUnits(state, "hero");
  if (!heroes.length) return;
  let center = heroes[0], bestCount = -1;
  heroes.forEach(h => {
    const n = heroes.filter(o => BP.manhattan(h.x, h.y, o.x, o.y) <= 1).length;
    if (n > bestCount) { bestCount = n; center = h; }
  });
  state.telegraph = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = center.x + dx, y = center.y + dy;
    if (BP.tileAt(state.board, x, y)) state.telegraph.push({ x, y });
  }
  state.telegraphName = boss.aoeName || "Boss AoE";
  BP.logLine(state, "⚠ " + boss.name + " telegraphs " + state.telegraphName + " — red tiles explode next round!", "bad");
  BP.audio.play("warn");
};
BP.resolveTelegraph = function resolveTelegraph(state, boss) {
  if (!state.telegraph.length) return;
  BP.logLine(state, state.telegraphName + " erupts!", "bad");
  BP.audio.play("boom");
  state.telegraph.forEach(t => {
    state.fx.push({ x:t.x, y:t.y, text:"💥", color:"#ff8a5a", t:0 });
    const u = BP.unitAt(state, t.x, t.y);
    if (u && u.side === "hero") BP.applyDamage(state, u, Math.max(1, boss.atk - u.def), boss, state.telegraphName);
  });
  state.telegraph = [];
  BP.checkBattleEnd(state);
};
// One full enemy turn: maybe telegraph/resolve, move, then attack/heal.
BP.aiTakeTurn = function aiTakeTurn(state, unit) {
  if (unit.hp <= 0 || state.over) return;
  if (unit.boss) {
    if (state.telegraph.length) BP.resolveTelegraph(state, unit);
    else if (state.round % 3 === 0) { BP.bossTelegraph(state, unit); unit.acted = true; unit.moved = true; return; }
  }
  if (unit.behavior === "healer") {
    const wounded = BP.livingUnits(state, "foe").filter(u => u !== unit && u.hp < u.maxhp * 0.7)
      .sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp)[0];
    if (wounded) {
      const dest = BP.aiChooseMoveTile(state, unit, wounded);
      unit.x = dest.x; unit.y = dest.y; unit.moved = true;
      if (BP.manhattan(unit.x, unit.y, wounded.x, wounded.y) <= BP.effectiveRange(state, unit)) {
        BP.healUnit(state, wounded, 10);
        BP.logLine(state, unit.name + " mends " + wounded.name + ".", "bad");
        unit.acted = true; return;
      }
    }
  }
  const target = BP.aiChooseTarget(state, unit);
  if (!target) return;
  const dest = BP.aiChooseMoveTile(state, unit, target);
  unit.x = dest.x; unit.y = dest.y; unit.moved = true;
  // Attack the weakest hero now in range (brutes splash adjacent heroes).
  const inRange = BP.livingUnits(state, "hero")
    .filter(h => BP.manhattan(unit.x, unit.y, h.x, h.y) <= BP.effectiveRange(state, unit))
    .sort((a, b) => a.hp - b.hp);
  if (inRange.length) {
    BP.performAttack(state, unit, inRange[0]);
    if (unit.behavior === "brute") {
      BP.livingUnits(state, "hero")
        .filter(h => h !== inRange[0] && BP.manhattan(unit.x, unit.y, h.x, h.y) <= 1)
        .forEach(h => BP.applyDamage(state, h, 4, unit, "splash"));
    }
    // Serpent poison, shaman weakness: signature status on hit.
    if (inRange[0].hp > 0 && unit.foeId === "ular") BP.addStatus(state, inRange[0], "poison", 2);
    if (inRange[0].hp > 0 && unit.foeId === "dukunhitam") BP.addStatus(state, inRange[0], "weak", 2);
  } else {
    BP.logLine(state, unit.name + " advances through the " +
      BP.TERRAIN_BY_ID[BP.tileAt(state.board, unit.x, unit.y).terrain].gloss.toLowerCase() + ".", "info");
  }
  unit.acted = true;
  BP.checkBattleEnd(state);
};
