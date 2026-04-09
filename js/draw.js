// ============================================================
// DRAWING HELPERS
// ============================================================
function px(n) { return Math.round(n / 2) * 2; }

// ============================================================
// TOWER DRAWING  –  drawTower(ctx, tower)
// ============================================================
function drawTower(ctx, tower) {
  const cx = tower.x, cy = tower.y;
  switch (tower.type) {
    case 'leaf_ninja':    drawLeafNinja(ctx, tower.level, cx, cy);    break;
    case 'shadow_clone':  drawShadowClone(ctx, tower.level, cx, cy);  break;
    case 'sharingan':     drawSharingan(ctx, tower.level, cx, cy);    break;
    case 'ino_mind':      drawInoMind(ctx, tower.level, cx, cy);      break;
    case 'rock_lee':      drawRockLee(ctx, tower.level, cx, cy);      break;
    case 'sand_spray':    drawSandSpray(ctx, tower.level, cx, cy);    break;
    case 'gaara_shield':  drawGaaraShield(ctx, tower.level, cx, cy);  break;
    case 'wind_scythe':   drawWindScythe(ctx, tower.level, cx, cy);   break;
    case 'puppet_master': drawPuppetMaster(ctx, tower.level, cx, cy); break;
    case 'desert_mirage': drawDesertMirage(ctx, tower.level, cx, cy); break;
    case 'itachi_tower':  drawItachi(ctx, tower.level, cx, cy);       break;
    case 'deidara_tower': drawDeidara(ctx, tower.level, cx, cy);      break;
    case 'kisame_tower':  drawKisame(ctx, tower.level, cx, cy);       break;
    case 'konan_tower':   drawKonan(ctx, tower.level, cx, cy);        break;
    case 'pein_tower':    drawPeinTower(ctx, tower.level, cx, cy);    break;
    case 'mist_ninja':    drawMistNinja(ctx, tower.level, cx, cy);    break;
    case 'haku_tower':    drawHaku(ctx, tower.level, cx, cy);         break;
    case 'zabuza_tower':  drawZabuza(ctx, tower.level, cx, cy);       break;
    case 'suigetsu_tower':drawSuigetsu(ctx, tower.level, cx, cy);     break;
    case 'seven_swords':  drawSevenSwords(ctx, tower.level, cx, cy);  break;
  }
  if (tower.level > 1) {
    const badge = tower.level === 3 ? '#ffd700' : '#aaaaff';
    ctx.fillStyle = badge;     ctx.fillRect(cx+10, cy-16, 6, 6);
    ctx.fillStyle = '#000';    ctx.fillRect(cx+11, cy-15, 4, 4);
    ctx.fillStyle = badge;     ctx.fillRect(cx+12, cy-14, 2, 2);
  }
}

// Helper: animated orbit position
function _orbit(cx, cy, r, fc, speed, offset) {
  const a = fc * speed + offset;
  return [cx + Math.cos(a)*r, cy + Math.sin(a)*r];
}

// ============================================================
// KONOHA TOWERS
// ============================================================

function drawLeafNinja(ctx, level, cx, cy) {
  const x = cx-16, y = cy-16;
  const fc = GS.frameCount || 0;
  // Orbiting shuriken(s)
  const numS = level;
  for (let i=0; i<numS; i++) {
    const [sx,sy] = _orbit(cx, cy, 18, fc, 0.07, i*(Math.PI*2/numS));
    const sr = fc*0.2 + i*1.2;
    ctx.save(); ctx.translate(sx,sy);
    ctx.fillStyle = level===3?'#fff':'#aaa';
    ctx.fillRect(-3,-1,6,2); ctx.fillRect(-1,-3,2,6);
    ctx.fillStyle = '#ccc'; ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  // Level 3 chakra glow
  if (level===3) {
    ctx.fillStyle = 'rgba(0,255,80,0.08)'; ctx.fillRect(x-2,y-2,36,36);
    ctx.fillStyle = 'rgba(0,255,80,0.15)'; ctx.fillRect(x+4,y+4,24,24);
  }
  const bodyColor = level===3?'#1d6b35':'#27ae60';
  const vestColor = level>=2?'#4a7a4a':null;
  const hbColor   = level===1?'#ff6600':level===2?'#3399ff':'#555577';
  ctx.fillStyle='#222'; ctx.fillRect(x+8,y+28,6,4); ctx.fillRect(x+18,y+28,6,4);
  ctx.fillStyle='#1a4a2a'; ctx.fillRect(x+9,y+22,5,7); ctx.fillRect(x+18,y+22,5,7);
  ctx.fillStyle=bodyColor; ctx.fillRect(x+7,y+14,18,10);
  if(vestColor){ctx.fillStyle=vestColor;ctx.fillRect(x+9,y+15,14,8);ctx.fillStyle='#3a6a3a';ctx.fillRect(x+10,y+19,4,3);ctx.fillRect(x+18,y+19,4,3);}
  ctx.fillStyle=bodyColor; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  if(level<3){ctx.fillStyle='#999';ctx.fillRect(x+28,y+14,5,2);ctx.fillRect(x+29,y+12,2,5);ctx.fillStyle='#ddd';ctx.fillRect(x+29,y+14,2,2);}
  else{ctx.fillStyle='#ccc';ctx.fillRect(x+27,y+12,2,8);ctx.fillStyle='#888';ctx.fillRect(x+27,y+20,2,4);ctx.fillStyle='#666';ctx.fillRect(x+26,y+23,4,2);}
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#222'; ctx.fillRect(x+10,y+4,12,5);
  if(level===3){ctx.fillRect(x+7,y+4,4,4);ctx.fillRect(x+21,y+4,4,4);ctx.fillRect(x+13,y+2,6,3);}
  ctx.fillStyle=hbColor; ctx.fillRect(x+9,y+7,14,3);
  ctx.fillStyle='#aaaaaa'; ctx.fillRect(x+13,y+7,6,3);
  ctx.fillStyle='#666'; ctx.fillRect(x+14,y+8,4,1);
  ctx.fillStyle=level===3?'#fff':'#111'; ctx.fillRect(x+12,y+11,2,2); ctx.fillRect(x+18,y+11,2,2);
}

function drawShadowClone(ctx, level, cx, cy) {
  const x = cx-16, y = cy-16;
  const fc = GS.frameCount || 0;
  // Level 3: Kurama chakra mode — fox fire aura
  if (level===3) {
    const kPulse = Math.sin(fc*0.08)*0.12+0.22;
    ctx.fillStyle=`rgba(255,100,0,${kPulse})`; ctx.fillRect(x-4,y-4,40,40);
    // Kurama ears
    ctx.fillStyle='#ff6600'; ctx.fillRect(x+4,y-6,5,6); ctx.fillRect(x+23,y-6,5,6);
    ctx.fillStyle='#ff9933'; ctx.fillRect(x+5,y-5,3,4); ctx.fillRect(x+24,y-5,3,4);
    // Chakra tails hint
    for (let t=0;t<3;t++) {
      const ta = fc*0.05+t*0.7;
      const tx = x+16+Math.cos(ta)*14, ty = y+28+Math.sin(ta*0.7)*6;
      ctx.fillStyle=`rgba(255,140,0,0.5)`; ctx.fillRect(tx-2,ty-1,5,3);
    }
  }
  if (level>=2) { ctx.save(); ctx.globalAlpha=0.3; _narutoBody(ctx,x-5,y+3,'#e67e22',false); ctx.restore(); }
  if (level===3) { ctx.save(); ctx.globalAlpha=0.2; _narutoBody(ctx,x+7,y+5,'#ffaa44',false); ctx.restore(); }
  _narutoBody(ctx,x,y,'#e67e22',true);
  if (level===3) {
    ctx.fillStyle='#c0392b';
    ctx.fillRect(x+10,y+11,2,1); ctx.fillRect(x+10,y+13,2,1);
    ctx.fillRect(x+20,y+11,2,1); ctx.fillRect(x+20,y+13,2,1);
    // Red eyes (Kurama mode)
    ctx.fillStyle='rgba(255,0,0,0.8)'; ctx.fillRect(x+12,y+11,2,2); ctx.fillRect(x+18,y+11,2,2);
  }
  const rasSize=4+level*2, rx=x+26, ry=y+12;
  ctx.fillStyle=`rgba(100,150,255,0.4)`; ctx.fillRect(rx-1,ry-1,rasSize+2,rasSize+2);
  ctx.fillStyle='#fff'; ctx.fillRect(rx,ry,rasSize,rasSize);
  ctx.fillStyle='#4488ff'; ctx.fillRect(rx+1,ry,rasSize-2,2); ctx.fillRect(rx,ry+Math.floor(rasSize/2),rasSize,2);
  ctx.fillStyle='rgba(200,220,255,0.7)'; ctx.fillRect(rx,ry,2,2);
}

function _narutoBody(ctx,x,y,color,detail) {
  ctx.fillStyle='#1a3a5a'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle=color; ctx.fillRect(x+7,y+14,16,10); ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+24,y+15,5,4);
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#f1c40f'; ctx.fillRect(x+10,y+3,12,6); ctx.fillRect(x+7,y+5,4,3); ctx.fillRect(x+21,y+5,4,3); ctx.fillRect(x+12,y+2,3,3); ctx.fillRect(x+17,y+2,3,3);
  if (detail) {
    ctx.fillStyle='#ff6600'; ctx.fillRect(x+9,y+7,14,3);
    ctx.fillStyle='#aaa'; ctx.fillRect(x+13,y+7,6,3);
    ctx.fillStyle='#3498db'; ctx.fillRect(x+12,y+11,2,2); ctx.fillRect(x+18,y+11,2,2);
    ctx.fillStyle='#c8a050'; ctx.fillRect(x+10,y+12,2,1); ctx.fillRect(x+20,y+12,2,1); ctx.fillRect(x+10,y+14,2,1); ctx.fillRect(x+20,y+14,2,1);
  }
}

