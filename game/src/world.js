// The simulation: player movement and collision, the quest chain, neighbours,
// animals, collectibles, particles and the day cycle. No drawing and no DOM —
// step() advances one fixed tick from an input snapshot and returns event
// flags, so sound and announcements can react without the world knowing them.
import { WORLD, PLAYER, DAY_LENGTH, DAY_START, INTERACT_RADIUS, COLLECT_RADIUS } from './config.js';
import { createRandom, clamp, distance } from './random.js';
import { biomeAt, isWater } from './terrain.js';
import { LANDMARKS, NPCS, BRIDGE, structureSolids } from './landmarks.js';
import { QUESTS, IDLE_LINES } from './quests.js';

export const EVENT_COLLECT = 1;
export const EVENT_QUEST = 2;
export const EVENT_DIALOGUE = 4;
export const EVENT_WIN = 8;
export const EVENT_DISCOVER = 16;
export const EVENT_TALK = 32;

const PARTICLE_POOL = 460;
const TEXT_POOL = 24;
const OPTIONAL_STARDUST = 36;

/** How dark it is at a point in the cycle: 0 at noon, 1 in deep night. */
export function nightFactorAt(dayTime) {
  const sun = Math.sin((dayTime - 0.25) * Math.PI * 2);
  return clamp(0.55 - sun * 0.85, 0, 1);
}

/** A friendly name for the time of day, for the HUD clock. */
export function phaseNameAt(dayTime) {
  if (dayTime < 0.22 || dayTime > 0.86) return 'Night';
  if (dayTime < 0.32) return 'Dawn';
  if (dayTime < 0.44) return 'Morning';
  if (dayTime < 0.58) return 'Midday';
  if (dayTime < 0.7) return 'Afternoon';
  if (dayTime < 0.8) return 'Dusk';
  return 'Evening';
}

