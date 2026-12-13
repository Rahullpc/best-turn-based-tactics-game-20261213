// BENTENG PASANG — mouse + keyboard input: click move/attack/abilities,
// Tab next hero, Space end turn, 1-4 abilities, Esc cancel, M mute.
window.BP = window.BP || {};
BP.canvasPoint = function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (BP.LAYOUT.W / rect.width),
    y: (event.clientY - rect.top) * (BP.LAYOUT.H / rect.height),
  };
};
BP.tileFromPoint = function tileFromPoint(state, point) {
  if (!state.board) return null;
  const m = BP.boardMetrics(state);
  const x = Math.floor((point.x - m.ox) / m.ts), y = Math.floor((point.y - m.oy) / m.ts);
  return BP.tileAt(state.board, x, y) ? { x, y } : null;
};
BP.buttonAt = function buttonAt(state, point) {
  return (state.buttons || []).find(b =>
    point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h) || null;
};
BP.startMode = function startMode(state, modeId) {
  BP.audio.play("select");
  if (modeId === "campaign") { state.screen = "campaign"; return; }
  if (modeId === "skirmish") {
    const seed = Math.floor(Math.random() * 100000);
    BP.startBattle(state, seed % 12, "skirmish", seed, 1);
  } else if (modeId === "daily") {
    const today = new Date();
    const seed = BP.hashSeed(today.getFullYear() + "-" + (today.getMonth() + 1) + "-" + today.getDate());
    BP.startBattle(state, seed % 12, "daily", seed % 100000, 1);
  } else if (modeId === "endless") {
    BP.startBattle(state, 3, "endless", Math.floor(Math.random() * 100000), 1);
  }
};
// Resolve an armed ability click on a tile/unit. Returns true if consumed.
BP.tryUseArmedAbility = function tryUseArmedAbility(state, tile) {
  const unit = state.activeUnit;
  if (!unit || state.armedAbility < 0) return false;
  const ab = unit.abilities[state.armedAbility];
  const dist = BP.manhattan(unit.x, unit.y, tile.x, tile.y);
  const targetUnit = BP.unitAt(state, tile.x, tile.y);
  const needsFoe = ["damage","stun","poison","burn","root","mark","weak","knockback","pull","lifesteal"].indexOf(ab.kind) >= 0;
  const needsAlly = ["heal","shield","cleanse","regen","buffmove"].indexOf(ab.kind) >= 0 && ab.radius === 0;
  if (ab.kind === "tidepush" || ab.kind === "buffrange") {
    BP.useAbility(state, unit, state.armedAbility, { x:unit.x, y:unit.y, unit });
  } else if (needsFoe) {
    if (!targetUnit || targetUnit.side !== "foe" || dist > ab.range) return false;
    BP.useAbility(state, unit, state.armedAbility, { x:tile.x, y:tile.y, unit:targetUnit });
  } else if (needsAlly) {
    if (!targetUnit || targetUnit.side !== "hero" || dist > ab.range) return false;
    BP.useAbility(state, unit, state.armedAbility, { x:tile.x, y:tile.y, unit:targetUnit });
  } else if (ab.kind === "teleport" || ab.kind === "summon") {
    const dest = BP.tileAt(state.board, tile.x, tile.y);
    if (dist > ab.range || targetUnit || !BP.canEnterTile(state, unit, dest)) return false;
    BP.useAbility(state, unit, state.armedAbility, { x:tile.x, y:tile.y, unit:null });
  } else { // AoE / area heal: any tile in range
    if (dist > ab.range) return false;
    BP.useAbility(state, unit, state.armedAbility, { x:tile.x, y:tile.y, unit:targetUnit });
  }
  state.armedAbility = -1;
  BP.refreshHighlights(state);
  BP.afterPlayerAction(state);
  return true;
};
BP.afterPlayerAction = function afterPlayerAction(state) {
  BP.checkBattleEnd(state);
  if (state.over) { BP.onBattleOver(state); BP.refreshHighlights(state); return; }
  BP.maybeAutoAdvance(state);
};
// One board click during battle.
BP.handleBoardClick = function handleBoardClick(state, tile) {
  if (state.over) { BP.continueAfterBattle(state); return; }
  const unit = state.activeUnit;
  if (!unit || unit.side !== "hero" || state.busy) return;
  if (state.armedAbility >= 0 && BP.tryUseArmedAbility(state, tile)) return;
  const clicked = BP.unitAt(state, tile.x, tile.y);
  // Attack a foe in range.
  if (clicked && clicked.side === "foe" && !unit.acted &&
      BP.manhattan(unit.x, unit.y, clicked.x, clicked.y) <= BP.effectiveRange(state, unit)) {
    state.selected = clicked;
    BP.performAttack(state, unit, clicked);
    BP.refreshHighlights(state);
    BP.afterPlayerAction(state);
    return;
  }
  // Inspect any unit.
  if (clicked && clicked !== unit) { state.selected = clicked; BP.audio.play("click"); return; }
  // Move to a highlighted tile.
  if (!unit.moved && state.highlightMove && state.highlightMove[BP.tileKey(tile.x, tile.y)] !== undefined) {
    unit.x = tile.x; unit.y = tile.y; unit.moved = true;
    BP.audio.play("move");
    const dest = BP.tileAt(state.board, tile.x, tile.y);
    BP.logLine(state, unit.name + " moves to " + BP.TERRAIN_BY_ID[dest.terrain].gloss +
      (BP.isTileFlooded(state, dest) ? " (flooded)" : "") + ".", "info");
    BP.checkBattleEnd(state); // seize objective
    BP.refreshHighlights(state);
    BP.afterPlayerAction(state);
    return;
  }
  state.selected = unit;
};
BP.handleButton = function handleButton(state, button) {
  if (!button) return false;
  if (button.id === "mode") BP.startMode(state, BP.MODES[button.index].id);
  else if (button.id === "campaign-map") {
    BP.audio.play("select");
    BP.startBattle(state, button.index, "campaign", 1000 + button.index * 77, 1);
  } else if (button.id === "ability") {
    const unit = state.activeUnit;
    if (unit && unit.side === "hero" && !unit.acted && unit.cooldowns[button.index] === 0) {
      state.armedAbility = state.armedAbility === button.index ? -1 : button.index;
      BP.audio.play("click");
      const ab = unit.abilities[button.index];
      if (state.armedAbility >= 0 && (ab.kind === "tidepush" || ab.kind === "buffrange" ||
          (ab.kind === "shield" && ab.range === 0) || (ab.kind === "heal" && ab.range === 0)))
        BP.tryUseArmedAbility(state, { x:unit.x, y:unit.y });
      BP.refreshHighlights(state);
    }
  } else if (button.id === "endturn") BP.endActiveTurn(state);
  else if (button.id === "menu") { state.screen = "title"; BP.audio.play("click"); }
  else if (button.id === "relic") {
    const relic = state.draftChoices[button.index];
    if (relic && state.save.relics.indexOf(relic.id) < 0) state.save.relics.push(relic.id);
    BP.storeSave(state.save);
    BP.audio.play("relic");
    state.screen = "campaign";
  } else return false;
  return true;
};
BP.updateHover = function updateHover(state, point) {
  if (state.screen !== "battle") return;
  const tile = BP.tileFromPoint(state, point);
  state.hoverTile = tile;
  const unit = state.activeUnit;
  if (tile && unit && unit.side === "hero" && !unit.acted) {
    const foe = BP.unitAt(state, tile.x, tile.y);
    if (foe && foe.side === "foe" &&
        BP.manhattan(unit.x, unit.y, foe.x, foe.y) <= BP.effectiveRange(state, unit)) {
      state.forecast = Object.assign({ attacker:unit, defender:foe },
        BP.forecastAttack(state, unit, foe));
      return;
    }
  }
  if (!state.shotMode) state.forecast = null;
};
BP.attachInput = function attachInput(canvas) {
  canvas.addEventListener("mousemove", event =>
    BP.updateHover(BP.state, BP.canvasPoint(canvas, event)));
  canvas.addEventListener("click", event => {
    const state = BP.state;
    BP.audio.ensure();
    const point = BP.canvasPoint(canvas, event);
    if (BP.handleButton(state, BP.buttonAt(state, point))) return;
    if (state.screen === "battle") {
      const tile = BP.tileFromPoint(state, point);
      if (tile) BP.handleBoardClick(state, tile);
      else if (state.over) BP.continueAfterBattle(state);
    }
  });
  document.addEventListener("keydown", event => {
    const state = BP.state;
    const key = event.key.toLowerCase();
    if (key === "m") { BP.audio.toggleMute(); return; }
    if (state.screen === "title") {
      if (key === "c") state.screen = "campaign";
      else if (key === "x") state.screen = "codex";
      else if (key === "enter") BP.startMode(state, "campaign");
      return;
    }
    if (key === "escape") {
      if (state.screen === "battle" && state.armedAbility >= 0) {
        state.armedAbility = -1; BP.refreshHighlights(state);
      } else if (state.screen !== "battle") state.screen = "title";
      return;
    }
    if (state.screen !== "battle") return;
    if (key === " ") { event.preventDefault(); BP.endActiveTurn(state); }
    else if (key === "tab") {
      event.preventDefault();
      // Tab cycles inspection among living heroes.
      const heroes = BP.livingUnits(state, "hero");
      const idx = heroes.indexOf(state.selected);
      state.selected = heroes[(idx + 1) % heroes.length] || state.activeUnit;
      BP.audio.play("click");
    } else if (["1","2","3","4"].indexOf(key) >= 0) {
      BP.handleButton(state, { id:"ability", index:parseInt(key, 10) - 1 });
    }
  });
};
