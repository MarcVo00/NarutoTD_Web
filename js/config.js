// ============================================================
// CANVAS & GRID  (27-col × 15-row, 32px cells)
// ============================================================
const CANVAS_W  = 1084, CANVAS_H  = 576;
const SIDEBAR_W = 220,  GAME_W    = 864;   // 27 * 32 = 864
const UI_TOP    = 48,   GAME_H    = 480;   // 15 * 32 = 480
const GRID_COLS = 27,   GRID_ROWS = 15,    CELL = 32;
const MAX_WAVES = 15;

// ============================================================
// SIDEBAR LAYOUT  (no overlaps, verified)
// ============================================================
const SB_X       = GAME_W;               // 864
const SB_BTN_X   = SB_X + 10;
const SB_BTN_W   = SIDEBAR_W - 20;       // 200
const SB_BTN_H   = 44;
const SB_BTN_GAP = 4;
const SB_BTN_Y0  = UI_TOP + 8;           // 56

// info panel begins after 5 tower buttons
const INFO_Y    = SB_BTN_Y0 + 5*(SB_BTN_H+SB_BTN_GAP) + 8;  // = 304
const INFO_H    = 92;

const UPG_BTN_Y = INFO_Y + INFO_H;       // = 396
const UPG_BTN_H = 36;
const ACT_BTN_X = SB_BTN_X;
const ACT_BTN_W = SB_BTN_W;

const SELL_BTN_Y = UPG_BTN_Y + UPG_BTN_H + 4;  // = 436
const SELL_BTN_H = 22;

// Targeting mode button (between sell and controls)
const TGT_BTN_Y  = SELL_BTN_Y + SELL_BTN_H + 4;   // = 462
const TGT_BTN_H  = 14;
const TGT_MODES  = ['first','last','strong','weak'];

// control section
const MINI_BTN_H = 24;
const MINI_BTN_W = Math.floor((SB_BTN_W - 4) / 2); // 98
const AUTO_BTN_Y = TGT_BTN_Y + TGT_BTN_H + 4;      // = 480
const AUTO_BTN_X = SB_BTN_X;
const MUTE_BTN_Y = AUTO_BTN_Y;
const MUTE_BTN_X = SB_BTN_X + MINI_BTN_W + 4;

const SPEED_BTN_Y = AUTO_BTN_Y + MINI_BTN_H + 4;   // = 508
const SPEED_BTN_X = SB_BTN_X;
const PAUSE_BTN_X = SB_BTN_X + MINI_BTN_W + 4;
const PAUSE_BTN_Y = SPEED_BTN_Y;
const CTRL_BTN_X  = SB_BTN_X;
const CTRL_BTN_W  = SB_BTN_W;

const START_BTN_Y = SPEED_BTN_Y + MINI_BTN_H + 4;  // = 536
const START_BTN_H = CANVAS_H - START_BTN_Y - 4;    // = 36

// auto-wave delay (frames at 60fps)
const AUTO_WAVE_DELAY = 180;

// ============================================================
// DIFFICULTIES
// ============================================================
const DIFFICULTIES = {
  easy:   { label:'Easy',   color:'#2ecc71', startGold:250, lives:25, hpMult:0.7,  spdMult:0.9  },
  normal: { label:'Normal', color:'#f39c12', startGold:150, lives:20, hpMult:1.0,  spdMult:1.0  },
  hard:   { label:'Hard',   color:'#e74c3c', startGold:100, lives:15, hpMult:1.5,  spdMult:1.2  },
};
const DIFF_ORDER = ['easy','normal','hard'];

