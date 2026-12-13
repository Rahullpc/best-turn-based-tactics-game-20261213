// BENTENG PASANG — combat math, forecasts, abilities, statuses, win/lose.
window.BP = window.BP || {};
let nextUnitId = 1;
BP.makeHero = function makeHero(state, classId, x, y) {
  const c = BP.CLASS_BY_ID[classId];
  const u = { uid: nextUnitId++, side:"hero", classId, foeId:null, name:c.name, gloss:c.gloss,
    x, y, hp:c.hp, maxhp:c.hp, move:c.move, atk:c.atk, def:c.def, range:c.range,
    speed:c.speed + (BP.hasRelic(state, "gong_perang") ? 2 : 0),
    color:c.color, dark:c.dark, glyph:c.glyph, amphibious:c.amphibious, weapon:c.weapon,
    abilities:c.abilities, cooldowns:[0,0,0,0], statuses:{}, shield:0, moved:false, acted:false, rangeBonus:0 };
  if (BP.hasRelic(state, "perisai_kayu")) u.shield = 8;
  return u;
};
BP.makeFoe = function makeFoe(state, foeId, x, y, scale) {
  const f = BP.FOE_BY_ID[foeId];
  const s = scale || 1;
  return { uid: nextUnitId++, side:"foe", classId:null, foeId, name:f.name, gloss:f.gloss,
    x, y, hp:Math.round(f.hp * s), maxhp:Math.round(f.hp * s), move:f.move,
    atk:Math.round(f.atk * (1 + (s - 1) * 0.5)), def:f.def, range:f.range, speed:f.speed,
    color:f.color, dark:"#3a2a22", glyph:f.glyph, amphibious:f.amphibious, weapon:"claw",
    behavior:f.behavior, boss:!!f.boss, aoeName:f.aoeName || null,
    abilities:[], cooldowns:[], statuses:{}, shield:0, moved:false, acted:false, rangeBonus:0 };
};
BP.logLine = function logLine(state, text, kind) {
  state.log.push({ text, kind: kind || "info" });
  if (state.log.length > 40) state.log.shift();
};
// Damage forecast shown BEFORE attacking: damage, hit %, counter damage.
BP.forecastAttack = function forecastAttack(state, attacker, defender) {
  const tile = BP.tileAt(state.board, defender.x, defender.y);
  const cover = tile ? BP.TERRAIN_BY_ID[tile.terrain].cover : 0;
  let atk = attacker.atk;
  if (attacker.side === "hero" && BP.hasRelic(state, "keris_pusaka")) atk += 2;
  if (attacker.statuses.weak) atk = Math.round(atk * 0.6);
  let def = defender.def + (defender.side === "hero" && BP.hasRelic(state, "batu_candi") ? 2 : 0);
  let dmg = Math.max(1, atk - def);
  if (defender.statuses.marked) dmg = Math.round(dmg * 1.3);
  let hit = 92 - cover;
  const dist = BP.manhattan(attacker.x, attacker.y, defender.x, defender.y);
  const w = BP.WEATHER_BY_ID[state.weather];
  if (dist >= 2 && !(attacker.side === "hero" && BP.hasRelic(state, "angin_barat"))) hit += w.hitMod;
  if (attacker.classId === "pengintai") hit = Math.max(hit, 90); // scout sees through fog
  const crit = 10 + (attacker.side === "hero" && BP.hasRelic(state, "tombak_petir") ? 15 : 0)
    + (attacker.classId === "pendekar" && defender.hp < defender.maxhp / 2 ? 25 : 0);
  let counter = 0;
  if (dist <= BP.effectiveRange(state, defender) && !defender.statuses.stun)
    counter = Math.max(1, defender.atk - attacker.def);
  return { dmg, hit: BP.clamp(hit, 35, 100), crit, counter, cover };
};
BP.applyDamage = function applyDamage(state, target, amount, source, label) {
  let left = amount;
  if (target.shield > 0) { const absorbed = Math.min(target.shield, left); target.shield -= absorbed; left -= absorbed; }
  target.hp -= left;
  state.fx.push({ x:target.x, y:target.y, text:"-" + amount, color:"#ff6a5a", t:0 });
  if (target.hp <= 0) {
    target.hp = 0;
    BP.logLine(state, target.name + " falls" + (label ? " (" + label + ")" : "") + "!", target.side === "foe" ? "good" : "bad");
    if (target.side === "foe") {
      state.kills++;
      if (source && source.side === "hero" && BP.hasRelic(state, "taring_harimau")) BP.healUnit(state, source, 6);
    }
    BP.audio.play("fall");
  }
  return left;
};
BP.healUnit = function healUnit(state, target, amount) {
  if (target.hp <= 0) return 0;
  let amt = amount;
  if (target.side === "hero" && BP.hasRelic(state, "daun_sirih")) amt = Math.round(amt * 1.5);
  const healed = Math.min(target.maxhp - target.hp, amt);
  target.hp += healed;
  if (healed > 0) state.fx.push({ x:target.x, y:target.y, text:"+" + healed, color:"#8ae86a", t:0 });
  return healed;
};
BP.addStatus = function addStatus(state, target, statusId, rounds) {
  let r = rounds;
  if ((statusId === "root" || statusId === "stun") && BP.hasRelic(state, "jaring_emas")) r += 1;
  target.statuses[statusId] = Math.max(target.statuses[statusId] || 0, r);
  BP.logLine(state, target.name + " is " + BP.STATUS_BY_ID[statusId].name + " (" + r + " rounds).", "info");
};
// Basic attack with hit roll, crit, counter-attack.
BP.performAttack = function performAttack(state, attacker, defender) {
  const fc = BP.forecastAttack(state, attacker, defender);
  BP.audio.play("attack");
  state.fx.push({ x:defender.x, y:defender.y, text:"⚔", color:"#ffffff", t:0 });
  if (state.rng() * 100 > fc.hit) {
    BP.logLine(state, attacker.name + " misses " + defender.name + " (" + fc.hit + "%).", "info");
    state.fx.push({ x:defender.x, y:defender.y, text:"MISS", color:"#c8c8d8", t:0 });
  } else {
    const crit = state.rng() * 100 < fc.crit;
    const dmg = crit ? Math.round(fc.dmg * 1.6) : fc.dmg;
    BP.logLine(state, attacker.name + " hits " + defender.name + " for " + dmg + (crit ? " CRIT!" : "") + ".",
      attacker.side === "hero" ? "good" : "bad");
    BP.applyDamage(state, defender, dmg, attacker);
  }
  if (defender.hp > 0 && fc.counter > 0 && attacker.hp > 0) {
    BP.logLine(state, defender.name + " counters for " + fc.counter + ".", "info");
    BP.applyDamage(state, attacker, fc.counter, defender, "counter");
  }
  attacker.acted = true;
  BP.checkBattleEnd(state);
};
// Execute one of the 36 abilities by kind. target = {x,y,unit}
BP.useAbility = function useAbility(state, unit, abilityIndex, target) {
  const ab = unit.abilities[abilityIndex];
  if (!ab || unit.cooldowns[abilityIndex] > 0) return false;
  const power = ab.power + (unit.side === "hero" && BP.hasRelic(state, "keris_pusaka") && ab.kind === "damage" ? 2 : 0);
  const foesIn = (cx, cy, r) => BP.livingUnits(state, "foe").filter(u => BP.manhattan(cx, cy, u.x, u.y) <= r);
  const heroesIn = (cx, cy, r) => BP.livingUnits(state, "hero").filter(u => BP.manhattan(cx, cy, u.x, u.y) <= r);
  BP.audio.play(ab.kind === "heal" || ab.kind === "regen" || ab.kind === "cleanse" ? "heal" : "ability");
  BP.logLine(state, unit.name + " uses " + ab.name + " (" + ab.gloss + ")!", "good");
  switch (ab.kind) {
    case "damage": BP.applyDamage(state, target.unit, Math.max(1, power - target.unit.def), unit, ab.name); break;
    case "aoe": foesIn(target.x, target.y, ab.radius).forEach(u =>
      BP.applyDamage(state, u, Math.max(1, power - u.def), unit, ab.name)); break;
    case "heal":
      if (ab.radius > 0) heroesIn(target.x, target.y, ab.radius).forEach(u => BP.healUnit(state, u, power));
      else BP.healUnit(state, target.unit, power);
      break;
    case "shield": { const t = target.unit || unit; t.shield += power;
      BP.logLine(state, t.name + " gains " + power + " shield.", "good"); break; }
    case "stun": BP.applyDamage(state, target.unit, Math.max(1, power - target.unit.def), unit, ab.name);
      if (target.unit.hp > 0) BP.addStatus(state, target.unit, "stun", 1); break;
    case "poison": BP.applyDamage(state, target.unit, Math.max(1, power - target.unit.def), unit, ab.name);
      if (target.unit.hp > 0) BP.addStatus(state, target.unit, "poison", 3); break;
    case "burn": BP.applyDamage(state, target.unit, Math.max(1, power - target.unit.def), unit, ab.name);
      if (target.unit.hp > 0) BP.addStatus(state, target.unit, "burn", 3); break;
    case "root": BP.applyDamage(state, target.unit, Math.max(1, power - target.unit.def), unit, ab.name);
      if (target.unit.hp > 0) { BP.addStatus(state, target.unit, "root", 1); BP.addStatus(state, target.unit, "slow", 2); } break;
    case "mark": BP.applyDamage(state, target.unit, Math.max(1, power - target.unit.def), unit, ab.name);
      if (target.unit.hp > 0) BP.addStatus(state, target.unit, "marked", 2); break;
    case "weak": BP.applyDamage(state, target.unit, Math.max(1, power - target.unit.def), unit, ab.name);
      if (target.unit.hp > 0) BP.addStatus(state, target.unit, "weak", 2); break;
    case "knockback": BP.applyDamage(state, target.unit, Math.max(1, power - target.unit.def), unit, ab.name);
      BP.pushUnit(state, target.unit, Math.sign(target.unit.x - unit.x), Math.sign(target.unit.y - unit.y), 2); break;
    case "pull": BP.applyDamage(state, target.unit, Math.max(1, power - target.unit.def), unit, ab.name);
      BP.pushUnit(state, target.unit, Math.sign(unit.x - target.unit.x), Math.sign(unit.y - target.unit.y), 2); break;
    case "teleport": unit.x = target.x; unit.y = target.y;
      state.fx.push({ x:unit.x, y:unit.y, text:"✦", color:"#c8a8ff", t:0 }); break;
    case "summon": { const s = BP.makeHero(state, "dalang", target.x, target.y);
      s.name = "Bayangan Wayang"; s.gloss = "Shadow Puppet"; s.isSummon = true;
      s.maxhp = s.hp = power + (BP.hasRelic(state, "wayang_emas") ? 10 : 0);
      if (BP.hasRelic(state, "wayang_emas")) s.atk += 3;
      s.abilities = []; s.cooldowns = []; s.moved = true; s.acted = true;
      state.units.push(s); state.queue.push(s);
      BP.logLine(state, "A shadow puppet rises!", "good"); break; }
    case "buffmove": BP.addStatus(state, target.unit, "haste", 1); target.unit.moved = false; break;
    case "buffrange": unit.rangeBonus = (unit.rangeBonus || 0) + power;
      BP.logLine(state, unit.name + " range +" + power + " this round.", "good"); break;
    case "cleanse": target.unit.statuses = {}; BP.healUnit(state, target.unit, power);
      BP.logLine(state, target.unit.name + " is cleansed.", "good"); break;
    case "regen": BP.addStatus(state, target.unit, "regen", 3); break;
    case "lifesteal": { const dealt = BP.applyDamage(state, target.unit,
      Math.max(1, power - target.unit.def), unit, ab.name); BP.healUnit(state, unit, dealt); break; }
    case "tidepush": state.tidePushes = (state.tidePushes || 0) + 1;
      BP.applyTidePhase(state, true);
      BP.logLine(state, "The tide clock lurches forward!", "tide"); break;
  }
  let cd = ab.cooldown;
  if (BP.hasRelic(state, "napas_panjang") && cd > 0) cd = Math.max(1, cd - 1);
  unit.cooldowns[abilityIndex] = cd;
  unit.acted = true;
  BP.checkBattleEnd(state);
  return true;
};
BP.pushUnit = function pushUnit(state, unit, dx, dy, steps) {
  if (!dx && !dy) dx = 1;
  for (let i = 0; i < steps; i++) {
    const nx = unit.x + dx, ny = unit.y + dy;
    const tile = BP.tileAt(state.board, nx, ny);
    if (!tile || BP.TERRAIN_BY_ID[tile.terrain].cost >= 99 || BP.unitAt(state, nx, ny)) break;
    unit.x = nx; unit.y = ny;
    if (BP.isTileFlooded(state, tile) && !unit.amphibious) {
      BP.logLine(state, unit.name + " is swept into the flood!", "tide");
      BP.applyDamage(state, unit, 4, null, "flood");
    }
  }
};
// Round-start ticks: poison/burn/regen, shrine heal, status countdown.
BP.tickStatuses = function tickStatuses(state, unit) {
  const dotBonus = BP.hasRelic(state, "api_abadi") ? 2 : 0;
  if (unit.statuses.poison) BP.applyDamage(state, unit, 3 + dotBonus, null, "poison");
  if (unit.hp > 0 && unit.statuses.burn) BP.applyDamage(state, unit, 4 + dotBonus, null, "burn");
  if (unit.hp > 0 && unit.statuses.regen) BP.healUnit(state, unit, 5);
  const tile = BP.tileAt(state.board, unit.x, unit.y);
  if (unit.hp > 0 && tile && tile.terrain === "candi" && unit.side === "hero") {
    BP.healUnit(state, unit, BP.hasRelic(state, "air_suci") ? 8 : 4);
    BP.logLine(state, unit.name + " rests at the shrine (+heal).", "good");
  }
  Object.keys(unit.statuses).forEach(k => {
    if (k === "stun") return; // consumed by skipping the turn
    unit.statuses[k]--; if (unit.statuses[k] <= 0) delete unit.statuses[k];
  });
  unit.cooldowns = unit.cooldowns.map(c => Math.max(0, c - 1));
  unit.rangeBonus = 0;
};
// Apply a (possibly new) tide phase; flooding tiles sweep non-amphibious units.
BP.applyTidePhase = function applyTidePhase(state, forced) {
  const phase = BP.tidePhaseForRound(state, state.round);
  if (phase === state.tidePhase && !forced) return;
  const wasFlood = state.tidePhase === 2;
  state.tidePhase = phase;
  const def = BP.TIDE_PHASES[phase];
  BP.logLine(state, "Tide: " + def.name + " (" + def.gloss + "). " + def.desc, "tide");
  BP.audio.play(phase === 2 ? "flood" : "splash");
  if (BP.hasRelic(state, "berkah_pasang")) BP.livingUnits(state, "hero").forEach(u => BP.healUnit(state, u, 2));
  if (phase === 2 && !wasFlood) {
    BP.livingUnits(state).forEach(u => {
      const tile = BP.tileAt(state.board, u.x, u.y);
      if (BP.isTileFlooded(state, tile) && !u.amphibious &&
          !(u.side === "hero" && (BP.hasRelic(state, "jimat_buaya") || BP.hasRelic(state, "perahu_kecil")))) {
        BP.logLine(state, "Current catches " + u.name + " on flooded ground!", "tide");
        BP.applyDamage(state, u, 3, null, "current");
        if (u.hp > 0) BP.addStatus(state, u, "slow", 1);
      }
    });
  }
  BP.checkBattleEnd(state);
};
BP.checkBattleEnd = function checkBattleEnd(state) {
  if (state.over) return;
  const heroes = BP.livingUnits(state, "hero").filter(u => !u.isSummon);
  const foes = BP.livingUnits(state, "foe");
  const boss = foes.find(u => u.boss);
  if (heroes.length === 0) { state.over = "defeat"; BP.logLine(state, "The terraces fall silent...", "bad"); BP.audio.play("defeat"); return; }
  const obj = state.mapDef.objective;
  if (obj === "boss" && state.bossSpawned && !boss) { state.over = "victory"; }
  else if (obj === "rout" && foes.length === 0 && state.mode !== "endless") { state.over = "victory"; }
  else if (obj === "seize" && heroes.some(u => u.x === state.board.shrine.x && u.y === state.board.shrine.y)) { state.over = "victory"; }
  else if (obj === "defend" && state.round > 6) { state.over = "victory"; }
  else if (state.mode === "endless" && foes.length === 0) { state.over = "waveclear"; }
  if (state.over === "victory") { BP.logLine(state, "VICTORY — the terraces hold!", "good"); BP.audio.play("victory"); }
};
