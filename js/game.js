// ============================================================
// GAME STATE
// ============================================================
const GS = {
  phase: 'menu',      // 'menu'|'build'|'wave'|'gameover'|'victory'
  paused: false,      // pause toggle during wave/build
  gold: 150,
  lives: 20,
  startLives: 20,     // cap for lives regen
  wave: 0,
  score: 0,
  kills: 0,
  speed: 1,           // 1 or 2

  currentMap: null,
  difficulty: 'normal',
  faction: 'konoha',

  enemies: [],
  towers: [],
  projectiles: [],
  particles: [],
  floatTexts: [],     // floating damage / reward numbers

  spawnQueue: [],
  frameCount: 0,

  autoWave: false,
  autoWaveTimer: 0,   // countdown frames before auto-start
  bossWarning: 0,     // frames remaining for boss-spawn screen flash

  // UI selection
  selectedPlaceTower:  null,   // type string
  selectedPlacedTower: null,   // tower object
  hoveredCell: null,

  // rasterised path
  pathCells: new Set(),
  pathOrder: [],
};

let _uid = 0;
function uid() { return ++_uid; }

// ============================================================
// PATH HELPERS
// ============================================================
function buildPath(map) {
  GS.pathCells = new Set();
  GS.pathOrder = [];
  const wps = map.waypoints;
  for (let i = 0; i < wps.length - 1; i++) {
    const [c0,r0] = wps[i], [c1,r1] = wps[i+1];
    const dc = Math.sign(c1-c0), dr = Math.sign(r1-r0);
    let c = c0, r = r0;
    while (c !== c1 || r !== r1) { _addPCell(c,r); c+=dc; r+=dr; }
  }
  _addPCell(...wps[wps.length-1]);
}
function _addPCell(c,r) {
  const k=`${c},${r}`;
  if (!GS.pathCells.has(k)) { GS.pathCells.add(k); GS.pathOrder.push([c,r]); }
}
function isPath(col,row)     { return GS.pathCells.has(`${col},${row}`); }
function isOccupied(col,row) { return GS.towers.some(t=>t.col===col&&t.row===row); }
function canPlace(col,row) {
  return col>=0&&col<GRID_COLS&&row>=0&&row<GRID_ROWS&&!isPath(col,row)&&!isOccupied(col,row);
}
function cellCenter(col,row) { return { x:col*CELL+CELL/2, y:UI_TOP+row*CELL+CELL/2 }; }
function pixelToCell(px,py)  { return { col:Math.floor(px/CELL), row:Math.floor((py-UI_TOP)/CELL) }; }

// ============================================================
// GAME START / RESET
// ============================================================
function startGame(mapIdx, difficulty, faction) {
  const diff = DIFFICULTIES[difficulty];
  GS.currentMap   = MAPS[mapIdx];
  GS.difficulty   = difficulty;
  GS.faction      = faction || 'konoha';
  GS.gold         = diff.startGold;
  GS.lives        = diff.lives;
  GS.startLives   = diff.lives;
  GS.paused       = false;
  GS.wave         = 0;
  GS.score        = 0;
  GS.kills        = 0;
  GS.speed        = 1;
  GS.phase        = 'build';
  GS.enemies      = [];
  GS.towers       = [];
  GS.projectiles  = [];
  GS.particles    = [];
  GS.floatTexts   = [];
  GS.spawnQueue   = [];
  GS.frameCount   = 0;
  GS.autoWave     = false;
  GS.autoWaveTimer= 0;
  GS.bossWarning  = 0;
  GS.selectedPlaceTower  = null;
  GS.selectedPlacedTower = null;
  GS.hoveredCell  = null;
  // Set active tower order for chosen faction
  TOWER_ORDER = FACTION_TOWER_ORDERS[GS.faction] || FACTION_TOWER_ORDERS.konoha;
  buildPath(GS.currentMap);
}

