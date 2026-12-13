// BENTENG PASANG — 18 pusaka relics. Draft 1 of 3 after each campaign map;
// every effect is checked by name in combat/board code (hasRelic).
window.BP = window.BP || {};
function pusaka(id, name, gloss, effect) { return { id, name, gloss, effect }; }
BP.RELICS = [
 pusaka("keris_pusaka","Keris Pusaka","Heirloom Keris","+2 attack for all heroes"),
 pusaka("tombak_petir","Tombak Petir","Lightning Spear","+15% critical chance"),
 pusaka("perahu_kecil","Perahu Kecil","Little Boat","Heroes ignore flood movement block"),
 pusaka("sepatu_lumpur","Sepatu Lumpur","Mud Shoes","+1 move for all heroes"),
 pusaka("jimat_buaya","Jimat Buaya","Crocodile Charm","No current damage when tiles flood"),
 pusaka("daun_sirih","Daun Sirih","Betel Leaf","Healing is 50% stronger"),
 pusaka("gong_perang","Gong Perang","War Gong","Heroes act earlier (+2 initiative)"),
 pusaka("batu_candi","Batu Candi","Temple Stone","+2 defense for all heroes"),
 pusaka("air_suci","Air Suci","Holy Water","Shrine heals double"),
 pusaka("mata_elang","Mata Elang","Eagle Eye","+1 range for ranged heroes"),
 pusaka("jaring_emas","Jaring Emas","Golden Net","Roots and stuns last +1 round"),
 pusaka("api_abadi","Api Abadi","Eternal Flame","Burn and poison deal +2/round"),
 pusaka("perisai_kayu","Perisai Kayu Jati","Teak Shield","Heroes start each map with 8 shield"),
 pusaka("napas_panjang","Napas Panjang","Long Breath","Abilities cool down 1 round faster"),
 pusaka("berkah_pasang","Berkah Pasang","Tide Blessing","Heroes heal 2 when the tide changes"),
 pusaka("taring_harimau","Taring Harimau","Tiger Fang","Kills heal the killer for 6"),
 pusaka("angin_barat","Angin Barat","West Wind","Weather never reduces hero accuracy"),
 pusaka("wayang_emas","Wayang Emas","Golden Puppet","Summons have +10 HP and +3 attack"),
];
BP.RELIC_BY_ID = {}; BP.RELICS.forEach(r => BP.RELIC_BY_ID[r.id] = r);
BP.WEATHERS = [
 { id:"cerah", name:"Cerah", gloss:"Clear", hitMod:0,  rangeMod:0,  desc:"Clear skies. No modifiers." },
 { id:"hujan", name:"Hujan", gloss:"Rain",  hitMod:-10, rangeMod:0,  desc:"Rain: -10% hit for ranged attacks." },
 { id:"kabut", name:"Kabut", gloss:"Fog",   hitMod:-15, rangeMod:-1, desc:"Fog: -1 range, -15% hit beyond 2 tiles." },
 { id:"angin", name:"Angin", gloss:"Wind",  hitMod:-5,  rangeMod:0,  desc:"Wind: -5% hit, arrows drift." },
];
BP.WEATHER_BY_ID = {}; BP.WEATHERS.forEach(w => BP.WEATHER_BY_ID[w.id] = w);
BP.MODES = [
 { id:"campaign", name:"Campaign", desc:"12 maps, 3 regions, draft pusaka relics" },
 { id:"skirmish", name:"Skirmish", desc:"One random map, instant battle" },
 { id:"daily",    name:"Daily Seed", desc:"Same map for everyone today" },
 { id:"endless",  name:"Endless Pasang", desc:"Survive rising waves + bosses" },
];