function drawSharingan(ctx, level, cx, cy) {
  const x = cx-16, y = cy-16;
  const fc = GS.frameCount || 0;
  // Level 3: Susanoo ribcage
  if (level===3) {
    const pulse = Math.sin(fc*0.06)*0.1+0.2;
    ctx.fillStyle=`rgba(100,30,200,${pulse})`; ctx.fillRect(x-6,y-6,44,44);
    // Susanoo ribs (vertical lines)
    ctx.fillStyle=`rgba(130,60,220,${pulse+0.2})`;
    for (let r=0;r<4;r++) {
      ctx.fillRect(x-6+r*4, y+8, 2, 20);
      ctx.fillRect(x+36-r*4, y+8, 2, 20);
    }
    ctx.fillRect(x-6,y+8,44,3); // shoulder
  } else if (level===2) {
    ctx.fillStyle='rgba(180,40,60,0.12)'; ctx.fillRect(x,y,32,32);
  }
  const shirtColor=level===3?'#4a1020':'#1f2d3d';
  ctx.fillStyle='#111'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle=shirtColor; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#ddd'; ctx.fillRect(x+12,y+14,8,2);
  ctx.fillStyle=shirtColor; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  // Chidori lightning (animated at level 2+)
  if (level>=2) {
    const lt = (fc*0.3)%3;
    ctx.fillStyle='#4488ff'; ctx.fillRect(x+27,y+13,5,5);
    ctx.fillStyle='#88aaff'; ctx.fillRect(x+27+lt,y+12,2,2); ctx.fillRect(x+31,y+14+lt,3,2);
    ctx.fillStyle='#ffffff'; ctx.fillRect(x+29,y+14,2,2);
    if ((fc%6)<3){ctx.fillStyle='rgba(100,160,255,0.5)';ctx.fillRect(x+24,y+10,10,10);}
  } else {
    ctx.fillStyle='#4488ff'; ctx.fillRect(x+27,y+13,5,5);
    ctx.fillStyle='#ffffff'; ctx.fillRect(x+29,y+14,2,2);
  }
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#111'; ctx.fillRect(x+10,y+3,12,6); ctx.fillRect(x+8,y+5,4,3); ctx.fillRect(x+20,y+5,4,3); ctx.fillRect(x+10,y+1,12,4); ctx.fillRect(x+22,y,3,5); ctx.fillRect(x+25,y+1,3,4);
  ctx.fillStyle=level===3?'#444':'#ccc'; ctx.fillRect(x+9,y+7,14,3);
  ctx.fillStyle='#888'; ctx.fillRect(x+13,y+7,6,3);
  ctx.fillStyle='#111'; ctx.fillRect(x+11,y+11,2,2);
  const ex=x+18, ey=y+11;
  ctx.fillStyle='#cc2200'; ctx.fillRect(ex,ey,4,4);
  if (level===1){ctx.fillStyle='#ff4422';ctx.fillRect(ex+1,ey,2,1);ctx.fillRect(ex+1,ey+3,2,1);ctx.fillStyle='#111';ctx.fillRect(ex+1,ey+1,2,2);}
  else if(level===2){ctx.fillStyle='#ff3300';ctx.fillRect(ex+1,ey,2,1);ctx.fillRect(ex+3,ey+1,1,2);ctx.fillRect(ex,ey+1,1,2);ctx.fillRect(ex+1,ey+3,2,1);ctx.fillStyle='#111';ctx.fillRect(ex+1,ey+1,2,2);}
  else{ctx.fillStyle='#ff2200';ctx.fillRect(ex+1,ey,2,1);ctx.fillRect(ex+1,ey+3,2,1);ctx.fillRect(ex,ey+1,1,2);ctx.fillRect(ex+3,ey+1,1,2);ctx.fillStyle='#ff6644';ctx.fillRect(ex,ey,2,2);ctx.fillRect(ex+2,ey+2,2,2);ctx.fillStyle='#111';ctx.fillRect(ex+1,ey+1,2,2);}
}

function drawInoMind(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Butterfly chakra particles orbiting (level 2+)
  if (level>=2) {
    const n=2+level;
    for (let i=0;i<n;i++) {
      const [bx,by]=_orbit(cx,cy,16,fc,0.05,i*(Math.PI*2/n));
      ctx.fillStyle=level===3?'#ee99ff':'#cc77ff';
      ctx.fillRect(bx-3,by-2,3,3); ctx.fillRect(bx,by-3,3,3); // butterfly wings
      ctx.fillStyle='#ffffff'; ctx.fillRect(bx-1,by-1,2,2);
    }
  }
  const auraAlpha=0.12+level*0.06;
  ctx.fillStyle=`rgba(180,100,255,${auraAlpha})`; ctx.fillRect(x,y,32,32);
  ctx.fillStyle='#2a1a3a'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  const bodyC=level===3?'#6c3483':'#9b59b6';
  ctx.fillStyle=bodyC; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  const orbR=3+level;
  ctx.fillStyle=`rgba(220,150,255,0.5)`; ctx.fillRect(x+27-orbR,y+13-orbR,orbR*2+2,orbR*2+2);
  ctx.fillStyle='#cc88ff'; ctx.fillRect(x+27-orbR+1,y+13-orbR+1,orbR*2,orbR*2);
  ctx.fillStyle='#ffffff'; ctx.fillRect(x+27,y+13,2,2);
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#f1c40f'; ctx.fillRect(x+9,y+3,14,5); ctx.fillRect(x+7,y+5,4,3); ctx.fillRect(x+22,y+5,4,3);
  if(level>=2){ctx.fillStyle='#d4ac0d';ctx.fillRect(x+24,y+8,4,10);}
  ctx.fillStyle=level===3?'#8800cc':'#9b59b6'; ctx.fillRect(x+9,y+7,14,3);
  ctx.fillStyle='#cc99ff'; ctx.fillRect(x+13,y+7,6,3);
  if(level===3){ctx.fillStyle='#cc44ff';ctx.fillRect(x+11,y+10,4,4);ctx.fillRect(x+17,y+10,4,4);ctx.fillStyle='#ffffff';ctx.fillRect(x+12,y+11,2,2);ctx.fillRect(x+18,y+11,2,2);}
  else{ctx.fillStyle='#2980b9';ctx.fillRect(x+12,y+11,2,2);ctx.fillRect(x+18,y+11,2,2);}
}

function drawRockLee(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Gate aura — color changes by gate level
  if (level>=2) {
    const auraColor=level===3?'rgba(0,80,255,':'rgba(0,220,120,';
    const auraA=Math.sin(fc*0.1)*0.07+0.13;
    ctx.fillStyle=`${auraColor}${auraA})`; ctx.fillRect(x-4,y-4,40,40);
    // Steam/heat rising from legs
    for (let s=0;s<4;s++) {
      const sx=x+8+s*5, sy=y+24-((fc*2+s*40)%28);
      ctx.fillStyle=level===3?'rgba(0,100,255,0.4)':'rgba(0,200,100,0.4)';
      ctx.fillRect(sx,sy,2,4);
    }
  }
  ctx.fillStyle='#1a1a1a'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  // Orange legwarmers
  ctx.fillStyle='#e67e22'; ctx.fillRect(x+9,y+20,5,6); ctx.fillRect(x+18,y+20,5,6);
  const bodyC=level===3?'#0b6b3a':'#16a085';
  ctx.fillStyle=bodyC; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle=bodyC; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  // Fist with impact flash
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+26,y+14,6,6);
  if (level>=2) {
    const flash=(fc%12)<6;
    ctx.fillStyle=flash?(level===3?'rgba(0,100,255,0.7)':'rgba(0,255,100,0.6)'):'rgba(255,200,0,0.3)';
    ctx.fillRect(x+22,y+10,12,12);
    // Speed lines
    ctx.fillStyle=level===3?'rgba(100,150,255,0.6)':'rgba(0,255,100,0.5)';
    for (let l=0;l<5;l++) ctx.fillRect(x-4+l*3,(y+14+l),(fc%8<4?8:6),2);
  }
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#111'; ctx.fillRect(x+9,y+3,14,6); ctx.fillRect(x+7,y+4,4,4); ctx.fillRect(x+21,y+4,4,4);
  ctx.fillStyle='#000'; ctx.fillRect(x+11,y+10,4,2); ctx.fillRect(x+17,y+10,4,2);
  ctx.fillStyle=level>=2?(level===3?'#3333ff':'#00cc66'):'#333'; ctx.fillRect(x+12,y+12,2,2); ctx.fillRect(x+18,y+12,2,2);
}

// ============================================================
// SUNA TOWERS
// ============================================================