// ============================================================
// WAVE GENERATION  (pure function — also used for preview)
// ============================================================
function generateWave(n) {
  const q = [];
  let f = 0;
  function add(type, count, spacing) {
    for (let i=0;i<count;i++) q.push({type, frame: f + i*spacing});
    f += count*spacing + 70;
  }
  if (n <= 2)       { add('sound_ninja', 5+n*3, 55); }
  else if (n <= 4)  { add('sound_ninja', n*3, 48);  add('mist_nin', Math.ceil(n*1.5), 32); }
  else if (n <= 6)  { add('sound_ninja', n*2, 44);  add('mist_nin', Math.ceil(n*2), 28);  add('kumo_nin', Math.ceil(n*0.8), 38); }
  else if (n <= 8)  { add('sound_ninja', n*2, 42);  add('mist_nin', Math.ceil(n*1.8), 26); add('kumo_nin', Math.ceil(n*0.7), 35); add('iwa_nin', Math.ceil(n*0.4), 88); }
  else if (n <= 10) { add('sound_ninja', n*2, 38);  add('mist_nin', n*2, 24);              add('akatsuki', Math.ceil(n*0.7), 82); add('iwa_nin', Math.ceil(n*0.5), 80); add('kumo_nin', Math.ceil(n*0.5), 32); }
  else if (n <= 12) { add('sound_ninja', n*2, 36);  add('mist_nin', n*2, 22);              add('akatsuki', Math.ceil(n*0.8), 78); add('iwa_nin', Math.ceil(n*0.5), 75); add('zetsu', Math.ceil(n*0.3), 95); }
  else              { add('sound_ninja', n*2, 34);  add('mist_nin', n*2, 20);              add('akatsuki', Math.ceil(n*0.8), 75); add('iwa_nin', Math.ceil(n*0.5), 70); add('zetsu', Math.ceil(n*0.4), 88); add('kumo_nin', Math.ceil(n*0.6), 28); }
  if (n%5===0&&n>0) add('pain', 1+Math.floor(n/10), 0);
  if (n===15) add('kaguya', 1, 0); // FINAL BOSS
  return q.sort((a,b)=>a.frame-b.frame);
}

// Count enemy types for wave preview display
function getWavePreview(n) {
  if (n > MAX_WAVES) return {};
  const q = generateWave(n);
  const counts = {};
  for (const item of q) counts[item.type] = (counts[item.type]||0)+1;
  return counts;
}

function startWave() {
  if (GS.phase !== 'build') return;
  GS.wave++;
  GS.spawnQueue   = generateWave(GS.wave);
  GS.frameCount   = 0;
  GS.autoWaveTimer= 0;
  GS.phase        = 'wave';
  SFX.waveStart();
}

// ============================================================
// ENEMY SPAWNING & MOVEMENT
// ============================================================
function spawnEnemy(type) {
  const base = ENEMY_DEFS[type];
  const diff = DIFFICULTIES[GS.difficulty];
  const scale = 1 + (GS.wave-1)*0.09;
  const hp  = Math.ceil(base.hp * diff.hpMult * scale);
  const spd = base.spd * diff.spdMult;
  const [sc,sr] = GS.currentMap.waypoints[0];
  const c = cellCenter(sc,sr);
  GS.enemies.push({
    id:uid(), type, x:c.x, y:c.y, wpIdx:1,
    hp, maxHp:hp, spd, reward:base.reward,
    color:base.color, darkColor:base.darkColor, eyeColor:base.eyeColor,
    size:base.size, armor:base.armor, dead:false,
    slowTimer: 0, slowFactor: 1.0, slowDuration: 0,
    // ability fields
    regen:        base.regen    || 0,       // frames between +1 HP heal
    regenTimer:   0,
    canHide:      base.canHide  || false,
    hidden:       false,
    hideCycle:    Math.floor(Math.random()*600), // stagger hide timing
    kaguya:       base.kaguya   || false,
    onDeath:      base.onDeath  || null,
    sfxThrottle: 0,
  });
  if (type === 'pain' || type === 'kaguya') {
    GS.bossWarning = 120;
    SFX.bossSpawn();
  }
}