// ============================================================
// MAPS  (waypoints updated for 27-col grid)
// ============================================================
const MAPS = [
  {
    id:'leaf', name:'Hidden Leaf', fullName:'Hidden Leaf Village',
    desc:'Protect Konoha from invaders!',
    grassColor:'#1a3a1a', grassAlt:'#1e3e1e',
    pathColor:'#7a5c3a',  pathDark:'#614a2e',
    borderColor:'#ff6600', bgColor:'#0d1a0d',
    waypoints:[[0,7],[4,7],[4,2],[9,2],[9,9],[14,9],[14,4],[19,4],[19,12],[23,12],[23,6],[26,6]],
  },
  {
    id:'forest', name:'Forest of Death', fullName:'Forest of Death',
    desc:'Survive the cursed forest!',
    grassColor:'#0c1a0c', grassAlt:'#0f1f0f',
    pathColor:'#3d2b18',  pathDark:'#2e2010',
    borderColor:'#9b59b6', bgColor:'#050d05',
    waypoints:[[0,2],[3,2],[3,12],[7,12],[7,5],[12,5],[12,11],[17,11],[17,3],[21,3],[21,9],[24,9],[24,5],[26,5]],
  },
  {
    id:'desert', name:'Desert of Suna', fullName:'Desert of Suna',
    desc:'Guard the Sand Village!',
    grassColor:'#3a2e1a', grassAlt:'#3e321e',
    pathColor:'#8B7340',  pathDark:'#7a6230',
    borderColor:'#f39c12', bgColor:'#1a1205',
    waypoints:[[0,13],[5,13],[5,1],[10,1],[10,8],[15,8],[15,3],[20,3],[20,11],[24,11],[24,6],[26,6]],
  },
  {
    id:'mist', name:'Hidden Mist', fullName:'Hidden Mist Village',
    desc:'Visibility zero — stay sharp!',
    grassColor:'#0d1e22', grassAlt:'#0f2228',
    pathColor:'#2a4a4a',  pathDark:'#1e3838',
    borderColor:'#1abc9c', bgColor:'#050e10',
    waypoints:[[0,10],[4,10],[4,4],[8,4],[8,13],[13,13],[13,7],[18,7],[18,2],[22,2],[22,10],[26,10]],
  },
];

// ============================================================
// FACTIONS
// ============================================================
const FACTION_DEFS = {
  konoha:  { id:'konoha',  name:'Hidden Leaf',  kanji:'木', mainColor:'#27ae60', accentColor:'#ff6600', borderColor:'#ff6600', desc:'Balanced defenders with powerful chakra jutsu.' },
  suna:    { id:'suna',    name:'Hidden Sand',  kanji:'砂', mainColor:'#c8a84b', accentColor:'#e67e22', borderColor:'#f39c12', desc:'AoE experts and slow masters. Control the field.' },
  akatsuki:{ id:'akatsuki',name:'Akatsuki',     kanji:'暁', mainColor:'#2c3e50', accentColor:'#e74c3c', borderColor:'#c0392b', desc:'Expensive but catastrophically powerful S-rank.' },
  kiri:    { id:'kiri',    name:'Hidden Mist',  kanji:'霧', mainColor:'#1abc9c', accentColor:'#85c1e9', borderColor:'#16a085', desc:'Silent killers. Max-level towers pierce all armor.' },
};
const FACTION_ORDER = ['konoha','suna','akatsuki','kiri'];

const FACTION_TOWER_ORDERS = {
  konoha:  ['leaf_ninja','shadow_clone','sharingan','ino_mind','rock_lee'],
  suna:    ['sand_spray','gaara_shield','wind_scythe','puppet_master','desert_mirage'],
  akatsuki:['itachi_tower','deidara_tower','kisame_tower','konan_tower','pein_tower'],
  kiri:    ['mist_ninja','haku_tower','zabuza_tower','suigetsu_tower','seven_swords'],
};

// Active tower order for current session (reassigned in startGame)
let TOWER_ORDER = FACTION_TOWER_ORDERS.konoha;

