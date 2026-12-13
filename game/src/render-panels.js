// BENTENG PASANG — right-hand ledger panel: objective, tide clock, selected
// unit card, 4 ability buttons, damage forecast, battle log, system counts.
window.BP = window.BP || {};
BP.wrapText = function wrapText(ctx, text, maxWidth) {
  const words = String(text).split(" "); const lines = []; let line = "";
  words.forEach(w => {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  });
  if (line) lines.push(line);
  return lines;
};
function panelBox(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || "rgba(255,255,255,0.055)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = "rgba(180,220,195,0.22)"; ctx.lineWidth = 1; ctx.stroke();
}
BP.panelBox = panelBox;
BP.drawLedgerPanel = function drawLedgerPanel(ctx, state, time) {
  const L = BP.LAYOUT, px = L.panelX, pw = L.panelW;
  state.buttons = [];
  const grad = ctx.createLinearGradient(px, 0, px + pw, 0);
  grad.addColorStop(0, "#16382a"); grad.addColorStop(1, "#0f2a1f");
  ctx.fillStyle = grad; ctx.fillRect(px, L.stripH, pw, L.H - L.stripH);
  ctx.fillStyle = "#f0c83a"; ctx.fillRect(px, L.stripH, 3, L.H - L.stripH);
  const x = px + 14, w = pw - 28;
  ctx.textBaseline = "alphabetic";
  // Objective header
  ctx.textAlign = "left"; ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 16.5px Georgia, serif";
  ctx.fillText(state.mapDef.name + " — " + state.mapDef.gloss, x, 82);
  ctx.fillStyle = "#cfe8d8"; ctx.font = "12.5px sans-serif";
  ctx.fillText("Objective: " + BP.OBJECTIVE_TEXT[state.mapDef.objective], x, 100);
  ctx.fillStyle = "#8fb8a4"; ctx.font = "11.5px sans-serif";
  ctx.fillText(state.modeLabel + " · " + BP.REGIONS[state.mapDef.region].name +
    " · seed " + state.seed, x, 116);
  // Tide clock: 4 phase segments, active lit, countdown to change
  panelBox(ctx, x, 124, w, 58);
  ctx.fillStyle = "#bfe3ff"; ctx.font = "bold 11px sans-serif";
  ctx.fillText("TIDE CLOCK — PASANG floods low tiles", x + 10, 140);
  const segW = (w - 20 - 18) / 4;
  BP.TIDE_PHASES.forEach((phase, i) => {
    const sx = x + 10 + i * (segW + 6), active = state.tidePhase === i;
    ctx.fillStyle = active ? phase.color : "rgba(255,255,255,0.10)";
    ctx.beginPath(); ctx.roundRect(sx, 146, segW, 26, 5); ctx.fill();
    if (active) { ctx.strokeStyle = "#ffe95a"; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = active ? "#ffffff" : "#9db8ac"; ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(phase.name, sx + segW / 2, 163);
    ctx.textAlign = "left";
  });
  const weather = BP.WEATHER_BY_ID[state.weather];
  ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 12px sans-serif";
  ctx.fillText("in " + BP.roundsUntilTideChange(state.round) + " round(s)", x + w - 82, 140);
  // Ledger numbers row
  const foes = BP.livingUnits(state, "foe"), heroes = BP.livingUnits(state, "hero");
  const stats = [
    ["ROUND", state.round + ""], ["ENEMIES LEFT", foes.length + ""],
    ["KILLS", state.kills + ""], ["HEROES", heroes.filter(u => !u.isSummon).length + ""],
    ["WEATHER", weather.name],
  ];
  const sw = w / stats.length;
  stats.forEach(([label, value], i) => {
    const sx = x + i * sw;
    ctx.fillStyle = "#8fb8a4"; ctx.font = "bold 9.5px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(label, sx + sw / 2, 198);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 16px sans-serif";
    ctx.fillText(value, sx + sw / 2, 216);
    ctx.textAlign = "left";
  });
  let y = 226;
  // Boss HP bar (boss maps) or terrain legend strip
  const boss = foes.find(u => u.boss);
  if (boss) {
    panelBox(ctx, x, y, w, 40, "rgba(120,30,26,0.35)");
    ctx.fillStyle = "#ffd8d0"; ctx.font = "bold 13px sans-serif";
    ctx.fillText("☠ " + boss.name + " — " + boss.gloss, x + 10, y + 17);
    ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(x + 10, y + 23, w - 20, 10);
    ctx.fillStyle = "#e84a3a"; ctx.fillRect(x + 10, y + 23, (w - 20) * BP.clamp(boss.hp / boss.maxhp, 0, 1), 10);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 10.5px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(boss.hp + " / " + boss.maxhp + " HP", x + w / 2, y + 32); ctx.textAlign = "left";
    y += 48;
  } else {
    ctx.fillStyle = "#8fb8a4"; ctx.font = "11px sans-serif";
    ctx.fillText("Blue = move · Red = attack range · ~ = amphibious · gold shrine heals", x, y + 12);
    y += 22;
  }
  // Selected / active unit card
  const unit = state.selected || state.activeUnit;
  panelBox(ctx, x, y, w, 86);
  if (unit) {
    ctx.fillStyle = unit.color; ctx.beginPath(); ctx.arc(x + 26, y + 28, 17, 0, 7); ctx.fill();
    ctx.strokeStyle = unit.side === "hero" ? "#dff5e2" : "#5a2e26"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 3;
    ctx.strokeText(unit.glyph, x + 26, y + 33); ctx.fillText(unit.glyph, x + 26, y + 33);
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 15.5px sans-serif";
    ctx.fillText(unit.name, x + 52, y + 24);
    ctx.fillStyle = "#b8d8c8"; ctx.font = "11.5px sans-serif";
    ctx.fillText(unit.gloss + (unit.amphibious ? " · amphibious" : "") +
      (state.activeUnit === unit ? " · ACTIVE TURN" : ""), x + 52, y + 40);
    // HP bar
    ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(x + 52, y + 47, w - 66, 11);
    ctx.fillStyle = unit.side === "hero" ? "#5ad85a" : "#e85a4a";
    ctx.fillRect(x + 52, y + 47, (w - 66) * BP.clamp(unit.hp / unit.maxhp, 0, 1), 11);
    ctx.fillStyle = "#fff"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(unit.hp + " / " + unit.maxhp + (unit.shield ? "  +" + unit.shield + " shield" : ""), x + 52 + (w - 66) / 2, y + 56);
    ctx.textAlign = "left";
    ctx.fillStyle = "#d8ecdf"; ctx.font = "12px sans-serif";
    const tile = BP.tileAt(state.board, unit.x, unit.y);
    ctx.fillText("ATK " + unit.atk + " · DEF " + unit.def + " · MOVE " + BP.effectiveMove(state, unit) +
      " · RNG " + BP.effectiveRange(state, unit) + " · SPD " + unit.speed +
      " · on " + BP.TERRAIN_BY_ID[tile.terrain].gloss + (BP.isTileFlooded(state, tile) ? " (FLOODED)" : ""), x + 12, y + 76);
  } else {
    ctx.fillStyle = "#b8d8c8"; ctx.font = "13px sans-serif";
    ctx.fillText("Select a hero to see its card.", x + 12, y + 30);
  }
  y += 94;
  // Ability buttons (2x2) for the active hero
  const actor = state.activeUnit;
  if (actor && actor.side === "hero" && actor.abilities.length) {
    const bw = (w - 8) / 2, bh = 42;
    actor.abilities.forEach((ab, i) => {
      const bx = x + (i % 2) * (bw + 8), by = y + Math.floor(i / 2) * (bh + 7);
      const cd = actor.cooldowns[i], ready = cd === 0 && !actor.acted;
      const armed = state.armedAbility === i;
      ctx.fillStyle = armed ? "#8a6a14" : ready ? "rgba(46,110,80,0.85)" : "rgba(255,255,255,0.07)";
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 7); ctx.fill();
      ctx.strokeStyle = armed ? "#ffe95a" : "rgba(180,220,195,0.35)"; ctx.lineWidth = armed ? 2.4 : 1.2; ctx.stroke();
      ctx.fillStyle = ready ? "#ffffff" : "#8a9a92"; ctx.font = "bold 12.5px sans-serif";
      ctx.fillText((i + 1) + ". " + ab.name, bx + 8, by + 17);
      ctx.fillStyle = ready ? "#cfe8d8" : "#77857d"; ctx.font = "10.5px sans-serif";
      ctx.fillText(ab.gloss + " · rng " + ab.range + (cd > 0 ? " · CD " + cd : ab.cooldown ? " · CD " + ab.cooldown : " · ready"), bx + 8, by + 33);
      state.buttons.push({ id:"ability", index:i, x:bx, y:by, w:bw, h:bh });
    });
    y += 2 * 49 + 2;
  } else {
    panelBox(ctx, x, y, w, 46);
    ctx.fillStyle = "#b8d8c8"; ctx.font = "12.5px sans-serif";
    ctx.fillText(state.over ? "Battle ended." : "Enemy turn — watch the tide…", x + 12, y + 28);
    y += 54;
  }
  // Forecast box
  panelBox(ctx, x, y, w, 48, "rgba(90,40,30,0.30)");
  ctx.fillStyle = "#ffd8c8"; ctx.font = "bold 11px sans-serif";
  ctx.fillText("ATTACK FORECAST", x + 10, y + 16);
  ctx.font = "13px sans-serif"; ctx.fillStyle = "#ffffff";
  if (state.forecast) {
    const f = state.forecast;
    ctx.fillText(f.attacker.name + " → " + f.defender.name, x + 10, y + 34);
    ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 13.5px sans-serif";
    ctx.fillText(f.dmg + " dmg · " + f.hit + "% hit · " + f.crit + "% crit · counter " + f.counter, x + 10, y + 48 - 2);
  } else {
    ctx.fillStyle = "#c8b8ac"; ctx.font = "12px sans-serif";
    ctx.fillText("Hover an enemy in range to preview damage.", x + 10, y + 36);
  }
  y += 56;
  // Battle log (latest lines)
  panelBox(ctx, x, y, w, 96);
  ctx.fillStyle = "#bfe3ff"; ctx.font = "bold 11px sans-serif";
  ctx.fillText("BATTLE LOG", x + 10, y + 16);
  ctx.font = "11.5px sans-serif";
  const lines = state.log.slice(-5);
  lines.forEach((entry, i) => {
    ctx.fillStyle = entry.kind === "good" ? "#a8e8a8" : entry.kind === "bad" ? "#ffa898"
      : entry.kind === "tide" ? "#8fd0ff" : "#d8e4dc";
    let text = entry.text;
    while (ctx.measureText(text).width > w - 20 && text.length > 8) text = text.slice(0, -2);
    if (text !== entry.text) text = text.slice(0, -1) + "…";
    ctx.fillText(text, x + 10, y + 34 + i * 14);
  });
  y += 104;
  // System counts strip — the whole game's scale, always visible
  ctx.fillStyle = "#8fb8a4"; ctx.font = "bold 10.5px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("12 maps · 9 classes · 36 abilities · 14 enemy kinds · 4 bosses", x + w / 2, y + 4);
  ctx.fillText("18 pusaka relics · 9 terrains · 10 statuses · 4 weathers · 4 modes", x + w / 2, y + 19);
  ctx.textAlign = "left";
  y += 28;
  // End turn + menu buttons
  const ebw = (w - 8) * 0.62, mbw = (w - 8) * 0.38;
  ctx.fillStyle = actor && actor.side === "hero" && !state.over ? "#c8922a" : "rgba(255,255,255,0.08)";
  ctx.beginPath(); ctx.roundRect(x, y, ebw, 38, 8); ctx.fill();
  ctx.fillStyle = "#fff8e0"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("END TURN  [Space]", x + ebw / 2, y + 24);
  ctx.fillStyle = "rgba(255,255,255,0.10)";
  ctx.beginPath(); ctx.roundRect(x + ebw + 8, y, mbw, 38, 8); ctx.fill();
  ctx.fillStyle = "#d8ecdf"; ctx.font = "bold 13px sans-serif";
  ctx.fillText("MENU", x + ebw + 8 + mbw / 2, y + 24);
  ctx.textAlign = "left";
  state.buttons.push({ id:"endturn", x, y, w:ebw, h:38 });
  state.buttons.push({ id:"menu", x:x + ebw + 8, y, w:mbw, h:38 });
  ctx.fillStyle = "#7d9c8c"; ctx.font = "10.5px sans-serif";
  ctx.fillText("Click move/attack · Tab next hero · 1-4 abilities · Esc cancel · M mute", x, y + 54);
};