function updateEnemyAbilities() {
  for (const e of GS.enemies) {
    if (e.dead) continue;
    // Regen (iwa_nin: heal 1 HP every `regen` frames)
    if (e.regen > 0 && e.hp < e.maxHp) {
      e.regenTimer++;
      if (e.regenTimer >= e.regen) {
        e.regenTimer = 0;
        e.hp = Math.min(e.maxHp, e.hp + 1);
        GS.particles.push({ ring:false, x:e.x+(Math.random()-0.5)*10, y:e.y-e.size/2,
          vx:0, vy:-1.2, life:18, maxLife:18, color:'#2ecc71', size:2 });
      }
    }
    // Hide cycle (zetsu: hidden 120f out of every 600f)
    if (e.canHide) {
      e.hideCycle = (e.hideCycle + 1) % 600;
      e.hidden = e.hideCycle >= 480;
    }
    // Kaguya aura: slow tower fire rate of nearby towers
    if (e.kaguya) {
      const auraPx = 4.5 * CELL;
      for (const t of GS.towers) {
        if (Math.hypot(t.x-e.x, t.y-e.y) <= auraPx) t.cooldown += 2;
      }
    }
  }
}

function updateSpawn() {
  while (GS.spawnQueue.length>0 && GS.spawnQueue[0].frame<=GS.frameCount) {
    spawnEnemy(GS.spawnQueue.shift().type);
  }
}

function moveEnemies() {
  for (const e of GS.enemies) {
    if (e.dead) continue;
    // Tick slow timer
    if (e.slowTimer > 0) e.slowTimer--;
    const effectiveSpd = e.slowTimer > 0 ? e.spd * e.slowFactor : e.spd;

    const wps = GS.currentMap.waypoints;
    if (e.wpIdx >= wps.length) {
      GS.lives = Math.max(0, GS.lives-1);
      e.dead = true;
      addFloatText(e.x, e.y-10, '-1 \u2665', '#e74c3c');
      SFX.lifeLost();
      if (GS.lives <= 0) { saveHighScore(); GS.phase='gameover'; SFX.gameOver(); }
      continue;
    }
    const [tc,tr] = wps[e.wpIdx];
    const tgt = cellCenter(tc,tr);
    const dx = tgt.x-e.x, dy = tgt.y-e.y;
    const dist = Math.hypot(dx,dy);
    const move = (effectiveSpd*CELL)/60;
    if (dist<=move) { e.x=tgt.x; e.y=tgt.y; e.wpIdx++; }
    else { e.x+=(dx/dist)*move; e.y+=(dy/dist)*move; }
  }
  GS.enemies = GS.enemies.filter(e=>!e.dead);
}

function damageEnemy(e, dmg, armorPen) {
  const effectiveArmor = Math.max(0, (e.armor||0) - (armorPen||0));
  const actual = Math.max(1, dmg - effectiveArmor);
  e.hp -= actual;
  // Hit flash particle
  GS.particles.push({ ring:false, x:e.x+(Math.random()-0.5)*6, y:e.y+(Math.random()-0.5)*6,
    vx:(Math.random()-0.5)*2, vy:-1-Math.random()*1.5,
    life:8, maxLife:8, color:'#ffffff', size:2+Math.random()*2 });
  if (e.hp <= 0) {
    e.dead = true;
    GS.gold  += e.reward;
    GS.score += e.reward;
    GS.kills++;
    addFloatText(e.x+(Math.random()-.5)*16, e.y-8, `+${e.reward}g`, '#ffd700');
    spawnDeathParticles(e);
    if (e.type==='pain'||e.type==='kaguya') SFX.bossDeath(); else SFX.enemyDeath();
    // kumo_nin discharge: stun towers in range
    if (e.onDeath === 'discharge') {
      const stunPx = 3 * CELL;
      for (const t of GS.towers) {
        if (Math.hypot(t.x-e.x, t.y-e.y) <= stunPx) t.cooldown = Math.max(t.cooldown, 100);
      }
      for (let i=0;i<10;i++) {
        const ang = Math.PI*2*i/10;
        GS.particles.push({ ring:false, x:e.x, y:e.y, vx:Math.cos(ang)*4, vy:Math.sin(ang)*4,
          life:18, maxLife:18, color:'#f1c40f', size:3 });
      }
      addFloatText(e.x, e.y-18, '\u26A1 DISCHARGE!', '#f1c40f');
    }
  }
}

// ============================================================
// TOWER LOGIC
// ============================================================
function placeTower(type, col, row) {
  const def = TOWER_DEFS[type];
  if (GS.gold<def.cost || !canPlace(col,row)) return;
  GS.gold -= def.cost;
  const c = cellCenter(col,row);
  GS.towers.push({ id:uid(), type, col, row, x:c.x, y:c.y, level:1, cooldown:0, sfxThrottle:0, target:'first' });
  SFX.place();
}