function drawSandSpray(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Orbiting sand particles
  const n=4+level*2;
  for (let i=0;i<n;i++) {
    const r=14+Math.sin(fc*0.04+i)*4;
    const [sx,sy]=_orbit(cx,cy,r,fc,0.04,i*(Math.PI*2/n));
    ctx.fillStyle=`rgba(200,168,75,${0.4+i/n*0.4})`; ctx.fillRect(sx-1,sy-1,3,3);
  }
  ctx.fillStyle='#3a3a5a'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#1a9a8a'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#8B6914'; ctx.fillRect(x+1,y+11,7,14);
  ctx.fillStyle='#6b4f10'; ctx.fillRect(x+2,y+12,5,12);
  ctx.fillStyle='#aaa'; ctx.fillRect(x+3,y+11,3,2);
  ctx.fillStyle='#1a9a8a'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='#c8a84b'; ctx.fillRect(x+27,y+11,6,8);
  ctx.fillStyle='#daba5a'; ctx.fillRect(x+29,y+9,4,4); ctx.fillRect(x+31,y+14,4,4);
  if(level>=2){ctx.fillStyle='#eedd77';ctx.fillRect(x+25,y+8,4,4);ctx.fillRect(x+29,y+18,4,4);}
  ctx.fillStyle='#d4c090'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#c0392b'; ctx.fillRect(x+10,y+3,12,6); ctx.fillRect(x+8,y+5,4,3); ctx.fillRect(x+20,y+5,4,3);
  ctx.fillStyle='#1abc9c'; ctx.fillRect(x+12,y+11,2,2); ctx.fillRect(x+18,y+11,2,2);
  ctx.fillStyle='#c0392b'; ctx.fillRect(x+15,y+8,2,2); ctx.fillRect(x+14,y+9,4,1);
}

function drawGaaraShield(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  if (level===3) {
    ctx.fillStyle='#8B6914'; ctx.fillRect(x+4,y+10,24,16);
    ctx.fillStyle='#a07820'; ctx.fillRect(x+5,y+12,4,12); ctx.fillRect(x+23,y+12,4,12); ctx.fillRect(x+11,y+10,10,4);
  }
  if (level>=2) {
    // Animated sand ring
    const n=12;
    for (let i=0;i<n;i++) {
      const a=fc*0.05+i*(Math.PI*2/n);
      const r=18;
      const sx=cx+Math.cos(a)*r, sy=cy+Math.sin(a)*r;
      ctx.fillStyle=`rgba(200,168,75,${0.4+(Math.sin(fc*0.06+i)*0.3)})`;
      ctx.fillRect(sx-2,sy-2,4,4);
    }
  }
  ctx.fillStyle='#3a3a5a'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#1a9a8a'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#8B6914'; ctx.fillRect(x+1,y+11,7,13); ctx.fillStyle='#6b4f10'; ctx.fillRect(x+2,y+12,5,11);
  ctx.fillStyle='#aaa'; ctx.fillRect(x+3,y+11,3,2);
  ctx.fillStyle='#1a9a8a'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='#c8a84b'; ctx.fillRect(x+27,y+13,5,5);
  ctx.fillStyle='#daba5a'; ctx.fillRect(x+28,y+12,3,3);
  ctx.fillStyle='#d4c090'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#c0392b'; ctx.fillRect(x+10,y+3,12,6); ctx.fillRect(x+8,y+5,4,3); ctx.fillRect(x+20,y+5,4,3);
  ctx.fillStyle='#1abc9c'; ctx.fillRect(x+12,y+11,2,2); ctx.fillRect(x+18,y+11,2,2);
  ctx.fillStyle='#c0392b'; ctx.fillRect(x+15,y+8,2,2); ctx.fillRect(x+14,y+9,4,1);
  if(level===3){ctx.fillStyle='#2ecc71';ctx.fillRect(x+15,y+6,2,2);ctx.fillStyle='#aaffaa';ctx.fillRect(x+15,y+6,1,1);}
}

function drawWindScythe(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Wind arc effects
  for (let w=0;w<2+level;w++) {
    const a=fc*0.06+w*1.1;
    const wx=x-8+Math.cos(a)*12, wy=y+12+Math.sin(a*0.8)*8;
    ctx.fillStyle=`rgba(100,255,160,${0.3+w*0.1})`; ctx.fillRect(wx,wy,5,2);
  }
  ctx.fillStyle='rgba(46,204,113,0.12)'; ctx.fillRect(x,y,32,32);
  ctx.fillStyle='#2c2c3c'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#27ae60'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#c8a84b'; ctx.fillRect(x+9,y+15,14,3);
  ctx.fillStyle='#27ae60'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  const fanColor=level===3?'#8B6914':'#7f8c8d';
  ctx.fillStyle=fanColor; ctx.fillRect(x-4,y+8,8,16);
  ctx.fillStyle='#555'; ctx.fillRect(x-4,y+10,8,1); ctx.fillRect(x-4,y+14,8,1); ctx.fillRect(x-4,y+18,8,1);
  if(level>=2){ctx.fillStyle='rgba(100,255,160,0.5)';ctx.fillRect(x-14,y+4,6,3);ctx.fillRect(x-16,y+10,7,3);ctx.fillRect(x-14,y+16,6,3);}
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#c8a84b'; ctx.fillRect(x+10,y+3,12,5); ctx.fillRect(x+22,y+3,4,6); ctx.fillRect(x+22,y+10,3,4);
  ctx.fillStyle='#2ecc71'; ctx.fillRect(x+12,y+11,2,2); ctx.fillRect(x+18,y+11,2,2);
}

function drawPuppetMaster(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Animated puppet on strings — puppet bobs up/down
  const bob=Math.sin(fc*0.1)*3;
  const px2=x+26, py2=y+4+bob;
  ctx.fillStyle='#7f8c8d'; ctx.fillRect(px2,py2,8,10);
  ctx.fillStyle='#555'; ctx.fillRect(px2+1,py2+1,6,8);
  ctx.fillStyle='#e74c3c'; ctx.fillRect(px2+1,py2+2,2,2); ctx.fillRect(px2+5,py2+2,2,2);
  ctx.fillStyle='#666'; ctx.fillRect(px2-2,py2+2,2,5+Math.sin(fc*0.1+1)*2); ctx.fillRect(px2+8,py2+2,2,5+Math.sin(fc*0.1+2)*2);
  // String
  ctx.fillStyle='rgba(200,200,200,0.6)'; ctx.fillRect(px2+2,py2-6,1,6); ctx.fillRect(px2+5,py2-6,1,6);
  // String origin (Kankuro's hand)
  ctx.fillStyle='#888'; ctx.fillRect(x+30,y+10,4,4);
  if(level>=2){
    const bob2=Math.sin(fc*0.1+1)*3;
    const px3=x-4, py3=y+4+bob2;
    ctx.fillStyle='#8e44ad'; ctx.fillRect(px3,py3,8,10);
    ctx.fillStyle='#6c3483'; ctx.fillRect(px3+1,py3+1,6,8);
    ctx.fillStyle='#f39c12'; ctx.fillRect(px3+1,py3+2,2,2); ctx.fillRect(px3+5,py3+2,2,2);
    ctx.fillStyle='rgba(200,200,200,0.6)'; ctx.fillRect(px3+2,py3-6,1,6); ctx.fillRect(px3+5,py3-6,1,6);
    ctx.fillStyle='#888'; ctx.fillRect(x-2,y+10,4,4);
  }
  ctx.fillStyle='#2c3e50'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#1a252f'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#2c3e50'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#222'; ctx.fillRect(x+10,y+7,12,3); ctx.fillRect(x+10,y+13,3,3); ctx.fillRect(x+19,y+13,3,3);
  ctx.fillStyle='#aaa'; ctx.fillRect(x+10,y+3,12,5);
  ctx.fillStyle='#555'; ctx.fillRect(x+9,y+7,14,3); ctx.fillStyle='#888'; ctx.fillRect(x+13,y+7,6,3);
  ctx.fillStyle='#fff'; ctx.fillRect(x+12,y+11,2,2); ctx.fillRect(x+18,y+11,2,2);
}

function drawDesertMirage(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Wavy heat distortion lines
  for (let h=0;h<3+level;h++) {
    const hy=y+6+h*7+Math.sin(fc*0.08+h)*2;
    const alpha=0.15+h*0.05;
    ctx.fillStyle=`rgba(255,200,50,${alpha})`; ctx.fillRect(x-6,hy,44,2);
  }
  ctx.fillStyle=`rgba(255,200,50,${0.08+level*0.04})`; ctx.fillRect(x-2,y-2,36,36);
  ctx.fillStyle='rgba(255,180,30,0.2)'; ctx.fillRect(x,y,6,32); ctx.fillRect(x+26,y,6,32);
  ctx.fillStyle='#c8a84b'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#e67e22'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#d4904e'; ctx.fillRect(x+9,y+15,14,8);
  ctx.fillStyle='#e67e22'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='#ffdd44'; ctx.fillRect(x+27,y+12,6,6);
  ctx.fillStyle='#ffff88'; ctx.fillRect(x+28,y+13,4,4);
  ctx.fillStyle='#fff'; ctx.fillRect(x+29,y+14,2,2);
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#e67e22'; ctx.fillRect(x+10,y+13,12,4);
  ctx.fillStyle='#c8a84b'; ctx.fillRect(x+10,y+3,12,5);
  ctx.fillStyle=level>=2?'#f39c12':'#555'; ctx.fillRect(x+12,y+11,2,2); ctx.fillRect(x+18,y+11,2,2);
}

// ============================================================
// AKATSUKI TOWERS
// ============================================================

