// The vale's geography: where every landmark, road, house and neighbour stands,
// and how each structure is drawn. Terrain paints the ground under these points;
// the world collides with them; the renderer sorts them by their base line.

export const LANDMARKS = {
  lighthouse: { x: 600, y: 540, name: 'Gullwatch Lighthouse', icon: 'lighthouse' },
  village: { x: 1780, y: 1300, name: 'Emberwick Village', icon: 'house' },
  windmill: { x: 2130, y: 1020, name: 'Wheatwind Mill', icon: 'mill' },
  shrine: { x: 1980, y: 340, name: 'The Moonshrine', icon: 'shrine' },
  frostpeak: { x: 3240, y: 500, name: 'Frostpeak', icon: 'mountain' },
  camp: { x: 2930, y: 860, name: 'Hermit Camp', icon: 'tent' },
  lake: { x: 1150, y: 1970, name: 'Mirror Lake', icon: 'lake' },
  dock: { x: 1180, y: 1745, name: 'Mirror Lake Dock', icon: 'dock' },
  oasis: { x: 3320, y: 2090, name: 'Suncup Oasis', icon: 'palm' },
  ruins: { x: 3580, y: 1880, name: 'Sunken Ruins', icon: 'ruins' },
  meadow: { x: 1260, y: 1040, name: 'Sunmeadow', icon: 'flower' },
};

/** Dirt roads as polylines of [x, y] points; every landmark is reachable on foot. */
export const ROADS = [
  // Emberwick to Gullwatch Lighthouse, across Sunmeadow.
  [[1780, 1300], [1520, 1190], [1240, 1030], [960, 865], [745, 705], [625, 605]],
  // Emberwick north to the Moonshrine, over the stream bridge.
  [[1780, 1300], [1792, 1085], [1752, 905], [1862, 645], [1942, 472], [1980, 385]],
  // Emberwick east to the hermit camp below Frostpeak.
  [[1780, 1300], [2145, 1152], [2495, 1022], [2748, 922], [2922, 868]],
  // The camp trail climbing Frostpeak's shoulder.
  [[2922, 868], [3048, 722], [3148, 602], [3205, 545]],
  // Emberwick south-west to Mirror Lake dock.
  [[1780, 1300], [1622, 1478], [1422, 1618], [1242, 1708], [1185, 1740]],
  // Emberwick south-east across the dunes to Suncup Oasis.
  [[1780, 1300], [2148, 1422], [2518, 1582], [2878, 1802], [3148, 1978], [3312, 2068]],
  // Oasis to the Sunken Ruins.
  [[3312, 2068], [3448, 1982], [3572, 1902]],
];

/** The stream that runs from the Moonshrine forest down to Mirror Lake. */
export const STREAM = [[1986, 438], [1872, 648], [1752, 905], [1622, 1132], [1462, 1402], [1332, 1662], [1268, 1792]];
export const BRIDGE = { x: 1752, y: 905, angle: -0.32 };

/** Village houses: position, size, roof colour. The inn is the tall one. */
export const HOUSES = [
  { x: 1562, y: 1138, w: 148, h: 112, roof: '#b5503c', wall: '#f3e2c2', inn: false },
  { x: 1786, y: 1052, w: 168, h: 126, roof: '#8c4a6e', wall: '#f7ecd4', inn: true },
  { x: 2018, y: 1148, w: 142, h: 108, roof: '#c96f2e', wall: '#f3e2c2', inn: false },
  { x: 2052, y: 1372, w: 136, h: 104, roof: '#3e7d6b', wall: '#efe0c4', inn: false },
  { x: 1962, y: 1548, w: 144, h: 110, roof: '#b5503c', wall: '#f7ecd4', inn: false },
  { x: 1568, y: 1482, w: 138, h: 106, roof: '#4a6fa5', wall: '#f3e2c2', inn: false },
  { x: 1508, y: 1312, w: 126, h: 98, roof: '#c96f2e', wall: '#efe0c4', inn: false },
  { x: 1690, y: 1638, w: 130, h: 100, roof: '#8c4a6e', wall: '#f3e2c2', inn: false },
  { x: 2168, y: 1262, w: 122, h: 94, roof: '#b5503c', wall: '#f7ecd4', inn: false },
];

