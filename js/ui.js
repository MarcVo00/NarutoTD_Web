// ============================================================
// RENDER PIPELINE
// ============================================================
function render(ctx) {
  if (GS.phase === 'menu') { drawMenu(ctx); return; }

  const map = GS.currentMap;
  drawBackground(ctx, map);
  drawPath(ctx, map);
  drawRangePreview(ctx);
  drawPlacementPreview(ctx);
  drawTowers(ctx);
  drawEnemies(ctx);
  drawProjectiles(ctx);
  drawParticlesAll(ctx);
  drawFloatTexts(ctx);
  if (GS.bossWarning > 0) drawBossWarning(ctx);
  if (GS.paused) drawPausedOverlay(ctx);
  drawHUD(ctx);
  drawSidebar(ctx);
  if (GS.phase === 'gameover') drawGameOver(ctx);
  if (GS.phase === 'victory')  drawVictory(ctx);
}

// ============================================================
// BACKGROUND & GRID
// ============================================================
function drawBackground(ctx, map) {
  ctx.fillStyle = map.bgColor;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      if (isPath(c, r)) continue;
      ctx.fillStyle = (c + r) % 2 === 0 ? map.grassColor : map.grassAlt;
      ctx.fillRect(c * CELL, UI_TOP + r * CELL, CELL, CELL);
    }
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let c = 0; c <= GRID_COLS; c++) {
    ctx.beginPath(); ctx.moveTo(c*CELL, UI_TOP); ctx.lineTo(c*CELL, UI_TOP+GAME_H); ctx.stroke();
  }
  for (let r = 0; r <= GRID_ROWS; r++) {
    ctx.beginPath(); ctx.moveTo(0, UI_TOP+r*CELL); ctx.lineTo(GAME_W, UI_TOP+r*CELL); ctx.stroke();
  }
}

function drawPath(ctx, map) {
  for (const [c, r] of GS.pathOrder) {
    const x = c*CELL, y = UI_TOP+r*CELL;
    ctx.fillStyle = map.pathColor;   ctx.fillRect(x, y, CELL, CELL);
    ctx.fillStyle = map.pathDark;
    ctx.fillRect(x+4,y+4,4,4); ctx.fillRect(x+16,y+12,4,4);
    ctx.fillRect(x+8,y+22,4,4); ctx.fillRect(x+22,y+6,4,4);
  }
  const [sc,sr] = GS.currentMap.waypoints[0];
  ctx.fillStyle = '#2ecc71';
  ctx.fillRect(sc*CELL, UI_TOP+sr*CELL, 4, CELL);
  const [ec,er] = GS.currentMap.waypoints[GS.currentMap.waypoints.length-1];
  ctx.fillStyle = '#e74c3c';
  ctx.fillRect(ec*CELL+CELL-4, UI_TOP+er*CELL, 4, CELL);
}

// ============================================================
// TOWERS
// ============================================================
function drawTowers(ctx) {
  for (const t of GS.towers) {
    if (GS.selectedPlacedTower?.id === t.id) {
      ctx.fillStyle = 'rgba(255,215,0,0.22)';
      ctx.fillRect(t.col*CELL, UI_TOP+t.row*CELL, CELL, CELL);
      ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2;
      ctx.strokeRect(t.col*CELL+1, UI_TOP+t.row*CELL+1, CELL-2, CELL-2);
    }
    drawTower(ctx, t);
  }
}

