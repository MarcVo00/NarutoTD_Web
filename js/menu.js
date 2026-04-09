// ============================================================
// MENU STATE
// ============================================================
const MENU = {
  selectedMap:     0,
  selectedDiff:    'normal',
  selectedFaction: 'konoha',
  particles:       [],
  frameCount:      0,
};

(function initMenuParticles() {
  for (let i = 0; i < 60; i++) MENU.particles.push(_mkChakraParticle(true));
})();

function _mkChakraParticle(random) {
  const colors = ['#ff6600','#ffaa44','#3498db','#2ecc71','#e74c3c','#ffd700','#9b59b6','#1abc9c'];
  return {
    x:    random ? Math.random() * CANVAS_W : Math.random() * CANVAS_W,
    y:    random ? Math.random() * CANVAS_H : CANVAS_H + 8,
    vx:   (Math.random() - 0.5) * 0.6,
    vy:   -(0.4 + Math.random() * 0.8),
    size: 2 + Math.floor(Math.random() * 4),
    color: colors[Math.floor(Math.random() * colors.length)],
    alpha: 0.3 + Math.random() * 0.5,
    life: 80 + Math.floor(Math.random() * 180),
    maxLife: 260,
  };
}

function updateMenuParticles() {
  MENU.frameCount++;
  for (const p of MENU.particles) { p.x+=p.vx; p.y+=p.vy; p.life--; p.alpha=(p.life/p.maxLife)*0.7; }
  MENU.particles = MENU.particles.filter(p=>p.life>0);
  while (MENU.particles.length < 60) MENU.particles.push(_mkChakraParticle(false));
}

// ============================================================
// LAYOUT CONSTANTS
// ============================================================
// Faction cards (2×2 grid)
const _FAC_CARD_W  = 220, _FAC_CARD_H = 76, _FAC_CARD_GAP = 10;
const _FAC_CARDS_TOTAL_W = 2 * _FAC_CARD_W + _FAC_CARD_GAP;
const _FAC_CARD_X0 = (CANVAS_W - _FAC_CARDS_TOTAL_W) / 2;
const _FAC_CARD_Y0 = 130;  // below title (NARUTO y≈84, VILLAGE DEFENSE y≈108)

// Map cards (4 cards in a row)
const _MAP_CARD_W = 170, _MAP_CARD_H = 74, _MAP_CARD_GAP = 14;
const _MAP_CARDS_TOTAL = 4 * _MAP_CARD_W + 3 * _MAP_CARD_GAP;
const _MAP_CARD_X0 = (CANVAS_W - _MAP_CARDS_TOTAL) / 2;
const _MAP_CARD_Y  = 316;  // below 2 rows of faction cards (130+76+10+76+10=302, +14 gap = 316)

// Difficulty buttons
const _DIFF_BTN_W  = 110, _DIFF_BTN_H = 34, _DIFF_BTN_GAP = 16;
const _DIFF_TOTAL  = 3 * _DIFF_BTN_W + 2 * _DIFF_BTN_GAP;
const _DIFF_BTN_X0 = (CANVAS_W - _DIFF_TOTAL) / 2;
const _DIFF_BTN_Y  = 416;  // 316+74+12+14=416

// Play button
const _PLAY_BTN_W = 220, _PLAY_BTN_H = 50;
const _PLAY_BTN_X = (CANVAS_W - _PLAY_BTN_W) / 2;
const _PLAY_BTN_Y = 466;  // 416+34+16=466

