// The land itself: biome shapes (coast, lake, snowfield, desert, forest),
// the pre-rendered ground painting the camera crops each frame, and the
// scattered trees, rocks and bushes that grow on it. Pre-rendering the ground
// once is what lets the game hold 60fps with thousands of details on screen.
import { WORLD } from './config.js';
import { createRandom, makeFractalNoise, distance, distanceToPolyline, clamp } from './random.js';
import { LANDMARKS, ROADS, STREAM, HOUSES } from './landmarks.js';

export const LAKE = { x: 1150, y: 1970, rx: 430, ry: 265 };
export const OASIS_POND = { x: 3320, y: 2132, rx: 128, ry: 74 };

const coastNoise = makeFractalNoise(1013, 520);
const biomeNoise = makeFractalNoise(7331, 460);
const detailNoise = makeFractalNoise(3917, 150);

/** The x of the shoreline at height y; the sea lies west of it. */
export function coastX(y) {
  let x = 400 + coastNoise(0, y) * 300;
  // A headland juts into the sea where Gullwatch Lighthouse stands.
  const headland = Math.exp(-((y - 545) ** 2) / (2 * 190 ** 2));
  x -= headland * 150;
  return x;
}

function ellipseField(x, y, cx, cy, rx, ry) {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  return dx * dx + dy * dy;
}

/** Which biome a point belongs to: ocean, lake, beach, snow, desert, forest, meadow, grass. */
export function biomeAt(x, y) {
  if (x < coastX(y)) return 'ocean';
  if (ellipseField(x, y, LAKE.x, LAKE.y, LAKE.rx, LAKE.ry) + (biomeNoise(x, y) - 0.5) * 0.3 < 1) return 'lake';
  if (ellipseField(x, y, OASIS_POND.x, OASIS_POND.y, OASIS_POND.rx, OASIS_POND.ry) < 1) return 'lake';
  if (distanceToPolyline(x, y, STREAM) < 30) return 'stream';
  if (x < coastX(y) + 74) return 'beach';
  const snowReach = 640 + (biomeNoise(x + 900, y) - 0.5) * 340;
  if (distance(x, y, LANDMARKS.frostpeak.x, 430) < snowReach && y < 1250) return 'snow';
  if (ellipseField(x, y, 3320, 2160, 820, 640) + (biomeNoise(x, y + 700) - 0.5) * 0.45 < 1) return 'desert';
  if (ellipseField(x, y, 1950, 430, 660, 460) + (biomeNoise(x + 400, y + 400) - 0.5) * 0.4 < 1) return 'forest';
  if (ellipseField(x, y, 1260, 1040, 560, 400) < 1) return 'meadow';
  return 'grass';
}

export function isWater(x, y) {
  const biome = biomeAt(x, y);
  return biome === 'ocean' || biome === 'lake' || biome === 'stream';
}

const GROUND_COLOURS = {
  ocean: '#2e7fa8',
  lake: '#3d97b8',
  stream: '#4aa8c4',
  beach: '#eed9a4',
  snow: '#eef4fa',
  desert: '#ecc987',
  forest: '#4d7d46',
  meadow: '#7fbf5a',
  grass: '#68ad52',
};

function shade(hex, amount) {
  const n = Number.parseInt(hex.slice(1), 16);
  const r = clamp(((n >> 16) & 255) + amount, 0, 255);
  const g = clamp(((n >> 8) & 255) + amount, 0, 255);
  const b = clamp((n & 255) + amount, 0, 255);
  return `rgb(${r}, ${g}, ${b})`;
}