// ============================================================
// RANGE PREVIEW
// ============================================================
function drawRangePreview(ctx) {
  let col=null,row=null,type=null,level=1;
  if (GS.selectedPlaceTower && GS.hoveredCell) {
    col=GS.hoveredCell.col; row=GS.hoveredCell.row; type=GS.selectedPlaceTower;
  } else if (GS.selectedPlacedTower) {
    const t=GS.selectedPlacedTower; col=t.col; row=t.row; type=t.type; level=t.level;
  } else if (GS.hoveredCell && !GS.selectedPlaceTower) {
    const t=GS.towers.find(t=>t.col===GS.hoveredCell.col&&t.row===GS.hoveredCell.row);
    if (t) { col=t.col; row=t.row; type=t.type; level=t.level; }
  }
  if (type===null) return;
  const stats=TOWER_DEFS[type].levels[level-1];
  const cx=col*CELL+CELL/2, cy=UI_TOP+row*CELL+CELL/2;
  ctx.save();
  ctx.strokeStyle='rgba(255,255,255,0.28)'; ctx.lineWidth=2;
  ctx.setLineDash([5,5]);
  ctx.beginPath(); ctx.arc(cx,cy,stats.range*CELL,0,Math.PI*2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

// ============================================================
// PLACEMENT PREVIEW
// ============================================================
function drawPlacementPreview(ctx) {
  if (!GS.selectedPlaceTower||!GS.hoveredCell) return;
  const {col,row}=GS.hoveredCell;
  if (row<0||row>=GRID_ROWS||col<0||col>=GRID_COLS) return;
  const ok=canPlace(col,row);
  ctx.fillStyle=ok?'rgba(0,230,80,0.22)':'rgba(230,50,50,0.22)';
  ctx.fillRect(col*CELL,UI_TOP+row*CELL,CELL,CELL);
  ctx.strokeStyle=ok?'rgba(0,230,80,0.9)':'rgba(230,50,50,0.9)'; ctx.lineWidth=2;
  ctx.strokeRect(col*CELL+1,UI_TOP+row*CELL+1,CELL-2,CELL-2);
  if (ok) {
    ctx.save(); ctx.globalAlpha=0.45;
    drawTower(ctx,{type:GS.selectedPlaceTower,level:1,col,row,x:col*CELL+CELL/2,y:UI_TOP+row*CELL+CELL/2});
    ctx.restore();
  }
}

// ============================================================
// ENEMIES, PROJECTILES, PARTICLES, FLOAT TEXTS
// ============================================================
function drawEnemies(ctx)    { for (const e of GS.enemies)     drawEnemy(ctx,e,GS.frameCount); }
function drawProjectiles(ctx){ for (const p of GS.projectiles) drawProjectile(ctx,p); }
function drawParticlesAll(ctx){ for (const p of GS.particles)  drawParticle(ctx,p); ctx.globalAlpha=1; }

function drawFloatTexts(ctx) {
  ctx.textAlign = 'center';
  for (const ft of GS.floatTexts) {
    const alpha = ft.life / ft.maxLife;
    ctx.globalAlpha = Math.min(1, alpha * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.font = 'bold 13px "Courier New"';
    ctx.fillText(ft.text, Math.round(ft.x)+1, Math.round(ft.y)+1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

// ============================================================
// PAUSED OVERLAY
// ============================================================
function drawPausedOverlay(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, UI_TOP, GAME_W, GAME_H);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 20;
  ctx.fillStyle = '#ffd700'; ctx.font = 'bold 42px "Courier New"';
  ctx.fillText('\u23F8 PAUSED', GAME_W/2, CANVAS_H/2 - 10);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '14px "Courier New"';
  ctx.fillText('Press P or click PAUSE to resume', GAME_W/2, CANVAS_H/2 + 22);
  ctx.restore();
}

// ============================================================
// BOSS WARNING FLASH
// ============================================================
function drawBossWarning(ctx) {
  const t = GS.bossWarning;
  const alpha = t > 60 ? 0.35 : (t / 60) * 0.35;
  ctx.fillStyle = `rgba(180,0,0,${alpha})`;
  ctx.fillRect(0, UI_TOP, GAME_W, GAME_H);
  if (t % 22 < 12) {
    ctx.save();
    ctx.textAlign = 'center';
    const hasKaguya = GS.spawnQueue.some(s=>s.type==='kaguya') || GS.enemies.some(e=>e.type==='kaguya');
    ctx.fillStyle = `rgba(255,60,60,${alpha * 2.2})`;
    ctx.font = 'bold 28px "Courier New"';
    ctx.fillText(hasKaguya ? '\u2728  KAGUYA DESCENDS  \u2728' : '\u26A0  PAIN APPROACHES  \u26A0', GAME_W / 2, CANVAS_H / 2 - 10);
    ctx.restore();
  }
}

// ============================================================
// HUD  (top bar)
// ============================================================
function drawHUD(ctx) {
  const fac = FACTION_DEFS[GS.faction] || FACTION_DEFS.konoha;
  ctx.fillStyle = '#0a0a16';
  ctx.fillRect(0, 0, CANVAS_W, UI_TOP);
  ctx.strokeStyle = fac.borderColor; ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, CANVAS_W, UI_TOP);

  ctx.font = 'bold 14px "Courier New"';
  ctx.fillStyle = '#ffd700';
  ctx.fillText(`\u25C6 ${GS.gold}g`, 10, 30);

  const lc = GS.lives > 8 ? '#e74c3c' : '#ff2222';
  ctx.fillStyle = lc;
  ctx.fillText(`\u2665 ${GS.lives}`, 105, 30);

  ctx.fillStyle = '#88aaff';
  ctx.fillText(`WAVE ${GS.wave}/${MAX_WAVES}`, 182, 30);

  ctx.fillStyle = '#aaffaa';
  ctx.fillText(`${GS.score}pts`, 310, 30);

  ctx.fillStyle = '#ffaa66';
  ctx.fillText(`\u2694 ${GS.kills}`, 395, 30);

  // Faction tag
  ctx.fillStyle = fac.mainColor; ctx.font = 'bold 11px "Courier New"';
  ctx.fillText(`[${fac.name.toUpperCase()}]`, 460, 17);

  // Phase / enemies remaining
  if (GS.phase === 'wave') {
    const rem = GS.enemies.length + GS.spawnQueue.length;
    ctx.fillStyle = '#ffaa44'; ctx.font = 'bold 11px "Courier New"';
    ctx.fillText(`ENEMIES: ${rem}`, 460, 32);
  } else if (GS.phase === 'build') {
    ctx.fillStyle = GS.wave === 0 ? '#44ff88' : '#44ffaa';
    ctx.font = 'bold 11px "Courier New"';
    ctx.fillText(GS.wave === 0 ? 'BUILD YOUR DEFENSES' : `WAVE ${GS.wave} CLEARED! +25g`, 460, 32);
  }

  // Auto-wave countdown in HUD
  if (GS.phase === 'build' && GS.autoWave && GS.autoWaveTimer > 0) {
    const secs = Math.ceil(GS.autoWaveTimer / 60);
    ctx.fillStyle = '#ff8800'; ctx.font = 'bold 11px "Courier New"';
    ctx.textAlign = 'right';
    ctx.fillText(`AUTO \u25B6 ${secs}s`, GAME_W - 6, 14);
    ctx.textAlign = 'left';
  }

  // Map + difficulty tag top-right
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.font = '9px "Courier New"';
  ctx.textAlign = 'right';
  ctx.fillText(GS.currentMap.name.toUpperCase(), GAME_W - 4, 14);
  ctx.fillText(`[${DIFFICULTIES[GS.difficulty].label.toUpperCase()}]`, GAME_W - 4, 26);
  ctx.textAlign = 'left';

  // Wave progress bar (enemies remaining)
  if (GS.phase === 'wave') {
    const total = GS.spawnQueue.length + GS.enemies.length;
    // track max enemies via a rough heuristic — just show depleted bar
    ctx.fillStyle = 'rgba(255,100,0,0.15)'; ctx.fillRect(0, UI_TOP-4, GAME_W, 4);
    // no easy "total at wave start" without storing it; show enemies alive fraction of original (use kills)
    const cleared = GS.kills > 0 ? Math.min(1, GS.kills / Math.max(1, GS.kills + total)) : 0;
    ctx.fillStyle = '#ff6600'; ctx.fillRect(0, UI_TOP-4, Math.round(GAME_W * cleared), 4);
  }

  // Paused indicator
  if (GS.paused) {
    ctx.fillStyle = 'rgba(255,200,0,0.08)'; ctx.fillRect(0, 0, GAME_W, UI_TOP);
    ctx.fillStyle = '#ffd700'; ctx.font = 'bold 11px "Courier New"';
    ctx.textAlign = 'center';
    ctx.fillText('\u23F8 PAUSED — press P to resume', GAME_W/2, 31);
    ctx.textAlign = 'left';
  }

  // Hotkey hint
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.font = '8px "Courier New"';
  ctx.fillText('1-5:tower  SPACE:wave  P:pause  M:mute  S:speed  A:auto  T:target  Del:sell', 10, 44);
}

// ============================================================
// SIDEBAR
// ============================================================
function drawSidebar(ctx) {
  const fac = FACTION_DEFS[GS.faction] || FACTION_DEFS.konoha;
  ctx.fillStyle = '#090912';
  ctx.fillRect(SB_X, 0, SIDEBAR_W, CANVAS_H);
  ctx.strokeStyle = `${fac.borderColor}55`; ctx.lineWidth = 1;
  ctx.strokeRect(SB_X, 0, SIDEBAR_W, CANVAS_H);

  // Faction header
  ctx.fillStyle = fac.mainColor; ctx.font = 'bold 9px "Courier New"';
  ctx.textAlign = 'center';
  ctx.fillText(fac.kanji, SB_X+16, UI_TOP-10);
  ctx.fillStyle = fac.accentColor; ctx.font = 'bold 10px "Courier New"';
  ctx.fillText(fac.name.toUpperCase() + ' ARSENAL', SB_X+SIDEBAR_W/2, UI_TOP-5);
  ctx.textAlign = 'left';

  // ---- Tower buttons (5) ----
  TOWER_ORDER.forEach((type, i) => {
    const def     = TOWER_DEFS[type];
    const bx      = SB_BTN_X, by = SB_BTN_Y0 + i*(SB_BTN_H+SB_BTN_GAP);
    const sel     = GS.selectedPlaceTower === type;
    const afford  = GS.gold >= def.cost;

    ctx.fillStyle = sel ? `rgba(${_sbHexToRgb(fac.accentColor)},0.25)` : afford ? '#111122' : '#0a0a14';
    ctx.fillRect(bx, by, SB_BTN_W, SB_BTN_H);
    ctx.strokeStyle = sel ? fac.accentColor : afford ? def.mainColor : '#333';
    ctx.lineWidth = sel ? 2 : 1;
    ctx.strokeRect(bx, by, SB_BTN_W, SB_BTN_H);

    ctx.save(); ctx.globalAlpha = afford ? 1 : 0.3;
    drawTower(ctx, {type, level:1, col:0,row:0, x:bx+18, y:by+SB_BTN_H/2});
    ctx.restore();

    ctx.fillStyle = afford ? '#fff' : '#555'; ctx.font = 'bold 10px "Courier New"';
    ctx.fillText(def.name, bx+34, by+13);
    ctx.fillStyle = afford ? def.accentColor : '#444'; ctx.font = '9px "Courier New"';
    ctx.fillText(`${def.cost}g  [${i+1}]`, bx+34, by+25);
    ctx.fillStyle = '#555';
    ctx.fillText(def.subtitle, bx+34, by+37);
  });

  // ---- Info / preview panel ----
  _drawInfoPanel(ctx);

  // ---- Control buttons ----
  _drawControls(ctx);
}

// Helper to parse hex color for rgba
function _sbHexToRgb(hex) {
  if (!hex || hex.length < 7) return '255,102,0';
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}

// ---- Info panel dispatcher ----
function _drawInfoPanel(ctx) {
  ctx.strokeStyle = 'rgba(255,102,0,0.25)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(SB_X+4,INFO_Y-5); ctx.lineTo(SB_X+SIDEBAR_W-4,INFO_Y-5); ctx.stroke();

  if (GS.selectedPlacedTower) {
    _drawPlacedTowerPanel(ctx, GS.selectedPlacedTower);
  } else if (GS.selectedPlaceTower) {
    _drawPlaceTowerInfo(ctx, GS.selectedPlaceTower);
  } else if (GS.phase === 'build') {
    _drawWavePreview(ctx);
  } else {
    _drawWaveStats(ctx);
  }
}

function _drawPlaceTowerInfo(ctx, type) {
  const def=TOWER_DEFS[type], stats=def.levels[0];
  const px=SB_BTN_X, py=INFO_Y;
  ctx.fillStyle=def.mainColor; ctx.font='bold 10px "Courier New"';
  ctx.fillText(def.name, px, py+12);
  ctx.fillStyle='#888'; ctx.font='8px "Courier New"';
  const words=def.lore.split(' '); let line='', ly=py+24;
  for (const w of words) {
    if ((line+w).length>22){ctx.fillText(line,px,ly);line=w+' ';ly+=12;}else line+=w+' ';
  }
  ctx.fillText(line, px, ly);
  ctx.fillStyle='#666'; ctx.font='9px "Courier New"'; ly+=14;
  ctx.fillText(`DMG   ${stats.dmg}`, px, ly+14);
  ctx.fillText(`RANGE ${stats.range}`, px, ly+26);
  ctx.fillText(`RATE  ${stats.rate}f`, px, ly+38);
  if (stats.splash>0) { ctx.fillStyle='#cc88ff'; ctx.fillText(`AoE   ${stats.splash}c`, px, ly+50); }
  if (stats.slow) { ctx.fillStyle='#00cccc'; ctx.fillText(`SLOW  ${Math.round((1-stats.slowFactor)*100)}%`, px, ly+(stats.splash>0?62:50)); }
  if (stats.armorPen>0) { ctx.fillStyle='#ffaa44'; ctx.fillText(`PEN   ${stats.armorPen}`, px, ly+(stats.splash>0?(stats.slow?74:62):stats.slow?62:50)); }
}

function _drawPlacedTowerPanel(ctx, t) {
  const def=TOWER_DEFS[t.type], stats=def.levels[t.level-1];
  const px=SB_BTN_X, py=INFO_Y;

  ctx.fillStyle=def.mainColor; ctx.font='bold 10px "Courier New"';
  ctx.fillText(def.name, px, py+12);
  ctx.fillStyle=t.level===3?'#ffd700':'#aaaaff'; ctx.font='9px "Courier New"';
  ctx.fillText(`Lv.${t.level} — ${stats.label}`, px, py+24);
  ctx.fillStyle='#777'; ctx.font='9px "Courier New"';
  ctx.fillText(`DMG   ${stats.dmg}`, px, py+38);
  ctx.fillText(`RANGE ${stats.range}`, px, py+50);
  ctx.fillText(`RATE  ${stats.rate}f`, px, py+62);
  let extraY = 74;
  if (stats.splash>0) { ctx.fillStyle='#cc88ff'; ctx.fillText(`AoE   ${stats.splash}c`, px, py+extraY); extraY+=12; }
  if (stats.slow) { ctx.fillStyle='#00cccc'; ctx.fillText(`SLOW  ${Math.round((1-stats.slowFactor)*100)}%`, px, py+extraY); extraY+=12; }
  if (stats.armorPen>0) { ctx.fillStyle='#ffaa44'; ctx.fillText(`PEN   ${stats.armorPen}`, px, py+extraY); }

  // Upgrade button
  if (t.level<3) {
    const upg=def.upgrades[t.level-1], can=GS.gold>=upg.cost;
    const ux=ACT_BTN_X,uy=UPG_BTN_Y,uw=ACT_BTN_W,uh=UPG_BTN_H;
    ctx.fillStyle=can?'#0f2a0f':'#111'; ctx.fillRect(ux,uy,uw,uh);
    ctx.strokeStyle=can?'#44cc44':'#333'; ctx.lineWidth=1; ctx.strokeRect(ux,uy,uw,uh);
    ctx.fillStyle=can?'#44cc44':'#555'; ctx.font='bold 9px "Courier New"';
    ctx.fillText('\u25B2 UPGRADE',ux+4,uy+12);
    ctx.fillStyle=can?'#aaffaa':'#444'; ctx.font='8px "Courier New"';
    ctx.fillText(upg.name,ux+4,uy+22);
    ctx.fillStyle=can?'#ffd700':'#555';
    ctx.fillText(`Cost: ${upg.cost}g`,ux+4,uy+32);
  } else {
    ctx.fillStyle='#555'; ctx.font='9px "Courier New"';
    ctx.fillText('\u2605 MAX LEVEL', ACT_BTN_X+4, UPG_BTN_Y+20);
  }

  // Sell button
  const refund=getSellRefund(t);
  ctx.fillStyle='#2a1010'; ctx.fillRect(ACT_BTN_X,SELL_BTN_Y,ACT_BTN_W,SELL_BTN_H);
  ctx.strokeStyle='#aa3333'; ctx.lineWidth=1; ctx.strokeRect(ACT_BTN_X,SELL_BTN_Y,ACT_BTN_W,SELL_BTN_H);
  ctx.fillStyle='#cc4444'; ctx.font='bold 9px "Courier New"';
  ctx.fillText(`\u25BC SELL  +${refund}g  [Del]`,ACT_BTN_X+4,SELL_BTN_Y+10);
  ctx.fillStyle='#775555'; ctx.font='7px "Courier New"';
  ctx.fillText('(50% refund)',ACT_BTN_X+4,SELL_BTN_Y+19);

  // Targeting mode button
  const tgtMode = t.target || 'first';
  const tgtIcon  = {first:'\u25B6FIRST',last:'\u25C0LAST',strong:'\u25B2STRONG',weak:'\u25BCWEAK'};
  const tgtColor = {first:'#44aaff',last:'#ff9944',strong:'#ff4466',weak:'#44ff99'};
  ctx.fillStyle='#0a1628'; ctx.fillRect(ACT_BTN_X, TGT_BTN_Y, ACT_BTN_W, TGT_BTN_H);
  ctx.strokeStyle=tgtColor[tgtMode]+'88'; ctx.lineWidth=1;
  ctx.strokeRect(ACT_BTN_X, TGT_BTN_Y, ACT_BTN_W, TGT_BTN_H);
  ctx.fillStyle=tgtColor[tgtMode]; ctx.font='bold 8px "Courier New"';
  ctx.textAlign='center';
  ctx.fillText(`TARGET: ${tgtIcon[tgtMode]} \u21BB`, ACT_BTN_X+ACT_BTN_W/2, TGT_BTN_Y+10);
  ctx.textAlign='left';
}

// ---- Wave preview during build phase ----
function _drawWavePreview(ctx) {
  const px=SB_BTN_X, py=INFO_Y;
  const nextWave=GS.wave+1;
  if (nextWave>MAX_WAVES) return;

  ctx.fillStyle='#ff6600'; ctx.font='bold 10px "Courier New"';
  ctx.fillText(`WAVE ${nextWave} PREVIEW`, px, py+12);

  const counts=getWavePreview(nextWave);
  const ECOL={sound_ninja:'#9b59b6',mist_nin:'#1abc9c',akatsuki:'#e74c3c',pain:'#e67e22',
              iwa_nin:'#8d6e63',kumo_nin:'#f1c40f',zetsu:'#ecf0f1',kaguya:'#f5eef8'};
  const ENAME={sound_ninja:'Sound Ninja',mist_nin:'Mist Nin',akatsuki:'Akatsuki',pain:'PAIN (BOSS)',
               iwa_nin:'Rock Ninja',kumo_nin:'Lightning Nin',zetsu:'White Zetsu',kaguya:'KAGUYA (FINAL)'};
  let row=0;
  for (const [type,count] of Object.entries(counts)) {
    const ey=py+28+row*18;
    ctx.fillStyle=ECOL[type]||'#fff'; ctx.fillRect(px,ey-9,10,10);
    ctx.fillStyle=type==='pain'?'#ff6600':'#888'; ctx.font=type==='pain'?'bold 9px "Courier New"':'9px "Courier New"';
    ctx.fillText(`${ENAME[type]||type}  ×${count}`, px+14, ey);
    row++;
  }
  if (GS.autoWave&&GS.autoWaveTimer>0) {
    const secs=Math.ceil(GS.autoWaveTimer/60);
    ctx.fillStyle='#ff8800'; ctx.font='bold 9px "Courier New"';
    ctx.fillText(`Auto-start in ${secs}s…`, px, py+28+row*18+6);
  }
}

// ---- Wave stats during active wave ----
function _drawWaveStats(ctx) {
  const px=SB_BTN_X, py=INFO_Y;
  ctx.fillStyle='#ffaa44'; ctx.font='bold 10px "Courier New"';
  ctx.fillText(`WAVE ${GS.wave} IN PROGRESS`, px, py+12);
  const rem=GS.enemies.length+GS.spawnQueue.length;
  ctx.fillStyle='#888'; ctx.font='9px "Courier New"';
  ctx.fillText(`Enemies left: ${rem}`, px, py+26);
  ctx.fillText(`Kills: ${GS.kills}`, px, py+40);
  ctx.fillText(`Gold: ${GS.gold}g`, px, py+54);
}

// ---- Controls ----
function _drawControls(ctx) {
  ctx.strokeStyle='rgba(255,102,0,0.2)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(SB_X+4,AUTO_BTN_Y-6); ctx.lineTo(SB_X+SIDEBAR_W-4,AUTO_BTN_Y-6); ctx.stroke();

  // AUTO-WAVE mini button
  const autoOn=GS.autoWave;
  ctx.fillStyle=autoOn?'rgba(255,136,0,0.2)':'#0a0a16';
  ctx.fillRect(AUTO_BTN_X,AUTO_BTN_Y,MINI_BTN_W,MINI_BTN_H);
  ctx.strokeStyle=autoOn?'#ff8800':'#333'; ctx.lineWidth=1;
  ctx.strokeRect(AUTO_BTN_X,AUTO_BTN_Y,MINI_BTN_W,MINI_BTN_H);
  ctx.fillStyle=autoOn?'#ff8800':'#555'; ctx.font='bold 8px "Courier New"';
  ctx.textAlign='center';
  ctx.fillText('AUTO', AUTO_BTN_X+MINI_BTN_W/2, AUTO_BTN_Y+10);
  ctx.fillText(autoOn?'ON':'OFF', AUTO_BTN_X+MINI_BTN_W/2, AUTO_BTN_Y+20);
  ctx.textAlign='left';

  // MUTE mini button
  const muted=AUDIO.muted;
  ctx.fillStyle=muted?'rgba(200,50,50,0.15)':'#0a0a16';
  ctx.fillRect(MUTE_BTN_X,MUTE_BTN_Y,MINI_BTN_W,MINI_BTN_H);
  ctx.strokeStyle=muted?'#cc4444':'#333'; ctx.lineWidth=1;
  ctx.strokeRect(MUTE_BTN_X,MUTE_BTN_Y,MINI_BTN_W,MINI_BTN_H);
  ctx.fillStyle=muted?'#cc4444':'#555'; ctx.font='bold 8px "Courier New"';
  ctx.textAlign='center';
  ctx.fillText(muted?'\uD83D\uDD07 MUTED':'\uD83D\uDD0A SOUND', MUTE_BTN_X+MINI_BTN_W/2, MUTE_BTN_Y+10);
  ctx.fillText(muted?'OFF':'ON', MUTE_BTN_X+MINI_BTN_W/2, MUTE_BTN_Y+20);
  ctx.textAlign='left';

  // Speed mini button
  const dbl=GS.speed===2;
  ctx.fillStyle=dbl?'#0d0d2a':'#0a0a16';
  ctx.fillRect(SPEED_BTN_X,SPEED_BTN_Y,MINI_BTN_W,MINI_BTN_H);
  ctx.strokeStyle=dbl?'#4466ff':'#333'; ctx.lineWidth=1;
  ctx.strokeRect(SPEED_BTN_X,SPEED_BTN_Y,MINI_BTN_W,MINI_BTN_H);
  ctx.fillStyle=dbl?'#6688ff':'#555'; ctx.font='bold 8px "Courier New"';
  ctx.textAlign='center';
  ctx.fillText(dbl?'\u23E9 2\xD7':'▶ 1\xD7', SPEED_BTN_X+MINI_BTN_W/2, SPEED_BTN_Y+10);
  ctx.fillText('SPEED', SPEED_BTN_X+MINI_BTN_W/2, SPEED_BTN_Y+20);
  ctx.textAlign='left';

  // Pause mini button
  const paused=GS.paused;
  ctx.fillStyle=paused?'rgba(255,200,0,0.2)':'#0a0a16';
  ctx.fillRect(PAUSE_BTN_X,PAUSE_BTN_Y,MINI_BTN_W,MINI_BTN_H);
  ctx.strokeStyle=paused?'#ffd700':'#333'; ctx.lineWidth=1;
  ctx.strokeRect(PAUSE_BTN_X,PAUSE_BTN_Y,MINI_BTN_W,MINI_BTN_H);
  ctx.fillStyle=paused?'#ffd700':'#555'; ctx.font='bold 8px "Courier New"';
  ctx.textAlign='center';
  ctx.fillText(paused?'\u23F5 RESUME':'\u23F8 PAUSE', PAUSE_BTN_X+MINI_BTN_W/2, PAUSE_BTN_Y+10);
  ctx.fillText('[P]', PAUSE_BTN_X+MINI_BTN_W/2, PAUSE_BTN_Y+20);
  ctx.textAlign='left';

  // Start wave button
  const canStart=GS.phase==='build';
  ctx.fillStyle=canStart?'#0b240b':'#0d0d0d';
  ctx.fillRect(CTRL_BTN_X,START_BTN_Y,CTRL_BTN_W,START_BTN_H);
  ctx.strokeStyle=canStart?'#44ff44':'#333'; ctx.lineWidth=canStart?2:1;
  ctx.strokeRect(CTRL_BTN_X,START_BTN_Y,CTRL_BTN_W,START_BTN_H);
  ctx.textAlign='center';
  if (canStart) {
    ctx.fillStyle='#44ff44'; ctx.font='bold 12px "Courier New"';
    ctx.fillText('START WAVE', CTRL_BTN_X+CTRL_BTN_W/2, START_BTN_Y+18);
    ctx.fillStyle='#88ff88'; ctx.font='9px "Courier New"';
    ctx.fillText(`Wave ${GS.wave+1}  [SPACE]`, CTRL_BTN_X+CTRL_BTN_W/2, START_BTN_Y+33);
    ctx.fillStyle='rgba(255,255,100,0.5)';
    ctx.fillText('+25g bonus', CTRL_BTN_X+CTRL_BTN_W/2, START_BTN_Y+44);
  } else {
    ctx.fillStyle='#444'; ctx.font='bold 11px "Courier New"';
    ctx.fillText(GS.phase==='wave'?'IN PROGRESS':GS.phase.toUpperCase(), CTRL_BTN_X+CTRL_BTN_W/2, START_BTN_Y+26);
  }
  ctx.textAlign='left';
}

// ============================================================
// GAME OVER / VICTORY OVERLAYS
// ============================================================
function drawGameOver(ctx) {
  ctx.fillStyle='rgba(0,0,0,0.8)'; ctx.fillRect(0,0,CANVAS_W,CANVAS_H);
  ctx.textAlign='center';
  ctx.shadowColor='#e74c3c'; ctx.shadowBlur=30;
  ctx.fillStyle='#e74c3c'; ctx.font='bold 48px "Courier New"';
  ctx.fillText('GAME OVER', CANVAS_W/2, CANVAS_H/2-80);
  ctx.shadowBlur=0;
  ctx.fillStyle='#ff6600'; ctx.font='14px "Courier New"';
  ctx.fillText('The village has fallen…', CANVAS_W/2, CANVAS_H/2-44);
  ctx.fillStyle='#fff'; ctx.font='14px "Courier New"';
  ctx.fillText(`Score: ${GS.score}   Kills: ${GS.kills}   Wave: ${GS.wave}/${MAX_WAVES}`, CANVAS_W/2, CANVAS_H/2-18);
  // High scores
  const hs = getHighScores();
  if (hs.length > 0) {
    ctx.fillStyle='#ffd700'; ctx.font='bold 10px "Courier New"';
    ctx.fillText('— BEST RUNS —', CANVAS_W/2, CANVAS_H/2+8);
    hs.slice(0,3).forEach((s,i) => {
      ctx.fillStyle=i===0?'#ffd700':'#888'; ctx.font='9px "Courier New"';
      ctx.fillText(`#${i+1}  ${s.score}pts  W${s.wave}  ${s.kills}k  [${s.faction}] ${s.diff}`, CANVAS_W/2, CANVAS_H/2+22+i*13);
    });
  }
  ctx.fillStyle='#1a0808'; ctx.fillRect(CANVAS_W/2-110,CANVAS_H/2+62,220,46);
  ctx.strokeStyle='#e74c3c'; ctx.lineWidth=2; ctx.strokeRect(CANVAS_W/2-110,CANVAS_H/2+62,220,46);
  ctx.fillStyle='#e74c3c'; ctx.font='bold 14px "Courier New"';
  ctx.fillText('RETURN TO MENU', CANVAS_W/2, CANVAS_H/2+90);
  ctx.textAlign='left';
}

function drawVictory(ctx) {
  const fac = FACTION_DEFS[GS.faction] || FACTION_DEFS.konoha;
  ctx.fillStyle='rgba(0,0,0,0.78)'; ctx.fillRect(0,0,CANVAS_W,CANVAS_H);
  ctx.textAlign='center';
  ctx.shadowColor='#ffd700'; ctx.shadowBlur=30;
  ctx.fillStyle='#ffd700'; ctx.font='bold 48px "Courier New"';
  ctx.fillText('VICTORY!', CANVAS_W/2, CANVAS_H/2-80);
  ctx.shadowBlur=0;
  ctx.fillStyle=fac.accentColor; ctx.font='14px "Courier New"';
  ctx.fillText(`${fac.name} defenders prevailed!`, CANVAS_W/2, CANVAS_H/2-46);
  ctx.fillStyle='#aaffaa'; ctx.font='14px "Courier New"';
  ctx.fillText(`Score: ${GS.score}   Kills: ${GS.kills}`, CANVAS_W/2, CANVAS_H/2-20);
  // High scores
  const hs = getHighScores();
  if (hs.length > 0) {
    ctx.fillStyle='#ffd700'; ctx.font='bold 10px "Courier New"';
    ctx.fillText('— HALL OF FAME —', CANVAS_W/2, CANVAS_H/2+4);
    hs.slice(0,3).forEach((s,i) => {
      ctx.fillStyle=i===0?'#ffd700':'#888'; ctx.font='9px "Courier New"';
      ctx.fillText(`#${i+1}  ${s.score}pts  W${s.wave}  ${s.kills}k  [${s.faction}] ${s.diff}`, CANVAS_W/2, CANVAS_H/2+18+i*13);
    });
  }
  ctx.fillStyle='#0a1a0a'; ctx.fillRect(CANVAS_W/2-110,CANVAS_H/2+62,220,46);
  ctx.strokeStyle='#ffd700'; ctx.lineWidth=2; ctx.strokeRect(CANVAS_W/2-110,CANVAS_H/2+62,220,46);
  ctx.fillStyle='#ffd700'; ctx.font='bold 15px "Courier New"';
  ctx.fillText('PLAY AGAIN', CANVAS_W/2, CANVAS_H/2+90);
  ctx.textAlign='left';
}