// ============================================================
// TOWERS  (20 total, 5 per faction)
// ============================================================
const TOWER_DEFS = {

  // ---- KONOHA ----
  leaf_ninja: {
    name:'Leaf Ninja', faction:'konoha', kanji:'木', subtitle:'Shuriken Barrage',
    lore:'Konoha-trained shinobi hurling shuriken at incoming threats.',
    cost:75, mainColor:'#27ae60', accentColor:'#ff6600',
    levels:[
      {label:'Genin',  dmg:12, range:3.0, rate:58, projSpd:6,  splash:0,   projColor:'#aaaaaa'},
      {label:'Chunin', dmg:20, range:3.3, rate:46, projSpd:8,  splash:0,   projColor:'#dddddd'},
      {label:'Jonin',  dmg:34, range:3.8, rate:34, projSpd:10, splash:0,   projColor:'#ffffff'},
    ],
    upgrades:[{cost:60,name:'Chunin Rank',desc:'+67% DMG • faster throw'},{cost:120,name:'Jonin Rank',desc:'+70% DMG • master throw'}],
  },
  shadow_clone: {
    name:'Shadow Clone', faction:'konoha', kanji:'影', subtitle:'Rapid Rasengan',
    lore:"Naruto's clones unleash Rasengans in rapid succession.",
    cost:100, mainColor:'#e67e22', accentColor:'#ffdd44',
    levels:[
      {label:'1 Clone',   dmg:7,  range:2.6, rate:18, projSpd:7,  splash:0, projColor:'#ff9933'},
      {label:'3 Clones',  dmg:11, range:2.9, rate:13, projSpd:9,  splash:0, projColor:'#ffaa44'},
      {label:'Sage Mode', dmg:18, range:3.3, rate:9,  projSpd:12, splash:0, projColor:'#ffdd66'},
    ],
    upgrades:[{cost:80,name:'Multi Clone',desc:'+57% DMG • rapid fire'},{cost:160,name:'Sage Mode',desc:'+64% DMG • nature energy!'}],
  },
  sharingan: {
    name:'Sharingan', faction:'konoha', kanji:'写', subtitle:'Chidori Strike',
    lore:'Sasuke targets distant foes with precision Chidori bolts.',
    cost:125, mainColor:'#c0392b', accentColor:'#6699ff',
    levels:[
      {label:'Sharingan', dmg:45,  range:5.5, rate:105, projSpd:11, splash:0, projColor:'#6699ff'},
      {label:'3-Tomoe',   dmg:74,  range:6.2, rate:90,  projSpd:13, splash:0, projColor:'#88aaff'},
      {label:'Mangekyo',  dmg:120, range:7.5, rate:72,  projSpd:16, splash:0, projColor:'#bbddff'},
    ],
    upgrades:[{cost:110,name:'3-Tomoe Sharingan',desc:'+64% DMG • wide range'},{cost:220,name:'Mangekyo Sharingan',desc:'+62% DMG • max range'}],
  },
  ino_mind: {
    name:'Ino', faction:'konoha', kanji:'心', subtitle:'Mind Transfer',
    lore:'Ino paralyzes enemies with her Mind Body Switch, leaving them helpless.',
    cost:90, mainColor:'#9b59b6', accentColor:'#f0c8ff',
    levels:[
      {label:'Link',      dmg:5,  range:3.5, rate:90, projSpd:7,  splash:0, projColor:'#dd88ff', slow:true, slowDuration:90,  slowFactor:0.20},
      {label:'Deep Link', dmg:8,  range:4.0, rate:72, projSpd:9,  splash:0, projColor:'#ee99ff', slow:true, slowDuration:120, slowFactor:0.15},
      {label:'Soul Bind', dmg:14, range:4.8, rate:55, projSpd:11, splash:0, projColor:'#ffbbff', slow:true, slowDuration:150, slowFactor:0.10},
    ],
    upgrades:[{cost:78,name:'Deep Link',desc:'+60% DMG • longer paralysis'},{cost:148,name:'Soul Bind',desc:'+75% DMG • near-freeze'}],
  },
  rock_lee: {
    name:'Rock Lee', faction:'konoha', kanji:'拳', subtitle:'Eight Gates Kick',
    lore:'Rock Lee unleashes devastating taijutsu bursts within melee range.',
    cost:110, mainColor:'#16a085', accentColor:'#1abc9c',
    levels:[
      {label:'Base Gates', dmg:18, range:1.0, rate:45, projSpd:20, splash:0.9, projColor:'#44ffaa'},
      {label:'5th Gate',   dmg:30, range:1.2, rate:35, projSpd:20, splash:1.1, projColor:'#66ffbb'},
      {label:'8th Gate',   dmg:55, range:1.5, rate:25, projSpd:20, splash:1.4, projColor:'#aaffdd'},
    ],
    upgrades:[{cost:90,name:'Fifth Gate',desc:'+67% DMG • wider melee'},{cost:180,name:'Eighth Gate',desc:'+83% DMG • devastating AoE'}],
  },

  // ---- SUNA ----
  sand_spray: {
    name:'Sand Spray', faction:'suna', kanji:'砂', subtitle:'Sand Explosion',
    lore:"Gaara's sand obliterates groups caught in its wake.",
    cost:100, mainColor:'#8B6914', accentColor:'#c8a84b',
    levels:[
      {label:'Sand Spray', dmg:20, range:2.3, rate:82, projSpd:4, splash:1.5, projColor:'#c8a84b'},
      {label:'Sand Tomb',  dmg:32, range:2.7, rate:68, projSpd:5, splash:2.1, projColor:'#daba5a'},
      {label:'Sand Burial',dmg:52, range:3.3, rate:54, projSpd:6, splash:2.8, projColor:'#eedd77'},
    ],
    upgrades:[{cost:125,name:'Sand Tomb',desc:'+60% DMG • wider AoE'},{cost:225,name:'Sand Burial',desc:'+63% DMG • massive AoE'}],
  },
  gaara_shield: {
    name:'Gaara', faction:'suna', kanji:'愛', subtitle:'Sand Binding',
    lore:"Gaara's rising sand binds enemies in place while dealing damage.",
    cost:150, mainColor:'#8B6914', accentColor:'#eedd77',
    levels:[
      {label:'Sand Wave',   dmg:15, range:2.8, rate:70, projSpd:3, splash:1.8, projColor:'#c8a84b', slow:true, slowDuration:80,  slowFactor:0.40},
      {label:'Sand Bind',   dmg:24, range:3.2, rate:58, projSpd:4, splash:2.2, projColor:'#daba5a', slow:true, slowDuration:110, slowFactor:0.35},
      {label:'Sand Prison', dmg:40, range:3.8, rate:44, projSpd:5, splash:2.8, projColor:'#eedd88', slow:true, slowDuration:140, slowFactor:0.25},
    ],
    upgrades:[{cost:130,name:'Sand Bind',desc:'+60% DMG • tighter bind'},{cost:250,name:'Sand Prison',desc:'+67% DMG • near-immobilize'}],
  },
  wind_scythe: {
    name:'Temari', faction:'suna', kanji:'風', subtitle:'Cyclone Scythe',
    lore:'Temari unleashes devastating wind blades across the battlefield.',
    cost:120, mainColor:'#2ecc71', accentColor:'#c8a84b',
    levels:[
      {label:'Wind Blade',   dmg:30, range:4.5, rate:80, projSpd:12, splash:0, projColor:'#88ffaa'},
      {label:'Fan Strike',   dmg:50, range:5.5, rate:65, projSpd:14, splash:0, projColor:'#aaffcc'},
      {label:'Storm Scythe', dmg:80, range:6.5, rate:50, projSpd:17, splash:0, projColor:'#ccffee'},
    ],
    upgrades:[{cost:100,name:'Fan Strike',desc:'+67% DMG • longer range'},{cost:200,name:'Storm Scythe',desc:'+60% DMG • max range'}],
  },
  puppet_master: {
    name:'Kankuro', faction:'suna', kanji:'傀', subtitle:'Puppet Attack',
    lore:"Kankuro's puppets sweep enemies with toxic needle volleys.",
    cost:110, mainColor:'#7f8c8d', accentColor:'#e74c3c',
    levels:[
      {label:'Crow Deploy',  dmg:22, range:3.2, rate:75, projSpd:8,  splash:1.0, projColor:'#cc4444'},
      {label:'Black Ant',    dmg:36, range:3.8, rate:60, projSpd:9,  splash:1.4, projColor:'#dd6666'},
      {label:'Salamander',   dmg:60, range:4.5, rate:46, projSpd:11, splash:1.8, projColor:'#ee8888'},
    ],
    upgrades:[{cost:100,name:'Black Ant',desc:'+64% DMG • wider blast'},{cost:190,name:'Salamander',desc:'+67% DMG • triple puppet'}],
  },
  desert_mirage: {
    name:'Mirage', faction:'suna', kanji:'幻', subtitle:'Heat Illusion',
    lore:'Desert heat disorients enemies, sapping their speed and will.',
    cost:135, mainColor:'#e67e22', accentColor:'#f39c12',
    levels:[
      {label:'Heat Wave',   dmg:10, range:3.0, rate:55, projSpd:5, splash:1.2, projColor:'#ffcc44', slow:true, slowDuration:100, slowFactor:0.50},
      {label:'Mirage',      dmg:16, range:3.5, rate:44, projSpd:6, splash:1.6, projColor:'#ffdd66', slow:true, slowDuration:130, slowFactor:0.45},
      {label:'Desert Trap', dmg:28, range:4.0, rate:33, projSpd:7, splash:2.0, projColor:'#ffee99', slow:true, slowDuration:160, slowFactor:0.35},
    ],
    upgrades:[{cost:115,name:'Mirage',desc:'+60% DMG • wider field'},{cost:215,name:'Desert Trap',desc:'+75% DMG • area denial'}],
  },

  // ---- AKATSUKI ----
  itachi_tower: {
    name:'Itachi', faction:'akatsuki', kanji:'鴉', subtitle:'Tsukuyomi',
    lore:"Itachi's Tsukuyomi traps enemies in an inescapable genjutsu.",
    cost:150, mainColor:'#1a252f', accentColor:'#e74c3c',
    levels:[
      {label:'Sharingan',  dmg:80,  range:4.5, rate:130, projSpd:12, splash:0, projColor:'#e74c3c'},
      {label:'Tsukuyomi',  dmg:132, range:5.5, rate:108, projSpd:14, splash:0, projColor:'#ff6644'},
      {label:'Amaterasu',  dmg:210, range:6.5, rate:88,  projSpd:17, splash:0, projColor:'#ff4422'},
    ],
    upgrades:[{cost:130,name:'Tsukuyomi',desc:'+65% DMG • genjutsu lock'},{cost:260,name:'Amaterasu',desc:'+59% DMG • undying flame'}],
  },
  deidara_tower: {
    name:'Deidara', faction:'akatsuki', kanji:'爆', subtitle:'Clay Explosive',
    lore:"Deidara's art explodes in catastrophic blasts. C4 is his masterpiece.",
    cost:160, mainColor:'#f39c12', accentColor:'#e74c3c',
    levels:[
      {label:'C1 Bomb',   dmg:35, range:3.5, rate:88, projSpd:5, splash:2.0, projColor:'#f1c40f'},
      {label:'C3 Bomb',   dmg:58, range:4.0, rate:70, projSpd:6, splash:2.8, projColor:'#f4d03f'},
      {label:'C4 Karura', dmg:95, range:4.8, rate:54, projSpd:7, splash:3.8, projColor:'#f9e79f'},
    ],
    upgrades:[{cost:140,name:'C3 Bomb',desc:'+66% DMG • wider blast'},{cost:280,name:'C4 Karura',desc:'+64% DMG • massive AoE'}],
  },
  kisame_tower: {
    name:'Kisame', faction:'akatsuki', kanji:'鮫', subtitle:'Water Prison',
    lore:'Kisame envelops enemies in crushing water shark spheres.',
    cost:130, mainColor:'#2980b9', accentColor:'#1abc9c',
    levels:[
      {label:'Water Fang', dmg:28, range:3.0, rate:70, projSpd:6, splash:1.6, projColor:'#3498db'},
      {label:'Shark Bomb', dmg:46, range:3.6, rate:55, projSpd:7, splash:2.0, projColor:'#5dade2'},
      {label:'Samehada',   dmg:74, range:4.2, rate:42, projSpd:9, splash:2.5, projColor:'#85c1e9'},
    ],
    upgrades:[{cost:110,name:'Shark Bomb',desc:'+64% DMG • water AoE'},{cost:220,name:'Samehada',desc:'+61% DMG • life-steal aura'}],
  },
  konan_tower: {
    name:'Konan', faction:'akatsuki', kanji:'紙', subtitle:'Paper Storm',
    lore:'Konan shreds enemies with millions of paper shuriken.',
    cost:125, mainColor:'#3498db', accentColor:'#85c1e9',
    levels:[
      {label:'Paper Shuriken', dmg:12, range:3.2, rate:22, projSpd:9,  splash:0.8, projColor:'#aaddff'},
      {label:'Paper Storm',    dmg:19, range:3.8, rate:17, projSpd:11, splash:1.2, projColor:'#bbeeFF'},
      {label:'Paper God',      dmg:30, range:4.5, rate:12, projSpd:14, splash:1.6, projColor:'#ddf4ff'},
    ],
    upgrades:[{cost:110,name:'Paper Storm',desc:'+58% DMG • wider burst'},{cost:210,name:'Paper God',desc:'+58% DMG • rapid wide AoE'}],
  },
  pein_tower: {
    name:'Pain', faction:'akatsuki', kanji:'痛', subtitle:'Almighty Push',
    lore:'The Six Paths of Pain unleash Shinra Tensei on all who oppose.',
    cost:175, mainColor:'#8e44ad', accentColor:'#e67e22',
    levels:[
      {label:'Deva Path',  dmg:65,  range:5.0, rate:95,  projSpd:10, splash:0,   projColor:'#9b59b6'},
      {label:'Almighty',   dmg:108, range:5.8, rate:78,  projSpd:13, splash:0,   projColor:'#bb77dd'},
      {label:'Six Paths',  dmg:175, range:6.5, rate:60,  projSpd:16, splash:1.5, projColor:'#ddaaff'},
    ],
    upgrades:[{cost:150,name:'Almighty Push',desc:'+66% DMG • longer reach'},{cost:300,name:'Six Paths',desc:'+62% DMG • AoE push'}],
  },

  // ---- KIRI (Hidden Mist) ----
  mist_ninja: {
    name:'Mist Ninja', faction:'kiri', kanji:'霧', subtitle:'Silent Kill',
    lore:'A Kirigakure shinobi strikes from the mist with silent precision.',
    cost:80, mainColor:'#1abc9c', accentColor:'#85c1e9',
    levels:[
      {label:'Mist Genin',  dmg:14, range:3.0, rate:52, projSpd:7,  splash:0, projColor:'#aaddcc'},
      {label:'ANBU Mist',   dmg:23, range:3.4, rate:40, projSpd:9,  splash:0, projColor:'#cceeee'},
      {label:'Silent Kill', dmg:38, range:4.0, rate:30, projSpd:12, splash:0, projColor:'#eeffff', armorPen:8},
    ],
    upgrades:[{cost:70,name:'ANBU Mist',desc:'+64% DMG • faster strike'},{cost:140,name:'Silent Kill',desc:'+65% DMG • ignores 8 armor'}],
  },
  haku_tower: {
    name:'Haku', faction:'kiri', kanji:'氷', subtitle:'Ice Mirror Prison',
    lore:'Haku traps enemies in ice crystal mirrors, slowing and piercing them.',
    cost:140, mainColor:'#85c1e9', accentColor:'#d6eaf8',
    levels:[
      {label:'Ice Needles', dmg:22, range:3.5, rate:65, projSpd:8,  splash:0,   projColor:'#aaddff', slow:true, slowDuration:90,  slowFactor:0.45},
      {label:'Ice Mirrors', dmg:36, range:4.2, rate:50, projSpd:10, splash:0.8, projColor:'#cceeff', slow:true, slowDuration:120, slowFactor:0.35},
      {label:'Dead Ice',    dmg:58, range:5.0, rate:38, projSpd:13, splash:1.4, projColor:'#eeffff', slow:true, slowDuration:150, slowFactor:0.25, armorPen:4},
    ],
    upgrades:[{cost:120,name:'Ice Mirrors',desc:'+64% DMG • splash + slow'},{cost:240,name:'Dead Ice',desc:'+61% DMG • AoE + pen'}],
  },
  zabuza_tower: {
    name:'Zabuza', faction:'kiri', kanji:'鬼', subtitle:'Demon Cleave',
    lore:'The Demon of the Mist swings Kubikiribocho through entire enemy ranks.',
    cost:160, mainColor:'#2c3e50', accentColor:'#1abc9c',
    levels:[
      {label:'Mist Cleave', dmg:40,  range:1.8, rate:60, projSpd:20, splash:1.6, projColor:'#55bbcc'},
      {label:'Kubikiri',    dmg:65,  range:2.2, rate:46, projSpd:20, splash:2.0, projColor:'#77ddee'},
      {label:'Demon Form',  dmg:105, range:2.8, rate:34, projSpd:20, splash:2.6, projColor:'#99eeff', armorPen:6},
    ],
    upgrades:[{cost:140,name:'Kubikiribocho',desc:'+63% DMG • wider cleave'},{cost:280,name:'Demon Form',desc:'+62% DMG • 6 armor pen'}],
  },
  suigetsu_tower: {
    name:'Suigetsu', faction:'kiri', kanji:'水', subtitle:'Hydrification',
    lore:'Suigetsu dissolves into water, soaking and slowing nearby enemies.',
    cost:120, mainColor:'#2980b9', accentColor:'#5dade2',
    levels:[
      {label:'Water Body',  dmg:18, range:2.0, rate:48, projSpd:15, splash:1.4, projColor:'#4488cc', slow:true, slowDuration:60,  slowFactor:0.55},
      {label:'Water Clone', dmg:30, range:2.5, rate:38, projSpd:15, splash:1.8, projColor:'#6699dd', slow:true, slowDuration:80,  slowFactor:0.50},
      {label:'Water God',   dmg:50, range:3.0, rate:28, projSpd:15, splash:2.4, projColor:'#88bbee', slow:true, slowDuration:100, slowFactor:0.40, armorPen:3},
    ],
    upgrades:[{cost:105,name:'Water Clone',desc:'+67% DMG • wider soak'},{cost:200,name:'Water God',desc:'+67% DMG • 3 armor pen'}],
  },
  seven_swords: {
    name:'7 Swords', faction:'kiri', kanji:'刃', subtitle:'Seven Sword Style',
    lore:"An elite of the Seven Swordsmen pierces armor with legendary blades.",
    cost:175, mainColor:'#7f8c8d', accentColor:'#1abc9c',
    levels:[
      {label:'Swordsmanship', dmg:35, range:4.5, rate:90, projSpd:14, splash:0, projColor:'#aacccc', armorPen:5},
      {label:'Twin Blades',   dmg:57, range:5.5, rate:72, projSpd:16, splash:0, projColor:'#cceedd', armorPen:8},
      {label:'Seven Swords',  dmg:92, range:6.5, rate:55, projSpd:19, splash:0, projColor:'#eeffff', armorPen:14},
    ],
    upgrades:[{cost:155,name:'Twin Blades',desc:'+63% DMG • 8 armor pen'},{cost:305,name:'Seven Swords',desc:'+61% DMG • 14 armor pen'}],
  },
};

