// Drawing the world: camera, the pre-painted ground, every tree, house,
// neighbour and sparkle sorted by their feet so nearer things overlap farther
// ones, then the day's light over it all. HUD and screens live in hud.js.
import { VIEW, WORLD } from './config.js';
import { clamp, createRandom } from './random.js';
import { coastX, LAKE } from './terrain.js';
import {
  LANDMARKS, HOUSES, STALLS, LAMPS, SIGNPOSTS, BRIDGE,
  drawHouse, drawLighthouse, drawWindmill, drawMountain, drawShrine,
  drawStall, drawWell, drawLamp, drawSignpost, drawCamp, drawDock,
  drawRuins, drawBridge, drawStar,
} from './landmarks.js';
import { drawTree, drawRock, drawBush } from './vegetation.js';
import {
  drawPerson, drawSpeechBubble, drawQuestMarker, drawSheep, drawRabbit,
  drawBird, drawButterfly,
} from './characters.js';
import { nightFactorAt } from './world.js';
import { questTarget, IDLE_LINES } from './quests.js';
import { createHud, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_WIN } from './hud.js';

export { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_WIN };

/** Day-cycle colour washes: [dayTime, red, green, blue, alpha] keyframes. */
const DAY_WASH = [
  [0.0, 14, 22, 62, 0.54],
  [0.2, 14, 22, 62, 0.54],
  [0.28, 255, 146, 92, 0.22],
  [0.36, 255, 238, 196, 0.05],
  [0.54, 255, 250, 230, 0.0],
  [0.66, 255, 186, 92, 0.13],
  [0.75, 146, 82, 150, 0.3],
  [0.84, 14, 22, 62, 0.54],
  [1.0, 14, 22, 62, 0.54],
];

function dayWash(dayTime) {
  for (let i = 0; i + 1 < DAY_WASH.length; i += 1) {
    const a = DAY_WASH[i];
    const b = DAY_WASH[i + 1];
    if (dayTime >= a[0] && dayTime <= b[0]) {
      const t = (dayTime - a[0]) / (b[0] - a[0]);
      const mix = (index) => Math.round(a[index] + (b[index] - a[index]) * t);
      return `rgba(${mix(1)}, ${mix(2)}, ${mix(3)}, ${(a[4] + (b[4] - a[4]) * t).toFixed(3)})`;
    }
  }
  return 'rgba(14, 22, 62, 0.54)';
}