function drawItachi(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Level 3: Amaterasu black flames orbiting
  if (level===3) {
    for (let i=0;i<6;i++) {
      const [fx,fy]=_orbit(cx,cy,18,fc,0.04,i*(Math.PI/3));
      const flicker=(fc*0.5+i)%4;
      ctx.fillStyle=flicker<2?'#110000':'#220000';
      ctx.fillRect(fx-2,fy-2,5,5);
      ctx.fillStyle='rgba(150,0,0,0.5)'; ctx.fillRect(fx-1,fy-1,3,3);
    }
    ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.fillRect(x,y,32,32);
    ctx.fillStyle='#cc2200'; ctx.fillRect(x,y,2,32); ctx.fillRect(x+30,y,2,32);
  } else if (level===2) {
    ctx.fillStyle='rgba(200,0,0,0.12)'; ctx.fillRect(x,y,32,32);
    // Crow silhouette
    ctx.fillStyle='#111'; ctx.fillRect(x-4,y+8,10,5);
    ctx.fillStyle='#333'; ctx.fillRect(x-6,y+10,4,2); ctx.fillRect(x-5,y+12,3,3);
    ctx.fillStyle='#e74c3c'; ctx.fillRect(x-6,y+10,1,1);
  }
  ctx.fillStyle='#0d0d0d'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#111'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#1a1a1a'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='#e74c3c'; ctx.fillRect(x+8,y+16,4,4); ctx.fillRect(x+15,y+17,4,3); ctx.fillRect(x+22,y+16,3,4);
  ctx.fillStyle='#fff'; ctx.fillRect(x+8,y+15,4,1); ctx.fillRect(x+15,y+16,4,1); ctx.fillRect(x+22,y+15,3,1);
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#111'; ctx.fillRect(x+10,y+2,12,7); ctx.fillRect(x+8,y+4,4,4); ctx.fillRect(x+20,y+4,4,4); ctx.fillRect(x+22,y,3,6); ctx.fillRect(x+7,y+3,3,4);
  ctx.fillStyle='#cc2200'; ctx.fillRect(x+11,y+10,3,3); ctx.fillRect(x+18,y+10,3,3);
  ctx.fillStyle='#ff4422'; ctx.fillRect(x+12,y+10,1,1); ctx.fillRect(x+19,y+10,1,1);
  ctx.fillStyle='#111'; ctx.fillRect(x+12,y+11,1,1); ctx.fillRect(x+19,y+11,1,1);
  if(level===3){ctx.fillStyle='#ff0000';ctx.fillRect(x+11,y+9,3,1);ctx.fillRect(x+11,y+12,3,1);ctx.fillRect(x+18,y+9,3,1);ctx.fillRect(x+18,y+12,3,1);}
}

function drawDeidara(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Clay bird flying above (level 2+)
  if (level>=2) {
    const bx=cx-8+Math.cos(fc*0.04)*14, by=cy-22+Math.sin(fc*0.06)*4;
    ctx.fillStyle='#c8a84b'; ctx.fillRect(bx-6,by,12,6);
    ctx.fillStyle='#daba5a'; ctx.fillRect(bx-4,by-3,8,5);
    // Wings
    ctx.fillStyle='#c8a84b'; ctx.fillRect(bx-10,by+1,6,3); ctx.fillRect(bx+4,by+1,6,3);
    ctx.fillStyle='#111'; ctx.fillRect(bx-3,by-1,1,2); ctx.fillRect(bx+2,by-1,1,2);
    if(level===3){
      // Explosion flash on bird
      if((fc%30)<5){ctx.fillStyle='rgba(255,200,0,0.7)';ctx.fillRect(bx-8,by-5,16,14);}
    }
  }
  if(level>=2){ctx.fillStyle=`rgba(255,200,0,${0.08+level*0.04})`; ctx.fillRect(x,y,32,32);}
  ctx.fillStyle='#111'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#1a1a1a'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#222'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='#e74c3c'; ctx.fillRect(x+8,y+16,5,4); ctx.fillRect(x+18,y+17,4,3);
  ctx.fillStyle='#fff'; ctx.fillRect(x+8,y+15,5,1); ctx.fillRect(x+18,y+16,4,1);
  ctx.fillStyle='#c8a84b'; ctx.fillRect(x+26,y+12,7,7);
  ctx.fillStyle='#f1c40f'; ctx.fillRect(x+27,y+13,5,5);
  if(level>=2){ctx.fillStyle='#555';ctx.fillRect(x+30,y+12,1,4);ctx.fillRect(x+31,y+8,1,4);ctx.fillStyle='#ffaa00';ctx.fillRect(x+30,y+8,3,3);ctx.fillStyle='#fff';ctx.fillRect(x+31,y+9,1,1);}
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#f1c40f'; ctx.fillRect(x+9,y+2,14,7); ctx.fillRect(x+7,y+4,4,4); ctx.fillRect(x+21,y+7,4,8);
  ctx.fillStyle='#555'; ctx.fillRect(x+9,y+7,14,3); ctx.fillStyle='#888'; ctx.fillRect(x+13,y+7,6,3);
  ctx.fillStyle='#c0392b'; ctx.fillRect(x+14,y+7,4,1);
  ctx.fillStyle='#3498db'; ctx.fillRect(x+12,y+11,2,2);
  ctx.fillStyle='#e74c3c'; ctx.fillRect(x+18,y+11,2,2);
  ctx.fillStyle='#e74c3c'; ctx.fillRect(x+27,y+14,3,2); ctx.fillStyle='#333'; ctx.fillRect(x+28,y+14,1,1);
}

function drawKisame(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Water vortex at level 2+
  if (level>=2) {
    for (let r=0;r<3;r++) {
      const a=fc*0.07+r*(Math.PI*2/3);
      const rx=cx+Math.cos(a)*(10+r*4), ry=cy+10+Math.sin(a)*(4+r*2);
      ctx.fillStyle=`rgba(52,152,219,${0.2+r*0.1})`; ctx.fillRect(rx-2,ry-1,4,2);
    }
  }
  // Shark fin silhouette at level 3
  if (level===3) {
    ctx.fillStyle='#1a5a8a'; ctx.fillRect(cx-2,cy-30,4,16); ctx.fillRect(cx-4,cy-20,8,6);
  }
  ctx.fillStyle=`rgba(52,152,219,${0.08+level*0.04})`; ctx.fillRect(x,y,32,32);
  ctx.fillStyle='#111'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#1a1a1a'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#222'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='#e74c3c'; ctx.fillRect(x+8,y+15,4,4); ctx.fillRect(x+17,y+16,4,3); ctx.fillRect(x+22,y+15,3,4);
  ctx.fillStyle='#fff'; ctx.fillRect(x+8,y+14,4,1); ctx.fillRect(x+17,y+15,4,1); ctx.fillRect(x+22,y+14,3,1);
  ctx.fillStyle='#555'; ctx.fillRect(x-4,y+8,6,18); ctx.fillStyle='#888'; ctx.fillRect(x-3,y+9,4,16);
  ctx.fillStyle='#3498db'; ctx.fillRect(x-3,y+10,2,2); ctx.fillRect(x-1,y+13,2,2); ctx.fillRect(x-3,y+16,2,2); ctx.fillRect(x-1,y+19,2,2); ctx.fillRect(x-3,y+22,2,2);
  if(level===3){ctx.fillStyle='#5dade2';ctx.fillRect(x-3,y+8,4,3);}
  ctx.fillStyle='#2980b9'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#1a3a5a'; ctx.fillRect(x+9,y+2,14,7); ctx.fillRect(x+7,y+4,4,5); ctx.fillRect(x+21,y+4,4,5); ctx.fillRect(x+11,y,10,4);
  ctx.fillStyle='#fff'; ctx.fillRect(x+12,y+10,2,2); ctx.fillRect(x+18,y+10,2,2);
  ctx.fillStyle='#111'; ctx.fillRect(x+12,y+11,1,1); ctx.fillRect(x+18,y+11,1,1);
  ctx.fillStyle='#1a5a8a'; ctx.fillRect(x+10,y+12,2,3); ctx.fillRect(x+20,y+12,2,3);
  ctx.fillStyle='#555'; ctx.fillRect(x+9,y+7,14,3);
}

function drawKonan(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Paper butterflies orbiting
  const numB=level*2;
  for (let i=0;i<numB;i++) {
    const [bx,by]=_orbit(cx,cy,18,fc,0.06,i*(Math.PI*2/numB));
    const flutter=Math.sin(fc*0.3+i)*3;
    ctx.fillStyle='rgba(200,230,255,0.7)'; ctx.fillRect(bx-3,by-2+flutter,3,3); ctx.fillRect(bx,by-3+flutter,3,3);
    ctx.fillStyle='rgba(150,200,255,0.5)'; ctx.fillRect(bx-4,by,4,2); ctx.fillRect(bx,by,4,2);
  }
  ctx.fillStyle='#111'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#1a1a1a'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#222'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='#e74c3c'; ctx.fillRect(x+8,y+16,5,4); ctx.fillRect(x+18,y+16,4,3);
  ctx.fillStyle='#fff'; ctx.fillRect(x+8,y+15,5,1); ctx.fillRect(x+18,y+15,4,1);
  ctx.fillStyle='#aaddff'; ctx.fillRect(x+26,y+10,4,4); ctx.fillRect(x+28,y+8,2,8);
  ctx.fillStyle='#cceeFF'; ctx.fillRect(x+27,y+11,2,2);
  if(level>=2){ctx.fillStyle='#bbddff';ctx.fillRect(x+24,y+6,4,4);ctx.fillRect(x+30,y+12,4,4);}
  ctx.fillStyle='#2e86c1'; ctx.fillRect(x+9,y+2,14,7); ctx.fillRect(x+7,y+4,4,4); ctx.fillRect(x+21,y+4,4,4);
  ctx.fillStyle='#fff'; ctx.fillRect(x+15,y+2,4,4); ctx.fillStyle='#85c1e9'; ctx.fillRect(x+16,y+3,2,2);
  ctx.fillStyle='#d0b0b0'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#8e44ad'; ctx.fillRect(x+11,y+10,3,3); ctx.fillRect(x+18,y+10,3,3);
  ctx.fillStyle='#9b59b6'; ctx.fillRect(x+12,y+10,1,2); ctx.fillRect(x+11,y+11,3,1); ctx.fillRect(x+19,y+10,1,2); ctx.fillRect(x+18,y+11,3,1);
  ctx.fillStyle='#000'; ctx.fillRect(x+12,y+11,1,1); ctx.fillRect(x+19,y+11,1,1);
}

