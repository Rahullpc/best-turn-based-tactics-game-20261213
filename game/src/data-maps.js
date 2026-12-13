// BENTENG PASANG — 12 campaign maps in 3 named regions.
// Layouts are generated deterministically from `seed` by board.js, so the
// same seed always rebuilds the same terraces, channel and shrine.
window.BP = window.BP || {};
BP.REGIONS = [
 { id:"bakau", name:"Pesisir Bakau", gloss:"Mangrove Coast", color:"#2e8a6a", maps:[0,1,2,3] },
 { id:"sawah", name:"Terasering Sawah", gloss:"Rice Terraces", color:"#7ab83a", maps:[4,5,6,7] },
 { id:"kawah", name:"Kawah & Candi", gloss:"Crater & Temples", color:"#c86a3a", maps:[8,9,10,11] },
];
// objective: rout (kill all) | seize (stand on shrine) | defend (hold shrine N rounds) | boss
function campaignMap(name, gloss, region, cols, rows, seed, objective, weather, tideStart, foes, boss, story) {
  return { name, gloss, region, cols, rows, seed, objective, weather, tideStart, foes, boss: boss || null, story };
}
BP.MAPS = [
 campaignMap("Muara Pertama","First Estuary",0,12,9,101,"rout","cerah",0,
   ["perampok","perampok","pemburu","ular","nelayan"],null,"Raiders test the mangrove watch."),
 campaignMap("Jembatan Bambu","Bamboo Bridge",0,12,9,202,"seize","hujan",1,
   ["perampok","nelayan","pemburu","buaya","siluman","ular"],null,"Hold the bridge, seize the shrine."),
 campaignMap("Hutan Bakau Gelap","Dark Mangrove Forest",0,13,9,303,"rout","kabut",2,
   ["siluman","kunti","ular","buaya","pemburu","tuyul"],null,"Fog swallows the root paths."),
 campaignMap("Sarang Ratu Buaya","The Crocodile Queen's Nest",0,13,10,404,"boss","hujan",1,
   ["buaya","buaya","perampok","nelayan","siluman"],"ratu_buaya","The estuary has a queen. Dethrone her."),
 campaignMap("Teras Hijau","Green Terraces",1,12,9,505,"rout","cerah",0,
   ["pemburu","banteng","harimau","pocong","dukunhitam","tuyul"],null,"Poachers burn the young rice."),
 campaignMap("Sawah Berdarah","Bloodied Paddy",1,13,9,606,"defend","angin",2,
   ["pocong","pocong","kunti","genderuwo","penyembuh","pemburu"],null,"Defend the shrine for 6 rounds."),
 campaignMap("Bukit Jati","Teak Hill",1,13,10,707,"seize","cerah",3,
   ["harimau","harimau","banteng","dukunhitam","genderuwo","tuyul","penyembuh"],null,"High ground wins the valley."),
 campaignMap("Kawah Kecil","Little Crater",1,13,10,808,"boss","angin",0,
   ["genderuwo","dukunhitam","pocong","banteng","penyembuh"],"raja_kawah","Ash falls on the top terrace."),
 campaignMap("Tangga Candi","Temple Stairs",2,12,10,909,"seize","kabut",1,
   ["kunti","pocong","dukunhitam","genderuwo","harimau","penyembuh"],null,"Climb before the tide climbs."),
 campaignMap("Lembah Abu","Ash Valley",2,13,10,1010,"rout","hujan",2,
   ["genderuwo","banteng","dukunhitam","kunti","siluman","buaya","tuyul"],null,"Ash mud swallows boots."),
 campaignMap("Puncak Penjaga","Guardian's Peak",2,13,10,1111,"defend","cerah",3,
   ["harimau","genderuwo","dukunhitam","pocong","penyembuh","kunti","banteng"],null,"Hold the peak shrine 6 rounds."),
 campaignMap("Pasang Agung","The Great Tide",2,14,10,1212,"boss","hujan",2,
   ["buaya","siluman","kunti","dukunhitam","genderuwo","penyembuh"],"nyai_pasang","Nyai Pasang herself rises."),
];
BP.OBJECTIVE_TEXT = {
  rout: "Rout — defeat every enemy",
  seize: "Seize — a hero ends a turn on the shrine",
  defend: "Defend — keep the shrine 6 rounds",
  boss: "Boss — slay the named boss",
};
BP.TERRAINS = [
 { id:"sawah",   name:"Sawah Rendah", gloss:"Low Paddy",     elev:0, cost:1, cover:0,  color:"#8fc94e", desc:"Floods at PASANG" },
 { id:"bakau",   name:"Bakau",        gloss:"Mangrove",      elev:0, cost:2, cover:20, color:"#2e7a5c", desc:"Cover; floods at PASANG" },
 { id:"saluran", name:"Saluran Air",  gloss:"Water Channel", elev:0, cost:2, cover:0,  color:"#3a8ac8", desc:"Deep; only amphibious at PASANG" },
 { id:"teras",   name:"Teras Tinggi", gloss:"High Terrace",  elev:1, cost:1, cover:10, color:"#b8d86a", desc:"Safe from floods, +1 range" },
 { id:"hutan",   name:"Hutan Jati",   gloss:"Teak Forest",   elev:1, cost:2, cover:30, color:"#4a8a3a", desc:"Strong cover" },
 { id:"bukit",   name:"Bukit",        gloss:"Hill",          elev:2, cost:2, cover:10, color:"#c8a86a", desc:"+1 range, never floods" },
 { id:"candi",   name:"Candi",        gloss:"Shrine",        elev:2, cost:1, cover:10, color:"#e8c85a", desc:"Heals 4 at turn start" },
 { id:"batu",    name:"Batu",         gloss:"Boulder",       elev:2, cost:99,cover:0,  color:"#8a8a92", desc:"Impassable" },
 { id:"jembatan",name:"Jembatan",     gloss:"Bridge",        elev:1, cost:1, cover:0,  color:"#a87a4a", desc:"Crosses the channel dry" },
];
BP.TERRAIN_BY_ID = {}; BP.TERRAINS.forEach(t => BP.TERRAIN_BY_ID[t.id] = t);