/** Paint the whole vale's ground into one offscreen canvas, once, at boot. */
export function paintGround(seed) {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.width;
  canvas.height = WORLD.height;
  const ctx = canvas.getContext('2d');
  const random = createRandom(seed ^ 0x51ab);

  // Biome base in 16-unit cells, tinted by detail noise so fields breathe.
  const cell = 16;
  for (let y = 0; y < WORLD.height; y += cell) {
    for (let x = 0; x < WORLD.width; x += cell) {
      const biome = biomeAt(x + cell / 2, y + cell / 2);
      const tint = Math.round((detailNoise(x, y) - 0.5) * 26);
      ctx.fillStyle = shade(GROUND_COLOURS[biome], tint);
      ctx.fillRect(x, y, cell, cell);
    }
  }

  paintSea(ctx, random);
  paintLakeAndStream(ctx);
  paintFieldsAndPlaza(ctx, random);
  paintRoads(ctx);
  paintGroundDetail(ctx, random);
  return canvas;
}

function paintSea(ctx, random) {
  // Depth bands darkening away from shore.
  for (let band = 0; band < 5; band += 1) {
    ctx.fillStyle = `rgba(18, 74, 110, ${0.1 + band * 0.07})`;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let y = 0; y <= WORLD.height; y += 32) ctx.lineTo(Math.max(0, coastX(y) - 60 - band * 90), y);
    ctx.lineTo(0, WORLD.height);
    ctx.closePath();
    ctx.fill();
  }
  // Sun glitter on the water.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  for (let i = 0; i < 420; i += 1) {
    const y = random() * WORLD.height;
    const x = random() * Math.max(40, coastX(y) - 30);
    ctx.fillRect(x, y, 10 + random() * 22, 2.4);
  }
  // Foam lace along the shoreline.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let y = 0; y <= WORLD.height; y += 24) {
    const x = coastX(y) + 4;
    if (y === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 16;
  ctx.beginPath();
  for (let y = 0; y <= WORLD.height; y += 24) {
    const x = coastX(y) - 26;
    if (y === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function paintLakeAndStream(ctx) {
  // Mirror Lake: bright rim, deep heart, sandy shore ring.
  ctx.strokeStyle = '#eed9a4';
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx + 8, LAKE.ry + 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  const lakeGradient = ctx.createRadialGradient(LAKE.x - 90, LAKE.y - 60, 60, LAKE.x, LAKE.y, LAKE.rx);
  lakeGradient.addColorStop(0, '#63b8d4');
  lakeGradient.addColorStop(0.65, '#3d97b8');
  lakeGradient.addColorStop(1, '#2c7d9e');
  ctx.fillStyle = lakeGradient;
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx - 16, LAKE.ry - 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Oasis pond.
  ctx.fillStyle = '#4db3c9';
  ctx.beginPath();
  ctx.ellipse(OASIS_POND.x, OASIS_POND.y, OASIS_POND.rx, OASIS_POND.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(OASIS_POND.x, OASIS_POND.y, OASIS_POND.rx - 10, OASIS_POND.ry - 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  // The stream: pale banks, then blue water.
  for (const [width, colour] of [[84, '#d8c491'], [62, '#4aa8c4'], [34, '#63b8d4']]) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    STREAM.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  }
}

function paintFieldsAndPlaza(ctx, random) {
  // Crop fields south of Emberwick: ploughed rows in three crops.
  const fields = [
    { x: 1470, y: 1760, w: 330, h: 210, soil: '#9a744c', crop: '#7fbf5a' },
    { x: 1850, y: 1760, w: 330, h: 210, soil: '#a8835a', crop: '#e8c85a' },
    { x: 1470, y: 2020, w: 710, h: 180, soil: '#93704a', crop: '#5da34e' },
  ];
  for (const field of fields) {
    ctx.fillStyle = field.soil;
    ctx.fillRect(field.x, field.y, field.w, field.h);
    ctx.strokeStyle = 'rgba(90, 64, 38, 0.5)';
    ctx.lineWidth = 3;
    for (let ry = field.y + 16; ry < field.y + field.h; ry += 26) {
      ctx.beginPath();
      ctx.moveTo(field.x + 8, ry);
      ctx.lineTo(field.x + field.w - 8, ry);
      ctx.stroke();
    }
    ctx.fillStyle = field.crop;
    for (let i = 0; i < 260; i += 1) {
      const fx = field.x + 12 + random() * (field.w - 24);
      const fy = field.y + 10 + random() * (field.h - 20);
      ctx.beginPath();
      ctx.arc(fx, fy, 4.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fence around the field.
    ctx.strokeStyle = '#7a5c3e';
    ctx.lineWidth = 5;
    ctx.strokeRect(field.x, field.y, field.w, field.h);
    ctx.fillStyle = '#6e4c30';
    for (let fx = field.x; fx <= field.x + field.w; fx += 46) {
      ctx.fillRect(fx - 3, field.y - 7, 7, 14);
      ctx.fillRect(fx - 3, field.y + field.h - 7, 7, 14);
    }
  }
  // Emberwick plaza: warm cobbles in rings around the well.
  const { x, y } = LANDMARKS.village;
  ctx.fillStyle = '#d9c49c';
  ctx.beginPath();
  ctx.arc(x, y, 178, 0, Math.PI * 2);
  ctx.fill();
  for (let ring = 1; ring <= 5; ring += 1) {
    ctx.strokeStyle = 'rgba(150, 122, 82, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, ring * 34, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(150, 122, 82, 0.35)';
  for (let i = 0; i < 220; i += 1) {
    const angle = random() * Math.PI * 2;
    const r = 24 + random() * 148;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(angle) * r, y + Math.sin(angle) * r, 9, 6, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  // Garden patches beside the houses.
  for (const house of HOUSES) {
    ctx.fillStyle = 'rgba(93, 163, 78, 0.8)';
    ctx.beginPath();
    ctx.ellipse(house.x + house.w * 0.62, house.y + 26, 42, 24, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintRoads(ctx) {
  for (const road of ROADS) {
    const trace = () => {
      ctx.beginPath();
      road.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#b08d5a';
    ctx.lineWidth = 58;
    trace();
    ctx.strokeStyle = '#cda96f';
    ctx.lineWidth = 46;
    trace();
    ctx.strokeStyle = 'rgba(240, 220, 175, 0.8)';
    ctx.lineWidth = 30;
    trace();
    // Wheel ruts and a dashed centre line of pale stones.
    ctx.strokeStyle = 'rgba(150, 118, 74, 0.55)';
    ctx.lineWidth = 4;
    ctx.setLineDash([2, 26]);
    trace();
    ctx.setLineDash([]);
  }
}

function paintGroundDetail(ctx, random) {
  // Thousands of speckles: grass blades, meadow flowers, dune ripples, snow sparkle.
  const flowerColours = ['#ffffff', '#ffd166', '#f2a7c3', '#c39bd3', '#ff8a7a'];
  for (let i = 0; i < 15000; i += 1) {
    const x = random() * WORLD.width;
    const y = random() * WORLD.height;
    const biome = biomeAt(x, y);
    if (biome === 'ocean' || biome === 'lake' || biome === 'stream') continue;
    if (biome === 'meadow' && random() < 0.55) {
      ctx.fillStyle = flowerColours[Math.floor(random() * flowerColours.length)];
      ctx.beginPath();
      ctx.arc(x, y, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f6c453';
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (biome === 'desert') {
      ctx.strokeStyle = 'rgba(196, 154, 92, 0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 16 + random() * 26, Math.PI * 1.05, Math.PI * 1.75);
      ctx.stroke();
    } else if (biome === 'snow') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillRect(x, y, 3.4, 3.4);
    } else if (biome === 'beach') {
      ctx.fillStyle = 'rgba(210, 184, 130, 0.8)';
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = biome === 'forest' ? 'rgba(38, 84, 40, 0.75)' : 'rgba(62, 128, 52, 0.7)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y - 9);
      ctx.moveTo(x + 4, y);
      ctx.lineTo(x + 6, y - 10);
      ctx.stroke();
      if (random() < 0.06) {
        ctx.fillStyle = flowerColours[Math.floor(random() * flowerColours.length)];
        ctx.beginPath();
        ctx.arc(x, y - 6, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

/** True when a spot is clear of roads, water, buildings and landmark hearts. */
function isClear(x, y, margin) {
  if (isWater(x, y)) return false;
  for (const road of ROADS) if (distanceToPolyline(x, y, road) < margin) return false;
  if (distance(x, y, LANDMARKS.village.x, LANDMARKS.village.y) < 205) return false;
  for (const house of HOUSES) if (distance(x, y, house.x, house.y) < 108) return false;
  for (const key of ['lighthouse', 'windmill', 'camp', 'dock', 'oasis', 'ruins']) {
    const spot = LANDMARKS[key];
    if (distance(x, y, spot.x, spot.y) < 118) return false;
  }
  // A clearing around the Moonshrine so the stone circle reads at a glance.
  if (distance(x, y, LANDMARKS.shrine.x, LANDMARKS.shrine.y) < 205) return false;
  if (x > 1440 && x < 2210 && y > 1730 && y < 2230) return false; // crop fields
  return true;
}

/**
 * Scatter the vale's vegetation and rocks by biome. Returns entity lists the
 * renderer y-sorts with everyone else; trees and boulders are also solid.
 */
export function scatterVegetation(seed) {
  const random = createRandom(seed ^ 0x77c3);
  const trees = [];
  const rocks = [];
  const bushes = [];

  const plant = (kind, count, accept) => {
    let placed = 0;
    for (let attempt = 0; attempt < count * 40 && placed < count; attempt += 1) {
      const x = 60 + random() * (WORLD.width - 120);
      const y = 60 + random() * (WORLD.height - 120);
      if (!accept(x, y, biomeAt(x, y))) continue;
      if (!isClear(x, y, 62)) continue;
      trees.push({ x, y, kind, scale: 0.8 + random() * 0.55, phase: random() * Math.PI * 2 });
      placed += 1;
    }
  };

  plant('pine', 232, (x, y, b) => b === 'forest');
  plant('oak', 118, (x, y, b) => b === 'grass' || b === 'meadow');
  plant('snowpine', 138, (x, y, b) => b === 'snow' && distance(x, y, LANDMARKS.frostpeak.x, 560) > 240);
  plant('blossom', 22, (x, y, b) => (b === 'forest' || b === 'grass') && distance(x, y, LANDMARKS.shrine.x, LANDMARKS.shrine.y) < 560);
  plant('palm', 34, (x, y, b) => b === 'beach' || (b === 'desert' && distance(x, y, LANDMARKS.oasis.x, LANDMARKS.oasis.y) < 330));
  plant('cactus', 64, (x, y, b) => b === 'desert' && distance(x, y, LANDMARKS.oasis.x, LANDMARKS.oasis.y) > 300);
  plant('oak', 28, (x, y, b) => b === 'grass' && distance(x, y, LANDMARKS.village.x, LANDMARKS.village.y) < 620);

  for (let i = 0; i < 110; i += 1) {
    const x = 60 + random() * (WORLD.width - 120);
    const y = 60 + random() * (WORLD.height - 120);
    const biome = biomeAt(x, y);
    if (biome === 'ocean' || biome === 'lake' || !isClear(x, y, 52)) continue;
    rocks.push({ x, y, scale: 0.6 + random() * 1.1, snow: biome === 'snow', phase: random() * 6 });
  }
  for (let i = 0; i < 190; i += 1) {
    const x = 60 + random() * (WORLD.width - 120);
    const y = 60 + random() * (WORLD.height - 120);
    const biome = biomeAt(x, y);
    if (!['grass', 'meadow', 'forest'].includes(biome) || !isClear(x, y, 48)) continue;
    bushes.push({ x, y, scale: 0.7 + random() * 0.7, berries: random() < 0.4 });
  }
  return { trees, rocks, bushes };
}