function drawPeinTower(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Gravity rings (level 2+)
  if (level>=2) {
    const numRings=level;
    for (let r=0;r<numRings;r++) {
      const ringR=12+r*6;
      const alpha=0.15+r*0.08;
      ctx.save();
      ctx.strokeStyle=`rgba(155,89,182,${alpha})`;
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(cx,cy,ringR,0,Math.PI*2);
      ctx.stroke();
      // Ring fragments rotating
      for (let f2=0;f2<4;f2++) {
        const a=fc*0.05*(r+1)+f2*(Math.PI/2);
        const rx=cx+Math.cos(a)*ringR, ry=cy+Math.sin(a)*ringR;
        ctx.fillStyle=`rgba(187,119,221,${alpha+0.2})`; ctx.fillRect(rx-2,ry-2,4,4);
      }
      ctx.restore();
    }
  }
  const pulse=0.12+level*0.07;
  ctx.fillStyle=`rgba(142,68,173,${pulse})`; ctx.fillRect(x-2,y-2,36,36);
  if(level===3){ctx.fillStyle='#2c1a3a';ctx.fillRect(x,y,3,32);ctx.fillRect(x+29,y,3,32);}
  ctx.fillStyle='#1e1e2a'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#282838'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#7b241c'; ctx.fillRect(x+7,y+14,3,10); ctx.fillRect(x+22,y+14,3,10);
  ctx.fillStyle='#1e1e2a'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='rgba(155,89,182,0.4)'; ctx.fillRect(x+26,y+10,8,8);
  ctx.fillStyle='#9b59b6'; ctx.fillRect(x+27,y+11,6,6);
  ctx.fillStyle='#bb77dd'; ctx.fillRect(x+28,y+12,4,4);
  ctx.fillStyle='#ffffff'; ctx.fillRect(x+29,y+13,2,2);
  ctx.fillStyle='#c8a4a0'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#4a5a6a'; ctx.fillRect(x+9,y+2,14,7); ctx.fillRect(x+7,y+4,4,5); ctx.fillRect(x+21,y+4,4,5); ctx.fillRect(x+11,y,10,4); ctx.fillRect(x+6,y+2,3,5);
  ctx.fillStyle='#8e44ad'; ctx.fillRect(x+11,y+10,4,4); ctx.fillRect(x+17,y+10,4,4);
  ctx.fillStyle='#9b59b6'; ctx.fillRect(x+12,y+10,2,4); ctx.fillRect(x+11,y+12,4,2); ctx.fillRect(x+18,y+10,2,4); ctx.fillRect(x+17,y+12,4,2);
  ctx.fillStyle='#000'; ctx.fillRect(x+12,y+11,2,2); ctx.fillRect(x+18,y+11,2,2);
  ctx.fillStyle='#e67e22'; ctx.fillRect(x+15,y+13,2,2); ctx.fillRect(x+8,y+11,2,2); ctx.fillRect(x+22,y+11,2,2);
}

// ============================================================
// KIRI TOWERS
// ============================================================

function drawMistNinja(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Mist particles rising
  for (let m=0;m<3+level;m++) {
    const mx2=x+4+m*7, my2=y+20-((fc+m*30)%32)*0.8;
    ctx.fillStyle=`rgba(26,188,156,${0.12+m*0.04})`; ctx.fillRect(mx2,my2,4,4);
  }
  ctx.fillStyle=`rgba(26,188,156,${0.08+level*0.04})`; ctx.fillRect(x-2,y-2,36,36);
  ctx.fillStyle='#0d4a4a'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  const bodyC=level===3?'#0d7a5a':'#1abc9c';
  ctx.fillStyle=bodyC; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#ecf0f1'; ctx.fillRect(x+7,y+18,18,2);
  ctx.fillStyle=bodyC; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='#888'; ctx.fillRect(x+27,y+12,2,8); ctx.fillStyle='#555'; ctx.fillRect(x+27,y+19,2,4); ctx.fillStyle='#666'; ctx.fillRect(x+25,y+22,6,2);
  if(level===3){ctx.fillStyle='#aaffff';ctx.fillRect(x+27,y+10,2,4);}
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#ecf0f1'; ctx.fillRect(x+10,y+12,12,4);
  ctx.fillStyle='#0e6655'; ctx.fillRect(x+10,y+3,12,6); ctx.fillRect(x+8,y+5,4,3); ctx.fillRect(x+20,y+5,4,3); ctx.fillRect(x+12,y+1,8,4);
  ctx.fillStyle='#1abc9c'; ctx.fillRect(x+9,y+7,14,3); ctx.fillStyle='#888'; ctx.fillRect(x+13,y+7,6,3);
  ctx.fillStyle=level===3?'#aaffee':'#fff'; ctx.fillRect(x+12,y+10,2,2); ctx.fillRect(x+18,y+10,2,2);
  ctx.fillStyle='#333'; ctx.fillRect(x+12,y+11,1,1); ctx.fillRect(x+18,y+11,1,1);
}

function drawHaku(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Ice mirror crystals orbiting (level 2+)
  if (level>=2) {
    const n=6*(level-1);
    for (let i=0;i<n;i++) {
      const r=16+Math.sin(fc*0.04+i)*2;
      const [ix,iy]=_orbit(cx,cy,r,fc,0.03,i*(Math.PI*2/n));
      ctx.fillStyle=`rgba(133,193,233,${0.5+(i%3)*0.15})`;
      ctx.fillRect(ix-1,iy-4,2,8); ctx.fillRect(ix-4,iy-1,8,2); // crystal cross
    }
  }
  ctx.fillStyle=`rgba(133,193,233,${0.1+level*0.06})`; ctx.fillRect(x,y,32,32);
  ctx.fillStyle='rgba(200,240,255,0.6)'; ctx.fillRect(x-4,y+4,3,6); ctx.fillRect(x+33,y+8,3,6);
  if(level>=2){ctx.fillRect(x-6,y+12,4,4);ctx.fillRect(x+34,y+16,4,4);}
  ctx.fillStyle='#2a4a5a'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#e8f4f8'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#85c1e9'; ctx.fillRect(x+9,y+15,14,4);
  ctx.fillStyle='#e8f4f8'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='#aaddff'; ctx.fillRect(x+27,y+10,2,10); ctx.fillRect(x+30,y+12,2,8);
  ctx.fillStyle='#ddeeff'; ctx.fillRect(x+27,y+10,1,1); ctx.fillRect(x+30,y+12,1,1);
  ctx.fillStyle='#f0e8e0'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#111'; ctx.fillRect(x+9,y+2,14,8); ctx.fillRect(x+7,y+4,4,8); ctx.fillRect(x+21,y+4,4,8); ctx.fillRect(x+6,y+10,3,6); ctx.fillRect(x+23,y+10,3,6);
  if(level>=2){ctx.fillStyle='rgba(173,216,230,0.4)';ctx.fillRect(x+10,y+7,12,9);ctx.fillStyle='#aaddff';ctx.fillRect(x+10,y+9,12,1);ctx.fillRect(x+10,y+12,12,1);}
  ctx.fillStyle=level>=2?'#85c1e9':'#555'; ctx.fillRect(x+12,y+11,2,2); ctx.fillRect(x+18,y+11,2,2);
  if(level===3){ctx.fillStyle='#fff';ctx.fillRect(x+12,y+11,1,1);ctx.fillRect(x+18,y+11,1,1);}
}

function drawZabuza(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Mist spreading at feet
  for (let m=0;m<3;m++) {
    const mx2=x+2+m*10+Math.sin(fc*0.04+m)*4;
    const my2=y+28;
    ctx.fillStyle=`rgba(150,220,220,${0.08+m*0.03})`; ctx.fillRect(mx2,my2,8,4);
  }
  if(level===3){ctx.fillStyle='rgba(0,180,180,0.15)';ctx.fillRect(x-2,y-2,36,36);}
  ctx.fillStyle='#1a2a2a'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#1a2a2a'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#2c3e50'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  // Kubikiribocho (huge cleaver)
  ctx.fillStyle='#7f8c8d'; ctx.fillRect(x-6,y+6,8,22);
  ctx.fillStyle='#95a5a6'; ctx.fillRect(x-5,y+7,6,20);
  ctx.fillStyle='#bdc3c7'; ctx.fillRect(x-6,y+6,2,22);
  ctx.fillStyle='#2c3e50'; ctx.fillRect(x-4,y+14,4,5);
  if(level>=2){
    ctx.fillStyle=level===3?'#ff2200':'#1abc9c';
    ctx.fillRect(x-6,y+6,2,4);
    // Sword glow at level 3
    if(level===3){const glow=(fc%8)<4;ctx.fillStyle=glow?'rgba(255,50,0,0.4)':'rgba(255,80,0,0.2)';ctx.fillRect(x-8,y+4,12,26);}
  }
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#ecf0f1'; ctx.fillRect(x+10,y+12,12,4);
  ctx.fillStyle='#1a1a2a'; ctx.fillRect(x+9,y+2,14,7); ctx.fillRect(x+7,y+5,4,5); ctx.fillRect(x+21,y+5,4,5);
  ctx.fillStyle='#ecf0f1'; ctx.fillRect(x+9,y+7,14,3); ctx.fillStyle='#888'; ctx.fillRect(x+13,y+7,6,3);
  ctx.fillStyle=level===3?'#1abc9c':'#fff'; ctx.fillRect(x+12,y+10,2,2); ctx.fillRect(x+18,y+10,2,2);
  ctx.fillStyle='#111'; ctx.fillRect(x+12,y+11,1,1); ctx.fillRect(x+18,y+11,1,1);
}

