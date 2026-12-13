// BENTENG PASANG — deterministic terrace board generation + movement BFS.
window.BP = window.BP || {};
// Build a board of tiles {x,y,terrain,elev}. Terraces step up from the
// south-west low paddy to the north-east shrine hill; a water channel
// snakes through with one bridge; mangrove hugs the channel.
BP.generateBoard = function generateBoard(mapDef, seed) {
  const rng = BP.makeRng(seed * 7919 + mapDef.seed);
  const cols = mapDef.cols, rows = mapDef.rows;
  const channelX = Math.floor(cols * (0.42 + rng() * 0.2));
  const bridgeY = 1 + Math.floor(rng() * (rows - 2));
  const tiles = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const band = (x + (rows - 1 - y)) / (cols + rows);       // 0 low SW -> 1 high NE
      const noise = (rng() - 0.5) * 0.34;
      const h = band + noise;
      let terrain = "sawah";
      if (h > 0.72) terrain = rng() < 0.45 ? "bukit" : "teras";
      else if (h > 0.42) terrain = "teras";
      if (terrain === "teras" && rng() < 0.16) terrain = "hutan";
      if (terrain === "sawah" && rng() < 0.10) terrain = "hutan";
      if (rng() < 0.045 && x > 1 && x < cols - 2) terrain = "batu";
      const channelDrift = Math.round(Math.sin(y * 0.9 + seed) * 1.2);
      if (x === channelX + channelDrift) terrain = (y === bridgeY) ? "jembatan" : "saluran";
      else if (Math.abs(x - (channelX + channelDrift)) === 1 && rng() < 0.55) terrain = "bakau";
      tiles.push({ x, y, terrain, elev: BP.TERRAIN_BY_ID[terrain].elev });
    }
  }
  const board = { cols, rows, tiles, channelX, bridgeY };
  // Shrine on the highest north-east tile; hero spawn clearing south-west.
  let shrine = tiles[0];
  tiles.forEach(t => { if (t.x + (rows - t.y) > shrine.x + (rows - shrine.y) && t.terrain !== "saluran") shrine = t; });
  shrine.terrain = "candi"; shrine.elev = 2; board.shrine = { x: shrine.x, y: shrine.y };
  for (let y = rows - 3; y < rows; y++) for (let x = 0; x < 3; x++) {
    const t = BP.tileAt(board, x, y);
    if (t && t.terrain !== "saluran") { t.terrain = y === rows - 1 ? "teras" : "sawah"; t.elev = BP.TERRAIN_BY_ID[t.terrain].elev; }
  }
  return board;
};
BP.tileAt = function tileAt(board, x, y) {
  if (x < 0 || y < 0 || x >= board.cols || y >= board.rows) return null;
  return board.tiles[y * board.cols + x];
};
BP.unitAt = function unitAt(state, x, y) {
  return state.units.find(u => u.hp > 0 && u.x === x && u.y === y) || null;
};
BP.livingUnits = function livingUnits(state, side) {
  return state.units.filter(u => u.hp > 0 && (!side || u.side === side));
};
// Can this unit stand on / pass through a tile right now (tide-aware)?
BP.canEnterTile = function canEnterTile(state, unit, tile) {
  if (!tile) return false;
  const def = BP.TERRAIN_BY_ID[tile.terrain];
  if (def.cost >= 99) return false;
  if (BP.isTileFlooded(state, tile) && !unit.amphibious && !BP.hasRelic(state, "perahu_kecil") && unit.side === "hero") return false;
  if (BP.isTileFlooded(state, tile) && !unit.amphibious && unit.side !== "hero") return false;
  const occ = BP.unitAt(state, tile.x, tile.y);
  if (occ && occ !== unit) return false;
  return true;
};
BP.moveCostOf = function moveCostOf(state, unit, tile) {
  let cost = BP.TERRAIN_BY_ID[tile.terrain].cost;
  if (BP.isTileFlooded(state, tile) && unit.amphibious) cost = 1; // floods are highways
  return cost;
};
// Dijkstra flood-fill of reachable tiles with remaining move points.
BP.reachableTiles = function reachableTiles(state, unit) {
  const budget = BP.effectiveMove(state, unit);
  const dist = {}; const prev = {};
  const start = BP.tileKey(unit.x, unit.y);
  dist[start] = 0;
  const queue = [{ x: unit.x, y: unit.y, d: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.d - b.d);
    const cur = queue.shift();
    if (cur.d > dist[BP.tileKey(cur.x, cur.y)]) continue;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dy]) => {
      const nx = cur.x + dx, ny = cur.y + dy;
      const tile = BP.tileAt(state.board, nx, ny);
      if (!tile || !BP.canEnterTile(state, unit, tile)) return;
      const nd = cur.d + BP.moveCostOf(state, unit, tile);
      const k = BP.tileKey(nx, ny);
      if (nd <= budget && (dist[k] === undefined || nd < dist[k])) {
        dist[k] = nd; prev[k] = BP.tileKey(cur.x, cur.y);
        queue.push({ x: nx, y: ny, d: nd });
      }
    });
  }
  delete dist[start];
  return { dist, prev };
};
// Path (list of tiles) from unit to a reachable destination, for animation.
BP.pathTo = function pathTo(state, unit, reach, tx, ty) {
  const path = []; let k = BP.tileKey(tx, ty);
  if (reach.dist[k] === undefined) return path;
  while (k && k !== BP.tileKey(unit.x, unit.y)) {
    const [x, y] = k.split(",").map(Number);
    path.unshift({ x, y }); k = reach.prev[k];
  }
  return path;
};
// Tiles within weapon range of a unit (Manhattan), tide/weather adjusted.
BP.effectiveRange = function effectiveRange(state, unit) {
  let r = unit.range + (unit.rangeBonus || 0);
  const tile = BP.tileAt(state.board, unit.x, unit.y);
  if (tile && tile.elev >= 1 && unit.range >= 2) r += 1;               // high ground
  if (state.weather === "kabut" && unit.side === "hero" && !(unit.classId === "pengintai")) r -= 1;
  if (unit.side === "hero" && unit.range >= 2 && BP.hasRelic(state, "mata_elang")) r += 1;
  return Math.max(1, r);
};
BP.effectiveMove = function effectiveMove(state, unit) {
  let m = unit.move;
  if (unit.statuses.slow) m -= 2;
  if (unit.statuses.haste) m += 3;
  if (unit.statuses.root) m = 0;
  if (unit.side === "hero" && BP.hasRelic(state, "sepatu_lumpur")) m += 1;
  return Math.max(0, m);
};
BP.tilesInRange = function tilesInRange(state, unit, range) {
  const out = [];
  for (let y = 0; y < state.board.rows; y++) for (let x = 0; x < state.board.cols; x++) {
    const d = BP.manhattan(unit.x, unit.y, x, y);
    if (d > 0 && d <= range) out.push({ x, y });
  }
  return out;
};
