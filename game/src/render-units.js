// BENTENG PASANG — unit figurines, HP bars, status badges, initiative strip.
window.BP = window.BP || {};
// Small weapon glyphs drawn as paths so classes read at a glance.
BP.drawWeaponIcon = function drawWeaponIcon(ctx, weapon, cx, cy, s, color) {
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(1.6, s * 0.16);
  ctx.lineCap = "round";
  ctx.beginPath();
  if (weapon === "keris") { ctx.moveTo(cx - s, cy + s); ctx.quadraticCurveTo(cx, cy - s * 0.4, cx + s, cy - s); }
  else if (weapon === "bow") { ctx.arc(cx, cy, s, -1.2, 1.2); ctx.moveTo(cx + s * 0.36, cy - s * 0.93); ctx.lineTo(cx + s * 0.36, cy + s * 0.93); }
  else if (weapon === "staff" || weapon === "spear" || weapon === "lance") {
    ctx.moveTo(cx - s * 0.7, cy + s); ctx.lineTo(cx + s * 0.7, cy - s);
    ctx.moveTo(cx + s * 0.7, cy - s); ctx.lineTo(cx + s * 0.25, cy - s * 0.95);
    ctx.moveTo(cx + s * 0.7, cy - s); ctx.lineTo(cx + s * 0.75, cy - s * 0.5);
  }
  else if (weapon === "herb") { ctx.moveTo(cx, cy + s); ctx.quadraticCurveTo(cx - s, cy, cx, cy - s);
    ctx.quadraticCurveTo(cx + s, cy, cx, cy + s); }
  else if (weapon === "blowpipe") { ctx.moveTo(cx - s, cy + s * 0.5); ctx.lineTo(cx + s, cy - s * 0.5); }
  else if (weapon === "mace") { ctx.moveTo(cx - s * 0.6, cy + s); ctx.lineTo(cx + s * 0.4, cy - s * 0.3);
    ctx.moveTo(cx + s * 0.75, cy - s * 0.65); ctx.arc(cx + s * 0.45, cy - s * 0.55, s * 0.42, 0, 7); }
  else if (weapon === "puppet") { ctx.moveTo(cx, cy - s); ctx.lineTo(cx, cy + s);
    ctx.moveTo(cx - s, cy - s * 0.3); ctx.lineTo(cx + s, cy - s * 0.3); }
  else { // claw / generic foe
    ctx.moveTo(cx - s * 0.8, cy - s * 0.6); ctx.quadraticCurveTo(cx - s * 0.2, cy + s * 0.4, cx - s * 0.7, cy + s);
    ctx.moveTo(cx, cy - s * 0.8); ctx.quadraticCurveTo(cx + s * 0.3, cy + s * 0.3, cx, cy + s);
    ctx.moveTo(cx + s * 0.8, cy - s * 0.6); ctx.quadraticCurveTo(cx + s * 0.9, cy + s * 0.4, cx + s * 0.6, cy + s);
  }
  ctx.stroke();
};
// One figurine: shadow, body robe, head, sash, weapon, side ring, HP bar.
BP.drawUnit = function drawUnit(ctx, state, unit, time) {
  const { cx, cy, ts } = BP.tileCenter(state, unit.x, unit.y);
  const bob = Math.sin(time / 380 + unit.uid * 1.7) * 1.4;
  const r = ts * (unit.boss ? 0.40 : 0.32);
  const isActive = state.activeUnit === unit && !state.over;
  const isSelected = state.selected === unit;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.95, r * 0.85, r * 0.3, 0, 0, 7); ctx.fill();
  if (isActive || isSelected) {
    ctx.strokeStyle = isActive ? "#ffe95a" : "#ffffff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.9, r * (1.05 + 0.08 * Math.sin(time / 180)), r * 0.42, 0, 0, 7); ctx.stroke();
  }
  // body (robe trapezoid) + sash
  ctx.fillStyle = unit.color;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.72, cy + r * 0.95 + bob);
  ctx.quadraticCurveTo(cx - r * 0.62, cy - r * 0.25 + bob, cx - r * 0.34, cy - r * 0.52 + bob);
  ctx.lineTo(cx + r * 0.34, cy - r * 0.52 + bob);
  ctx.quadraticCurveTo(cx + r * 0.62, cy - r * 0.25 + bob, cx + r * 0.72, cy + r * 0.95 + bob);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = unit.dark; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = unit.side === "hero" ? "#fff3c8" : "#2a1a1a"; ctx.lineWidth = r * 0.2;
  ctx.beginPath(); ctx.moveTo(cx - r * 0.5, cy + r * 0.18 + bob); ctx.lineTo(cx + r * 0.5, cy - r * 0.12 + bob); ctx.stroke();
  // head + headband / boss crown
  ctx.fillStyle = unit.side === "hero" ? "#e8b88a" : "#c8b8a8";
  ctx.beginPath(); ctx.arc(cx, cy - r * 0.78 + bob, r * 0.42, 0, 7); ctx.fill();
  ctx.strokeStyle = unit.dark; ctx.lineWidth = 1.4; ctx.stroke();
  if (unit.boss) {
    ctx.fillStyle = "#f0c83a"; ctx.beginPath();
    ctx.moveTo(cx - r * 0.45, cy - r * 1.05 + bob);
    ctx.lineTo(cx - r * 0.45, cy - r * 1.45 + bob); ctx.lineTo(cx - r * 0.15, cy - r * 1.15 + bob);
    ctx.lineTo(cx, cy - r * 1.55 + bob); ctx.lineTo(cx + r * 0.15, cy - r * 1.15 + bob);
    ctx.lineTo(cx + r * 0.45, cy - r * 1.45 + bob); ctx.lineTo(cx + r * 0.45, cy - r * 1.05 + bob);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = unit.dark;
    ctx.fillRect(cx - r * 0.42, cy - r * 1.06 + bob, r * 0.84, r * 0.26);
  }
  // eyes
  ctx.fillStyle = "#221a14";
  ctx.beginPath(); ctx.arc(cx - r * 0.15, cy - r * 0.74 + bob, Math.max(1.2, r * 0.07), 0, 7);
  ctx.arc(cx + r * 0.15, cy - r * 0.74 + bob, Math.max(1.2, r * 0.07), 0, 7); ctx.fill();
  // weapon at the side
  BP.drawWeaponIcon(ctx, unit.weapon, cx + r * 0.78, cy + r * 0.1 + bob, r * 0.42, "#f4ead0");
  // amphibious droplet badge
  if (unit.amphibious) {
    ctx.fillStyle = "#4ab8ff"; ctx.beginPath();
    ctx.arc(cx - r * 0.78, cy - r * 0.5 + bob, r * 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = "#eaf7ff"; ctx.font = "bold " + Math.floor(r * 0.34) + "px sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("~", cx - r * 0.78, cy - r * 0.52 + bob);
  }
  // HP bar + shield overlay + number
  const bw = ts * 0.86, bh = Math.max(5, ts * 0.11), bx = cx - bw / 2, by = cy - ts * 0.52;
  ctx.fillStyle = "rgba(10,14,10,0.78)"; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
  const frac = BP.clamp(unit.hp / unit.maxhp, 0, 1);
  ctx.fillStyle = unit.side === "hero" ? (frac > 0.35 ? "#5ad85a" : "#e8b13a") : "#e85a4a";
  ctx.fillRect(bx, by, bw * frac, bh);
  if (unit.shield > 0) { ctx.fillStyle = "rgba(170,215,255,0.9)";
    ctx.fillRect(bx, by - 3, bw * BP.clamp(unit.shield / unit.maxhp, 0, 1), 2.6); }
  ctx.fillStyle = "#ffffff"; ctx.font = "bold " + Math.max(9, Math.floor(ts * 0.2)) + "px sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.strokeStyle = "rgba(0,0,0,0.75)"; ctx.lineWidth = 3;
  ctx.strokeText(unit.hp + "", cx, by + bh / 2 + 0.5); ctx.fillText(unit.hp + "", cx, by + bh / 2 + 0.5);
  // status badges row
  const statuses = Object.keys(unit.statuses);
  statuses.slice(0, 4).forEach((sid, i) => {
    const sx = cx - (statuses.length - 1) * 8 + i * 16, sy = cy + ts * 0.46;
    ctx.fillStyle = BP.STATUS_BY_ID[sid].color;
    ctx.beginPath(); ctx.arc(sx, sy, 6.4, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = "#1a140e"; ctx.font = "bold 8px sans-serif";
    ctx.fillText(BP.STATUS_BY_ID[sid].name[0], sx, sy + 0.5);
  });
  if (unit.acted && unit.side === "hero" && state.activeUnit !== unit) {
    ctx.fillStyle = "rgba(20,26,20,0.35)"; ctx.beginPath();
    ctx.arc(cx, cy, r * 1.05, 0, 7); ctx.fill();
  }
};
BP.drawUnits = function drawUnits(ctx, state, time) {
  BP.livingUnits(state).slice().sort((a, b) => a.y - b.y)
    .forEach(u => BP.drawUnit(ctx, state, u, time));
  // floating combat text
  state.fx = state.fx.filter(f => f.t < 1);
  state.fx.forEach(f => {
    f.t += 0.016;
    const { cx, cy, ts } = BP.tileCenter(state, f.x, f.y);
    ctx.globalAlpha = 1 - f.t;
    ctx.font = "bold " + Math.floor(ts * 0.42) + "px sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(0,0,0,0.8)"; ctx.lineWidth = 4;
    const fy = cy - ts * 0.55 - f.t * 34;
    ctx.strokeText(f.text, cx, fy);
    ctx.fillStyle = f.color; ctx.fillText(f.text, cx, fy);
    ctx.globalAlpha = 1;
  });
};
// Top strip: title left, initiative queue portraits in turn order.
BP.drawInitiativeStrip = function drawInitiativeStrip(ctx, state, time) {
  const L = BP.LAYOUT;
  ctx.fillStyle = "#12291f"; ctx.fillRect(0, 0, L.W, L.stripH);
  ctx.fillStyle = "#0a1a13"; ctx.fillRect(0, L.stripH - 3, L.W, 3);
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#f0c83a"; ctx.font = "bold 21px Georgia, serif";
  ctx.fillText("BENTENG PASANG", 14, 20);
  ctx.fillStyle = "#b8d8c8"; ctx.font = "11.5px sans-serif";
  ctx.fillText("Tactics of the Drowning Terraces · " + state.mapDef.name + " (" + state.mapDef.gloss + ")", 14, 42);
  // queue portraits
  const queue = state.queue.filter(u => u.hp > 0);
  const startX = 470, slot = 44;
  ctx.fillStyle = "#8fb8a4"; ctx.font = "bold 10.5px sans-serif"; ctx.textAlign = "right";
  ctx.fillText("TURN ORDER", startX - 10, 28);
  queue.slice(0, 17).forEach((u, i) => {
    const cx = startX + i * slot + 18, cy = 28;
    const isActive = state.activeUnit === u;
    ctx.fillStyle = u.color; ctx.beginPath(); ctx.arc(cx, cy, isActive ? 19 : 15.5, 0, 7); ctx.fill();
    ctx.strokeStyle = isActive ? "#ffe95a" : (u.side === "hero" ? "#dff5e2" : "#5a2e26");
    ctx.lineWidth = isActive ? 3.4 : 1.8; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold " + (isActive ? 15 : 12.5) + "px sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 3;
    ctx.strokeText(u.glyph, cx, cy + 0.5); ctx.fillText(u.glyph, cx, cy + 0.5);
    if (u.acted && !isActive) { ctx.fillStyle = "rgba(8,16,12,0.55)";
      ctx.beginPath(); ctx.arc(cx, cy, 15.5, 0, 7); ctx.fill(); }
    if (i < queue.length - 1) { ctx.fillStyle = "#5f8a74"; ctx.font = "13px sans-serif";
      ctx.fillText("›", cx + slot / 2 + 4, cy); }
  });
};