export function createWorld(seed, terrain) {
  const random = createRandom(seed);
  const solids = structureSolids();
  for (const tree of terrain.trees) {
    if (tree.kind !== 'cactus') solids.push([tree.x, tree.y, 15 * tree.scale]);
  }
  for (const rock of terrain.rocks) solids.push([rock.x, rock.y, 24 * rock.scale]);

  const player = {
    x: PLAYER.startX, y: PLAYER.startY, vx: 0, vy: 0,
    facing: -Math.PI / 2, walkPhase: 0, moving: false,
    stamina: PLAYER.staminaMax, exhausted: false,
    color: '#1f8a8c', hat: '#17686b', role: 'traveller', scale: 1.12,
  };
  const camera = { x: player.x, y: player.y, zoom: 1, zoomTarget: 1 };
  const npcs = NPCS.map((def) => ({
    ...def, homeX: def.x, homeY: def.y, facing: Math.PI / 2,
    walkPhase: 0, moving: false, wanderTimer: random() * 4, tx: def.x, ty: def.y,
    scale: def.role === 'child' ? 0.72 : 1.05,
  }));
  const sheep = [];
  for (let i = 0; i < 7; i += 1) {
    sheep.push({
      x: 2320 + random() * 340, y: 1380 + random() * 260,
      tx: 0, ty: 0, walkPhase: random() * 6, moving: false,
      facing: random() < 0.5 ? -1 : 1, phase: random() * 6, timer: random() * 5,
    });
  }
  const rabbits = [];
  for (let i = 0; i < 6; i += 1) {
    rabbits.push({
      x: 1050 + random() * 520, y: 900 + random() * 380,
      tx: 0, ty: 0, walkPhase: random() * 6, moving: false,
      facing: 1, timer: random() * 4,
    });
  }
  const particles = [];
  for (let i = 0; i < PARTICLE_POOL; i += 1) {
    particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 3, color: '#fff', gravity: 0, shape: 'dot' });
  }
  const texts = [];
  for (let i = 0; i < TEXT_POOL; i += 1) texts.push({ active: false, x: 0, y: 0, life: 0, text: '', color: '#fff' });

  const state = {
    player, camera, npcs, sheep, rabbits, particles, texts,
    time: 0, elapsed: 0, dayTime: DAY_START,
    questIndex: 0, collectedShards: new Set(), shardCount: 0,
    stardust: 0, stardustTotal: OPTIONAL_STARDUST,
    beaconLit: false, shrineAwakened: false, won: false, winTimer: 0,
    dialogue: null, banner: null, prompt: null,
    discovered: new Set(['village']),
    clickTarget: null, combo: 0,
  };
  let stardustSpots = [];

  function scatterStardust() {
    const rng = createRandom(seed ^ 0x3d91);
    stardustSpots = [];
    let attempts = 0;
    while (stardustSpots.length < OPTIONAL_STARDUST && attempts < 4000) {
      attempts += 1;
      const x = 140 + rng() * (WORLD.width - 280);
      const y = 140 + rng() * (WORLD.height - 280);
      if (isWater(x, y)) continue;
      if (distance(x, y, LANDMARKS.village.x, LANDMARKS.village.y) < 240) continue;
      if (stardustSpots.some((spot) => distance(x, y, spot.x, spot.y) < 230)) continue;
      stardustSpots.push({ x, y, taken: false, phase: rng() * Math.PI * 2 });
    }
    state.stardustTotal = stardustSpots.length;
  }

  function reset() {
    player.x = PLAYER.startX;
    player.y = PLAYER.startY;
    player.vx = 0;
    player.vy = 0;
    player.facing = -Math.PI / 2;
    player.stamina = PLAYER.staminaMax;
    camera.x = player.x;
    camera.y = player.y - 40;
    camera.zoom = 1;
    camera.zoomTarget = 1;
    state.time = 0;
    state.elapsed = 0;
    state.dayTime = DAY_START;
    state.questIndex = 0;
    state.collectedShards = new Set();
    state.shardCount = 0;
    state.stardust = 0;
    state.beaconLit = false;
    state.shrineAwakened = false;
    state.won = false;
    state.winTimer = 0;
    state.dialogue = null;
    state.banner = null;
    state.prompt = null;
    state.discovered = new Set(['village']);
    state.clickTarget = null;
    for (const particle of particles) particle.active = false;
    for (const text of texts) text.active = false;
    for (const npc of npcs) {
      npc.x = npc.homeX;
      npc.y = npc.homeY;
    }
    scatterStardust();
  }

  function spawnParticle(x, y, vx, vy, life, size, color, gravity = 0, shape = 'dot') {
    for (const particle of particles) {
      if (particle.active) continue;
      particle.active = true;
      particle.x = x;
      particle.y = y;
      particle.vx = vx;
      particle.vy = vy;
      particle.life = life;
      particle.maxLife = life;
      particle.size = size;
      particle.color = color;
      particle.gravity = gravity;
      particle.shape = shape;
      return;
    }
  }

  function burst(x, y, count, colours, speed, life, size, gravity = -30) {
    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2;
      const velocity = speed * (0.35 + random() * 0.85);
      spawnParticle(
        x, y,
        Math.cos(angle) * velocity, Math.sin(angle) * velocity - speed * 0.35,
        life * (0.6 + random() * 0.7), size * (0.6 + random() * 0.8),
        colours[Math.floor(random() * colours.length)], gravity,
        random() < 0.4 ? 'star' : 'dot',
      );
    }
  }

  function floatText(x, y, text, color = '#ffe9a3') {
    for (const slot of texts) {
      if (slot.active) continue;
      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.life = 1.5;
      slot.text = text;
      slot.color = color;
      return;
    }
  }

  function showBanner(title, subtitle) {
    state.banner = { title, subtitle, t: 0, duration: 3.6 };
  }

  function currentQuest() {
    return QUESTS[state.questIndex] ?? null;
  }

  function startDialogue(lines, onDone) {
    state.dialogue = { lines, index: 0, onDone };
    player.vx = 0;
    player.vy = 0;
    state.clickTarget = null;
  }

  /** Advance the chain: banner, world changes (beacon, shrine), next quest. */
  function completeQuest() {
    const quest = currentQuest();
    if (!quest) return 0;
    if (quest.id === 'lighthouse') {
      state.beaconLit = true;
      burst(LANDMARKS.lighthouse.x, LANDMARKS.lighthouse.y - 270, 70, ['#ffe9a3', '#ffd166', '#ffffff'], 190, 1.6, 5);
    }
    if (quest.id === 'shrine') {
      state.shrineAwakened = true;
      state.winTimer = 2.6;
      launchFireworks();
    }
    state.questIndex += 1;
    state.collectedShards = new Set();
    state.shardCount = 0;
    const next = currentQuest();
    if (next) showBanner(`Quest complete — ${quest.title}`, `New quest: ${next.title}`);
    return EVENT_QUEST;
  }

  function launchFireworks() {
    const colours = ['#ffd166', '#f2a7c3', '#8ee08a', '#7ac7e8', '#ffe9a3', '#c39bd3'];
    for (let shell = 0; shell < 9; shell += 1) {
      const cx = LANDMARKS.shrine.x + (random() - 0.5) * 760;
      const cy = LANDMARKS.shrine.y - 190 - random() * 240;
      burst(cx, cy, 42, [colours[shell % colours.length], '#ffffff'], 230, 1.9, 5.4, 130);
    }
  }

  function blocked(x, y) {
    if (x < 46 || y < 46 || x > WORLD.width - 46 || y > WORLD.height - 46) return true;
    const onBridge = distance(x, y, BRIDGE.x, BRIDGE.y) < 86;
    const onDock = x > 1138 && x < 1222 && y > 1728 && y < 1880;
    if (!onBridge && !onDock && isWater(x, y)) return true;
    for (const [sx, sy, radius] of solids) {
      const dx = x - sx;
      if (dx > radius + 20 || dx < -radius - 20) continue;
      const dy = y - sy;
      if (dx * dx + dy * dy < (radius + PLAYER.radius * 0.55) ** 2) return true;
    }
    return false;
  }

  function movePlayer(dt, input) {
    let wantX = input.moveX;
    let wantY = input.moveY;
    if (wantX === 0 && wantY === 0 && state.clickTarget) {
      const dx = state.clickTarget.x - player.x;
      const dy = state.clickTarget.y - player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 18) state.clickTarget = null;
      else {
        wantX = dx / dist;
        wantY = dy / dist;
      }
    } else if (wantX !== 0 || wantY !== 0) {
      state.clickTarget = null;
    }
    const length = Math.hypot(wantX, wantY);
    if (length > 1) {
      wantX /= length;
      wantY /= length;
    }
    const sprinting = input.sprint && length > 0 && !player.exhausted;
    const speed = sprinting ? PLAYER.sprintSpeed : PLAYER.walkSpeed;
    if (sprinting) {
      player.stamina -= PLAYER.staminaDrain * dt;
      if (player.stamina <= 0) {
        player.stamina = 0;
        player.exhausted = true;
      }
    } else {
      player.stamina = Math.min(PLAYER.staminaMax, player.stamina + PLAYER.staminaRegen * dt);
      if (player.exhausted && player.stamina > 30) player.exhausted = false;
    }
    const chase = Math.min(1, PLAYER.accel * dt / speed);
    player.vx += (wantX * speed - player.vx) * chase;
    player.vy += (wantY * speed - player.vy) * chase;
    if (length > 0) player.facing = Math.atan2(wantY, wantX);
    player.moving = Math.hypot(player.vx, player.vy) > 24;
    if (player.moving) {
      player.walkPhase += dt * (sprinting ? 13 : 9.5);
      if (random() < dt * (sprinting ? 16 : 7)) {
        spawnParticle(player.x, player.y - 2, -player.vx * 0.12, -14 - random() * 16, 0.55, 4.6, 'rgba(230, 218, 190, 0.8)', -12);
      }
    }
    const nextX = player.x + player.vx * dt;
    if (!blocked(nextX, player.y)) player.x = nextX;
    else player.vx = 0;
    const nextY = player.y + player.vy * dt;
    if (!blocked(player.x, nextY)) player.y = nextY;
    else player.vy = 0;
  }

  function updateNeighbours(dt) {
    const quest = currentQuest();
    for (const npc of npcs) {
      const distToPlayer = distance(npc.x, npc.y, player.x, player.y);
      const isQuestNpc = quest && quest.kind === 'talk' && quest.npc === npc.id;
      if (distToPlayer < 240) {
        npc.facing = Math.atan2(player.y - npc.y, player.x - npc.x);
        npc.moving = false;
        continue;
      }
      if (isQuestNpc || npc.role === 'keeper' || npc.role === 'fisher' || npc.role === 'sage') {
        npc.moving = false;
        continue;
      }
      npc.wanderTimer -= dt;
      if (npc.wanderTimer <= 0) {
        npc.wanderTimer = 2.5 + random() * 4;
        const range = npc.role === 'child' ? 150 : 80;
        npc.tx = npc.homeX + (random() - 0.5) * range * 2;
        npc.ty = npc.homeY + (random() - 0.5) * range;
      }
      const dx = npc.tx - npc.x;
      const dy = npc.ty - npc.y;
      const dist = Math.hypot(dx, dy);
      npc.moving = dist > 8;
      if (npc.moving) {
        const speed = npc.role === 'child' ? 120 : 62;
        npc.x += (dx / dist) * speed * dt;
        npc.y += (dy / dist) * speed * dt;
        npc.facing = Math.atan2(dy, dx);
        npc.walkPhase += dt * 9;
      }
    }
  }

  function updateAnimals(dt) {
    for (const animal of [...sheep, ...rabbits]) {
      animal.timer -= dt;
      if (animal.timer <= 0) {
        animal.timer = 2 + random() * 5;
        const home = sheep.includes(animal) ? { x: 2490, y: 1510, rx: 260, ry: 180 } : { x: 1310, y: 1090, rx: 330, ry: 240 };
        animal.tx = home.x + (random() - 0.5) * home.rx * 2;
        animal.ty = home.y + (random() - 0.5) * home.ry * 2;
      }
      const dx = animal.tx - animal.x;
      const dy = animal.ty - animal.y;
      const dist = Math.hypot(dx, dy);
      animal.moving = dist > 10;
      if (animal.moving) {
        const speed = sheep.includes(animal) ? 44 : 130;
        animal.x += (dx / dist) * speed * dt;
        animal.y += (dy / dist) * speed * dt;
        animal.facing = dx < 0 ? -1 : 1;
        animal.walkPhase += dt * (sheep.includes(animal) ? 7 : 11);
      }
    }
  }

  function ambientParticles(dt) {
    const night = nightFactorAt(state.dayTime);
    const biome = biomeAt(player.x, player.y);
    if (night > 0.45 && random() < dt * 9 && (biome === 'forest' || biome === 'meadow' || biome === 'grass')) {
      spawnParticle(
        player.x + (random() - 0.5) * 900, player.y + (random() - 0.5) * 560,
        (random() - 0.5) * 26, -8 - random() * 18, 2.6, 3.4, '#ffe9a3', -4,
      );
    }
    if (biome === 'snow' && random() < dt * 26) {
      spawnParticle(
        player.x + (random() - 0.5) * 1100, player.y - 380 + random() * 120,
        -24 - random() * 30, 52 + random() * 46, 5.5, 3.6, 'rgba(255,255,255,0.95)', 0,
      );
    }
    if (distance(player.x, player.y, LANDMARKS.camp.x + 96, LANDMARKS.camp.y + 22) < 620 && random() < dt * 7) {
      spawnParticle(LANDMARKS.camp.x + 96, LANDMARKS.camp.y + 6, (random() - 0.5) * 18, -46 - random() * 30, 1.3, 3.2, '#f2a03c', -26);
    }
    if (biome === 'forest' && random() < dt * 4) {
      spawnParticle(
        player.x + (random() - 0.5) * 900, player.y - 320 + random() * 160,
        -16 - random() * 22, 34 + random() * 22, 4.2, 4.2, 'rgba(140, 200, 110, 0.9)', 6,
      );
    }
  }

  function checkCollectibles() {
    let events = 0;
    const quest = currentQuest();
    if (quest && quest.kind === 'collect') {
      quest.shards.forEach(([x, y], index) => {
        if (state.collectedShards.has(index)) return;
        if (distance(player.x, player.y, x, y) > COLLECT_RADIUS) return;
        state.collectedShards.add(index);
        state.shardCount += 1;
        state.combo += 1;
        burst(x, y - 26, 30, ['#ffe9a3', '#ffd166', '#ffffff'], 150, 1.1, 5);
        floatText(x, y - 76, `Shard ${state.shardCount} / ${quest.needed}`);
        events |= EVENT_COLLECT;
        if (state.shardCount >= quest.needed) {
          startDialogue(quest.dialogue, () => completeQuest());
          events |= EVENT_DIALOGUE;
        }
      });
    }
    for (const spot of stardustSpots) {
      if (spot.taken) continue;
      if (distance(player.x, player.y, spot.x, spot.y) > COLLECT_RADIUS) continue;
      spot.taken = true;
      state.stardust += 1;
      burst(spot.x, spot.y - 24, 22, ['#ffe9a3', '#f6c453', '#ffffff'], 120, 1, 4.6);
      floatText(spot.x, spot.y - 70, '+1 stardust');
      events |= EVENT_COLLECT;
    }
    return events;
  }

  function checkQuestTriggers(input) {
    let events = 0;
    const quest = currentQuest();
    state.prompt = null;
    if (!quest || state.dialogue) return events;
    if (quest.kind === 'talk') {
      const npc = npcs.find((entry) => entry.id === quest.npc);
      if (npc && distance(player.x, player.y, npc.x, npc.y) < INTERACT_RADIUS) {
        startDialogue(quest.dialogue, () => completeQuest());
        events |= EVENT_DIALOGUE | EVENT_TALK;
        return events;
      }
    }
    if (quest.kind === 'place' && distance(player.x, player.y, LANDMARKS.shrine.x, LANDMARKS.shrine.y + 44) < 110) {
      startDialogue(quest.dialogue, () => completeQuest());
      events |= EVENT_DIALOGUE;
      return events;
    }
    // Idle conversation with whoever is close.
    for (const npc of npcs) {
      if (distance(player.x, player.y, npc.x, npc.y) < INTERACT_RADIUS) {
        state.prompt = { npcId: npc.id, text: `E — Talk to ${npc.name}` };
        if (input.interact) {
          startDialogue([[npc.name, IDLE_LINES[npc.id]]], null);
          events |= EVENT_TALK | EVENT_DIALOGUE;
        }
        break;
      }
    }
    return events;
  }

  function checkDiscovery() {
    for (const [key, spot] of Object.entries(LANDMARKS)) {
      if (state.discovered.has(key)) continue;
      if (distance(player.x, player.y, spot.x, spot.y) < 300) {
        state.discovered.add(key);
        showBanner(`Discovered — ${spot.name}`, `${state.discovered.size} of ${Object.keys(LANDMARKS).length} landmarks found`);
        burst(player.x, player.y - 60, 24, ['#ffe9a3', '#8ee08a', '#ffffff'], 110, 1.1, 4.6);
        return EVENT_DISCOVER;
      }
    }
    return 0;
  }

  /**
   * Advance one fixed step. input: { moveX, moveY, sprint, interact }.
   * When `attract` is true (title screen), the vale lives on without the player.
   */
  function step(dt, input, attract = false) {
    let events = 0;
    state.time += dt;
    state.dayTime = (state.dayTime + dt / DAY_LENGTH) % 1;
    if (state.banner) {
      state.banner.t += dt;
      if (state.banner.t > state.banner.duration) state.banner = null;
    }
    for (const particle of particles) {
      if (!particle.active) continue;
      particle.life -= dt;
      if (particle.life <= 0) {
        particle.active = false;
        continue;
      }
      particle.vy += particle.gravity * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
    }
    for (const text of texts) {
      if (!text.active) continue;
      text.life -= dt;
      text.y -= 34 * dt;
      if (text.life <= 0) text.active = false;
    }
    updateNeighbours(dt);
    updateAnimals(dt);
    ambientParticles(dt);

    if (state.dialogue) {
      player.moving = false;
      if (input.interact) {
        state.dialogue.index += 1;
        events |= EVENT_DIALOGUE;
        if (state.dialogue.index >= state.dialogue.lines.length) {
          const done = state.dialogue.onDone;
          state.dialogue = null;
          if (done) events |= done() ?? 0;
        }
      }
    } else if (!attract && !state.won) {
      state.elapsed += dt;
      movePlayer(dt, input);
      events |= checkCollectibles();
      events |= checkQuestTriggers(input);
      events |= checkDiscovery();
    }

    if (state.winTimer > 0) {
      state.winTimer -= dt;
      if (random() < dt * 2.4) launchFireworks();
      if (state.winTimer <= 0 && !state.won) {
        state.won = true;
        events |= EVENT_WIN;
      }
    }

    // Camera leans toward the walk direction and eases after the player.
    const lookX = player.x + Math.cos(player.facing) * (player.moving ? 58 : 0);
    const lookY = player.y - 30 + Math.sin(player.facing) * (player.moving ? 40 : 0);
    const follow = 1 - Math.exp(-4.4 * dt);
    camera.x += (lookX - camera.x) * follow;
    camera.y += (lookY - camera.y) * follow;
    camera.zoom += (camera.zoomTarget - camera.zoom) * (1 - Math.exp(-2.6 * dt));
    return events;
  }

  reset();
  return {
    state,
    step,
    reset,
    currentQuest,
    burst,
    floatText,
    showBanner,
    launchFireworks,
    get stardustSpots() { return stardustSpots; },
  };
}