// ============================================================
// ENEMIES
// ============================================================
const ENEMY_DEFS = {
  sound_ninja: { name:'Sound Ninja',    hp:35,   spd:0.95, reward:10,  armor:0,  color:'#9b59b6', darkColor:'#7d3c98', eyeColor:'#fff',    size:13 },
  mist_nin:    { name:'Mist Nin',       hp:22,   spd:2.1,  reward:15,  armor:0,  color:'#1abc9c', darkColor:'#17a589', eyeColor:'#fff',    size:11 },
  akatsuki:    { name:'Akatsuki',       hp:170,  spd:0.55, reward:40,  armor:5,  color:'#2c3e50', darkColor:'#1a252f', eyeColor:'#e74c3c', size:17 },
  pain:        { name:'Pain',           hp:650,  spd:0.42, reward:150, armor:8,  color:'#8e44ad', darkColor:'#6c3483', eyeColor:'#e67e22', size:23 },
  // NEW ENEMIES
  iwa_nin:     { name:'Rock Ninja',     hp:130,  spd:0.55, reward:28,  armor:6,  color:'#8d6e63', darkColor:'#6d4c41', eyeColor:'#ffcc00', size:15, regen:30  },
  kumo_nin:    { name:'Lightning Nin',  hp:20,   spd:3.8,  reward:22,  armor:0,  color:'#f1c40f', darkColor:'#d4ac0d', eyeColor:'#1a252f', size:10, onDeath:'discharge' },
  zetsu:       { name:'White Zetsu',    hp:85,   spd:0.9,  reward:38,  armor:2,  color:'#ecf0f1', darkColor:'#95a5a6', eyeColor:'#2ecc71', size:14, canHide:true },
  kaguya:      { name:'Kaguya',         hp:1000, spd:0.30, reward:300, armor:12, color:'#f5eef8', darkColor:'#d7bde2', eyeColor:'#e74c3c', size:26, kaguya:true },
};
const ENEMY_TYPES = ['sound_ninja','mist_nin','akatsuki','pain','iwa_nin','kumo_nin','zetsu','kaguya'];
