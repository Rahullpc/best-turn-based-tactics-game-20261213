// BENTENG PASANG — game state, battle setup for 4 modes, initiative turn
// engine, deterministic screenshot scenes, render loop.
window.BP = window.BP || {};
BP.canvas = null; BP.ctx = null;
BP.newState = function newState() {
  return {
    screen:"title", save:BP.loadSave(), shotMode:false, seed:7,
    mapDef:BP.MAPS[0], mapIndex:0, mode:"campaign", modeLabel:"Campaign",
    board:null, units:[], queue:[], queueIndex:0, activeUnit:null, selected:null,
    round:1, tidePhase:0, tideOffset:0, tidePushes:0, weather:"cerah",
    log:[], fx:[], kills:0, over:null, bossSpawned:false, telegraph:[], telegraphName:"",
    highlightMove:null, highlightRange:null, hoverTile:null, forecast:null,
    armedAbility:-1, buttons:[], draftChoices:[], relics:[], rng:BP.makeRng(7),
    wave:1, busy:false, startedAt:Date.now(),
  };
};
BP.state = BP.newState();
// ---- battle construction -------------------------------------------------
BP.spawnPositions = function spawnPositions(state, count, side) {
  const spots = [];
  const cols = state.board.cols, rows = state.board.rows;
  const candidates = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const tile = BP.tileAt(state.board, x, y);
    if (BP.TERRAIN_BY_ID[tile.terrain].cost >= 99 || tile.terrain === "saluran") continue;
    const score = side === "hero" ? (x + (rows - y)) : ((cols - x) + y);
    candidates.push({ x, y, score: score + state.rng() * 2.4 });
  }
  candidates.sort((a, b) => a.score - b.score);
  candidates.forEach(c => {
    if (spots.length < count && !spots.some(s => s.x === c.x && s.y === c.y) &&
        !BP.unitAt(state, c.x, c.y)) spots.push(c);
  });
  return spots;
};
BP.startBattle = function startBattle(state, mapIndex, mode, seed, wave) {
  const mapDef = BP.MAPS[mapIndex];
  state.mapDef = mapDef; state.mapIndex = mapIndex; state.mode = mode;
  state.modeLabel = BP.MODES.find(m => m.id === mode).name + (mode === "endless" ? " · wave " + (wave || 1) : "");
  state.seed = seed; state.wave = wave || 1;
  state.rng = BP.makeRng(seed * 104729 + mapIndex * 131 + (wave || 0) * 17);
  state.board = BP.generateBoard(mapDef, seed);
  state.units = []; state.log = []; state.fx = []; state.kills = 0;
  state.round = 1; state.over = null; state.telegraph = []; state.armedAbility = -1;
  state.tideOffset = mapDef.tideStart; state.tidePushes = 0;
  state.tidePhase = BP.tidePhaseForRound(state, 1);
  state.weather = mapDef.weather;
  state.relics = mode === "campaign" ? state.save.relics.slice() : state.save.relics.slice();
  // heroes (6 of the 9 classes; squad rotates by map so all classes appear)
  const squad = [];
  for (let i = 0; i < 6; i++) squad.push(BP.CLASSES[(mapIndex + i) % 9].id);
  if (mapIndex === 0) squad.splice(0, 6, ...BP.HERO_SQUAD);
  const heroSpots = BP.spawnPositions(state, 6, "hero");
  squad.forEach((classId, i) => state.units.push(BP.makeHero(state, classId, heroSpots[i].x, heroSpots[i].y)));
  // foes (+ boss), endless scales and adds a boss every 5th wave
  let foeIds = mapDef.foes.slice();
  let scale = 1;
  if (mode === "endless") {
    scale = 1 + (state.wave - 1) * 0.16;
    const extra = Math.min(4, Math.floor(state.wave / 2));
    for (let i = 0; i < extra; i++) foeIds.push(BP.ENEMIES[Math.floor(state.rng() * 14)].id);
  }
  const foeSpots = BP.spawnPositions(state, foeIds.length + (mapDef.boss ? 1 : 0), "foe");
  foeIds.forEach((foeId, i) => state.units.push(BP.makeFoe(state, foeId, foeSpots[i].x, foeSpots[i].y, scale)));
  state.bossSpawned = false;
  const bossId = mapDef.boss || (mode === "endless" && state.wave % 5 === 0 ? "dalang_purba" : null);
  if (bossId) {
    const spot = foeSpots[foeIds.length] || { x: state.board.shrine.x - 1, y: state.board.shrine.y };
    state.units.push(BP.makeFoe(state, bossId, spot.x, spot.y, mode === "endless" ? scale : 1));
    state.bossSpawned = true;
    if (mode === "endless") state.mapDef = Object.assign({}, mapDef, { objective:"boss" });
  }
  BP.logLine(state, mapDef.name + " — " + mapDef.story, "info");
  BP.logLine(state, "Objective: " + BP.OBJECTIVE_TEXT[state.mapDef.objective] + ".", "info");
  BP.logLine(state, "Tide: " + BP.TIDE_PHASES[state.tidePhase].name + " (" +
    BP.TIDE_PHASES[state.tidePhase].gloss + "). " + BP.TIDE_PHASES[state.tidePhase].desc, "tide");
  BP.logLine(state, "Weather " + BP.WEATHER_BY_ID[state.weather].name + ": " +
    BP.WEATHER_BY_ID[state.weather].desc, "info");
  state.screen = "battle";
  BP.beginRound(state, true);
};
BP.buildQueue = function buildQueue(state) {
  state.queue = BP.livingUnits(state).slice().sort((a, b) =>
    (b.speed - a.speed) || (a.side === b.side ? a.uid - b.uid : a.side === "hero" ? -1 : 1));
  state.queueIndex = 0;
};
BP.beginRound = function beginRound(state, first) {
  if (!first) {
    state.round++;
    BP.applyTidePhase(state, false);
    BP.livingUnits(state).forEach(u => { if (u.hp > 0) BP.tickStatuses(state, u); });
    if (state.mapDef.objective === "defend")
      BP.logLine(state, "Defend the shrine: round " + Math.min(state.round, 6) + " of 6.", "info");
  }
  BP.livingUnits(state).forEach(u => { u.moved = false; u.acted = false; });
  BP.buildQueue(state);
  BP.checkBattleEnd(state);
  BP.advanceTurn(state);
};
// Move initiative to the next living, unstunned unit; enemies act on a timer.
BP.advanceTurn = function advanceTurn(state) {
  state.armedAbility = -1; state.forecast = null;
  if (state.over) { state.activeUnit = null; BP.refreshHighlights(state); return; }
  while (state.queueIndex < state.queue.length) {
    const unit = state.queue[state.queueIndex];
    if (unit.hp <= 0) { state.queueIndex++; continue; }
    if (unit.statuses.stun) {
      delete unit.statuses.stun; unit.acted = true; unit.moved = true;
      BP.logLine(state, unit.name + " is stunned and loses the turn.", "info");
      state.queueIndex++; continue;
    }
    state.activeUnit = unit; state.selected = unit;
    BP.refreshHighlights(state);
    if (unit.side === "foe" && !state.shotMode) {
      state.busy = true;
      setTimeout(() => {
        if (BP.state !== state || state.over) { state.busy = false; return; }
        BP.aiTakeTurn(state, unit);
        state.busy = false;
        state.queueIndex++;
        BP.afterUnitTurn(state);
      }, 460);
    }
    return;
  }
  BP.beginRound(state, false);
};
BP.afterUnitTurn = function afterUnitTurn(state) {
  BP.checkBattleEnd(state);
  if (state.over) { BP.onBattleOver(state); BP.refreshHighlights(state); return; }
  BP.advanceTurn(state);
};
BP.endActiveTurn = function endActiveTurn(state) {
  const unit = state.activeUnit;
  if (!unit || unit.side !== "hero" || state.over || state.busy) return;
  unit.acted = true; unit.moved = true;
  BP.audio.play("click");
  state.queueIndex++;
  BP.afterUnitTurn(state);
};
BP.maybeAutoAdvance = function maybeAutoAdvance(state) {
  const unit = state.activeUnit;
  if (unit && unit.side === "hero" && unit.moved && unit.acted && !state.over) {
    state.busy = true;
    setTimeout(() => {
      state.busy = false;
      if (state.activeUnit === unit && !state.over) { state.queueIndex++; BP.afterUnitTurn(state); }
    }, 420);
  }
};
BP.refreshHighlights = function refreshHighlights(state) {
  const unit = state.activeUnit;
  state.highlightMove = null; state.highlightRange = null;
  if (!unit || unit.side !== "hero" || state.over) return;
  if (!unit.moved) state.highlightMove = BP.reachableTiles(state, unit).dist;
  if (!unit.acted) {
    const range = state.armedAbility >= 0
      ? unit.abilities[state.armedAbility].range : BP.effectiveRange(state, unit);
    state.highlightRange = BP.tilesInRange(state, unit, Math.max(1, range));
  }
};
// ---- battle end / progression --------------------------------------------
BP.onBattleOver = function onBattleOver(state) {
  if (state.shotMode) return;
  if (state.over === "victory" && state.mode === "campaign") {
    if (state.save.cleared.indexOf(state.mapIndex) < 0) state.save.cleared.push(state.mapIndex);
    state.save.unlocked = Math.max(state.save.unlocked, Math.min(12, state.mapIndex + 2));
    state.save.wins++;
    BP.storeSave(state.save);
  }
  if (state.over === "waveclear" || (state.over === "victory" && state.mode === "endless")) {
    state.save.endlessBest = Math.max(state.save.endlessBest, state.wave);
    BP.storeSave(state.save);
  }
};
BP.continueAfterBattle = function continueAfterBattle(state) {
  if (state.mode === "endless" && (state.over === "waveclear" || state.over === "victory")) {
    BP.startBattle(state, (state.mapIndex + 1) % 12, "endless", state.seed + state.wave, state.wave + 1);
    return;
  }
  if (state.over === "victory" && state.mode === "campaign") {
    const unheld = BP.RELICS.filter(r => state.save.relics.indexOf(r.id) < 0);
    if (unheld.length) {
      const rng = BP.makeRng(state.seed * 31 + state.mapIndex);
      const pool = unheld.slice();
      state.draftChoices = [];
      while (state.draftChoices.length < Math.min(3, pool.length))
        state.draftChoices.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
      state.screen = "draft";
      BP.audio.play("relic");
      return;
    }
    state.screen = "campaign"; return;
  }
  state.screen = "title";
};
// ---- deterministic screenshot scenes --------------------------------------
BP.placeShotUnit = function placeShotUnit(state, unit, x, y, terrain) {
  const tile = BP.tileAt(state.board, x, y);
  if (terrain) { tile.terrain = terrain; tile.elev = BP.TERRAIN_BY_ID[terrain].elev; }
  unit.x = x; unit.y = y;
  state.units.push(unit);
  return unit;
};
BP.setupShotBattle = function setupShotBattle(state, kind, seed) {
  state.shotMode = true;
  if (kind === "campaign") { state.screen = "campaign"; return; }
  if (kind === "codex") { state.screen = "codex"; return; }
  const bossShot = kind === "boss";
  const mapIndex = bossShot ? 11 : 4;               // Pasang Agung / Teras Hijau
  BP.startBattle(state, mapIndex, "campaign", seed, 1);
  state.shotMode = true;
  state.units = []; state.log = []; state.fx = [];
  state.round = 4; state.tideOffset = 1; state.tidePushes = 0;
  state.tidePhase = 2;                              // PASANG: low tiles drowned
  state.weather = bossShot ? "hujan" : "cerah";
  state.kills = bossShot ? 5 : 3;
  const H = (id, x, y, t) => BP.placeShotUnit(state, BP.makeHero(state, id, x, y), x, y, t);
  const F = (id, x, y, t) => BP.placeShotUnit(state, BP.makeFoe(state, id, x, y, 1), x, y, t);
  if (!bossShot) {
    const pendekar = H("pendekar", 5, 4, "teras");
    H("pemanah", 3, 3, "teras"); H("dukun", 4, 6, "teras");
    const pawang = H("pawang", 6, 6, "sawah");      // amphibious in the flood
    H("penombak", 2, 5, "jembatan"); H("tabib", 3, 5, "teras");
    const foe = F("genderuwo", 6, 4, "teras");
    F("dukunhitam", 8, 2, "bukit"); F("pocong", 8, 5, "teras");
    F("buaya", 7, 7, "sawah"); F("harimau", 9, 4, "hutan"); F("penyembuh", 10, 3, "teras");
    pendekar.hp = 27; pawang.hp = 24; foe.hp = 21;
    foe.statuses.marked = 2; pawang.statuses.shield = 1; pawang.shield = 6;
    BP.buildQueue(state);
    state.queueIndex = state.queue.indexOf(pendekar);
    state.activeUnit = pendekar; state.selected = pendekar;
    state.forecast = Object.assign({ attacker:pendekar, defender:foe },
      BP.forecastAttack(state, pendekar, foe));
    BP.logLine(state, "Tide: PASANG (FLOOD). Low paddy drowns — amphibious rule!", "tide");
    BP.logLine(state, "Pemanah Bambu marks Genderuwo: +30% damage taken.", "good");
    BP.logLine(state, "Pawang Buaya swims the flooded sawah, shield up.", "good");
    BP.logLine(state, "Genderuwo splashes the terrace line for 4.", "bad");
    BP.logLine(state, "Pendekar Keris to act — blue move, red range.", "info");
  } else {
    const boss = F("nyai_pasang", 9, 3, "bukit");
    boss.hp = 86;
    H("pendekar", 5, 4, "teras"); H("pemanah", 4, 3, "teras"); H("dukun", 4, 6, "teras");
    H("pawang", 6, 6, "sawah"); H("penjaga", 6, 4, "teras"); H("tabib", 3, 5, "teras");
    F("buaya", 8, 7, "sawah"); const kunti = F("kunti", 6, 3, "teras"); F("dukunhitam", 11, 2, "bukit");
    state.bossSpawned = true;
    state.telegraphName = "Great Flood";
    state.telegraph = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++)
      state.telegraph.push({ x:5 + dx, y:4 + dy });
    BP.buildQueue(state);
    const hero = state.units.find(u => u.classId === "pendekar");
    hero.hp = 22;
    state.queueIndex = state.queue.indexOf(hero);
    state.activeUnit = hero; state.selected = hero;
    state.forecast = Object.assign({ attacker:hero, defender:kunti },
      BP.forecastAttack(state, hero, kunti));
    BP.logLine(state, "Nyai Pasang Agung rises with the flood!", "bad");
    BP.logLine(state, "⚠ Great Flood telegraphed — red tiles explode next round!", "bad");
    BP.logLine(state, "Tide: PASANG (FLOOD). Move heroes off the red tiles!", "tide");
    BP.logLine(state, "Dukun Hujan readies Panggil Pasang to shift the clock.", "good");
    BP.logLine(state, "Boss at 86/140 HP — 5 kills this map.", "info");
  }
  state.queue.slice(0, state.queueIndex).forEach(u => { u.acted = true; u.moved = true; });
  BP.refreshHighlights(state);
};
// ---- render loop -----------------------------------------------------------
BP.render = function render(time) {
  const ctx = BP.ctx, state = BP.state;
  if (state.screen === "title") BP.drawTitleScreen(ctx, state, time);
  else if (state.screen === "campaign") BP.drawCampaignScreen(ctx, state, time);
  else if (state.screen === "codex") BP.drawCodexScreen(ctx, state, time);
  else if (state.screen === "draft") BP.drawRelicDraft(ctx, state, time);
  else {
    BP.drawBoard(ctx, state, time);
    BP.drawUnits(ctx, state, time);
    BP.drawInitiativeStrip(ctx, state, time);
    BP.drawLedgerPanel(ctx, state, time);
    BP.drawBattleEndBanner(ctx, state, time);
  }
  if (state.shotMode && !window.__shotReady) window.__shotReady = true;
};
BP.init = function init() {
  BP.canvas = document.getElementById("game");
  BP.ctx = BP.canvas.getContext("2d");
  const params = new URLSearchParams(location.search);
  const seed = parseInt(params.get("seed") || "7", 10) || 7;
  BP.state.seed = seed;
  const shot = params.get("shot");
  if (shot) BP.setupShotBattle(BP.state, shot, seed);
  BP.attachInput(BP.canvas);
  const loop = time => { BP.render(time || 0); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
};
document.addEventListener("DOMContentLoaded", BP.init);