// ============================================================
// HIT TEST  (used by main.js)
// ============================================================
function menuHitTest(mx, my) {
  // Faction cards (2 rows × 2 cols)
  for (let i = 0; i < FACTION_ORDER.length; i++) {
    const col = i % 2, row = Math.floor(i / 2);
    const cx = _FAC_CARD_X0 + col * (_FAC_CARD_W + _FAC_CARD_GAP);
    const cy = _FAC_CARD_Y0 + row * (_FAC_CARD_H + _FAC_CARD_GAP);
    if (mx>=cx && mx<=cx+_FAC_CARD_W && my>=cy && my<=cy+_FAC_CARD_H) {
      return { action:'selectFaction', value: FACTION_ORDER[i] };
    }
  }
  // Map cards
  for (let i = 0; i < MAPS.length; i++) {
    const cx = _MAP_CARD_X0 + i * (_MAP_CARD_W + _MAP_CARD_GAP);
    if (mx>=cx && mx<=cx+_MAP_CARD_W && my>=_MAP_CARD_Y && my<=_MAP_CARD_Y+_MAP_CARD_H) {
      return { action:'selectMap', value: i };
    }
  }
  // Difficulty buttons
  for (let i = 0; i < DIFF_ORDER.length; i++) {
    const bx = _DIFF_BTN_X0 + i * (_DIFF_BTN_W + _DIFF_BTN_GAP);
    if (mx>=bx && mx<=bx+_DIFF_BTN_W && my>=_DIFF_BTN_Y && my<=_DIFF_BTN_Y+_DIFF_BTN_H) {
      return { action:'selectDiff', value: DIFF_ORDER[i] };
    }
  }
  // Play button
  if (mx>=_PLAY_BTN_X && mx<=_PLAY_BTN_X+_PLAY_BTN_W && my>=_PLAY_BTN_Y && my<=_PLAY_BTN_Y+_PLAY_BTN_H) {
    return { action:'play' };
  }
  return null;
}