export const STALLS = [
  { x: 1668, y: 1378, canopy: '#c94f4f' },
  { x: 1896, y: 1392, canopy: '#3e7d6b' },
  { x: 1782, y: 1448, canopy: '#e0a83c' },
];

export const LAMPS = [
  [1662, 1222], [1902, 1222], [1662, 1402], [1902, 1402],
  [625, 605], [1185, 1740], [1980, 430], [2922, 868], [3312, 2068],
];

export const SIGNPOSTS = [
  { x: 1862, y: 1332, lines: ['Lighthouse', 'Frostpeak', 'Mirror Lake'] },
  { x: 604, y: 756, lines: ['Emberwick'] },
  { x: 2892, y: 902, lines: ['Frostpeak'] },
];

/** The neighbours. `role` picks their outfit; `home` is where they idle. */
export const NPCS = [
  { id: 'elder', name: 'Elder Mira', role: 'elder', x: 1836, y: 1246, color: '#6e4a8c', hat: '#54386e' },
  { id: 'keeper', name: 'Bram the Keeper', role: 'keeper', x: 672, y: 648, color: '#c94f4f', hat: '#31435c' },
  { id: 'hermit', name: 'Old Fenwick', role: 'hermit', x: 2972, y: 908, color: '#5d6e4e', hat: '#7a5c3e' },
  { id: 'fisher', name: 'Pell the Fisher', role: 'fisher', x: 1214, y: 1778, color: '#3e7d9b', hat: '#e0c26a' },
  { id: 'merchant', name: 'Saffra', role: 'merchant', x: 1668, y: 1424, color: '#c97b2e', hat: '#8c4a6e' },
  { id: 'sage', name: 'Sage Amara', role: 'sage', x: 3268, y: 2032, color: '#e8e0cc', hat: '#c9a86a' },
  { id: 'child', name: 'Little Wren', role: 'child', x: 1912, y: 1330, color: '#e06a9b', hat: '#f6c453' },
];

/** Where the quest shards fell. */
export const MEADOW_SHARDS = [[1332, 1122], [1178, 1242], [1422, 952], [1048, 1082], [1282, 862]];
export const FROST_SHARDS = [[3052, 702], [3152, 582], [2982, 782], [3262, 642], [3102, 472]];

/** Solid circles the player cannot walk through: [x, y, radius]. */
export function structureSolids() {
  const solids = [];
  for (const house of HOUSES) solids.push([house.x, house.y + 6, house.w * 0.42]);
  for (const stall of STALLS) solids.push([stall.x, stall.y, 40]);
  solids.push([LANDMARKS.lighthouse.x, LANDMARKS.lighthouse.y + 26, 52]);
  solids.push([LANDMARKS.windmill.x, LANDMARKS.windmill.y + 30, 46]);
  solids.push([1780, 1306, 34]); // the village well
  solids.push([LANDMARKS.shrine.x, LANDMARKS.shrine.y + 8, 40]); // the altar
  solids.push([2930, 852, 52]); // hermit tent
  solids.push([3240, 560, 150]); // Frostpeak's steep heart
  return solids;
}

// ---------------------------------------------------------------------------
// Drawing. Every structure is drawn around its base point (x, y) with soft
// shadows, so the renderer's y-sort makes the world feel layered.
// ---------------------------------------------------------------------------

