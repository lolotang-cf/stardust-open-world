// The screenshot scenes behind ?shot=start|explore|landmark|win. Each stages
// a real moment of the game — same world, same rules, same renderer — with
// the player, quest, camera and hour set so the frame shows the vale at its
// most complete: map, character, route, landmarks and task in one glance.
import { STEP } from './config.js';
import { LANDMARKS } from './landmarks.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_WIN } from './hud.js';

const IDLE = { moveX: 0, moveY: 0, sprint: false, interact: false };

function settle(world, seconds) {
  for (let i = 0; i < seconds / STEP; i += 1) world.step(STEP, IDLE, true);
}

function placePlayer(world, x, y, facing, moving = false) {
  const player = world.state.player;
  player.x = x;
  player.y = y;
  player.vx = 0;
  player.vy = 0;
  player.facing = facing;
  player.moving = moving;
  player.walkPhase = 1.9;
}

function placeCamera(world, x, y, zoom) {
  const camera = world.state.camera;
  camera.x = x;
  camera.y = y;
  camera.zoom = zoom;
  camera.zoomTarget = zoom;
}

function setQuest(world, index, shardCount = 0, collected = []) {
  world.state.questIndex = index;
  world.state.shardCount = shardCount;
  world.state.collectedShards = new Set(collected);
}

/** Title vista: morning over Emberwick, the meadow road and Mirror Lake. */
function stageStart(world) {
  world.reset();
  world.state.dayTime = 0.37;
  world.state.discovered = new Set(['village', 'meadow', 'lake', 'lighthouse']);
  settle(world, 2.5);
  world.state.dayTime = 0.37;
  placePlayer(world, 1246, 1018, Math.atan2(-0.62, -0.78), true);
  placeCamera(world, 1330, 1080, 0.6);
  world.state.banner = null;
  return SCREEN_TITLE;
}

/** Exploration panorama: golden afternoon on the lighthouse road, mid-quest. */
function stageExplore(world) {
  world.reset();
  setQuest(world, 1, 3, [0, 1, 3]);
  world.state.stardust = 7;
  world.state.elapsed = 214;
  world.state.discovered = new Set(['village', 'meadow', 'lake', 'dock', 'windmill']);
  world.state.dayTime = 0.64;
  settle(world, 2.5);
  world.state.dayTime = 0.64;
  placePlayer(world, 1246, 1018, Math.atan2(-0.62, -0.78), true);
  placeCamera(world, 1310, 1146, 0.66);
  world.burst(1178, 1212, 26, ['#ffe9a3', '#ffd166', '#ffffff'], 130, 1.2, 5);
  world.floatText(1178, 1146, 'Shard 3 / 5');
  world.state.banner = null;
  return SCREEN_PLAY;
}

/** Landmark close-up: dusk at Gullwatch as the relit beacon sweeps the sea. */
function stageLandmark(world) {
  world.reset();
  setQuest(world, 2);
  world.state.beaconLit = true;
  world.state.stardust = 11;
  world.state.elapsed = 486;
  world.state.discovered = new Set(['village', 'meadow', 'lake', 'dock', 'windmill', 'lighthouse']);
  world.state.dayTime = 0.785;
  settle(world, 2.5);
  world.state.dayTime = 0.785;
  world.state.time = 2.35;
  placePlayer(world, 712, 668, Math.atan2(-0.5, -0.86));
  const keeper = world.state.npcs.find((npc) => npc.id === 'keeper');
  keeper.x = 664;
  keeper.y = 650;
  keeper.facing = Math.atan2(668 - 650, 712 - 664);
  placeCamera(world, 742, 548, 1.0);
  world.state.dialogue = {
    lines: [['Bram the Keeper', 'There! Gullwatch shines again. But the sky needs its heart, and hearts freeze high.']],
    index: 0,
    onDone: null,
  };
  world.burst(LANDMARKS.lighthouse.x, LANDMARKS.lighthouse.y - 274, 40, ['#ffe9a3', '#ffd166', '#ffffff'], 160, 1.5, 5);
  world.state.banner = null;
  return SCREEN_PLAY;
}

/** Victory: night fireworks over the Moonshrine, the Star Heart restored. */
function stageWin(world) {
  world.reset();
  setQuest(world, 6);
  world.state.beaconLit = true;
  world.state.shrineAwakened = true;
  world.state.won = true;
  world.state.stardust = 23;
  world.state.elapsed = 754;
  world.state.discovered = new Set([
    'village', 'meadow', 'lake', 'dock', 'windmill',
    'lighthouse', 'shrine', 'camp', 'frostpeak', 'oasis',
  ]);
  world.state.dayTime = 0.87;
  settle(world, 1.5);
  world.state.dayTime = 0.87;
  placePlayer(world, LANDMARKS.shrine.x + 8, LANDMARKS.shrine.y + 96, -Math.PI / 2);
  const elder = world.state.npcs.find((npc) => npc.id === 'elder');
  elder.x = LANDMARKS.shrine.x - 118;
  elder.y = LANDMARKS.shrine.y + 108;
  elder.facing = -0.7;
  const child = world.state.npcs.find((npc) => npc.id === 'child');
  child.x = LANDMARKS.shrine.x + 122;
  child.y = LANDMARKS.shrine.y + 112;
  child.facing = -2.2;
  placeCamera(world, LANDMARKS.shrine.x, LANDMARKS.shrine.y + 30, 0.74);
  world.launchFireworks();
  settle(world, 0.55);
  world.state.dayTime = 0.87;
  placeCamera(world, LANDMARKS.shrine.x, LANDMARKS.shrine.y + 30, 0.74);
  placePlayer(world, LANDMARKS.shrine.x + 8, LANDMARKS.shrine.y + 96, -Math.PI / 2);
  world.state.banner = null;
  return SCREEN_WIN;
}

/** Set the world to the named screenshot scene; returns the screen to draw. */
export function stageShot(name, world) {
  if (name === 'explore') return stageExplore(world);
  if (name === 'landmark') return stageLandmark(world);
  if (name === 'win') return stageWin(world);
  return stageStart(world);
}