function drawSuigetsu(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Water ripple rings expanding from feet
  const rippleR=(fc*1.5)%20;
  ctx.save();
  ctx.strokeStyle=`rgba(100,180,255,${0.3-rippleR/20*0.3})`;
  ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(cx,cy+12,4+rippleR,0,Math.PI*2); ctx.stroke();
  ctx.restore();
  const waterAlpha=0.3+level*0.1;
  ctx.fillStyle=`rgba(52,136,219,${waterAlpha})`; ctx.fillRect(x,y,32,32);
  ctx.fillStyle='rgba(100,180,255,0.5)'; ctx.fillRect(x+4,y+28,2,4); ctx.fillRect(x+12,y+30,2,3); ctx.fillRect(x+22,y+29,2,4);
  ctx.fillStyle='#1a3a5a'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  ctx.fillStyle='#2980b9'; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='rgba(100,180,255,0.4)'; ctx.fillRect(x+7,y+17,18,2); ctx.fillRect(x+7,y+21,18,2);
  ctx.fillStyle='#2980b9'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='#5dade2'; ctx.fillRect(x+26,y+10,4,16);
  ctx.fillStyle='#85c1e9'; ctx.fillRect(x+27,y+9,2,18);
  ctx.fillStyle='#aed6f1'; ctx.fillRect(x+27,y+9,1,1);
  ctx.fillStyle='#b3d4e8'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#ecf0f1'; ctx.fillRect(x+9,y+2,14,7); ctx.fillRect(x+7,y+4,4,5); ctx.fillRect(x+21,y+4,4,5);
  ctx.fillStyle='#bdc3c7'; ctx.fillRect(x+9,y+3,14,3);
  ctx.fillStyle=level>=2?'#5dade2':'#2980b9'; ctx.fillRect(x+12,y+10,2,2); ctx.fillRect(x+18,y+10,2,2);
  ctx.fillStyle='#000'; ctx.fillRect(x+12,y+11,1,1); ctx.fillRect(x+18,y+11,1,1);
  ctx.fillStyle='#ecf0f1'; ctx.fillRect(x+12,y+14,2,2); ctx.fillRect(x+16,y+14,2,2); ctx.fillRect(x+20,y+14,2,2);
}

function drawSevenSwords(ctx, level, cx, cy) {
  const x=cx-16, y=cy-16;
  const fc=GS.frameCount||0;
  // Orbiting swords (level 2+)
  if (level>=2) {
    const n=2+(level===3?5:2);
    for (let i=0;i<n;i++) {
      const a=fc*0.04+i*(Math.PI*2/n);
      const sx=cx+Math.cos(a)*20, sy=cy+Math.sin(a)*20;
      const angle=a+Math.PI/2;
      ctx.save(); ctx.translate(sx,sy); ctx.rotate(angle);
      ctx.fillStyle='#bdc3c7'; ctx.fillRect(-1,-8,2,14);
      ctx.fillStyle='#1abc9c'; ctx.fillRect(-1,-8,2,3); // blade tip
      ctx.fillStyle='#555'; ctx.fillRect(-3,4,6,2); // guard
      ctx.restore();
    }
  }
  ctx.fillStyle=`rgba(26,188,156,${0.08+level*0.05})`; ctx.fillRect(x,y,32,32);
  ctx.fillStyle='#2c3e50'; ctx.fillRect(x+9,y+22,5,8); ctx.fillRect(x+18,y+22,5,8);
  const armorC=level===3?'#7f8c8d':'#5d6d7e';
  ctx.fillStyle=armorC; ctx.fillRect(x+7,y+14,18,10);
  ctx.fillStyle='#4a5568'; ctx.fillRect(x+2,y+15,5,4); ctx.fillRect(x+25,y+15,5,4);
  ctx.fillStyle='#1abc9c'; ctx.fillRect(x+9,y+15,4,8); ctx.fillRect(x+19,y+15,4,8);
  const swordColors=['#bdc3c7','#aed6f1','#a9cce3'];
  const numSwords=Math.min(1+level,3);
  const swordOffsets=[[-2,0],[6,-4],[-10,-2]];
  for (let i=0;i<numSwords;i++) {
    const [so,sv]=swordOffsets[i];
    ctx.fillStyle=swordColors[i]; ctx.fillRect(x+26+so,y+8+sv,3,16);
    ctx.fillStyle='#555'; ctx.fillRect(x+26+so,y+20+sv,3,4);
    ctx.fillStyle='#888'; ctx.fillRect(x+24+so,y+22+sv,7,2);
  }
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x+10,y+7,12,9);
  ctx.fillStyle='#1a1a2a'; ctx.fillRect(x+9,y+2,14,7); ctx.fillRect(x+7,y+4,4,5); ctx.fillRect(x+21,y+4,4,5); ctx.fillRect(x+14,y,4,4);
  ctx.fillStyle='#1abc9c'; ctx.fillRect(x+9,y+7,14,3); ctx.fillStyle='#888'; ctx.fillRect(x+13,y+7,6,3);
  ctx.fillStyle='#c0392b'; ctx.fillRect(x+18,y+9,1,5);
  ctx.fillStyle=level>=2?'#1abc9c':'#666'; ctx.fillRect(x+12,y+11,2,2); ctx.fillRect(x+18,y+11,2,2);
}

// ============================================================
// ENEMY DRAWING  –  drawEnemy(ctx, e, frameCount)
// ============================================================
function drawEnemy(ctx, e, fc) {
  // Hidden (Zetsu underground): show subtle ground ripple only
  if (e.hidden) {
    const ripple=(fc*1.2)%16;
    ctx.save(); ctx.globalAlpha=0.35;
    ctx.strokeStyle='#2ecc71'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.arc(Math.round(e.x),Math.round(e.y)+e.size/4,e.size/2+ripple,0,Math.PI*2); ctx.stroke();
    ctx.restore();
    // Still draw HP bar
    const s=e.size, bw=s+6, bx=Math.round(e.x)-bw/2, by=Math.round(e.y)-s/2-9;
    ctx.fillStyle='#300'; ctx.fillRect(bx,by,bw,4);
    const pct=e.hp/e.maxHp;
    ctx.fillStyle=pct>0.5?'#2ecc71':pct>0.25?'#f39c12':'#e74c3c';
    ctx.fillRect(bx,by,Math.round(bw*pct),4);
    return;
  }
  // Slow tint
  if (e.slowTimer>0) {
    ctx.save(); ctx.globalAlpha=Math.min(0.45,e.slowTimer/60*0.45);
    ctx.fillStyle='#00ffff';
    const s=e.size; ctx.fillRect(Math.round(e.x)-s/2-2,Math.round(e.y)-s/2-2,s+4,s+4);
    ctx.restore();
  }
  // Kaguya aura
  if (e.kaguya) {
    const pulse=Math.sin(fc*0.07)*0.12+0.18;
    ctx.fillStyle=`rgba(245,238,248,${pulse})`; ctx.fillRect(Math.round(e.x)-e.size,Math.round(e.y)-e.size,e.size*2,e.size*2);
  }
  switch(e.type) {
    case 'sound_ninja': _drawSoundNinja(ctx,e,fc); break;
    case 'mist_nin':    _drawMistNin(ctx,e,fc);    break;
    case 'akatsuki':    _drawAkatsuki(ctx,e,fc);   break;
    case 'pain':        _drawPain(ctx,e,fc);        break;
    case 'iwa_nin':     _drawIwaNin(ctx,e,fc);     break;
    case 'kumo_nin':    _drawKumoNin(ctx,e,fc);    break;
    case 'zetsu':       _drawZetsu(ctx,e,fc);      break;
    case 'kaguya':      _drawKaguya(ctx,e,fc);     break;
  }
  // HP bar
  const s=e.size, bw=s+6, bx=Math.round(e.x)-bw/2, by=Math.round(e.y)-s/2-9;
  ctx.fillStyle='#300'; ctx.fillRect(bx,by,bw,4);
  const pct=e.hp/e.maxHp;
  ctx.fillStyle=pct>0.5?'#2ecc71':pct>0.25?'#f39c12':'#e74c3c';
  ctx.fillRect(bx,by,Math.round(bw*pct),4);
  if(e.slowTimer>0){ctx.fillStyle='#00aaaa';ctx.fillRect(bx,by+5,Math.round(bw*(e.slowTimer/(e.slowDuration||90))),2);}
  // Regen indicator (green line below HP bar)
  if(e.regen>0 && e.hp<e.maxHp){ctx.fillStyle='#2ecc71';ctx.fillRect(bx+Math.round(bw*pct)-2,by-2,2,6);}
}

