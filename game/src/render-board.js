// BENTENG PASANG — board rendering: textured terraces, animated flood,
// movement/range highlights, boss telegraph tiles.
window.BP = window.BP || {};
BP.LAYOUT = { W:1280, H:720, stripH:56, boardX:0, boardY:56, boardW:880, boardH:664, panelX:880, panelW:400 };
BP.boardMetrics = function boardMetrics(state) {
  const L = BP.LAYOUT;
  const ts = Math.floor(Math.min(L.boardW / state.board.cols, L.boardH / state.board.rows));
  const ox = L.boardX + Math.floor((L.boardW - ts * state.board.cols) / 2);
  const oy = L.boardY + Math.floor((L.boardH - ts * state.board.rows) / 2);
  return { ts, ox, oy };
};
BP.tileCenter = function tileCenter(state, x, y) {
  const m = BP.boardMetrics(state);
  return { cx: m.ox + x * m.ts + m.ts / 2, cy: m.oy + y * m.ts + m.ts / 2, ts: m.ts };
};
function shade(hex, amt) { // lighten/darken a #rrggbb color
  const n = parseInt(hex.slice(1), 16);
  const r = BP.clamp((n >> 16) + amt, 0, 255), g = BP.clamp(((n >> 8) & 255) + amt, 0, 255),
        b = BP.clamp((n & 255) + amt, 0, 255);
  return "rgb(" + r + "," + g + "," + b + ")";
}
BP.shade = shade;
// One textured terrain tile, drawn entirely with canvas paths.
BP.drawTerrainTile = function drawTerrainTile(ctx, state, tile, px, py, ts, time) {
  const def = BP.TERRAIN_BY_ID[tile.terrain];
  const checker = (tile.x + tile.y) % 2 === 0;
  ctx.fillStyle = shade(def.color, checker ? 6 : -6);
  ctx.fillRect(px, py, ts, ts);
  ctx.save();
  ctx.beginPath(); ctx.rect(px, py, ts, ts); ctx.clip();
  const u = ts / 10;
  if (tile.terrain === "sawah") {           // paddy water lines + rice shoots
    ctx.strokeStyle = "rgba(90,160,200,0.55)"; ctx.lineWidth = 1.4;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(px + 3, py + i * ts / 4); ctx.lineTo(px + ts - 3, py + i * ts / 4); ctx.stroke(); }
    ctx.strokeStyle = "rgba(46,110,40,0.8)";
    for (let i = 0; i < 5; i++) { const gx = px + ((tile.x * 7 + i * 13) % 8 + 1) * u, gy = py + ((tile.y * 5 + i * 17) % 8 + 1) * u;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 2, gy - 5); ctx.moveTo(gx, gy); ctx.lineTo(gx + 2, gy - 5); ctx.stroke(); }
  } else if (tile.terrain === "teras") {    // stepped terrace edge
    ctx.fillStyle = "rgba(90,70,40,0.35)"; ctx.fillRect(px, py + ts - 5, ts, 5);
    ctx.fillStyle = "rgba(255,255,220,0.25)"; ctx.fillRect(px, py, ts, 3);
    ctx.strokeStyle = "rgba(110,150,60,0.6)";
    for (let i = 0; i < 4; i++) { const gx = px + ((tile.x * 11 + i * 19) % 8 + 1) * u, gy = py + ((tile.y * 3 + i * 23) % 7 + 1) * u;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy - 5); ctx.stroke(); }
  } else if (tile.terrain === "bakau") {    // mangrove roots + canopy blobs
    ctx.strokeStyle = "rgba(60,40,26,0.85)"; ctx.lineWidth = 2;
    for (let i = -1; i < 2; i++) { ctx.beginPath(); ctx.moveTo(px + ts / 2, py + ts * 0.55);
      ctx.lineTo(px + ts / 2 + i * ts * 0.32, py + ts - 2); ctx.stroke(); }
    ctx.fillStyle = "rgba(24,92,58,0.9)";
    [[0.35,0.32],[0.62,0.26],[0.5,0.44]].forEach(([fx, fy]) => {
      ctx.beginPath(); ctx.arc(px + fx * ts, py + fy * ts, ts * 0.2, 0, 7); ctx.fill(); });
  } else if (tile.terrain === "hutan") {    // teak trees
    [[0.3,0.62],[0.66,0.5],[0.48,0.78]].forEach(([fx, fy]) => {
      ctx.fillStyle = "#5a4028"; ctx.fillRect(px + fx * ts - 1.5, py + fy * ts, 3, ts * 0.22);
      ctx.fillStyle = "rgba(30,96,40,0.95)";
      ctx.beginPath(); ctx.moveTo(px + fx * ts, py + fy * ts - ts * 0.34);
      ctx.lineTo(px + fx * ts - ts * 0.18, py + fy * ts); ctx.lineTo(px + fx * ts + ts * 0.18, py + fy * ts);
      ctx.closePath(); ctx.fill(); });
  } else if (tile.terrain === "bukit") {    // hill contours
    ctx.strokeStyle = "rgba(120,90,50,0.7)"; ctx.lineWidth = 1.6;
    [0.42, 0.3, 0.18].forEach(r => { ctx.beginPath();
      ctx.arc(px + ts / 2, py + ts * 0.62, ts * r, Math.PI, 0); ctx.stroke(); });
  } else if (tile.terrain === "candi") {    // stepped shrine with gold finial
    ctx.fillStyle = "#c8a84e";
    ctx.fillRect(px + ts * 0.18, py + ts * 0.66, ts * 0.64, ts * 0.24);
    ctx.fillRect(px + ts * 0.3, py + ts * 0.44, ts * 0.4, ts * 0.24);
    ctx.fillRect(px + ts * 0.4, py + ts * 0.26, ts * 0.2, ts * 0.2);
    ctx.fillStyle = "#f0c83a"; ctx.beginPath();
    ctx.arc(px + ts / 2, py + ts * 0.18, ts * 0.09, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(240,200,58,0.85)"; ctx.lineWidth = 2;
    ctx.strokeRect(px + 2, py + 2, ts - 4, ts - 4);
  } else if (tile.terrain === "batu") {     // boulder
    ctx.fillStyle = "#76767f"; ctx.beginPath();
    ctx.moveTo(px + ts * 0.16, py + ts * 0.82); ctx.lineTo(px + ts * 0.3, py + ts * 0.3);
    ctx.lineTo(px + ts * 0.58, py + ts * 0.18); ctx.lineTo(px + ts * 0.84, py + ts * 0.5);
    ctx.lineTo(px + ts * 0.86, py + ts * 0.82); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.beginPath();
    ctx.moveTo(px + ts * 0.3, py + ts * 0.3); ctx.lineTo(px + ts * 0.58, py + ts * 0.18);
    ctx.lineTo(px + ts * 0.55, py + ts * 0.55); ctx.lineTo(px + ts * 0.34, py + ts * 0.6);
    ctx.closePath(); ctx.fill();
  } else if (tile.terrain === "jembatan") { // bamboo bridge planks
    ctx.fillStyle = "#3a8ac8"; ctx.fillRect(px, py, ts, ts);
    ctx.fillStyle = "#b08a54"; ctx.fillRect(px, py + ts * 0.22, ts, ts * 0.56);
    ctx.strokeStyle = "rgba(90,60,30,0.8)"; ctx.lineWidth = 1.6;
    for (let i = 0; i <= 4; i++) { ctx.beginPath();
      ctx.moveTo(px + i * ts / 4, py + ts * 0.22); ctx.lineTo(px + i * ts / 4, py + ts * 0.78); ctx.stroke(); }
    ctx.strokeStyle = "#7a5a34"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(px, py + ts * 0.22); ctx.lineTo(px + ts, py + ts * 0.22);
    ctx.moveTo(px, py + ts * 0.78); ctx.lineTo(px + ts, py + ts * 0.78); ctx.stroke();
  } else if (tile.terrain === "saluran") {  // water channel waves
    ctx.strokeStyle = "rgba(220,245,255,0.75)"; ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) { const wy = py + ts * (0.28 + i * 0.24) + Math.sin(time / 500 + tile.x + i) * 1.6;
      ctx.beginPath(); ctx.moveTo(px + 4, wy);
      ctx.quadraticCurveTo(px + ts / 2, wy - 4, px + ts - 4, wy); ctx.stroke(); }
  }
  ctx.restore();
  // Flood overlay: animated translucent water over drowned low tiles.
  if (BP.isTileFlooded(state, tile) && tile.terrain !== "saluran" && tile.terrain !== "jembatan") {
    ctx.fillStyle = "rgba(24,96,180,0.52)"; ctx.fillRect(px, py, ts, ts);
    ctx.strokeStyle = "rgba(200,235,255,0.8)"; ctx.lineWidth = 1.5;
    const wy = py + ts * 0.5 + Math.sin(time / 420 + tile.x * 1.3 + tile.y) * 2.4;
    ctx.beginPath(); ctx.moveTo(px + 3, wy);
    ctx.quadraticCurveTo(px + ts / 2, wy - 4, px + ts - 3, wy); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(20,30,20,0.28)"; ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, ts - 1, ts - 1);
};
BP.drawBoard = function drawBoard(ctx, state, time) {
  const L = BP.LAYOUT, m = BP.boardMetrics(state);
  const grad = ctx.createLinearGradient(0, L.boardY, 0, L.H);
  grad.addColorStop(0, "#17352a"); grad.addColorStop(1, "#0e241c");
  ctx.fillStyle = grad; ctx.fillRect(0, L.boardY, L.boardW, L.boardH);
  state.board.tiles.forEach(tile =>
    BP.drawTerrainTile(ctx, state, tile, m.ox + tile.x * m.ts, m.oy + tile.y * m.ts, m.ts, time));
  // Movement highlight (blue) + attack/ability range (red).
  if (state.highlightMove) Object.keys(state.highlightMove).forEach(k => {
    const [x, y] = k.split(",").map(Number);
    ctx.fillStyle = "rgba(60,140,255,0.55)";
    ctx.fillRect(m.ox + x * m.ts + 2, m.oy + y * m.ts + 2, m.ts - 4, m.ts - 4);
    ctx.strokeStyle = "rgba(160,210,255,0.9)"; ctx.lineWidth = 1.6;
    ctx.strokeRect(m.ox + x * m.ts + 2, m.oy + y * m.ts + 2, m.ts - 4, m.ts - 4);
  });
  if (state.highlightRange) state.highlightRange.forEach(t => {
    ctx.fillStyle = "rgba(255,60,45,0.48)";
    ctx.fillRect(m.ox + t.x * m.ts + 2, m.oy + t.y * m.ts + 2, m.ts - 4, m.ts - 4);
  });
  // Boss telegraph: pulsing red tiles with warning marks.
  if (state.telegraph.length) {
    const pulse = 0.34 + 0.18 * Math.sin(time / 160);
    state.telegraph.forEach(t => {
      ctx.fillStyle = "rgba(255,40,30," + pulse + ")";
      ctx.fillRect(m.ox + t.x * m.ts + 1, m.oy + t.y * m.ts + 1, m.ts - 2, m.ts - 2);
      ctx.strokeStyle = "#ff5040"; ctx.lineWidth = 2.4;
      ctx.strokeRect(m.ox + t.x * m.ts + 2, m.oy + t.y * m.ts + 2, m.ts - 4, m.ts - 4);
      ctx.fillStyle = "#ffe0d8"; ctx.font = "bold " + Math.floor(m.ts * 0.4) + "px sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("!", m.ox + t.x * m.ts + m.ts / 2, m.oy + t.y * m.ts + m.ts / 2);
    });
  }
  if (state.hoverTile) {
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.2;
    ctx.strokeRect(m.ox + state.hoverTile.x * m.ts + 1, m.oy + state.hoverTile.y * m.ts + 1, m.ts - 2, m.ts - 2);
  }
  // Weather tint + rain streaks / fog veil.
  if (state.weather === "hujan") {
    ctx.strokeStyle = "rgba(180,215,255,0.4)"; ctx.lineWidth = 1.2;
    for (let i = 0; i < 70; i++) {
      const rx = (i * 137 + Math.floor(time / 9)) % L.boardW, ry = L.boardY + (i * 89 + Math.floor(time / 6)) % L.boardH;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 11); ctx.stroke();
    }
  } else if (state.weather === "kabut") {
    ctx.fillStyle = "rgba(210,220,225,0.20)"; ctx.fillRect(0, L.boardY, L.boardW, L.boardH);
  }
};
