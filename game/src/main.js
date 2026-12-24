// Boot and the one loop: build the vale, read input every frame, advance the
// world in fixed 1/60s steps, and paint. Screens: title vista, play, pause,
// victory. ?shot=start|explore|landmark|win stages a frozen scene instead
// and sets window.__shotReady once painted, for screenshots.
import { STEP } from './config.js';
import { paintGround, scatterVegetation } from './terrain.js';
import {
  createWorld, nightFactorAt,
  EVENT_COLLECT, EVENT_QUEST, EVENT_TALK, EVENT_DISCOVER, EVENT_WIN,
} from './world.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE, ACTION_MAP, ACTION_MUTE } from './input.js';
import { createRenderer, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_WIN } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const VALE_SEED = 20261224;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : VALE_SEED;

const canvas = document.getElementById('game');
const status = document.getElementById('status');

const terrain = {
  ground: paintGround(seed),
  ...scatterVegetation(seed),
};
const world = createWorld(seed, terrain);
const renderer = createRenderer(canvas, terrain, world);
const audio = createAudio();

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const screen = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, screen, {});
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** ?bench=1 measures simulation + paint cost over 240 frames, for tuning. */
function runBench() {
  stageShot('explore', world);
  const frames = 240;
  const runFrames = () => {
    const started = performance.now();
    for (let i = 0; i < frames; i += 1) {
      world.step(STEP, { moveX: 0.7, moveY: -0.7, sprint: true, interact: false });
      renderer.draw(world.state, SCREEN_PLAY, {});
    }
    return (performance.now() - started) / frames;
  };
  window.__benchWideMs = runFrames();
  world.state.camera.zoom = 1;
  world.state.camera.zoomTarget = 1;
  window.__benchMs = runFrames();
  document.title = `bench ${window.__benchMs.toFixed(2)}ms`;
  window.__shotReady = true;
}

function runGame() {
  const input = createInput(canvas, (x, y) => renderer.toWorld(x, y));
  let screen = SCREEN_TITLE;
  let mapOpen = false;
  let accumulator = 0;
  let last = performance.now();
  let titleAngle = 0;

  function startGame() {
    world.reset();
    accumulator = 0;
    mapOpen = false;
    screen = SCREEN_PLAY;
    world.showBanner('Quest 1 — A Sky Gone Dim', 'Speak with Elder Mira in Emberwick');
    announce('Playing Stardust Vale. Quest: speak with Elder Mira in Emberwick.');
  }

  function handleEvents(events) {
    if (events & EVENT_COLLECT) audio.collect();
    if (events & EVENT_QUEST) {
      audio.questComplete();
      const quest = world.currentQuest();
      announce(quest ? `Quest complete. New quest: ${quest.objective}` : 'All quests complete.');
    }
    if (events & EVENT_TALK) audio.talk();
    if (events & EVENT_DISCOVER) audio.discover();
    if (events & EVENT_WIN) {
      audio.win();
      screen = SCREEN_WIN;
      announce('The Star Heart shines again. You win!');
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (!actions) return;
    audio.unlock();
    if (actions & ACTION_MUTE) audio.toggleMute();
    if (screen === SCREEN_TITLE && (actions & ACTION_CONFIRM)) startGame();
    else if (screen === SCREEN_WIN && (actions & ACTION_CONFIRM)) {
      // Keep wandering the vale you saved.
      world.state.won = false;
      screen = SCREEN_PLAY;
      announce('Free roam. The vale is yours.');
    } else if (screen === SCREEN_PLAY && (actions & ACTION_PAUSE)) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (screen === SCREEN_PAUSED && (actions & (ACTION_PAUSE | ACTION_CONFIRM))) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    } else if (screen === SCREEN_PLAY && (actions & ACTION_MAP)) {
      mapOpen = !mapOpen;
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();

    const click = input.takeClick();
    if (click && screen === SCREEN_PLAY && !mapOpen && !world.state.dialogue) {
      world.state.clickTarget = click;
    }

    if (screen === SCREEN_TITLE) {
      // Attract mode: the vale lives, the camera drifts over the village.
      while (accumulator >= STEP) {
        world.step(STEP, { moveX: 0, moveY: 0, sprint: false, interact: false }, true);
        accumulator -= STEP;
      }
      titleAngle += 0.00045;
      const camera = world.state.camera;
      camera.x = 1500 + Math.sin(titleAngle) * 260;
      camera.y = 1120 + Math.cos(titleAngle * 0.8) * 130;
      camera.zoomTarget = 0.6;
      camera.zoom += (camera.zoomTarget - camera.zoom) * 0.03;
    } else if (screen === SCREEN_PLAY || screen === SCREEN_WIN) {
      while (accumulator >= STEP) {
        const snapshot = screen === SCREEN_PLAY
          ? input.snapshot()
          : { moveX: 0, moveY: 0, sprint: false, interact: false };
        if (mapOpen) snapshot.moveX = snapshot.moveY = 0;
        handleEvents(world.step(STEP, snapshot));
        accumulator -= STEP;
        if (screen !== SCREEN_PLAY && screen !== SCREEN_WIN) break;
      }
      audio.update(1 / 60, nightFactorAt(world.state.dayTime));
    } else {
      accumulator = 0;
      input.snapshot();
    }

    renderer.draw(world.state, screen, {
      mapOpen,
      muted: audio.muted,
      joystick: input.joystick,
      canvasRect: canvas.getBoundingClientRect(),
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
  });
  window.addEventListener('keydown', () => audio.unlock(), { once: true });
  canvas.addEventListener('pointerdown', () => audio.unlock(), { once: true });

  announce('Stardust Vale. Press Enter or click to begin.');
  requestAnimationFrame(frame);
}

if (params.has('bench')) runBench();
else if (shot) runShot(shot);
else runGame();