function upgradeTower(tower) {
  if (tower.level>=3) return false;
  const def  = TOWER_DEFS[tower.type];
  const cost = def.upgrades[tower.level-1].cost;
  if (GS.gold<cost) return false;
  GS.gold -= cost;
  tower.level++;
  spawnUpgradeParticles(tower);
  SFX.upgrade();
  return true;
}

function sellTower(tower) {
  const def = TOWER_DEFS[tower.type];
  let refund = Math.floor(def.cost*.5);
  for (let l=1;l<tower.level;l++) refund+=Math.floor(def.upgrades[l-1].cost*.5);
  GS.gold += refund;
  addFloatText(tower.x, tower.y-10, `+${refund}g`, '#88ff88');
  GS.towers = GS.towers.filter(t=>t.id!==tower.id);
  if (GS.selectedPlacedTower?.id===tower.id) GS.selectedPlacedTower=null;
  SFX.sell();
}

function getSellRefund(tower) {
  const def = TOWER_DEFS[tower.type];
  let r = Math.floor(def.cost*.5);
  for (let l=1;l<tower.level;l++) r+=Math.floor(def.upgrades[l-1].cost*.5);
  return r;
}

function updateTowers() {
  for (const t of GS.towers) {
    if (t.cooldown>0) { t.cooldown--; continue; }
    const stats   = TOWER_DEFS[t.type].levels[t.level-1];
    const rangePx = stats.range*CELL;
    let best=null, bestScore=-Infinity;
    for (const e of GS.enemies) {
      if (e.dead || e.hidden) continue;
      const dist = Math.hypot(e.x-t.x,e.y-t.y);
      if (dist>rangePx) continue;
      let score;
      switch(t.target||'first') {
        case 'last':   score = -e.wpIdx*10000 + dist;  break;
        case 'strong': score = e.hp;                   break;
        case 'weak':   score = -e.hp;                  break;
        default:       score = e.wpIdx*10000 - dist;   break;
      }
      if (score>bestScore) { bestScore=score; best=e; }
    }
    if (!best) continue;
    GS.projectiles.push({
      id:uid(), type:t.type, targetId:best.id,
      x:t.x, y:t.y, spd:stats.projSpd, dmg:stats.dmg,
      splash:stats.splash, color:stats.projColor,
      slow: stats.slow || false,
      slowDuration: stats.slowDuration || 0,
      slowFactor: stats.slowFactor || 1.0,
      armorPen: stats.armorPen || 0,
    });
    t.cooldown = stats.rate;
    t.sfxThrottle++;
    if (t.type!=='shadow_clone' || t.sfxThrottle%4===0) playShootSFX(t.type);
  }
}

// ============================================================
// PROJECTILE LOGIC
// ============================================================
function updateProjectiles() {
  const dead=[];
  for (const p of GS.projectiles) {
    const tgt = GS.enemies.find(e=>e.id===p.targetId&&!e.dead);
    if (!tgt) { dead.push(p.id); continue; }
    const dx=tgt.x-p.x, dy=tgt.y-p.y;
    const dist=Math.hypot(dx,dy);
    if (dist<=p.spd+2) {
      if (p.splash>0) {
        const splashPx=p.splash*CELL;
        for (const e of GS.enemies) {
          if (!e.dead&&Math.hypot(e.x-tgt.x,e.y-tgt.y)<=splashPx) {
            damageEnemy(e,p.dmg,p.armorPen);
            if (p.slow && !e.dead) {
              e.slowTimer    = p.slowDuration;
              e.slowFactor   = p.slowFactor;
              e.slowDuration = p.slowDuration;
            }
          }
        }
        GS.particles.push({ring:true,x:tgt.x,y:tgt.y,radius:4,
          maxRadius:splashPx,life:22,maxLife:22,color:p.color});
      } else {
        damageEnemy(tgt,p.dmg,p.armorPen);
        if (p.slow && !tgt.dead) {
          tgt.slowTimer    = p.slowDuration;
          tgt.slowFactor   = p.slowFactor;
          tgt.slowDuration = p.slowDuration;
        }
      }
      dead.push(p.id);
    } else { p.x+=(dx/dist)*p.spd; p.y+=(dy/dist)*p.spd; }
  }
  GS.projectiles = GS.projectiles.filter(p=>!dead.includes(p.id));
}

