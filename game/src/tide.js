// BENTENG PASANG — the 4-phase tide clock, seeded RNG, save data.
// SURUT (low) -> NAIK (rising) -> PASANG (flood) -> TURUN (falling), 2 rounds each.
window.BP = window.BP || {};
BP.TIDE_PHASES = [
 { id:"surut",  name:"SURUT",  gloss:"Low Tide",    color:"#58b8d8", desc:"All tiles dry. Move freely." },
 { id:"naik",   name:"NAIK",   gloss:"Rising",      color:"#3a9ac8", desc:"Channels deepen. Flood next." },
 { id:"pasang", name:"PASANG", gloss:"FLOOD",       color:"#1d6ab8", desc:"Low tiles drown! Amphibious rule." },
 { id:"turun",  name:"TURUN",  gloss:"Falling",     color:"#3a9ac8", desc:"Water recedes from low tiles." },
];
// Deterministic RNG (mulberry32) so seeds rebuild identical maps/battles.
BP.makeRng = function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
BP.hashSeed = function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};
// Tide phase for a round, given the map's starting phase offset and any
// player tide-pushes (Dukun Hujan's Panggil Pasang).
BP.tidePhaseForRound = function tidePhaseForRound(state, round) {
  const steps = Math.floor((round - 1) / 2) + state.tideOffset + (state.tidePushes || 0);
  return ((steps % 4) + 4) % 4;
};
BP.roundsUntilTideChange = function roundsUntilTideChange(round) {
  return (round % 2 === 1) ? 2 : 1; // phases last exactly 2 rounds
};
// Which elevations are underwater in each phase.
BP.floodedElevations = function floodedElevations(phase) {
  if (phase === 2) return [0];        // PASANG: every low tile drowns
  if (phase === 1) return [];         // NAIK: warning only, channels wet
  return [];
};
BP.isTileFlooded = function isTileFlooded(state, tile) {
  if (!tile) return false;
  if (tile.terrain === "saluran") return state.tidePhase >= 1 && state.tidePhase <= 2;
  return BP.floodedElevations(state.tidePhase).indexOf(tile.elev) >= 0;
};
// ---- persistent campaign progress (localStorage, no network) ----
BP.SAVE_KEY = "benteng-pasang-save-v1";
BP.loadSave = function loadSave() {
  try {
    const raw = localStorage.getItem(BP.SAVE_KEY);
    if (raw) { const s = JSON.parse(raw); if (s && typeof s === "object") return s; }
  } catch (e) { /* private mode */ }
  return { unlocked: 1, cleared: [], relics: [], wins: 0, endlessBest: 0 };
};
BP.storeSave = function storeSave(save) {
  try { localStorage.setItem(BP.SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
};
BP.hasRelic = function hasRelic(state, relicId) {
  return !!(state && state.relics && state.relics.indexOf(relicId) >= 0);
};
BP.clamp = function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
BP.manhattan = function manhattan(ax, ay, bx, by) { return Math.abs(ax - bx) + Math.abs(ay - by); };
BP.tileKey = function tileKey(x, y) { return x + "," + y; };