export function createRenderer(canvas, terrain, world) {
  const ctx = canvas.getContext('2d');
  const hud = createHud(terrain);
  const view = { scale: 1, x: 0, y: 0, dpr: 1 };
  const entityPool = [];
  for (let i = 0; i < 900; i += 1) entityPool.push({ y: 0, kind: '', ref: null });

  // A soft gold halo painted once and stamped wherever things glow, instead
  // of building a radial gradient for every lamp, shard and lantern.
  const haloSprite = document.createElement('canvas');
  haloSprite.width = haloSprite.height = 128;
  const haloCtx = haloSprite.getContext('2d');
  const haloGradient = haloCtx.createRadialGradient(64, 64, 2, 64, 64, 64);
  haloGradient.addColorStop(0, 'rgba(255, 236, 170, 0.85)');
  haloGradient.addColorStop(0.4, 'rgba(255, 224, 140, 0.38)');
  haloGradient.addColorStop(1, 'rgba(255, 224, 140, 0)');
  haloCtx.fillStyle = haloGradient;
  haloCtx.fillRect(0, 0, 128, 128);
  const vignetteSprite = document.createElement('canvas');
  vignetteSprite.width = VIEW.width;
  vignetteSprite.height = VIEW.height;
  const vignetteCtx = vignetteSprite.getContext('2d');
  const vignetteGradient = vignetteCtx.createRadialGradient(640, 360, 420, 640, 360, 820);
  vignetteGradient.addColorStop(0, 'rgba(10, 18, 28, 0)');
  vignetteGradient.addColorStop(1, 'rgba(10, 18, 28, 0.26)');
  vignetteCtx.fillStyle = vignetteGradient;
  vignetteCtx.fillRect(0, 0, VIEW.width, VIEW.height);

  function stampHalo(x, y, radius, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(haloSprite, x - radius, y - radius, radius * 2, radius * 2);
    ctx.globalAlpha = 1;
  }

  // Deterministic sparkle points for water and the night sky.
  const sparkleRandom = createRandom(4242);
  const oceanSparkles = [];
  for (let i = 0; i < 110; i += 1) {
    const y = sparkleRandom() * WORLD.height;
    oceanSparkles.push({ x: sparkleRandom() * Math.max(50, coastX(y) - 24), y, phase: sparkleRandom() * 6.28 });
  }
  const lakeSparkles = [];
  for (let i = 0; i < 56; i += 1) {
    const angle = sparkleRandom() * Math.PI * 2;
    const r = Math.sqrt(sparkleRandom()) * 0.86;
    lakeSparkles.push({
      x: LAKE.x + Math.cos(angle) * LAKE.rx * r,
      y: LAKE.y + Math.sin(angle) * LAKE.ry * r,
      phase: sparkleRandom() * 6.28,
    });
  }
  const waterSparkles = [...oceanSparkles, ...lakeSparkles];
  const skyStars = [];
  for (let i = 0; i < 170; i += 1) {
    skyStars.push({ x: sparkleRandom() * VIEW.width, y: sparkleRandom() * VIEW.height * 0.72, r: 0.8 + sparkleRandom() * 1.7, phase: sparkleRandom() * 6.28 });
  }
  const butterflies = [];
  const butterflyColours = ['#f2a7c3', '#7ac7e8', '#ffd166', '#c39bd3', '#ff8a7a'];
  for (let i = 0; i < 9; i += 1) {
    butterflies.push({
      cx: i < 5 ? 1260 : 1780, cy: i < 5 ? 1040 : 1330,
      rx: 180 + sparkleRandom() * 260, ry: 110 + sparkleRandom() * 170,
      speed: 0.24 + sparkleRandom() * 0.3, phase: sparkleRandom() * 6.28,
      colour: butterflyColours[i % butterflyColours.length],
    });
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.dpr = dpr;
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    view.scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    view.x = (canvas.width - VIEW.width * view.scale) / 2;
    view.y = (canvas.height - VIEW.height * view.scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  /** Convert a browser click to world coordinates, for click-to-walk. */
  function toWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = (clientX - rect.left) * (canvas.width / rect.width);
    const py = (clientY - rect.top) * (canvas.height / rect.height);
    const logicalX = (px - view.x) / view.scale;
    const logicalY = (py - view.y) / view.scale;
    const camera = world.state.camera;
    return {
      x: camera.x + (logicalX - VIEW.width / 2) / camera.zoom,
      y: camera.y + (logicalY - VIEW.height / 2) / camera.zoom,
    };
  }

  function visibleRect(camera) {
    const halfW = VIEW.width / 2 / camera.zoom + 220;
    const halfH = VIEW.height / 2 / camera.zoom + 260;
    return {
      left: camera.x - halfW, right: camera.x + halfW,
      top: camera.y - halfH, bottom: camera.y + halfH,
    };
  }

  function drawWaterShimmer(state, rect) {
    const time = state.time;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (const spot of waterSparkles) {
      if (spot.x < rect.left || spot.x > rect.right || spot.y < rect.top || spot.y > rect.bottom) continue;
      ctx.globalAlpha = 0.16 + 0.4 * (0.5 + 0.5 * Math.sin(time * 2.2 + spot.phase));
      const width = 13 + 9 * Math.sin(time * 1.7 + spot.phase);
      ctx.beginPath();
      ctx.moveTo(spot.x - width / 2, spot.y);
      ctx.lineTo(spot.x + width / 2, spot.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Breathing foam where the sea meets the sand.
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.4 + 0.3 * Math.sin(time * 1.4)).toFixed(3)})`;
    ctx.lineWidth = 10;
    ctx.beginPath();
    const startY = Math.max(0, Math.floor(rect.top / 28) * 28);
    for (let y = startY; y < Math.min(WORLD.height, rect.bottom); y += 28) {
      const x = coastX(y) - 8 + Math.sin(time * 1.4 + y * 0.01) * 7;
      if (y === startY) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function drawCollectible(x, y, time, phase, big) {
    const bob = Math.sin(time * 2.6 + phase) * 6;
    const cy = y - 30 + bob;
    stampHalo(x, cy, big ? 64 : 40, 0.9);
    if (big) {
      // A pillar of light so quest shards call across the vale.
      const pillar = ctx.createLinearGradient(x, cy - 190, x, cy + 26);
      pillar.addColorStop(0, 'rgba(255, 233, 163, 0)');
      pillar.addColorStop(1, 'rgba(255, 233, 163, 0.4)');
      ctx.fillStyle = pillar;
      ctx.fillRect(x - 11, cy - 190, 22, 216);
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.8)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.ellipse(x, y + 4, 34 + Math.sin(time * 3 + phase) * 6, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // The shard itself: a golden crystal.
    const s = big ? 1.5 : 1;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(x, cy - 20 * s);
    ctx.lineTo(x + 11 * s, cy);
    ctx.lineTo(x, cy + 20 * s);
    ctx.lineTo(x - 11 * s, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.moveTo(x, cy - 20 * s);
    ctx.lineTo(x + 11 * s, cy);
    ctx.lineTo(x, cy + 4 * s);
    ctx.closePath();
    ctx.fill();
    drawStar(ctx, x + 15 * s, cy - 14 * s, 6 * s, 'rgba(255, 248, 224, 0.95)');
  }

  function collectEntities(state, rect) {
    let count = 0;
    const push = (y, kind, ref) => {
      if (count >= entityPool.length) entityPool.push({ y: 0, kind: '', ref: null });
      const slot = entityPool[count];
      slot.y = y;
      slot.kind = kind;
      slot.ref = ref;
      count += 1;
    };
    const inView = (x, y, pad = 90) => x > rect.left - pad && x < rect.right + pad && y > rect.top - pad && y < rect.bottom + pad;
    for (const tree of terrain.trees) if (inView(tree.x, tree.y, 88)) push(tree.y, 'tree', tree);
    for (const rock of terrain.rocks) if (inView(rock.x, rock.y)) push(rock.y, 'rock', rock);
    for (const bush of terrain.bushes) if (inView(bush.x, bush.y)) push(bush.y, 'bush', bush);
    for (const house of HOUSES) if (inView(house.x, house.y, 190)) push(house.y, 'house', house);
    for (const stall of STALLS) if (inView(stall.x, stall.y, 130)) push(stall.y, 'stall', stall);
    for (const [x, y] of LAMPS) if (inView(x, y)) push(y, 'lamp', [x, y]);
    for (const sign of SIGNPOSTS) if (inView(sign.x, sign.y, 130)) push(sign.y, 'sign', sign);
    if (inView(LANDMARKS.village.x, LANDMARKS.village.y)) push(LANDMARKS.village.y + 4, 'well', null);
    if (inView(LANDMARKS.lighthouse.x, LANDMARKS.lighthouse.y, 420)) push(LANDMARKS.lighthouse.y + 34, 'lighthouse', null);
    if (inView(LANDMARKS.windmill.x, LANDMARKS.windmill.y, 320)) push(LANDMARKS.windmill.y + 30, 'windmill', null);
    if (inView(LANDMARKS.shrine.x, LANDMARKS.shrine.y, 300)) push(LANDMARKS.shrine.y + 40, 'shrine', null);
    if (inView(LANDMARKS.frostpeak.x, LANDMARKS.frostpeak.y, 560)) push(LANDMARKS.frostpeak.y + 150, 'mountain', null);
    if (inView(LANDMARKS.camp.x, LANDMARKS.camp.y, 260)) push(LANDMARKS.camp.y + 16, 'camp', null);
    if (inView(LANDMARKS.dock.x, LANDMARKS.dock.y, 300)) push(LANDMARKS.dock.y + 30, 'dock', null);
    if (inView(LANDMARKS.ruins.x, LANDMARKS.ruins.y, 340)) push(LANDMARKS.ruins.y + 30, 'ruins', null);
    for (const npc of state.npcs) if (inView(npc.x, npc.y)) push(npc.y, 'npc', npc);
    for (const animal of state.sheep) if (inView(animal.x, animal.y)) push(animal.y, 'sheep', animal);
    for (const animal of state.rabbits) if (inView(animal.x, animal.y)) push(animal.y, 'rabbit', animal);
    push(state.player.y, 'player', state.player);
    entityPool.length = count;
    entityPool.sort((a, b) => a.y - b.y);
    return entityPool;
  }

  function drawEntity(state, entity, night) {
    const time = state.time;
    switch (entity.kind) {
      case 'tree': drawTree(ctx, entity.ref, time); break;
      case 'rock': drawRock(ctx, entity.ref); break;
      case 'bush': drawBush(ctx, entity.ref, time); break;
      case 'house': drawHouse(ctx, entity.ref, time, night); break;
      case 'stall': drawStall(ctx, entity.ref); break;
      case 'lamp': drawLamp(ctx, entity.ref[0], entity.ref[1], night); break;
      case 'sign': drawSignpost(ctx, entity.ref); break;
      case 'well': drawWell(ctx, LANDMARKS.village.x, LANDMARKS.village.y); break;
      case 'lighthouse': drawLighthouse(ctx, LANDMARKS.lighthouse.x, LANDMARKS.lighthouse.y, time, night, state.beaconLit); break;
      case 'windmill': drawWindmill(ctx, LANDMARKS.windmill.x, LANDMARKS.windmill.y, time, night); break;
      case 'shrine': drawShrine(ctx, LANDMARKS.shrine.x, LANDMARKS.shrine.y, time, night, state.shrineAwakened); break;
      case 'mountain': drawMountain(ctx, LANDMARKS.frostpeak.x, LANDMARKS.frostpeak.y); break;
      case 'camp': drawCamp(ctx, LANDMARKS.camp.x, LANDMARKS.camp.y, time, night); break;
      case 'dock': drawDock(ctx, LANDMARKS.dock.x, LANDMARKS.dock.y, time); break;
      case 'ruins': drawRuins(ctx, LANDMARKS.ruins.x, LANDMARKS.ruins.y); break;
      case 'npc': drawPerson(ctx, entity.ref, entity.ref.x, entity.ref.y, time, night); break;
      case 'player': drawPerson(ctx, entity.ref, entity.ref.x, entity.ref.y, time, night); break;
      case 'sheep': drawSheep(ctx, entity.ref, time); break;
      case 'rabbit': drawRabbit(ctx, entity.ref); break;
      default: break;
    }
  }

  function drawParticles(state) {
    for (const particle of state.particles) {
      if (!particle.active) continue;
      const alpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      if (particle.shape === 'star') {
        drawStar(ctx, particle.x, particle.y, particle.size * 1.7, particle.color);
      } else {
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * (0.5 + alpha * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const text of state.texts) {
      if (!text.active) continue;
      ctx.globalAlpha = clamp(text.life, 0, 1);
      ctx.font = '800 21px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(49, 67, 92, 0.75)';
      ctx.strokeText(text.text, text.x, text.y);
      ctx.fillStyle = text.color;
      ctx.fillText(text.text, text.x, text.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawCritters(state, night) {
    const time = state.time;
    if (night < 0.55) {
      // A flock wheeling across the vale.
      const flockX = ((time * 42) % (WORLD.width + 900)) - 450;
      const flockY = 620 + Math.sin(time * 0.16) * 260;
      for (let i = 0; i < 7; i += 1) {
        const ox = (i % 3) * 52 - 52 + Math.sin(time * 0.9 + i * 2) * 12;
        const oy = Math.floor(i / 3) * 40 - 30 + Math.cos(time * 1.1 + i) * 9;
        drawBird(ctx, flockX + ox, flockY + oy, time, i * 1.7);
      }
      for (const butterfly of butterflies) {
        const x = butterfly.cx + Math.cos(time * butterfly.speed + butterfly.phase) * butterfly.rx;
        const y = butterfly.cy + Math.sin(time * butterfly.speed * 1.37 + butterfly.phase) * butterfly.ry - 26;
        drawButterfly(ctx, x, y, time, butterfly.phase, butterfly.colour);
      }
    }
  }

  function drawQuestGuides(state, screen) {
    if (screen === SCREEN_TITLE || screen === SCREEN_WIN) return;
    const quest = world.currentQuest();
    if (!quest || state.dialogue) return;
    const target = questTarget(quest, state.collectedShards, state.player.x, state.player.y);
    if (!target) return;
    if (quest.kind === 'talk') {
      const npc = state.npcs.find((entry) => entry.id === quest.npc);
      if (npc) drawQuestMarker(ctx, npc.x, npc.y - 118, quest.symbol, state.time);
    } else if (quest.kind === 'place') {
      drawQuestMarker(ctx, LANDMARKS.shrine.x, LANDMARKS.shrine.y - 132, quest.symbol, state.time);
    }
    // A pulsing ring on the ground where the road leads.
    ctx.strokeStyle = `rgba(255, 209, 102, ${0.55 + Math.sin(state.time * 3.4) * 0.3})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(target.x, target.y + 8, 44 + Math.sin(state.time * 3.4) * 8, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawIdleBubbles(state, screen) {
    if (screen !== SCREEN_PLAY || state.dialogue) return;
    const quest = world.currentQuest();
    for (const npc of state.npcs) {
      const dist = Math.hypot(npc.x - state.player.x, npc.y - state.player.y);
      if (dist > 190 || dist < 112) continue;
      if (quest && quest.kind === 'talk' && quest.npc === npc.id) continue;
      const alpha = clamp((190 - dist) / 70, 0, 1);
      drawSpeechBubble(ctx, npc.x, npc.y - 104, IDLE_LINES[npc.id], alpha);
    }
  }

  /** Paint one frame: world, light, then HUD and screens. */
  function draw(state, screen, ui = {}) {
    const camera = state.camera;
    const night = nightFactorAt(state.dayTime);
    // Keep the camera inside the vale.
    const halfW = VIEW.width / 2 / camera.zoom;
    const halfH = VIEW.height / 2 / camera.zoom;
    camera.x = clamp(camera.x, Math.min(halfW, WORLD.width / 2), Math.max(WORLD.width - halfW, WORLD.width / 2));
    camera.y = clamp(camera.y, Math.min(halfH, WORLD.height / 2), Math.max(WORLD.height - halfH, WORLD.height / 2));

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#16222e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, VIEW.width, VIEW.height);
    ctx.clip();

    // World space.
    ctx.save();
    ctx.translate(VIEW.width / 2, VIEW.height / 2);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.x, -camera.y);
    const rect = visibleRect(camera);
    const groundLeft = clamp(rect.left, 0, WORLD.width);
    const groundTop = clamp(rect.top, 0, WORLD.height);
    ctx.drawImage(
      terrain.ground,
      groundLeft, groundTop,
      clamp(rect.right, 0, WORLD.width) - groundLeft,
      clamp(rect.bottom, 0, WORLD.height) - groundTop,
      groundLeft, groundTop,
      clamp(rect.right, 0, WORLD.width) - groundLeft,
      clamp(rect.bottom, 0, WORLD.height) - groundTop,
    );
    drawWaterShimmer(state, rect);
    if (BRIDGE.x > rect.left - 160 && BRIDGE.x < rect.right + 160 && BRIDGE.y > rect.top - 160 && BRIDGE.y < rect.bottom + 160) {
      drawBridge(ctx, BRIDGE.x, BRIDGE.y, BRIDGE.angle);
    }
    // Collectibles glow under everyone's feet.
    for (const spot of world.stardustSpots) {
      if (spot.taken || spot.x < rect.left || spot.x > rect.right || spot.y < rect.top || spot.y > rect.bottom) continue;
      drawCollectible(spot.x, spot.y, state.time, spot.phase, false);
    }
    const quest = world.currentQuest();
    if (quest && quest.kind === 'collect' && screen !== SCREEN_TITLE) {
      quest.shards.forEach(([x, y], index) => {
        if (state.collectedShards.has(index)) return;
        if (x < rect.left - 80 || x > rect.right + 80 || y < rect.top - 260 || y > rect.bottom + 80) return;
        drawCollectible(x, y, state.time, index * 1.3, true);
      });
    }
    if (state.clickTarget) {
      const pulse = (state.time * 2) % 1;
      ctx.strokeStyle = `rgba(255, 233, 163, ${0.85 - pulse * 0.6})`;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.ellipse(state.clickTarget.x, state.clickTarget.y, 12 + pulse * 26, (12 + pulse * 26) * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      drawStar(ctx, state.clickTarget.x, state.clickTarget.y - 16, 8, '#ffe9a3');
    }
    for (const entity of collectEntities(state, rect)) drawEntity(state, entity, night);
    drawCritters(state, night);
    drawParticles(state);
    drawQuestGuides(state, screen);
    drawIdleBubbles(state, screen);
    ctx.restore();

    // The day's light over everything, plus stars as night falls.
    ctx.fillStyle = dayWash(state.dayTime);
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    if (night > 0.25) {
      for (const star of skyStars) {
        const twinkle = 0.45 + 0.55 * Math.sin(state.time * 2.4 + star.phase);
        ctx.globalAlpha = (night - 0.25) * twinkle;
        ctx.fillStyle = '#fff8e0';
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // A gentle vignette to frame the scene.
    ctx.drawImage(vignetteSprite, 0, 0);

    hud.draw(ctx, state, world, screen, ui);
    ctx.restore();
  }

  return { draw, toWorld, resize };
}