// ============================================================
// PARTICLES & FLOAT TEXTS
// ============================================================
function spawnDeathParticles(e) {
  const n = e.type==='pain'?18:e.type==='akatsuki'?12:7;
  for (let i=0;i<n;i++) {
    const angle = (Math.PI*2*i/n)+Math.random()*.5;
    const spd   = 1.5+Math.random()*2.5;
    GS.particles.push({ ring:false, x:e.x, y:e.y,
      vx:Math.cos(angle)*spd, vy:Math.sin(angle)*spd,
      life:22+Math.random()*16, maxLife:38, color:e.color, size:2+Math.random()*3 });
  }
}

function spawnUpgradeParticles(tower) {
  for (let i=0;i<12;i++) {
    const angle=Math.PI*2*i/12;
    GS.particles.push({ ring:false, x:tower.x, y:tower.y,
      vx:Math.cos(angle)*2, vy:Math.sin(angle)*2-1,
      life:30, maxLife:30, color:'#ffd700', size:3 });
  }
}

function updateParticles() {
  for (const p of GS.particles) {
    p.life--;
    if (!p.ring) { p.x+=p.vx; p.y+=p.vy; p.vy+=0.08; }
    else { p.radius+=(p.maxRadius-p.radius)*.25; }
  }
  GS.particles = GS.particles.filter(p=>p.life>0);
}

function addFloatText(x, y, text, color) {
  GS.floatTexts.push({ x, y, vy:-1.3, text, color, life:50, maxLife:50 });
}

function updateFloatTexts() {
  for (const ft of GS.floatTexts) { ft.y+=ft.vy; ft.life--; }
  GS.floatTexts = GS.floatTexts.filter(ft=>ft.life>0);
}

// ============================================================
// WAVE COMPLETION
// ============================================================
function checkWaveComplete() {
  if (GS.phase!=='wave') return;
  if (GS.spawnQueue.length===0 && GS.enemies.length===0) {
    GS.gold += 25;
    // Lives regen: +1 per wave clear, capped at starting lives
    if (GS.lives < GS.startLives) {
      GS.lives++;
      addFloatText(GAME_W/2-60, UI_TOP+GAME_H/2+24, '+1 \u2665', '#ff8888');
    }
    addFloatText(GAME_W/2, UI_TOP+GAME_H/2, '+25g WAVE CLEAR!', '#ffd700');
    SFX.waveClear();
    if (GS.wave>=MAX_WAVES) { saveHighScore(); GS.phase='victory'; SFX.victory(); }
    else {
      GS.phase='build';
      GS.paused = false;
      if (GS.autoWave) GS.autoWaveTimer=AUTO_WAVE_DELAY;
    }
  }
}

// ============================================================
// MAIN UPDATE TICK
// ============================================================
function update() {
  if (GS.paused) { updateParticles(); updateFloatTexts(); return; }
  if (GS.phase==='wave') {
    GS.frameCount++;
    updateSpawn();
    updateEnemyAbilities();
    moveEnemies();
    updateTowers();
    updateProjectiles();
    checkWaveComplete();
  }
  if (GS.phase==='build' && GS.autoWave && GS.autoWaveTimer>0) {
    GS.autoWaveTimer--;
    if (GS.autoWaveTimer===0) startWave();
  }
  if (GS.bossWarning>0) GS.bossWarning--;
  updateParticles();
  updateFloatTexts();
}

// ============================================================
// HIGH SCORES  (localStorage)
// ============================================================
function saveHighScore() {
  try {
    const list = JSON.parse(localStorage.getItem('narutotd_hs') || '[]');
    list.push({
      score:   GS.score,
      kills:   GS.kills,
      wave:    GS.wave,
      faction: GS.faction,
      diff:    GS.difficulty,
      date:    new Date().toLocaleDateString(),
    });
    list.sort((a,b) => b.score - a.score);
    localStorage.setItem('narutotd_hs', JSON.stringify(list.slice(0, 5)));
  } catch(_) {}
}

function getHighScores() {
  try { return JSON.parse(localStorage.getItem('narutotd_hs') || '[]'); } catch(_) { return []; }
}