// ============================================================
// DRAW MENU
// ============================================================
function drawMenu(ctx) {
  updateMenuParticles();

  ctx.fillStyle = '#06060f';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  for (const p of MENU.particles) drawMenuParticle(ctx, p);

  // Watermark symbol
  const selFac = FACTION_DEFS[MENU.selectedFaction];
  drawLeafSymbol(ctx, CANVAS_W/2, CANVAS_H/2+20, 200, selFac.mainColor, 0.04);

  ctx.textAlign = 'center';

  // ---- Title ----
  ctx.shadowColor = selFac.accentColor; ctx.shadowBlur = 24;
  ctx.fillStyle = selFac.accentColor; ctx.font = 'bold 50px "Courier New"';
  ctx.fillText('NARUTO', CANVAS_W/2, 84);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px "Courier New"';
  ctx.fillText('VILLAGE DEFENSE', CANVAS_W/2, 108);

  // ---- FACTION SELECTION ----
  ctx.fillStyle = '#ffd700'; ctx.font = 'bold 12px "Courier New"';
  ctx.fillText('\u2014 CHOOSE YOUR FACTION \u2014', CANVAS_W/2, _FAC_CARD_Y0 - 8);

  for (let i = 0; i < FACTION_ORDER.length; i++) {
    const fid = FACTION_ORDER[i];
    const fac = FACTION_DEFS[fid];
    const col = i % 2, row = Math.floor(i / 2);
    const cx  = _FAC_CARD_X0 + col * (_FAC_CARD_W + _FAC_CARD_GAP);
    const cy  = _FAC_CARD_Y0 + row * (_FAC_CARD_H + _FAC_CARD_GAP);
    const sel = MENU.selectedFaction === fid;

    // Card bg
    ctx.fillStyle = sel ? `rgba(${_hexToRgb(fac.mainColor)},0.22)` : 'rgba(255,255,255,0.04)';
    ctx.fillRect(cx, cy, _FAC_CARD_W, _FAC_CARD_H);
    ctx.strokeStyle = sel ? fac.borderColor : '#333';
    ctx.lineWidth   = sel ? 2 : 1;
    ctx.strokeRect(cx, cy, _FAC_CARD_W, _FAC_CARD_H);

    // Kanji big on the left
    ctx.textAlign = 'left';
    ctx.fillStyle = sel ? fac.mainColor : '#444';
    ctx.font = `bold 44px "Courier New"`;
    ctx.fillText(fac.kanji, cx+10, cy+56);

    // Name + desc
    ctx.fillStyle = sel ? '#fff' : '#888'; ctx.font = `bold 11px "Courier New"`;
    ctx.fillText(fac.name.toUpperCase(), cx+62, cy+22);
    ctx.fillStyle = sel ? fac.accentColor : '#555'; ctx.font = '9px "Courier New"';
    // word-wrap description
    const words = fac.desc.split(' ');
    let line = '', lineY = cy+36;
    for (const w of words) {
      if ((line+w).length > 22) { ctx.fillText(line, cx+62, lineY); line=w+' '; lineY+=13; }
      else line+=w+' ';
    }
    ctx.fillText(line, cx+62, lineY);

    // Tower count hint
    ctx.fillStyle = sel ? '#ffd700' : '#444'; ctx.font = 'bold 8px "Courier New"';
    ctx.fillText('5 unique towers', cx+62, cy+72);

    // Selected indicator
    if (sel) {
      ctx.fillStyle = fac.borderColor; ctx.font = '8px "Courier New"';
      ctx.fillText('\u25CF SELECTED', cx+_FAC_CARD_W-68, cy+72);
    }
    ctx.textAlign = 'center';
  }

  // ---- MAP SELECTION ----
  ctx.fillStyle = '#ffd700'; ctx.font = 'bold 12px "Courier New"';
  ctx.fillText('\u2014 SELECT MAP \u2014', CANVAS_W/2, _MAP_CARD_Y-10);

  for (let i = 0; i < MAPS.length; i++) {
    const map = MAPS[i];
    const cx  = _MAP_CARD_X0 + i * (_MAP_CARD_W + _MAP_CARD_GAP);
    const cy  = _MAP_CARD_Y;
    const sel = MENU.selectedMap === i;

    ctx.fillStyle = sel ? 'rgba(255,102,0,0.18)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(cx, cy, _MAP_CARD_W, _MAP_CARD_H);
    ctx.strokeStyle = sel ? map.borderColor : '#333';
    ctx.lineWidth   = sel ? 2 : 1;
    ctx.strokeRect(cx, cy, _MAP_CARD_W, _MAP_CARD_H);

    _drawMapThumb(ctx, map, cx+6, cy+6, 52, 44);

    ctx.textAlign = 'left';
    ctx.fillStyle = sel ? '#fff' : '#aaa'; ctx.font = `bold 10px "Courier New"`;
    ctx.fillText(map.name, cx+64, cy+20);
    ctx.fillStyle = '#666'; ctx.font = '9px "Courier New"';
    const words = map.desc.split(' ');
    let line='', lineY=cy+33;
    for (const w of words) {
      if ((line+w).length>16){ ctx.fillStyle='#777'; ctx.fillText(line, cx+64, lineY); line=w+' '; lineY+=13; }
      else line+=w+' ';
    }
    ctx.fillStyle='#777'; ctx.fillText(line, cx+64, lineY);
    if (sel) { ctx.fillStyle=map.borderColor; ctx.font='8px "Courier New"'; ctx.fillText('SELECTED', cx+64, cy+70); }
    ctx.textAlign = 'center';
  }

  // ---- DIFFICULTY ----
  ctx.fillStyle = '#ffd700'; ctx.font = 'bold 12px "Courier New"';
  ctx.fillText('\u2014 DIFFICULTY \u2014', CANVAS_W/2, _DIFF_BTN_Y-10);

  for (let i = 0; i < DIFF_ORDER.length; i++) {
    const key  = DIFF_ORDER[i];
    const diff = DIFFICULTIES[key];
    const bx   = _DIFF_BTN_X0 + i * (_DIFF_BTN_W + _DIFF_BTN_GAP);
    const sel  = MENU.selectedDiff === key;

    ctx.fillStyle = sel ? `rgba(${_hexToRgb(diff.color)},0.2)` : 'rgba(255,255,255,0.04)';
    ctx.fillRect(bx, _DIFF_BTN_Y, _DIFF_BTN_W, _DIFF_BTN_H);
    ctx.strokeStyle = sel ? diff.color : '#333'; ctx.lineWidth = sel ? 2 : 1;
    ctx.strokeRect(bx, _DIFF_BTN_Y, _DIFF_BTN_W, _DIFF_BTN_H);

    ctx.fillStyle = sel ? diff.color : '#666'; ctx.font = `bold 11px "Courier New"`;
    ctx.fillText(diff.label, bx+_DIFF_BTN_W/2, _DIFF_BTN_Y+14);
    ctx.fillStyle = sel ? '#aaa' : '#444'; ctx.font = '9px "Courier New"';
    ctx.fillText(`${diff.startGold}g  \u2665${diff.lives}`, bx+_DIFF_BTN_W/2, _DIFF_BTN_Y+27);
  }

  // ---- PLAY BUTTON ----
  const pulse = Math.sin(MENU.frameCount * 0.06) * 0.15 + 0.85;
  ctx.shadowColor = selFac.accentColor;
  ctx.shadowBlur  = 20 * pulse;
  ctx.fillStyle = `rgba(60,20,0,${pulse})`;
  ctx.fillRect(_PLAY_BTN_X, _PLAY_BTN_Y, _PLAY_BTN_W, _PLAY_BTN_H);
  ctx.strokeStyle = `rgba(${_hexToRgb(selFac.accentColor)},${pulse})`;
  ctx.lineWidth = 3;
  ctx.strokeRect(_PLAY_BTN_X, _PLAY_BTN_Y, _PLAY_BTN_W, _PLAY_BTN_H);
  ctx.shadowBlur = 0;
  ctx.fillStyle = `rgba(${_hexToRgb(selFac.accentColor)},${pulse})`;
  ctx.font = 'bold 20px "Courier New"';
  ctx.fillText('\u25B6  PLAY!', CANVAS_W/2, _PLAY_BTN_Y+32);

  // High scores compact row
  const hs = getHighScores();
  if (hs.length > 0) {
    ctx.fillStyle = 'rgba(255,215,0,0.6)'; ctx.font = 'bold 8px "Courier New"';
    ctx.fillText('BEST:', CANVAS_W/2 - 220, _PLAY_BTN_Y + _PLAY_BTN_H + 14);
    hs.slice(0,3).forEach((s,i) => {
      ctx.fillStyle = i===0?'rgba(255,215,0,0.8)':'rgba(150,150,150,0.6)';
      ctx.font = '8px "Courier New"';
      ctx.fillText(`#${i+1} ${s.score}pts W${s.wave} [${s.faction}]`, CANVAS_W/2 - 180 + i*160, _PLAY_BTN_Y + _PLAY_BTN_H + 14);
    });
  }

  // Footer
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.font = '9px "Courier New"';
  ctx.fillText('Right-click to deselect tower  |  ESC to return to menu', CANVAS_W/2, CANVAS_H-8);

  ctx.textAlign = 'left'; ctx.shadowBlur = 0;
}

// ---- Mini map thumbnail ----
function _drawMapThumb(ctx, map, x, y, w, h) {
  ctx.fillStyle = map.grassColor; ctx.fillRect(x, y, w, h);
  const wps = map.waypoints;
  const scaleX = w / GRID_COLS, scaleY = h / GRID_ROWS;
  for (let i = 0; i < wps.length-1; i++) {
    const [c0,r0]=wps[i], [c1,r1]=wps[i+1];
    const dc=Math.sign(c1-c0), dr=Math.sign(r1-r0);
    let c=c0, r=r0;
    while (c!==c1||r!==r1) {
      ctx.fillStyle=map.pathColor; ctx.fillRect(x+c*scaleX, y+r*scaleY, Math.ceil(scaleX), Math.ceil(scaleY));
      c+=dc; r+=dr;
    }
    ctx.fillStyle=map.pathColor; ctx.fillRect(x+c1*scaleX, y+r1*scaleY, Math.ceil(scaleX), Math.ceil(scaleY));
  }
  ctx.strokeStyle='#333'; ctx.lineWidth=1; ctx.strokeRect(x, y, w, h);
}

function _hexToRgb(hex) {
  if (!hex || hex.length < 7) return '255,102,0';
  const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}