function shadow(ctx, x, y, rx, ry, alpha) {
  ctx.fillStyle = `rgba(30, 44, 34, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.22, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A cottage with a steep roof, chimney smoke and windows that glow at night. */
export function drawHouse(ctx, house, time, night) {
  const { x, y, w, h } = house;
  const top = y - h;
  shadow(ctx, x, y + 8, w * 0.58, 16, 0.2);
  // Walls with timber framing.
  ctx.fillStyle = house.wall;
  roundRect(ctx, x - w / 2, top + h * 0.34, w, h * 0.66, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(110, 76, 48, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - w / 2 + 3, top + h * 0.34 + 3, w - 6, h * 0.66 - 6);
  ctx.beginPath();
  ctx.moveTo(x - w / 2, top + h * 0.66);
  ctx.lineTo(x + w / 2, top + h * 0.66);
  ctx.stroke();
  // Roof: two slabs meeting at a ridge, with a lighter sun-side.
  ctx.fillStyle = house.roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 14, top + h * 0.38);
  ctx.lineTo(x, top - 6);
  ctx.lineTo(x + w / 2 + 14, top + h * 0.38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.beginPath();
  ctx.moveTo(x, top - 6);
  ctx.lineTo(x + w / 2 + 14, top + h * 0.38);
  ctx.lineTo(x, top + h * 0.38);
  ctx.closePath();
  ctx.fill();
  // Chimney and drifting smoke puffs.
  ctx.fillStyle = '#9a8d84';
  ctx.fillRect(x + w * 0.24, top - 16, 18, 34);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  for (let i = 0; i < 3; i += 1) {
    const drift = (time * 0.14 + i / 3) % 1;
    ctx.beginPath();
    ctx.arc(x + w * 0.24 + 9 + drift * 26, top - 24 - drift * 44, 6 + drift * 11, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door and windows.
  ctx.fillStyle = '#6e4c30';
  roundRect(ctx, x - 13, y - 46, 26, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#f6c453';
  ctx.beginPath();
  ctx.arc(x + 7, y - 23, 3, 0, Math.PI * 2);
  ctx.fill();
  const glow = 0.25 + night * 0.75;
  ctx.fillStyle = `rgba(255, 205, 92, ${glow})`;
  for (const wx of [x - w * 0.32, x + w * 0.32]) {
    roundRect(ctx, wx - 12, top + h * 0.52, 24, 26, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 76, 48, 0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx, top + h * 0.52);
    ctx.lineTo(wx, top + h * 0.52 + 26);
    ctx.stroke();
  }
  if (house.inn) {
    // The inn sign: a hanging star.
    ctx.strokeStyle = '#6e4c30';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - 6, top + h * 0.4);
    ctx.lineTo(x + w / 2 + 30, top + h * 0.4);
    ctx.stroke();
    ctx.fillStyle = '#31435c';
    roundRect(ctx, x + w / 2 + 8, top + h * 0.4 + 4, 34, 40, 5);
    ctx.fill();
    drawStar(ctx, x + w / 2 + 25, top + h * 0.4 + 24, 11, '#ffe9a3');
  }
}

/** A five-pointed star centred on (x, y). */
export function drawStar(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? radius : radius * 0.45;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

/** Gullwatch Lighthouse: striped tower, keeper's cottage, and a sweeping beam once relit. */
export function drawLighthouse(ctx, x, y, time, night, lit) {
  shadow(ctx, x, y + 34, 86, 20, 0.22);
  // Rocky plinth.
  ctx.fillStyle = '#8d97a3';
  ctx.beginPath();
  ctx.ellipse(x, y + 30, 88, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a7b2bd';
  ctx.beginPath();
  ctx.ellipse(x - 18, y + 22, 58, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tapered tower with red bands.
  const topY = y - 248;
  const bands = 5;
  for (let i = 0; i < bands; i += 1) {
    const t0 = i / bands;
    const t1 = (i + 1) / bands;
    const y0 = y + 26 - t0 * 274;
    const y1 = y + 26 - t1 * 274;
    const w0 = 46 - t0 * 17;
    const w1 = 46 - t1 * 17;
    ctx.fillStyle = i % 2 === 0 ? '#f4efe4' : '#c94f4f';
    ctx.beginPath();
    ctx.moveTo(x - w0, y0);
    ctx.lineTo(x + w0, y0);
    ctx.lineTo(x + w1, y1);
    ctx.lineTo(x - w1, y1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(49, 67, 92, 0.14)';
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 26);
  ctx.lineTo(x + 46, y + 26);
  ctx.lineTo(x + 29, topY);
  ctx.lineTo(x + 8, topY);
  ctx.closePath();
  ctx.fill();
  // Gallery, lamp room and cap.
  ctx.fillStyle = '#31435c';
  ctx.fillRect(x - 42, topY - 8, 84, 10);
  const lampGlow = lit ? 0.55 + night * 0.45 : 0.18;
  ctx.fillStyle = `rgba(255, 224, 130, ${lampGlow})`;
  ctx.fillRect(x - 24, topY - 44, 48, 36);
  ctx.strokeStyle = '#31435c';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 24, topY - 44, 48, 36);
  ctx.beginPath();
  ctx.moveTo(x, topY - 44);
  ctx.lineTo(x, topY - 8);
  ctx.stroke();
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath();
  ctx.moveTo(x - 34, topY - 44);
  ctx.lineTo(x, topY - 78);
  ctx.lineTo(x + 34, topY - 44);
  ctx.closePath();
  ctx.fill();
  drawStar(ctx, x, topY - 84, 8, '#ffe9a3');
  // Door and a small window.
  ctx.fillStyle = '#31435c';
  roundRect(ctx, x - 12, y - 18, 24, 44, 10);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 205, 92, ${0.3 + night * 0.7})`;
  roundRect(ctx, x - 8, y - 128, 16, 20, 4);
  ctx.fill();
  // The beam: two soft wedges sweeping the sea once the beacon burns again.
  if (lit) {
    const lampX = x;
    const lampY = topY - 26;
    const sweep = Math.sin(time * 0.45) * 0.85;
    for (const dir of [Math.PI + sweep, sweep]) {
      const length = 620;
      const spread = 0.16;
      const gradient = ctx.createRadialGradient(lampX, lampY, 10, lampX, lampY, length);
      gradient.addColorStop(0, `rgba(255, 236, 170, ${0.34 + night * 0.3})`);
      gradient.addColorStop(1, 'rgba(255, 236, 170, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(lampX, lampY);
      ctx.arc(lampX, lampY, length, dir - spread, dir + spread);
      ctx.closePath();
      ctx.fill();
    }
    const halo = ctx.createRadialGradient(x, topY - 26, 4, x, topY - 26, 90);
    halo.addColorStop(0, `rgba(255, 240, 190, ${0.5 + night * 0.4})`);
    halo.addColorStop(1, 'rgba(255, 240, 190, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, topY - 26, 90, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Wheatwind Mill: stone tower and four slowly turning sails. */
export function drawWindmill(ctx, x, y, time, night) {
  shadow(ctx, x, y + 30, 66, 16, 0.2);
  ctx.fillStyle = '#e9dfc9';
  ctx.beginPath();
  ctx.moveTo(x - 44, y + 30);
  ctx.lineTo(x - 30, y - 128);
  ctx.lineTo(x + 30, y - 128);
  ctx.lineTo(x + 44, y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(120, 96, 64, 0.18)';
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 30);
  ctx.lineTo(x + 30, y - 128);
  ctx.lineTo(x + 44, y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8c5a3c';
  ctx.beginPath();
  ctx.moveTo(x - 40, y - 126);
  ctx.lineTo(x, y - 176);
  ctx.lineTo(x + 40, y - 126);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e4c30';
  roundRect(ctx, x - 12, y - 16, 24, 46, 10);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 205, 92, ${0.3 + night * 0.7})`;
  roundRect(ctx, x - 9, y - 96, 18, 22, 4);
  ctx.fill();
  // Sails.
  const hubY = y - 140;
  ctx.save();
  ctx.translate(x, hubY);
  ctx.rotate(time * 0.35);
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.strokeStyle = '#7a5c3e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -118);
    ctx.stroke();
    ctx.fillStyle = 'rgba(250, 244, 224, 0.92)';
    ctx.beginPath();
    ctx.moveTo(4, -112);
    ctx.lineTo(38, -96);
    ctx.lineTo(38, -34);
    ctx.lineTo(4, -22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(122, 92, 62, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#31435c';
  ctx.beginPath();
  ctx.arc(x, hubY, 11, 0, Math.PI * 2);
  ctx.fill();
}

/** Frostpeak: a broad snow cone with rock ribs, drawn behind its pine slopes. */
export function drawMountain(ctx, x, y) {
  const baseY = y + 210;
  shadow(ctx, x, baseY, 360, 44, 0.16);
  // Rock body.
  ctx.fillStyle = '#7e8fa3';
  ctx.beginPath();
  ctx.moveTo(x - 380, baseY);
  ctx.lineTo(x - 150, y - 130);
  ctx.lineTo(x - 40, y - 300);
  ctx.lineTo(x + 30, y - 348);
  ctx.lineTo(x + 150, y - 170);
  ctx.lineTo(x + 380, baseY);
  ctx.closePath();
  ctx.fill();
  // Shaded east face.
  ctx.fillStyle = 'rgba(49, 67, 92, 0.28)';
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 348);
  ctx.lineTo(x + 150, y - 170);
  ctx.lineTo(x + 380, baseY);
  ctx.lineTo(x + 90, baseY);
  ctx.closePath();
  ctx.fill();
  // Snow cap with a wavy melt line.
  ctx.fillStyle = '#f4f8fc';
  ctx.beginPath();
  ctx.moveTo(x - 150, y - 130);
  ctx.lineTo(x - 40, y - 300);
  ctx.lineTo(x + 30, y - 348);
  ctx.lineTo(x + 150, y - 170);
  ctx.lineTo(x + 96, y - 150);
  ctx.lineTo(x + 52, y - 196);
  ctx.lineTo(x - 6, y - 158);
  ctx.lineTo(x - 62, y - 202);
  ctx.lineTo(x - 104, y - 156);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(170, 200, 230, 0.5)';
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 348);
  ctx.lineTo(x + 150, y - 170);
  ctx.lineTo(x + 96, y - 150);
  ctx.lineTo(x + 52, y - 196);
  ctx.lineTo(x + 18, y - 240);
  ctx.closePath();
  ctx.fill();
  // Rock ribs and scree.
  ctx.strokeStyle = 'rgba(70, 88, 108, 0.55)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (const [rx, ry] of [[-210, 60], [-120, 110], [190, 80], [110, 140], [-40, 160]]) {
    ctx.beginPath();
    ctx.moveTo(x + rx * 0.55, y + ry - 120);
    ctx.lineTo(x + rx, y + ry + 60);
    ctx.stroke();
  }
  drawStar(ctx, x + 30, y - 372, 13, 'rgba(255, 233, 163, 0.9)');
}

/** The Moonshrine: a ring of standing stones around a star altar. */
export function drawShrine(ctx, x, y, time, night, awakened) {
  shadow(ctx, x, y + 26, 130, 26, 0.18);
  // Stone circle.
  for (let i = 0; i < 9; i += 1) {
    const angle = (i / 9) * Math.PI * 2 + 0.2;
    const sx = x + Math.cos(angle) * 118;
    const sy = y + Math.sin(angle) * 52 + 10;
    const tall = 44 + ((i * 37) % 26);
    ctx.fillStyle = i % 2 ? '#98a4ae' : '#aeb9c2';
    roundRect(ctx, sx - 13, sy - tall, 26, tall, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(70, 88, 108, 0.35)';
    ctx.fillRect(sx + 3, sy - tall + 6, 8, tall - 12);
    if (awakened || night > 0.4) {
      ctx.fillStyle = `rgba(160, 220, 255, ${0.35 + night * 0.5})`;
      ctx.beginPath();
      ctx.arc(sx, sy - tall + 14, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Altar with the star socket.
  ctx.fillStyle = '#8d97a3';
  roundRect(ctx, x - 46, y - 26, 92, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#aeb9c2';
  roundRect(ctx, x - 54, y - 40, 108, 20, 8);
  ctx.fill();
  const pulse = 0.6 + Math.sin(time * 2.4) * 0.25;
  if (awakened) {
    const halo = ctx.createRadialGradient(x, y - 78, 4, x, y - 78, 150);
    halo.addColorStop(0, 'rgba(255, 240, 190, 0.85)');
    halo.addColorStop(1, 'rgba(255, 240, 190, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y - 78, 150, 0, Math.PI * 2);
    ctx.fill();
    drawStar(ctx, x, y - 78, 30, '#ffe9a3');
    drawStar(ctx, x, y - 78, 17, '#fff8e0');
  } else {
    ctx.strokeStyle = `rgba(255, 233, 163, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y - 66, 20, 0, Math.PI * 2);
    ctx.stroke();
    drawStar(ctx, x, y - 66, 10, `rgba(255, 233, 163, ${pulse})`);
  }
}

/** A market stall with a striped canopy and crates of produce. */
export function drawStall(ctx, stall) {
  const { x, y } = stall;
  shadow(ctx, x, y + 10, 58, 13, 0.2);
  ctx.fillStyle = '#8a6844';
  ctx.fillRect(x - 46, y - 16, 92, 26);
  ctx.fillStyle = '#6e4c30';
  for (const px of [x - 50, x + 44]) ctx.fillRect(px, y - 74, 7, 86);
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 ? '#fff6e0' : stall.canopy;
    ctx.beginPath();
    ctx.moveTo(x - 58 + i * 19.4, y - 74);
    ctx.lineTo(x - 48 + i * 19.4, y - 98);
    ctx.lineTo(x - 29 + i * 19.4, y - 98);
    ctx.lineTo(x - 39 + i * 19.4, y - 74);
    ctx.closePath();
    ctx.fill();
  }
  const goods = ['#e06a4f', '#f6c453', '#8ee08a', '#c94f7d', '#e08a3c'];
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = goods[i];
    ctx.beginPath();
    ctx.arc(x - 34 + i * 17, y - 22, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The village well at the plaza heart. */
export function drawWell(ctx, x, y) {
  shadow(ctx, x, y + 12, 44, 12, 0.2);
  ctx.fillStyle = '#98a4ae';
  ctx.beginPath();
  ctx.ellipse(x, y, 40, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e5f7a';
  ctx.beginPath();
  ctx.ellipse(x, y - 4, 30, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190, 230, 255, 0.7)';
  ctx.beginPath();
  ctx.ellipse(x - 8, y - 8, 12, 5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e4c30';
  ctx.fillRect(x - 38, y - 66, 7, 62);
  ctx.fillRect(x + 31, y - 66, 7, 62);
  ctx.fillStyle = '#b5503c';
  ctx.beginPath();
  ctx.moveTo(x - 50, y - 62);
  ctx.lineTo(x, y - 92);
  ctx.lineTo(x + 50, y - 62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 72);
  ctx.lineTo(x, y - 34);
  ctx.stroke();
  ctx.fillStyle = '#8a6844';
  ctx.fillRect(x - 9, y - 34, 18, 14);
}

/** A lamp post; its halo grows as the vale darkens. */
export function drawLamp(ctx, x, y, night) {
  ctx.fillStyle = '#31435c';
  ctx.fillRect(x - 3, y - 62, 6, 62);
  ctx.fillRect(x - 10, y - 4, 20, 5);
  if (night > 0.08) {
    const halo = ctx.createRadialGradient(x, y - 70, 2, x, y - 70, 74);
    halo.addColorStop(0, `rgba(255, 220, 140, ${0.55 * night})`);
    halo.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y - 70, 74, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = `rgba(255, 224, 150, ${0.45 + night * 0.55})`;
  roundRect(ctx, x - 8, y - 80, 16, 20, 4);
  ctx.fill();
  ctx.strokeStyle = '#31435c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#31435c';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 80);
  ctx.lineTo(x, y - 92);
  ctx.lineTo(x + 12, y - 80);
  ctx.closePath();
  ctx.fill();
}

/** A wooden signpost naming the roads from here. */
export function drawSignpost(ctx, sign) {
  const { x, y } = sign;
  shadow(ctx, x, y + 4, 22, 6, 0.2);
  ctx.fillStyle = '#6e4c30';
  ctx.fillRect(x - 4, y - 78, 8, 78);
  sign.lines.forEach((line, i) => {
    const dir = i % 2 === 0 ? 1 : -1;
    const by = y - 76 + i * 24;
    ctx.fillStyle = '#a67c52';
    ctx.beginPath();
    ctx.moveTo(x, by);
    ctx.lineTo(x + dir * 74, by);
    ctx.lineTo(x + dir * 86, by + 9);
    ctx.lineTo(x + dir * 74, by + 18);
    ctx.lineTo(x, by + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = dir > 0 ? 'left' : 'right';
    ctx.fillText(line, x + dir * 8, by + 13.5);
  });
}

/** The hermit's tent and campfire below Frostpeak. */
export function drawCamp(ctx, x, y, time, night) {
  shadow(ctx, x, y + 16, 78, 16, 0.2);
  ctx.fillStyle = '#7a8c5c';
  ctx.beginPath();
  ctx.moveTo(x - 66, y + 14);
  ctx.lineTo(x, y - 84);
  ctx.lineTo(x + 66, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(49, 67, 52, 0.3)';
  ctx.beginPath();
  ctx.moveTo(x, y - 84);
  ctx.lineTo(x + 66, y + 14);
  ctx.lineTo(x + 10, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e3a2a';
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 14);
  ctx.lineTo(x, y - 44);
  ctx.lineTo(x + 22, y + 14);
  ctx.closePath();
  ctx.fill();
  // Campfire with animated flames.
  const fx = x + 96;
  const fy = y + 22;
  if (night > 0.05) {
    const halo = ctx.createRadialGradient(fx, fy - 14, 2, fx, fy - 14, 96);
    halo.addColorStop(0, `rgba(255, 170, 80, ${0.5 * night})`);
    halo.addColorStop(1, 'rgba(255, 170, 80, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(fx, fy - 14, 96, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#5d422a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fx - 20, fy + 4);
  ctx.lineTo(fx + 18, fy - 6);
  ctx.moveTo(fx + 20, fy + 4);
  ctx.lineTo(fx - 18, fy - 6);
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    const flicker = Math.sin(time * 9 + i * 2.1) * 4;
    ctx.fillStyle = ['#e06a2e', '#f2a03c', '#ffd166'][i];
    ctx.beginPath();
    ctx.moveTo(fx - 13 + i * 5, fy);
    ctx.quadraticCurveTo(fx + flicker, fy - 34 - i * 8, fx + 13 - i * 5, fy);
    ctx.closePath();
    ctx.fill();
  }
}

/** Mirror Lake dock: planks, posts and Pell's little boat. */
export function drawDock(ctx, x, y, time) {
  const bob = Math.sin(time * 1.6) * 3;
  ctx.fillStyle = '#8a6844';
  for (let i = 0; i < 7; i += 1) {
    ctx.fillRect(x - 34, y + i * 17, 68, 13);
  }
  ctx.fillStyle = 'rgba(90, 64, 38, 0.6)';
  for (const px of [x - 38, x + 30]) {
    ctx.fillRect(px, y - 6, 8, 128);
  }
  // Boat tied alongside.
  const bx = x + 86;
  const by = y + 66 + bob;
  ctx.fillStyle = '#b5503c';
  ctx.beginPath();
  ctx.moveTo(bx - 52, by);
  ctx.lineTo(bx + 52, by);
  ctx.lineTo(bx + 34, by + 26);
  ctx.lineTo(bx - 34, by + 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8c3e2e';
  ctx.fillRect(bx - 52, by - 5, 104, 8);
  ctx.strokeStyle = '#6e4c30';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bx, by - 4);
  ctx.lineTo(bx, by - 66);
  ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.beginPath();
  ctx.moveTo(bx + 3, by - 64);
  ctx.lineTo(bx + 40, by - 12);
  ctx.lineTo(bx + 3, by - 12);
  ctx.closePath();
  ctx.fill();
  drawStar(ctx, bx + 16, by - 32, 8, '#f6c453');
}

/** Broken pillars of the Sunken Ruins in the desert. */
export function drawRuins(ctx, x, y) {
  shadow(ctx, x, y + 30, 170, 30, 0.16);
  const pillars = [[-130, 10, 120], [-62, -16, 168], [8, 6, 88], [76, -22, 150], [142, 14, 104]];
  for (const [dx, dy, tall] of pillars) {
    ctx.fillStyle = '#d9c9a8';
    roundRect(ctx, x + dx - 17, y + dy - tall, 34, tall, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(140, 118, 82, 0.45)';
    ctx.fillRect(x + dx + 6, y + dy - tall + 8, 9, tall - 16);
    ctx.fillStyle = '#c9b48c';
    ctx.fillRect(x + dx - 22, y + dy - tall - 12, 44, 14);
    ctx.fillRect(x + dx - 22, y + dy - 8, 44, 12);
  }
  // A fallen lintel and a half-buried star disc.
  ctx.save();
  ctx.translate(x + 30, y + 44);
  ctx.rotate(0.16);
  ctx.fillStyle = '#cdbb96';
  roundRect(ctx, -86, -13, 172, 26, 6);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#e6d7b4';
  ctx.beginPath();
  ctx.arc(x - 96, y + 58, 30, 0, Math.PI * 2);
  ctx.fill();
  drawStar(ctx, x - 96, y + 58, 17, '#c9a86a');
}

/** The arched wooden bridge where the shrine road crosses the stream. */
export function drawBridge(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  shadow(ctx, 0, 16, 92, 18, 0.18);
  ctx.fillStyle = '#9a744c';
  roundRect(ctx, -96, -34, 192, 68, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 64, 38, 0.65)';
  ctx.lineWidth = 3;
  for (let i = -5; i <= 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 17, -34);
    ctx.lineTo(i * 17, 34);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a5c3e';
  ctx.fillRect(-96, -42, 192, 9);
  ctx.fillRect(-96, 33, 192, 9);
  for (let i = -4; i <= 4; i += 1) {
    ctx.fillRect(i * 22 - 3, -48, 7, 16);
    ctx.fillRect(i * 22 - 3, 32, 7, 16);
  }
  ctx.restore();
}
