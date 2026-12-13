// BENTENG PASANG — 14 enemy kinds + 4 named bosses.
window.BP = window.BP || {};
function enemyKind(id, name, gloss, hp, move, atk, def, range, speed, color, glyph, behavior, amphibious, blurb) {
  return { id, name, gloss, hp, move, atk, def, range, speed, color, glyph, behavior, amphibious, blurb };
}
// behavior: melee | ranged | hunter (targets weakest) | healer | brute (splash) | skirmisher
BP.ENEMIES = [
 enemyKind("perampok","Perampok Sungai","River Raider",20,5,8,1,1,6,"#b0503c","R","melee",true,"Raids from boats at high tide."),
 enemyKind("pemburu","Pemburu Liar","Wild Hunter",17,6,8,0,3,8,"#8a7a3a","H","ranged",false,"Poachers with bamboo bows."),
 enemyKind("siluman","Siluman Rawa","Swamp Spirit",18,5,9,1,2,7,"#4a9a8a","S","hunter",true,"Hunts the weakest hero."),
 enemyKind("buaya","Buaya Muara","Estuary Crocodile",26,4,11,3,1,4,"#3c7a4a","B","melee",true,"Armored jaws in the channel."),
 enemyKind("ular","Ular Sawah","Paddy Serpent",15,6,7,0,1,9,"#6ab04a","U","skirmisher",true,"Fast, poisonous bite."),
 enemyKind("kunti","Kuntilanak","Pale Ghost",19,6,10,0,2,8,"#d8d8e8","K","hunter",false,"Drifts over flooded tiles."),
 enemyKind("pocong","Pocong","Shrouded Hopper",24,4,9,2,1,5,"#c8c0a8","O","melee",false,"Hops the terraces at dusk."),
 enemyKind("genderuwo","Genderuwo","Forest Giant",34,4,12,3,1,3,"#5a4a3a","G","brute",false,"Splash damage with huge fists."),
 enemyKind("tuyul","Tuyul Pencuri","Thief Imp",13,7,6,0,1,10,"#d8a86a","Y","skirmisher",false,"Steals turns, darts away."),
 enemyKind("dukunhitam","Dukun Hitam","Dark Shaman",18,4,10,1,3,5,"#6a3a7a","D","ranged",false,"Curses from the high terrace."),
 enemyKind("penyembuh","Tabib Gelap","Dark Mender",17,5,5,1,3,6,"#7a5a8a","+","healer",false,"Heals wounded allies."),
 enemyKind("nelayan","Nelayan Bajak","Pirate Fisher",21,5,9,2,2,6,"#3a6a9a","N","melee",true,"Harpoons from the mangroves."),
 enemyKind("harimau","Harimau Jawa","Javan Tiger",23,7,11,1,1,9,"#e09a3a","M","hunter",false,"Pounces on the weakest."),
 enemyKind("banteng","Banteng Liar","Wild Bull",30,5,10,2,1,5,"#7a4a32","A","brute",false,"Charges through the paddy."),
];
BP.ENEMY_BY_ID = {}; BP.ENEMIES.forEach(e => BP.ENEMY_BY_ID[e.id] = e);
function bossKind(id, name, gloss, hp, move, atk, def, range, speed, color, glyph, amphibious, blurb, aoeName) {
  return { id, name, gloss, hp, move, atk, def, range, speed, color, glyph, behavior:"boss",
           amphibious, blurb, aoeName, boss:true };
}
BP.BOSSES = [
 bossKind("ratu_buaya","Ratu Buaya Muara","Crocodile Queen of the Estuary",95,4,14,4,1,5,"#2e8a5a","Q",true,
   "Rules the mangrove channel; telegraphs a death-roll AoE.","Death Roll"),
 bossKind("raja_kawah","Raja Kawah Bromo","Crater King of Bromo",120,4,15,5,2,4,"#c85a2e","V",false,
   "Lava-hearted giant of the ash terraces.","Eruption"),
 bossKind("nyai_pasang","Nyai Pasang Agung","Lady of the Great Tide",140,5,16,4,3,6,"#2e6ac8","N",true,
   "She IS the tide clock; floods follow her mood.","Great Flood"),
 bossKind("dalang_purba","Dalang Purba","The Ancient Puppeteer",110,5,15,3,3,7,"#8a4ae0","W",false,
   "Endless-mode puppeteer of a thousand shadows.","Shadow Finale"),
];
BP.BOSS_BY_ID = {}; BP.BOSSES.forEach(b => BP.BOSS_BY_ID[b.id] = b);
BP.ALL_FOES = BP.ENEMIES.concat(BP.BOSSES);
BP.FOE_BY_ID = {}; BP.ALL_FOES.forEach(e => BP.FOE_BY_ID[e.id] = e);
