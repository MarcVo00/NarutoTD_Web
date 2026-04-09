// ============================================================
// CANVAS SETUP
// ============================================================
const canvas = document.getElementById('game');
const ctx    = canvas.getContext('2d');
canvas.width  = CANVAS_W;
canvas.height = CANVAS_H;

let _bgmStarted = false;
function ensureBGM() {
  if (!_bgmStarted && !AUDIO.muted) { _bgmStarted = true; startBGM(); }
}

// ============================================================
// CANVAS COORDINATE HELPER
// ============================================================
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    mx: (e.clientX - r.left) * (canvas.width  / r.width),
    my: (e.clientY - r.top)  * (canvas.height / r.height),
  };
}

// ============================================================
// CLICK HANDLER
// ============================================================
canvas.addEventListener('click', e => {
  ensureBGM();
  const { mx, my } = canvasPos(e);

  // ---- MENU ----
  if (GS.phase === 'menu') {
    const hit = menuHitTest(mx, my);
    if (!hit) return;
    if (hit.action === 'selectFaction') MENU.selectedFaction = hit.value;
    if (hit.action === 'selectMap')     MENU.selectedMap     = hit.value;
    if (hit.action === 'selectDiff')    MENU.selectedDiff    = hit.value;
    if (hit.action === 'play')          startGame(MENU.selectedMap, MENU.selectedDiff, MENU.selectedFaction);
    return;
  }

  // ---- OVERLAYS ----
  if (GS.phase === 'gameover' || GS.phase === 'victory') {
    if (mx >= CANVAS_W/2-110 && mx <= CANVAS_W/2+110 &&
        my >= CANVAS_H/2+62  && my <= CANVAS_H/2+108) {
      GS.phase = 'menu';
    }
    return;
  }

  // ---- SIDEBAR ----
  if (mx >= SB_X) { _handleSidebarClick(mx, my); return; }

  // ---- GAME GRID ----
  if (my >= UI_TOP && my < UI_TOP + GAME_H) _handleGridClick(mx, my);
});

// ============================================================
// RIGHT-CLICK: deselect
// ============================================================
canvas.addEventListener('contextmenu', e => {
  e.preventDefault();
  GS.selectedPlaceTower  = null;
  GS.selectedPlacedTower = null;
});

// ============================================================
// MOUSE MOVE
// ============================================================
canvas.addEventListener('mousemove', e => {
  const { mx, my } = canvasPos(e);
  if (my >= UI_TOP && my < UI_TOP + GAME_H && mx < GAME_W) {
    GS.hoveredCell = pixelToCell(mx, my);
  } else {
    GS.hoveredCell = null;
  }
  if (GS.phase !== 'menu' && GS.phase !== 'gameover' && GS.phase !== 'victory') {
    if (GS.selectedPlaceTower && GS.hoveredCell) {
      canvas.style.cursor = canPlace(GS.hoveredCell.col, GS.hoveredCell.row) ? 'cell' : 'not-allowed';
    } else {
      canvas.style.cursor = 'crosshair';
    }
  } else {
    canvas.style.cursor = 'default';
  }
});

canvas.addEventListener('mouseleave', () => { GS.hoveredCell = null; });

// ============================================================
// KEYBOARD SHORTCUTS
// ============================================================
document.addEventListener('keydown', e => {
  // 1-5: select tower
  if (e.key >= '1' && e.key <= '5' && GS.phase !== 'menu') {
    ensureBGM();
    const idx = parseInt(e.key) - 1;
    if (idx < TOWER_ORDER.length) {
      const type = TOWER_ORDER[idx];
      GS.selectedPlacedTower = null;
      GS.selectedPlaceTower  = GS.selectedPlaceTower === type ? null : type;
    }
    return;
  }
  // SPACE: start wave
  if ((e.key === ' ' || e.code === 'Space') && GS.phase !== 'menu') {
    e.preventDefault();
    ensureBGM();
    startWave();
    return;
  }
  // ESC
  if (e.key === 'Escape') {
    if (GS.phase === 'menu') return;
    if (GS.phase === 'gameover' || GS.phase === 'victory') { GS.phase='menu'; return; }
    if (GS.selectedPlaceTower || GS.selectedPlacedTower) {
      GS.selectedPlaceTower  = null;
      GS.selectedPlacedTower = null;
    } else {
      GS.phase = 'menu';
    }
    return;
  }
  // P: pause / resume
  if (e.key.toLowerCase() === 'p' && GS.phase !== 'menu') {
    if (GS.phase === 'wave' || GS.phase === 'build') GS.paused = !GS.paused;
    return;
  }
  // M: mute toggle
  if (e.key.toLowerCase() === 'm' && GS.phase !== 'menu') {
    toggleMute();
    return;
  }
  // S: speed toggle
  if (e.key.toLowerCase() === 's' && GS.phase !== 'menu') {
    GS.speed = GS.speed === 1 ? 2 : 1;
    return;
  }
  // A: auto-wave toggle
  if (e.key.toLowerCase() === 'a' && GS.phase !== 'menu') {
    GS.autoWave = !GS.autoWave;
    if (!GS.autoWave) GS.autoWaveTimer = 0;
    return;
  }
  // Delete / Backspace: sell selected tower
  if ((e.key === 'Delete' || e.key === 'Backspace') && GS.selectedPlacedTower && GS.phase !== 'menu') {
    e.preventDefault();
    sellTower(GS.selectedPlacedTower);
    return;
  }
  // T: cycle targeting mode on selected placed tower
  if (e.key.toLowerCase() === 't' && GS.selectedPlacedTower && GS.phase !== 'menu') {
    const t = GS.selectedPlacedTower;
    const cur = TGT_MODES.indexOf(t.target || 'first');
    t.target = TGT_MODES[(cur + 1) % TGT_MODES.length];
    return;
  }
});