function _drawSoundNinja(ctx,e,fc) {
  const x=Math.round(e.x),y=Math.round(e.y),s=e.size;
  const leg=Math.floor(fc/8)%2;
  ctx.fillStyle='#6c3483'; ctx.fillRect(x-4,y+s/2-2+(leg?3:0),3,5); ctx.fillRect(x+1,y+s/2-2+(leg?0:3),3,5);
  ctx.fillStyle=e.color; ctx.fillRect(x-s/2,y-s/2,s,s);
  ctx.fillStyle=e.darkColor; ctx.fillRect(x-s/2,y-s/2,s,3);
  ctx.fillStyle='#c39bd3'; ctx.fillRect(x-s/2-4,y-3,3,6); ctx.fillRect(x+s/2+1,y-3,3,6);
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x-4,y-3,8,7);
  ctx.fillStyle='#fff'; ctx.fillRect(x-3,y-2,2,2); ctx.fillRect(x+1,y-2,2,2);
  ctx.fillStyle='#333'; ctx.fillRect(x-3,y-2,1,1); ctx.fillRect(x+1,y-2,1,1);
}

function _drawMistNin(ctx,e,fc) {
  const x=Math.round(e.x),y=Math.round(e.y),s=e.size;
  const leg=Math.floor(fc/5)%2;
  ctx.fillStyle='#17a589'; ctx.fillRect(x-3,y+s/2-2+(leg?3:0),2,5); ctx.fillRect(x+1,y+s/2-2+(leg?0:3),2,5);
  ctx.fillStyle=e.color; ctx.fillRect(x-s/2,y-s/2,s,s);
  ctx.fillStyle='#ecf0f1'; ctx.fillRect(x-s/2,y-2,s,2); ctx.fillRect(x-s/2,y+2,s,2);
  ctx.fillStyle='#2c3e50'; ctx.fillRect(x-4,y-s/2+1,3,3); ctx.fillRect(x+1,y-s/2+1,3,3);
  ctx.fillStyle='#fff'; ctx.fillRect(x-4,y-s/2+1,2,2); ctx.fillRect(x+1,y-s/2+1,2,2);
  ctx.fillStyle='rgba(26,188,156,0.25)'; ctx.fillRect(x-s/2-8,y-2,8,4);
}

function _drawAkatsuki(ctx,e,fc) {
  const x=Math.round(e.x),y=Math.round(e.y),s=e.size;
  const leg=Math.floor(fc/10)%2;
  ctx.fillStyle='#1a1a1a'; ctx.fillRect(x-4,y+s/2-1+(leg?3:0),4,6); ctx.fillRect(x+1,y+s/2-1+(leg?0:3),4,6);
  ctx.fillStyle='#1c1c1c'; ctx.fillRect(x-s/2,y-s/4,s,s*3/4+2);
  ctx.fillStyle='#242424'; ctx.fillRect(x-s/2+2,y-s/2,s-4,s*3/4);
  ctx.fillStyle='#e74c3c'; ctx.fillRect(x-5,y+1,4,2); ctx.fillRect(x-6,y+2,6,2); ctx.fillRect(x+1,y+1,4,2); ctx.fillRect(x,y+2,5,2); ctx.fillRect(x-3,y+6,4,2); ctx.fillRect(x-4,y+7,6,2);
  ctx.fillStyle='#fff'; ctx.fillRect(x-5,y,4,1); ctx.fillRect(x+1,y,4,1); ctx.fillRect(x-3,y+5,4,1);
  ctx.fillStyle='#111'; ctx.fillRect(x-9,y-s/2,18,3); ctx.fillRect(x-6,y-s/2-5,12,6);
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x-5,y-s/2+3,10,8);
  ctx.fillStyle=e.eyeColor; ctx.fillRect(x-4,y-s/2+5,3,3); ctx.fillRect(x+1,y-s/2+5,3,3);
  ctx.fillStyle='#111'; ctx.fillRect(x-3,y-s/2+6,1,1); ctx.fillRect(x+2,y-s/2+6,1,1);
}

function _drawPain(ctx,e,fc) {
  const x=Math.round(e.x),y=Math.round(e.y),s=e.size;
  const leg=Math.floor(fc/12)%2;
  ctx.fillStyle='#2c2c3c'; ctx.fillRect(x-5,y+s/2-2+(leg?4:0),4,7); ctx.fillRect(x+2,y+s/2-2+(leg?0:4),4,7);
  ctx.fillStyle='#1e1e2a'; ctx.fillRect(x-s/2,y-s/4,s,s*3/4+4);
  ctx.fillStyle='#282838'; ctx.fillRect(x-s/2+2,y-s/2+2,s-4,s/2+4);
  ctx.fillStyle='#7b241c'; ctx.fillRect(x-s/2,y-s/4,3,s*3/4); ctx.fillRect(x+s/2-3,y-s/4,3,s*3/4);
  ctx.fillStyle='#c8a4a0'; ctx.fillRect(x-7,y-s/2+2,14,11);
  ctx.fillStyle='#4a5a6a'; ctx.fillRect(x-9,y-s/2-2,18,6); ctx.fillRect(x-11,y-s/2,5,4); ctx.fillRect(x+6,y-s/2,5,4); ctx.fillRect(x-4,y-s/2-5,8,5);
  const ey=y-s/2+6;
  ctx.fillStyle='#8e44ad'; ctx.fillRect(x-7,ey,5,5); ctx.fillRect(x+2,ey,5,5);
  ctx.fillStyle='#9b59b6'; ctx.fillRect(x-6,ey+1,3,3); ctx.fillRect(x+3,ey+1,3,3);
  ctx.fillStyle='#000'; ctx.fillRect(x-5,ey+2,1,1); ctx.fillRect(x+4,ey+2,1,1);
  ctx.fillStyle='#e67e22'; ctx.fillRect(x-1,ey+5,2,2); ctx.fillRect(x-9,ey+2,2,2); ctx.fillRect(x+7,ey+2,2,2); ctx.fillRect(x-5,ey+4,2,2); ctx.fillRect(x+3,ey+4,2,2);
  const pulse=Math.sin(fc*0.07)*0.1+0.1;
  ctx.fillStyle=`rgba(142,68,173,${pulse})`; ctx.fillRect(x-s/2-3,y-s/2-3,s+6,s+6);
}

// ============================================================
// NEW ENEMY DRAW FUNCTIONS
// ============================================================

function _drawIwaNin(ctx, e, fc) {
  const x=Math.round(e.x), y=Math.round(e.y), s=e.size;
  const leg=Math.floor(fc/9)%2;
  // Legs
  ctx.fillStyle='#5d4037'; ctx.fillRect(x-5,y+s/2-2+(leg?3:0),4,6); ctx.fillRect(x+2,y+s/2-2+(leg?0:3),4,6);
  // Stone armor body — layered brown/grey plates
  ctx.fillStyle='#8d6e63'; ctx.fillRect(x-s/2,y-s/4,s,s*3/4+2);
  // Rock plate overlays
  ctx.fillStyle='#6d4c41'; ctx.fillRect(x-s/2,y-s/4,4,s*3/4); ctx.fillRect(x+s/2-4,y-s/4,4,s*3/4);
  ctx.fillStyle='#a1887f'; ctx.fillRect(x-s/2+2,y-s/4,s-4,3); ctx.fillRect(x-s/2+2,y-s/4+8,s-4,3);
  // Boulder shoulder pads
  ctx.fillStyle='#795548'; ctx.fillRect(x-s/2-4,y-s/2,8,8); ctx.fillRect(x+s/2-4,y-s/2,8,8);
  ctx.fillStyle='#a1887f'; ctx.fillRect(x-s/2-3,y-s/2+1,4,3); ctx.fillRect(x+s/2-1,y-s/2+1,4,3);
  // Face
  ctx.fillStyle='#d7a98a'; ctx.fillRect(x-5,y-s/2+2,10,9);
  // Rock headband
  ctx.fillStyle='#5d4037'; ctx.fillRect(x-6,y-s/2,12,3);
  ctx.fillStyle='#888'; ctx.fillRect(x-3,y-s/2,6,3); // metal plate
  // Yellow eyes (glowing)
  ctx.fillStyle=e.eyeColor; ctx.fillRect(x-4,y-s/2+4,3,3); ctx.fillRect(x+1,y-s/2+4,3,3);
  ctx.fillStyle='#111'; ctx.fillRect(x-3,y-s/2+5,1,1); ctx.fillRect(x+2,y-s/2+5,1,1);
  // Regen glow if healing
  if (e.regen>0 && e.hp<e.maxHp) {
    const gPulse=Math.sin(fc*0.15)*0.15+0.1;
    ctx.fillStyle=`rgba(46,204,113,${gPulse})`; ctx.fillRect(x-s/2-2,y-s/2-2,s+4,s+4);
  }
}

