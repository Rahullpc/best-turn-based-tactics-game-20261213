// BENTENG PASANG — hero classes and their 36 abilities.
// Every ability is implemented generically in combat.js by its `kind`.
window.BP = window.BP || {};
BP.ABILITY_KINDS = ["damage","aoe","heal","shield","stun","poison","burn","knockback","pull",
  "teleport","summon","buffmove","buffrange","cleanse","tidepush","lifesteal","root","regen","mark","weak"];
// kind, power, range, cooldown, radius(AoE), status turns are all real numbers used by combat.
function ability(name, gloss, kind, power, range, cooldown, radius, desc) {
  return { name, gloss, kind, power, range, cooldown, radius: radius || 0, desc };
}
BP.CLASSES = [
 { id:"pendekar", name:"Pendekar Keris", gloss:"Keris Duelist", hp:34, move:5, atk:11, def:3, range:1, speed:8,
   color:"#e8b13a", dark:"#8a5a12", glyph:"K", amphibious:false, weapon:"keris",
   blurb:"Front-line duelist; crits wounded foes.",
   abilities:[
     ability("Tusuk Keris","Keris Thrust","damage",7,1,0,0,"Heavy melee strike, +50% vs wounded."),
     ability("Langkah Bayang","Shadow Step","teleport",0,4,3,0,"Teleport up to 4 tiles."),
     ability("Sabet Melingkar","Whirling Slash","aoe",6,1,3,1,"Damage all adjacent enemies."),
     ability("Sumpah Darah","Blood Oath","lifesteal",9,1,4,0,"Strike and heal for damage dealt.")]},
 { id:"pemanah", name:"Pemanah Bambu", gloss:"Bamboo Archer", hp:24, move:5, atk:9, def:1, range:4, speed:7,
   color:"#7ec850", dark:"#3c6b22", glyph:"P", amphibious:false, weapon:"bow",
   blurb:"Long bow; high ground extends range.",
   abilities:[
     ability("Hujan Anak Panah","Arrow Rain","aoe",5,4,3,1,"Arrows fall in a 3x3 area."),
     ability("Panah Beracun","Poison Arrow","poison",4,4,2,0,"Damage and poison for 3 rounds."),
     ability("Bidik Mata","Eye Shot","mark",3,5,3,0,"Mark: target takes +30% damage."),
     ability("Panah Penembus","Piercing Shot","damage",10,5,3,0,"Long piercing shot, ignores cover.")]},
 { id:"dukun", name:"Dukun Hujan", gloss:"Rain Shaman", hp:22, move:4, atk:10, def:1, range:3, speed:5,
   color:"#4aa8e0", dark:"#1d5a86", glyph:"D", amphibious:false, weapon:"staff",
   blurb:"Storm caller who bends the tide itself.",
   abilities:[
     ability("Sambar Petir","Lightning Strike","stun",6,4,3,0,"Damage and stun 1 round."),
     ability("Panggil Pasang","Call the Tide","tidepush",1,0,5,0,"Advance the tide clock one phase."),
     ability("Badai Kecil","Little Storm","aoe",7,3,4,1,"Storm damage in a 3x3 area."),
     ability("Hujan Penyembuh","Healing Rain","heal",8,3,3,1,"Heal allies in a 3x3 area.")]},
 { id:"pawang", name:"Pawang Buaya", gloss:"Crocodile Handler", hp:32, move:5, atk:10, def:2, range:1, speed:6,
   color:"#3fae7a", dark:"#1c5c40", glyph:"B", amphibious:true, weapon:"spear",
   blurb:"Amphibious; floods are his highway.",
   abilities:[
     ability("Gigitan Buaya","Crocodile Bite","root",7,1,2,0,"Damage and root target 1 round."),
     ability("Seret ke Air","Drag Under","pull",5,3,3,0,"Pull enemy 2 tiles toward you."),
     ability("Kulit Buaya","Crocodile Hide","shield",10,0,4,0,"Gain a 10-point shield."),
     ability("Pusaran Rawa","Swamp Vortex","aoe",6,2,4,1,"Swamp damage around a point.")]},
 { id:"penombak", name:"Penombak Perahu", gloss:"Boat Lancer", hp:28, move:6, atk:10, def:2, range:2, speed:9,
   color:"#e07840", dark:"#8a421c", glyph:"T", amphibious:true, weapon:"lance",
   blurb:"Fastest hero; charges across channels.",
   abilities:[
     ability("Tombak Meluncur","Gliding Lance","knockback",8,2,2,0,"Damage and knock back 2 tiles."),
     ability("Arus Membantu","Helpful Current","buffmove",3,3,3,0,"Ally gains +3 move this round."),
     ability("Jaring Ikan","Fishing Net","root",3,3,3,0,"Net: root and slow a foe."),
     ability("Hantam Perahu","Boat Ram","damage",12,1,4,0,"Massive ramming strike.")]},
 { id:"tabib", name:"Tabib Daun", gloss:"Leaf Healer", hp:23, move:5, atk:6, def:2, range:3, speed:6,
   color:"#a8d86a", dark:"#5c7a2e", glyph:"+", amphibious:false, weapon:"herb",
   blurb:"Keeps the terrace line alive.",
   abilities:[
     ability("Ramuan Daun","Leaf Poultice","heal",12,3,0,0,"Heal an ally for 12."),
     ability("Air Berkah","Blessed Water","cleanse",6,3,2,0,"Cleanse statuses and heal 6."),
     ability("Perisai Akar","Root Shield","shield",9,3,3,0,"Give an ally a 9-point shield."),
     ability("Tumbuh Kembali","Regrowth","regen",5,3,4,0,"Ally regenerates 5/round, 3 rounds.")]},
 { id:"pengintai", name:"Pengintai Bakau", gloss:"Mangrove Scout", hp:25, move:7, atk:8, def:1, range:3, speed:10,
   color:"#58c8b0", dark:"#256b5c", glyph:"I", amphibious:true, weapon:"blowpipe",
   blurb:"Amphibious scout; sees through fog.",
   abilities:[
     ability("Sumpit Sunyi","Silent Blowpipe","poison",5,4,1,0,"Poison dart, 3 rounds."),
     ability("Jejak Hilang","Vanishing Tracks","teleport",0,5,4,0,"Teleport up to 5 tiles."),
     ability("Tanda Mangsa","Prey Mark","mark",2,4,2,0,"Mark a foe for +30% damage taken."),
     ability("Mata Elang","Eagle Eye","buffrange",2,0,4,0,"Self +2 range this round.")]},
 { id:"penjaga", name:"Penjaga Candi", gloss:"Temple Guardian", hp:40, move:4, atk:9, def:5, range:1, speed:4,
   color:"#c85a4a", dark:"#74302a", glyph:"C", amphibious:false, weapon:"mace",
   blurb:"Stone-wall tank of the high shrine.",
   abilities:[
     ability("Pukul Gada","Mace Slam","stun",7,1,3,0,"Damage and stun 1 round."),
     ability("Dinding Batu","Stone Wall","shield",14,0,4,0,"Gain a 14-point shield."),
     ability("Dorong Mundur","Shove Back","knockback",6,1,2,0,"Knock an enemy back 2 tiles."),
     ability("Aura Candi","Temple Aura","heal",6,0,5,1,"Heal self and adjacent allies.")]},
 { id:"dalang", name:"Dalang Bayangan", gloss:"Shadow Puppeteer", hp:21, move:5, atk:9, def:1, range:3, speed:7,
   color:"#9a6ae0", dark:"#4c3480", glyph:"W", amphibious:false, weapon:"puppet",
   blurb:"Summons wayang shadows to fight.",
   abilities:[
     ability("Wayang Hidup","Living Puppet","summon",14,2,5,0,"Summon a shadow puppet (14 HP)."),
     ability("Kutuk Lemah","Curse of Weakness","weak",4,4,3,0,"Foe deals -40% damage, 2 rounds."),
     ability("Api Bayangan","Shadow Fire","burn",6,3,2,0,"Burn a foe for 3 rounds."),
     ability("Tukar Bayang","Shadow Swap","teleport",0,4,3,0,"Teleport up to 4 tiles.")]},
];
BP.CLASS_BY_ID = {}; BP.CLASSES.forEach(c => BP.CLASS_BY_ID[c.id] = c);
BP.HERO_SQUAD = ["pendekar","pemanah","dukun","pawang","penombak","tabib"]; // default 6-hero squad
BP.STATUS_DEFS = [
 { id:"poison", name:"Poison", color:"#7ec850", desc:"3 damage at round start" },
 { id:"burn",   name:"Burn",   color:"#e07840", desc:"4 damage at round start" },
 { id:"stun",   name:"Stun",   color:"#e8d13a", desc:"skips its next turn" },
 { id:"root",   name:"Root",   color:"#8a6a3a", desc:"cannot move" },
 { id:"slow",   name:"Slow",   color:"#6ab0d8", desc:"-2 move" },
 { id:"haste",  name:"Haste",  color:"#58e0c8", desc:"+3 move" },
 { id:"shield", name:"Shield", color:"#c8d8e8", desc:"absorbs damage" },
 { id:"regen",  name:"Regen",  color:"#a8e86a", desc:"heals each round" },
 { id:"weak",   name:"Weak",   color:"#b08ac8", desc:"-40% damage dealt" },
 { id:"marked", name:"Marked", color:"#e84a6a", desc:"+30% damage taken" },
];
BP.STATUS_BY_ID = {}; BP.STATUS_DEFS.forEach(s => BP.STATUS_BY_ID[s.id] = s);