// ============================================================
// SIDEBAR CLICK HANDLER
// ============================================================
function _handleSidebarClick(mx, my) {
  // Tower buttons
  for (let i = 0; i < TOWER_ORDER.length; i++) {
    const by = SB_BTN_Y0 + i*(SB_BTN_H+SB_BTN_GAP);
    if (my>=by && my<=by+SB_BTN_H && mx>=SB_BTN_X && mx<=SB_BTN_X+SB_BTN_W) {
      const type = TOWER_ORDER[i];
      GS.selectedPlacedTower = null;
      GS.selectedPlaceTower  = GS.selectedPlaceTower===type ? null : type;
      return;
    }
  }
  // Upgrade button
  if (GS.selectedPlacedTower && GS.selectedPlacedTower.level<3) {
    if (mx>=ACT_BTN_X && mx<=ACT_BTN_X+ACT_BTN_W && my>=UPG_BTN_Y && my<=UPG_BTN_Y+UPG_BTN_H) {
      upgradeTower(GS.selectedPlacedTower); return;
    }
  }
  // Sell button
  if (GS.selectedPlacedTower) {
    if (mx>=ACT_BTN_X && mx<=ACT_BTN_X+ACT_BTN_W && my>=SELL_BTN_Y && my<=SELL_BTN_Y+SELL_BTN_H) {
      sellTower(GS.selectedPlacedTower); return;
    }
  }
  // Targeting mode button (cycle on click)
  if (GS.selectedPlacedTower) {
    if (mx>=ACT_BTN_X && mx<=ACT_BTN_X+ACT_BTN_W && my>=TGT_BTN_Y && my<=TGT_BTN_Y+TGT_BTN_H) {
      const t = GS.selectedPlacedTower;
      const cur = TGT_MODES.indexOf(t.target || 'first');
      t.target = TGT_MODES[(cur + 1) % TGT_MODES.length];
      return;
    }
  }
  // Auto-wave mini button
  if (mx>=AUTO_BTN_X && mx<=AUTO_BTN_X+MINI_BTN_W && my>=AUTO_BTN_Y && my<=AUTO_BTN_Y+MINI_BTN_H) {
    GS.autoWave = !GS.autoWave;
    if (!GS.autoWave) GS.autoWaveTimer = 0;
    return;
  }
  // Mute mini button
  if (mx>=MUTE_BTN_X && mx<=MUTE_BTN_X+MINI_BTN_W && my>=MUTE_BTN_Y && my<=MUTE_BTN_Y+MINI_BTN_H) {
    toggleMute(); _bgmStarted = !AUDIO.muted; return;
  }
  // Speed mini button
  if (mx>=SPEED_BTN_X && mx<=SPEED_BTN_X+MINI_BTN_W && my>=SPEED_BTN_Y && my<=SPEED_BTN_Y+MINI_BTN_H) {
    GS.speed = GS.speed===1 ? 2 : 1; return;
  }
  // Pause mini button
  if (mx>=PAUSE_BTN_X && mx<=PAUSE_BTN_X+MINI_BTN_W && my>=PAUSE_BTN_Y && my<=PAUSE_BTN_Y+MINI_BTN_H) {
    if (GS.phase === 'wave' || GS.phase === 'build') GS.paused = !GS.paused; return;
  }
  // Start wave button
  if (mx>=CTRL_BTN_X && mx<=CTRL_BTN_X+CTRL_BTN_W && my>=START_BTN_Y && my<=START_BTN_Y+START_BTN_H) {
    startWave(); return;
  }
}

// ============================================================
// GRID CLICK HANDLER
// ============================================================
function _handleGridClick(mx, my) {
  const { col, row } = pixelToCell(mx, my);
  if (GS.selectedPlaceTower) {
    if (canPlace(col,row) && GS.gold >= TOWER_DEFS[GS.selectedPlaceTower].cost) {
      placeTower(GS.selectedPlaceTower, col, row);
      if (GS.gold < TOWER_DEFS[GS.selectedPlaceTower].cost) GS.selectedPlaceTower = null;
    }
  } else {
    const hit = GS.towers.find(t => t.col===col && t.row===row);
    if (hit) {
      GS.selectedPlacedTower = GS.selectedPlacedTower?.id===hit.id ? null : hit;
    } else {
      GS.selectedPlacedTower = null;
    }
  }
}

// ============================================================
// GAME LOOP
// ============================================================
function gameLoop() {
  const steps = (GS.phase==='wave'||GS.phase==='build') ? GS.speed : 1;
  for (let i=0; i<steps; i++) update();
  render(ctx);
  requestAnimationFrame(gameLoop);
}

// ============================================================
// BOOT
// ============================================================
requestAnimationFrame(gameLoop);