function _drawKumoNin(ctx, e, fc) {
  const x=Math.round(e.x), y=Math.round(e.y), s=e.size;
  const leg=Math.floor(fc/3)%2; // super fast legs
  // Lightning aura (flicker)
  const spark=(fc%4)<2;
  if (spark) {
    ctx.fillStyle='rgba(241,196,15,0.5)'; ctx.fillRect(x-s/2-3,y-s/2-3,s+6,s+6);
    // Lightning bolts
    ctx.fillStyle='#fff';
    ctx.fillRect(x-s/2-5,y-2,4,2); ctx.fillRect(x+s/2+1,y-2,4,2);
    ctx.fillRect(x-s/2-4,y,3,2); ctx.fillRect(x+s/2+2,y+2,3,2);
  }
  // Motion blur
  ctx.fillStyle='rgba(241,196,15,0.15)'; ctx.fillRect(x-s/2-12,y-4,12,8);
  // Fast legs
  ctx.fillStyle='#1a252f'; ctx.fillRect(x-3,y+s/2-2+(leg?3:0),3,5); ctx.fillRect(x+1,y+s/2-2+(leg?0:3),3,5);
  // Yellow/white body
  ctx.fillStyle=e.color; ctx.fillRect(x-s/2,y-s/2,s,s);
  // White vest
  ctx.fillStyle='#fff'; ctx.fillRect(x-s/2+1,y-s/2+1,s-2,s/2);
  // Kumogakure headband stripe
  ctx.fillStyle='#1a252f'; ctx.fillRect(x-s/2,y-s/2,s,3);
  ctx.fillStyle='#aaa'; ctx.fillRect(x-3,y-s/2,6,3);
  // Face
  ctx.fillStyle='#e8c87a'; ctx.fillRect(x-4,y-s/2+3,8,7);
  ctx.fillStyle=e.eyeColor; ctx.fillRect(x-3,y-s/2+5,2,2); ctx.fillRect(x+1,y-s/2+5,2,2);
  ctx.fillStyle='#444'; ctx.fillRect(x-2,y-s/2+6,1,1); ctx.fillRect(x+2,y-s/2+6,1,1);
  // Electric sparks from hands
  ctx.fillStyle='#f1c40f'; ctx.fillRect(x-s/2-3,y+1,4,2); ctx.fillRect(x+s/2-1,y-1,4,2);
  ctx.fillStyle='#fff'; ctx.fillRect(x-s/2-2,y+1,1,1); ctx.fillRect(x+s/2,y-1,1,1);
}

function _drawZetsu(ctx, e, fc) {
  const x=Math.round(e.x), y=Math.round(e.y), s=e.size;
  const leg=Math.floor(fc/8)%2;
  // Half-visible when about to hide
  const approaching=e.hideCycle>=440&&e.hideCycle<480;
  if (approaching) { ctx.save(); ctx.globalAlpha=1-(e.hideCycle-440)/40; }
  // Legs (plant-like, dark)
  ctx.fillStyle='#2d5a27'; ctx.fillRect(x-4,y+s/2-2+(leg?3:0),3,6); ctx.fillRect(x+1,y+s/2-2+(leg?0:3),3,6);
  // Split body: left white, right black
  ctx.fillStyle=e.color; ctx.fillRect(x-s/2,y-s/2,s/2,s); // white half
  ctx.fillStyle='#1a1a1a'; ctx.fillRect(x,y-s/2,s/2,s);   // black half
  // White/dark split divider
  ctx.fillStyle='#777'; ctx.fillRect(x-1,y-s/2,2,s);
  // Plant tendrils
  ctx.fillStyle='#2d5a27';
  ctx.fillRect(x-s/2-4,y-s/4,4,3); ctx.fillRect(x-s/2-6,y-s/4+4,3,3);
  ctx.fillRect(x+s/2,y-s/4,4,3);   ctx.fillRect(x+s/2+2,y-s/4+4,3,3);
  // Face (split)
  ctx.fillStyle='#d4c090'; ctx.fillRect(x-5,y-s/2+2,5,8); // white side face
  ctx.fillStyle='#555'; ctx.fillRect(x,y-s/2+2,5,8);       // dark side face
  // White eye (left)
  ctx.fillStyle='#2ecc71'; ctx.fillRect(x-4,y-s/2+5,3,3);
  ctx.fillStyle='#111'; ctx.fillRect(x-3,y-s/2+6,1,1);
  // Dark eye (right)
  ctx.fillStyle='#2ecc71'; ctx.fillRect(x+1,y-s/2+5,3,3);
  ctx.fillStyle='#000'; ctx.fillRect(x+2,y-s/2+6,1,1);
  if (approaching) ctx.restore();
}

function _drawKaguya(ctx, e, fc) {
  const x=Math.round(e.x), y=Math.round(e.y), s=e.size;
  const leg=Math.floor(fc/15)%2;
  // Celestial aura — white/lavender
  const aura=Math.sin(fc*0.05)*0.08+0.18;
  ctx.fillStyle=`rgba(245,238,248,${aura})`; ctx.fillRect(x-s,y-s,s*2,s*2);
  // Bone spikes background
  ctx.fillStyle='#d7bde2';
  ctx.fillRect(x-s/2-6,y-s/2-6,4,12); ctx.fillRect(x+s/2+2,y-s/2-6,4,12);
  ctx.fillRect(x-s/4,y-s-6,4,8); ctx.fillRect(x+s/4-4,y-s-4,4,8);
  // Legs (elegant robe)
  ctx.fillStyle='#f5eef8'; ctx.fillRect(x-6,y+s/2-2+(leg?4:0),5,8); ctx.fillRect(x+2,y+s/2-2+(leg?0:4),5,8);
  // White robe
  ctx.fillStyle='#f5eef8'; ctx.fillRect(x-s/2,y-s/4,s,s*3/4+4);
  // Robe details/trim
  ctx.fillStyle='#d7bde2'; ctx.fillRect(x-s/2,y-s/4,3,s*3/4); ctx.fillRect(x+s/2-3,y-s/4,3,s*3/4);
  ctx.fillStyle='#bb8fce'; ctx.fillRect(x-s/4,y-s/4,s/2,3);
  // Horn
  ctx.fillStyle='#e8d5f0'; ctx.fillRect(x-2,y-s/2-8,4,10);
  ctx.fillStyle='#d7bde2'; ctx.fillRect(x-1,y-s/2-10,2,4);
  // Long white-pink hair
  ctx.fillStyle='#e8d5f0'; ctx.fillRect(x-s/2-4,y-s/2-2,s+8,6);
  ctx.fillStyle='#f5eef8'; ctx.fillRect(x-s/2-2,y-s/2+2,s+4,4);
  // Face (pale, powerful)
  ctx.fillStyle='#f0e6f0'; ctx.fillRect(x-8,y-s/2+4,16,12);
  // Third eye (Rinne Sharingan) in forehead
  const ey3=y-s/2+4;
  ctx.fillStyle='#8e44ad'; ctx.fillRect(x-3,ey3,6,6);
  ctx.fillStyle='#9b59b6'; ctx.fillRect(x-2,ey3+1,4,4);
  ctx.fillStyle='#c0392b'; ctx.fillRect(x-1,ey3+2,2,2); // pupil
  // Regular eyes
  ctx.fillStyle=e.eyeColor; ctx.fillRect(x-7,y-s/2+9,4,4); ctx.fillRect(x+3,y-s/2+9,4,4);
  ctx.fillStyle='#8e44ad'; ctx.fillRect(x-6,y-s/2+10,2,2); ctx.fillRect(x+4,y-s/2+10,2,2);
  ctx.fillStyle='#111'; ctx.fillRect(x-5,y-s/2+11,1,1); ctx.fillRect(x+5,y-s/2+11,1,1);
  // Power aura expansion rings
  const ringR=(fc*0.6)%20;
  ctx.save();
  ctx.strokeStyle=`rgba(200,150,255,${0.4-ringR/20*0.4})`; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(x,y,s/2+ringR,0,Math.PI*2); ctx.stroke();
  ctx.restore();
}

// ============================================================
// PROJECTILE DRAWING
// ============================================================
function drawProjectile(ctx, p) {
  const x=Math.round(p.x), y=Math.round(p.y);
  const size = p.type==='sand_spray'||p.type==='gaara_shield'||p.type==='desert_mirage' ? 6 :
               p.type==='sharingan'||p.type==='itachi_tower' ? 3 :
               p.type==='kumo_nin' ? 5 : 4;
  ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.fillRect(x-size/2-1,y-size/2-1,size+2,size+2);
  ctx.fillStyle=p.color; ctx.fillRect(x-size/2,y-size/2,size,size);
  ctx.fillStyle='#fff'; ctx.fillRect(x-1,y-1,2,2);
}

// ============================================================
// PARTICLE DRAWING
// ============================================================
function drawParticle(ctx, p) {
  const alpha=p.life/p.maxLife;
  if (p.ring) {
    ctx.save(); ctx.globalAlpha=alpha*0.6;
    ctx.strokeStyle=p.color; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.radius,0,Math.PI*2); ctx.stroke();
    ctx.restore();
  } else {
    ctx.globalAlpha=alpha;
    ctx.fillStyle=p.color;
    ctx.fillRect(Math.round(p.x),Math.round(p.y),Math.ceil(p.size),Math.ceil(p.size));
    ctx.globalAlpha=1;
  }
}

function drawMenuParticle(ctx, p) {
  ctx.globalAlpha=p.alpha; ctx.fillStyle=p.color;
  ctx.fillRect(Math.round(p.x),Math.round(p.y),p.size,p.size);
  ctx.globalAlpha=1;
}

function drawLeafSymbol(ctx, cx, cy, size, color, alpha) {
  ctx.save(); ctx.globalAlpha=alpha; ctx.strokeStyle=color; ctx.lineWidth=size*0.06;
  ctx.beginPath(); ctx.arc(cx,cy,size,0,Math.PI*2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx,cy,size*0.55,Math.PI*0.2,Math.PI*1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx-size*0.1,cy+size*0.05,size*0.3,Math.PI*1.5,Math.PI*0.8); ctx.stroke();
  ctx.restore();
}
