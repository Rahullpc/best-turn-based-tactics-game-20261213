// BENTENG PASANG — full screens: title/menu, campaign map (12 nodes,
// 3 regions, 18 pusaka), codex (9 classes / 14 foes / 4 bosses), relic draft.
window.BP = window.BP || {};
function screenBackground(ctx, title, subtitle) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, "#14352a"); grad.addColorStop(0.6, "#0f2a22"); grad.addColorStop(1, "#0a1f2a");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 720);
  // decorative terrace steps + flood band at the bottom
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = "rgba(122,184,58," + (0.05 + i * 0.02) + ")";
    ctx.fillRect(0, 470 + i * 26, 1280 - i * 90, 26);
  }
  ctx.fillStyle = "rgba(24,96,180,0.35)"; ctx.fillRect(0, 668, 1280, 52);
  ctx.strokeStyle = "rgba(200,235,255,0.6)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 668);
  for (let x = 0; x <= 1280; x += 64) ctx.quadraticCurveTo(x + 32, 665, x + 64, 668);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#f0c83a"; ctx.font = "bold 44px Georgia, serif";
  ctx.fillText(title, 640, 66);
  ctx.fillStyle = "#cfe8d8"; ctx.font = "16px sans-serif";
  ctx.fillText(subtitle, 640, 94);
  ctx.textAlign = "left";
}
BP.drawTitleScreen = function drawTitleScreen(ctx, state, time) {
  state.buttons = [];
  screenBackground(ctx, "BENTENG PASANG",
    "Tactics of the Drowning Terraces — read the tide clock like an enemy turn");
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 17px sans-serif";
  ctx.fillText("12 maps · 9 classes · 36 abilities · 14 enemy kinds · 4 bosses · 18 pusaka relics", 640, 132);
  ctx.fillStyle = "#b8d8c8"; ctx.font = "14.5px sans-serif";
  ctx.fillText("Every 2 rounds the tide turns: SURUT → NAIK → PASANG → TURUN. At PASANG the low paddy drowns,", 640, 160);
  ctx.fillText("amphibious heroes rule the flood, and the high terraces become fortresses.", 640, 182);
  // mode buttons
  BP.MODES.forEach((mode, i) => {
    const bx = 340, by = 214 + i * 76, bw = 600, bh = 62;
    ctx.fillStyle = i === 0 ? "rgba(200,146,42,0.92)" : "rgba(46,110,80,0.88)";
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill();
    ctx.strokeStyle = "rgba(255,233,168,0.6)"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 21px sans-serif";
    ctx.fillText(mode.name, 640, by + 28);
    ctx.fillStyle = "#e8f4ec"; ctx.font = "13px sans-serif";
    ctx.fillText(mode.desc, 640, by + 49);
    state.buttons.push({ id:"mode", index:i, x:bx, y:by, w:bw, h:bh });
  });
  const save = state.save;
  ctx.fillStyle = "#8fb8a4"; ctx.font = "13px sans-serif";
  ctx.fillText("Campaign progress: " + save.cleared.length + " / 12 maps cleared · " +
    save.relics.length + " pusaka held · endless best wave " + save.endlessBest +
    "   ·   [C] Campaign map   [X] Codex   [M] Mute", 640, 548);
  // class roster strip
  BP.CLASSES.forEach((c, i) => {
    const cx = 190 + i * 112, cy = 606;
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 7); ctx.fill();
    ctx.strokeStyle = "#dff5e2"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 19px sans-serif";
    ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 3;
    ctx.strokeText(c.glyph, cx, cy + 6); ctx.fillText(c.glyph, cx, cy + 6);
    ctx.fillStyle = "#d8ecdf"; ctx.font = "10.5px sans-serif";
    ctx.fillText(c.gloss, cx, cy + 44);
  });
  ctx.textAlign = "left";
};
BP.drawCampaignScreen = function drawCampaignScreen(ctx, state, time) {
  state.buttons = [];
  screenBackground(ctx, "CAMPAIGN — 12 MAPS, 3 REGIONS",
    "Pesisir Bakau (Mangrove Coast) → Terasering Sawah (Rice Terraces) → Kawah & Candi (Crater & Temples)");
  // winding path of 12 nodes
  const nodes = BP.MAPS.map((m, i) => ({
    x: 120 + i * 94, y: 318 + Math.sin(i * 1.05) * 80 - i * 2, map: m, index: i,
  }));
  ctx.strokeStyle = "rgba(240,200,58,0.55)"; ctx.lineWidth = 3.4; ctx.setLineDash([8, 7]);
  ctx.beginPath();
  nodes.forEach((n, i) => i === 0 ? ctx.moveTo(n.x, n.y) : ctx.lineTo(n.x, n.y));
  ctx.stroke(); ctx.setLineDash([]);
  BP.REGIONS.forEach((region, ri) => {
    const first = nodes[region.maps[0]], last = nodes[region.maps[3]];
    ctx.fillStyle = region.color; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(region.name, (first.x + last.x) / 2, 150);
    ctx.fillStyle = "#b8d8c8"; ctx.font = "12px sans-serif";
    ctx.fillText(region.gloss + " · maps " + (region.maps[0] + 1) + "–" + (region.maps[3] + 1),
      (first.x + last.x) / 2, 170);
  });
  nodes.forEach(n => {
    const cleared = state.save.cleared.indexOf(n.index) >= 0;
    const unlocked = n.index < state.save.unlocked || state.shotMode;
    const region = BP.REGIONS[n.map.region];
    ctx.fillStyle = cleared ? "#f0c83a" : unlocked ? region.color : "#3a4a44";
    ctx.beginPath(); ctx.arc(n.x, n.y, n.map.boss ? 30 : 25, 0, 7); ctx.fill();
    ctx.strokeStyle = n.map.boss ? "#ff8a5a" : "#dff5e2"; ctx.lineWidth = n.map.boss ? 3.4 : 2; ctx.stroke();
    ctx.fillStyle = "#10231a"; ctx.font = "bold 17px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(cleared ? "✓" : (n.index + 1) + "", n.x, n.y + 6);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 11px sans-serif";
    const below = n.index % 2 === 0;
    const nameLines = BP.wrapText(ctx, n.map.name, 92).slice(0, 2);
    const labelY = n.y + (below ? 46 : -53 - (nameLines.length - 1) * 13);
    nameLines.forEach((line, li) => ctx.fillText(line, n.x, labelY + li * 13));
    ctx.fillStyle = "#b8d8c8"; ctx.font = "10px sans-serif";
    ctx.fillText(n.map.boss ? "BOSS · " + BP.BOSS_BY_ID[n.map.boss].gloss.split(" of ")[0]
      : n.map.objective.toUpperCase() + " · " + BP.WEATHER_BY_ID[n.map.weather].name,
      n.x, labelY + nameLines.length * 13 + 2);
    if (unlocked) state.buttons.push({ id:"campaign-map", index:n.index, x:n.x - 32, y:n.y - 32, w:64, h:64 });
  });
  // 18 pusaka relic row
  ctx.textAlign = "left"; ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 15px sans-serif";
  ctx.fillText("18 PUSAKA RELICS — draft 1 of 3 after each map (gold = held):", 60, 512);
  BP.RELICS.forEach((relic, i) => {
    const col = i % 9, row = Math.floor(i / 9);
    const bx = 60 + col * 130, by = 526 + row * 62;
    const held = state.save.relics.indexOf(relic.id) >= 0 || (state.shotMode && i < 5);
    BP.panelBox(ctx, bx, by, 122, 54, held ? "rgba(200,146,42,0.40)" : "rgba(255,255,255,0.05)");
    ctx.fillStyle = held ? "#ffe9a8" : "#d8ecdf"; ctx.font = "bold 11px sans-serif";
    BP.wrapText(ctx, relic.name, 112).slice(0, 2).forEach((line, li) =>
      ctx.fillText(line, bx + 7, by + 17 + li * 13));
    ctx.fillStyle = "#9db8ac"; ctx.font = "9.5px sans-serif";
    ctx.fillText(relic.gloss, bx + 7, by + 47);
  });
  ctx.fillStyle = "#8fb8a4"; ctx.font = "13px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("Click an unlocked node to fight · [Esc] back to menu · modes: Campaign / Skirmish / Daily Seed / Endless Pasang", 640, 654);
  ctx.textAlign = "left";
};
BP.drawCodexScreen = function drawCodexScreen(ctx, state, time) {
  state.buttons = [];
  screenBackground(ctx, "CODEX — 9 CLASSES · 36 ABILITIES · 14 FOES · 4 BOSSES",
    "Every name below is a real unit in battle; abilities show range and cooldown");
  // 9 class cards, 3x3
  BP.CLASSES.forEach((c, i) => {
    const bx = 36 + (i % 3) * 272, by = 118 + Math.floor(i / 3) * 168, bw = 262, bh = 158;
    BP.panelBox(ctx, bx, by, bw, bh, "rgba(255,255,255,0.06)");
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(bx + 24, by + 26, 17, 0, 7); ctx.fill();
    ctx.strokeStyle = "#dff5e2"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 3;
    ctx.strokeText(c.glyph, bx + 24, by + 31); ctx.fillText(c.glyph, bx + 24, by + 31);
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 14.5px sans-serif";
    ctx.fillText(c.name, bx + 50, by + 22);
    ctx.fillStyle = "#b8d8c8"; ctx.font = "11px sans-serif";
    ctx.fillText(c.gloss + (c.amphibious ? " · amphibious" : ""), bx + 50, by + 38);
    ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 11.5px sans-serif";
    ctx.fillText("HP " + c.hp + "  ATK " + c.atk + "  DEF " + c.def + "  MOVE " + c.move + "  RNG " + c.range, bx + 12, by + 58);
    ctx.font = "11px sans-serif";
    c.abilities.forEach((ab, ai) => {
      ctx.fillStyle = "#a8e8c8";
      ctx.fillText("• " + ab.name, bx + 12, by + 78 + ai * 19);
      ctx.fillStyle = "#9db8ac"; ctx.font = "10px sans-serif";
      ctx.fillText(ab.gloss + " · r" + ab.range + (ab.cooldown ? " · CD" + ab.cooldown : ""), bx + 126, by + 78 + ai * 19);
      ctx.font = "11px sans-serif";
    });
  });
  // foe list right column
  const fx = 868;
  BP.panelBox(ctx, fx, 118, 376, 504, "rgba(90,40,30,0.28)");
  ctx.fillStyle = "#ffd8c8"; ctx.font = "bold 15px sans-serif";
  ctx.fillText("14 ENEMY KINDS", fx + 14, 142);
  ctx.font = "12px sans-serif";
  BP.ENEMIES.forEach((e, i) => {
    const ey = 164 + i * 21.5;
    ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(fx + 22, ey - 4, 8.5, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(e.glyph, fx + 22, ey);
    ctx.textAlign = "left"; ctx.font = "12px sans-serif"; ctx.fillStyle = "#f0e4dc";
    ctx.fillText(e.name + " — " + e.gloss, fx + 38, ey);
    ctx.fillStyle = "#c8a898";
    ctx.fillText("HP" + e.hp + " A" + e.atk, fx + 316, ey);
  });
  ctx.fillStyle = "#ff8a5a"; ctx.font = "bold 15px sans-serif";
  ctx.fillText("4 BOSSES — telegraphed AoE", fx + 14, 164 + 14 * 21.5 + 12);
  BP.BOSSES.forEach((b, i) => {
    const by = 164 + 14 * 21.5 + 36 + i * 34;
    ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(fx + 22, by - 5, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = "#f0c83a"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(b.glyph, fx + 22, by - 1);
    ctx.textAlign = "left"; ctx.fillStyle = "#ffffff"; ctx.font = "bold 12.5px sans-serif";
    ctx.fillText(b.name + " · HP " + b.hp, fx + 42, by - 4);
    ctx.fillStyle = "#c8a898"; ctx.font = "11px sans-serif";
    ctx.fillText(b.gloss + " · AoE: " + b.aoeName, fx + 42, by + 11);
  });
  ctx.fillStyle = "#8fb8a4"; ctx.font = "13px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("[Esc] back · 10 status effects: " + BP.STATUS_DEFS.map(s => s.name).join(", "), 640, 654);
  ctx.textAlign = "left";
};
// Relic draft overlay after a campaign victory: pick 1 of 3 pusaka.
BP.drawRelicDraft = function drawRelicDraft(ctx, state, time) {
  ctx.fillStyle = "rgba(6,18,14,0.82)"; ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f0c83a"; ctx.font = "bold 38px Georgia, serif";
  ctx.fillText("VICTORY — CHOOSE A PUSAKA", 640, 150);
  ctx.fillStyle = "#cfe8d8"; ctx.font = "16px sans-serif";
  ctx.fillText("One heirloom joins your squad for the rest of the campaign.", 640, 182);
  state.buttons = [];
  (state.draftChoices || []).forEach((relic, i) => {
    const bx = 190 + i * 310, by = 230, bw = 280, bh = 300;
    BP.panelBox(ctx, bx, by, bw, bh, "rgba(200,146,42,0.22)");
    ctx.strokeStyle = "#f0c83a"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.stroke();
    ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 40px Georgia, serif";
    ctx.fillText("✦", bx + bw / 2, by + 74);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 21px sans-serif";
    BP.wrapText(ctx, relic.name, bw - 36).forEach((line, li) =>
      ctx.fillText(line, bx + bw / 2, by + 122 + li * 26));
    ctx.fillStyle = "#b8d8c8"; ctx.font = "14px sans-serif";
    ctx.fillText(relic.gloss, bx + bw / 2, by + 186);
    ctx.fillStyle = "#a8e8a8"; ctx.font = "bold 15px sans-serif";
    BP.wrapText(ctx, relic.effect, bw - 44).forEach((line, li) =>
      ctx.fillText(line, bx + bw / 2, by + 226 + li * 21));
    state.buttons.push({ id:"relic", index:i, x:bx, y:by, w:bw, h:bh });
  });
  ctx.fillStyle = "#8fb8a4"; ctx.font = "14px sans-serif";
  ctx.fillText("Click a pusaka to claim it and return to the campaign map.", 640, 590);
  ctx.textAlign = "left";
};
// Victory / defeat banner over the finished battle.
BP.drawBattleEndBanner = function drawBattleEndBanner(ctx, state, time) {
  if (!state.over || state.screen !== "battle") return;
  ctx.fillStyle = "rgba(6,18,14,0.55)"; ctx.fillRect(0, 56, 880, 664);
  ctx.textAlign = "center";
  const won = state.over === "victory" || state.over === "waveclear";
  ctx.fillStyle = won ? "#f0c83a" : "#ff8a7a"; ctx.font = "bold 54px Georgia, serif";
  ctx.fillText(state.over === "waveclear" ? "WAVE CLEARED!" : won ? "VICTORY!" : "DEFEAT", 440, 330);
  ctx.fillStyle = "#e8f4ec"; ctx.font = "17px sans-serif";
  ctx.fillText(state.mapDef.name + " · round " + state.round + " · " + state.kills + " kills · tide " +
    BP.TIDE_PHASES[state.tidePhase].name, 440, 368);
  ctx.font = "15px sans-serif"; ctx.fillStyle = "#b8d8c8";
  ctx.fillText(won ? "Click anywhere to continue." : "The terraces drown… click to return to menu.", 440, 402);
  ctx.textAlign = "left";
};
