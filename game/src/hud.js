// Everything drawn over the world: the quest tracker, minimap and big map,
// stardust counter, day clock, banners, dialogue, and the title, pause and
// victory screens. Panels are parchment-dark with gold trim, readable at a
// glance even shrunk to thumbnail size.
import { VIEW, WORLD, PALETTE, FONT, FONT_UI, GAME_TITLE, GAME_SUBTITLE } from './config.js';
import { clamp } from './random.js';
import { LANDMARKS, ROADS, drawStar } from './landmarks.js';
import { questTarget } from './quests.js';
import { phaseNameAt, nightFactorAt } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';

function panel(ctx, x, y, w, h, radius = 14) {
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, value, x, y, size, colour, align = 'left', font = FONT_UI, weight = 600) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function wrapText(ctx, value, maxWidth) {
  const words = value.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

export function formatTime(seconds) {
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

export function createHud(terrain) {
  // A thumbnail of the painted ground becomes both maps, so the map always
  // matches the world the player is crossing.
  const mapThumb = document.createElement('canvas');
  mapThumb.width = 480;
  mapThumb.height = 320;
  mapThumb.getContext('2d').drawImage(terrain.ground, 0, 0, 480, 320);

  function drawMapContents(ctx, state, world, x, y, w, h, labelled) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.clip();
    ctx.drawImage(mapThumb, x, y, w, h);
    const sx = (wx) => x + (wx / WORLD.width) * w;
    const sy = (wy) => y + (wy / WORLD.height) * h;
    // Roads over the thumbnail.
    ctx.strokeStyle = 'rgba(255, 240, 200, 0.85)';
    ctx.lineWidth = labelled ? 3 : 1.8;
    ctx.lineCap = 'round';
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([rx, ry], i) => (i === 0 ? ctx.moveTo(sx(rx), sy(ry)) : ctx.lineTo(sx(rx), sy(ry))));
      ctx.stroke();
    }
    // Landmark pins.
    for (const [key, spot] of Object.entries(LANDMARKS)) {
      const found = state.discovered.has(key);
      ctx.fillStyle = found ? '#f6c453' : 'rgba(255, 246, 224, 0.75)';
      ctx.strokeStyle = 'rgba(49, 67, 92, 0.8)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx(spot.x), sy(spot.y), labelled ? 6 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (labelled) {
        ctx.font = '700 15px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(22, 34, 46, 0.85)';
        const labelY = sy(spot.y) - 14;
        ctx.strokeText(spot.name, sx(spot.x), labelY);
        ctx.fillStyle = '#fff6e0';
        ctx.fillText(spot.name, sx(spot.x), labelY);
      }
    }
    // Quest star, pulsing.
    const quest = world.currentQuest();
    if (quest) {
      const target = questTarget(quest, state.collectedShards, state.player.x, state.player.y);
      if (target) {
        const pulse = 1 + Math.sin(state.time * 4) * 0.22;
        drawStar(ctx, sx(target.x), sy(target.y), (labelled ? 15 : 11) * pulse, '#ffd166');
        drawStar(ctx, sx(target.x), sy(target.y), (labelled ? 8 : 6) * pulse, '#fff8e0');
      }
    }
    // The player: a white dot with a facing tick and a soft ring.
    const px = sx(state.player.x);
    const py = sy(state.player.y);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(px, py, labelled ? 11 : 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, labelled ? 6 : 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1f8a8c';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(state.player.facing) * (labelled ? 17 : 12), py + Math.sin(state.player.facing) * (labelled ? 17 : 12));
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.stroke();
  }

  function drawMinimap(ctx, state, world) {
    const w = 252;
    const h = 168;
    const x = VIEW.width - w - 18;
    const y = 18;
    panel(ctx, x - 8, y - 8, w + 16, h + 40, 16);
    text(ctx, 'STARDUST VALE', x + 4, y + h + 15, 14, PALETTE.parchmentDim, 'left', FONT_UI, 800);
    text(ctx, 'M — big map', x + w - 4, y + h + 15, 13, 'rgba(232, 220, 192, 0.75)', 'right');
    // North arrow.
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(x + w - 12, y + 8);
    ctx.lineTo(x + w - 5, y + 24);
    ctx.lineTo(x + w - 19, y + 24);
    ctx.closePath();
    ctx.fill();
    text(ctx, 'N', x + w - 12, y + 36, 12, PALETTE.parchment, 'center', FONT_UI, 800);
    drawMapContents(ctx, state, world, x, y, w, h, false);
  }

  function drawQuestTracker(ctx, state, world) {
    const quest = world.currentQuest();
    const x = 18;
    const y = 18;
    const w = 372;
    const h = quest ? 104 : 64;
    panel(ctx, x, y, w, h, 16);
    drawStar(ctx, x + 30, y + 32, 15, PALETTE.gold);
    if (!quest) {
      text(ctx, 'The sky shines again', x + 56, y + 32, 21, PALETTE.parchment, 'left', FONT, 700);
      text(ctx, 'Free roam — the vale is yours.', x + 56, y + 56, 15, PALETTE.parchmentDim);
      return;
    }
    text(ctx, `QUEST ${state.questIndex + 1} OF 6`, x + 56, y + 22, 13, PALETTE.gold, 'left', FONT_UI, 800);
    text(ctx, quest.title, x + 56, y + 46, 23, PALETTE.parchment, 'left', FONT, 700);
    const objective = quest.objective;
    ctx.font = `600 15.5px ${FONT_UI}`;
    const lines = wrapText(ctx, objective, w - 76);
    lines.slice(0, 2).forEach((line, i) => {
      text(ctx, line, x + 56, y + 72 + i * 19, 15.5, PALETTE.parchmentDim);
    });
    // Distance to the gold star.
    const target = questTarget(quest, state.collectedShards, state.player.x, state.player.y);
    if (target) {
      const metres = Math.round(Math.hypot(target.x - state.player.x, target.y - state.player.y) / 10);
      text(ctx, `${metres} m`, x + w - 16, y + 24, 16, PALETTE.quest, 'right', FONT_UI, 800);
    }
    if (quest.kind === 'collect') {
      for (let i = 0; i < quest.needed; i += 1) {
        drawStar(ctx, x + 62 + i * 26, y + h - 16, 9, i < state.shardCount ? '#ffd166' : 'rgba(255, 246, 224, 0.3)');
      }
    }
  }

  function drawCounters(ctx, state) {
    const x = 18;
    const y = 134;
    panel(ctx, x, y, 372, 46, 14);
    drawStar(ctx, x + 28, y + 23, 12, '#ffd166');
    text(ctx, `Stardust ${state.stardust} / ${state.stardustTotal}`, x + 50, y + 23, 17, PALETTE.parchment, 'left', FONT_UI, 700);
    text(ctx, `Landmarks ${state.discovered.size} / ${Object.keys(LANDMARKS).length}`, x + 356, y + 23, 16, PALETTE.parchmentDim, 'right');
  }

  function drawClock(ctx, state) {
    const w = 216;
    const x = VIEW.width / 2 - w / 2;
    const y = 18;
    panel(ctx, x, y, w, 52, 26);
    // Sun and moon ride a little arc across the pill.
    const arcCx = x + 52;
    const arcCy = y + 40;
    const angle = Math.PI - ((state.dayTime - 0.25 + 1) % 1) * Math.PI * 2;
    ctx.strokeStyle = 'rgba(255, 246, 224, 0.4)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(arcCx, arcCy, 30, Math.PI, Math.PI * 2);
    ctx.stroke();
    const sunAngle = Math.PI + clamp((state.dayTime - 0.25) / 0.5, 0, 1) * Math.PI;
    const moonAngle = Math.PI + clamp(((state.dayTime + 0.5) % 1 - 0.25) / 0.5, 0, 1) * Math.PI;
    const night = nightFactorAt(state.dayTime);
    if (state.dayTime > 0.24 && state.dayTime < 0.76) {
      const sx = arcCx + Math.cos(sunAngle) * 30;
      const sy = arcCy + Math.sin(sunAngle) * 30;
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(sx, sy, 8.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.8)';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + state.time * 0.4;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * 11, sy + Math.sin(a) * 11);
        ctx.lineTo(sx + Math.cos(a) * 15, sy + Math.sin(a) * 15);
        ctx.stroke();
      }
    }
    if (state.dayTime >= 0.76 || state.dayTime <= 0.24) {
      const mx = arcCx + Math.cos(moonAngle) * 30;
      const my = arcCy + Math.sin(moonAngle) * 30;
      ctx.fillStyle = '#e8ecf4';
      ctx.beginPath();
      ctx.arc(mx, my, 7.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.panel;
      ctx.beginPath();
      ctx.arc(mx + 3.6, my - 2, 6.4, 0, Math.PI * 2);
      ctx.fill();
    }
    void angle;
    text(ctx, phaseNameAt(state.dayTime), x + 100, y + 26, 19, PALETTE.parchment, 'left', FONT, 700);
  }

  function drawObjectiveArrow(ctx, state, world) {
    const quest = world.currentQuest();
    if (!quest || state.dialogue) return;
    const target = questTarget(quest, state.collectedShards, state.player.x, state.player.y);
    if (!target) return;
    const camera = state.camera;
    const screenX = VIEW.width / 2 + (target.x - camera.x) * camera.zoom;
    const screenY = VIEW.height / 2 + (target.y - camera.y) * camera.zoom;
    const margin = 64;
    if (screenX > margin && screenX < VIEW.width - margin && screenY > margin && screenY < VIEW.height - margin) return;
    const cx = clamp(screenX, margin + 30, VIEW.width - margin - 30);
    const cy = clamp(screenY, margin + 44, VIEW.height - margin - 30);
    const angle = Math.atan2(screenY - VIEW.height / 2, screenX - VIEW.width / 2);
    const metres = Math.round(Math.hypot(target.x - state.player.x, target.y - state.player.y) / 10);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(24, 34, 48, 0.85)';
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(17, 0);
    ctx.lineTo(-7, -11);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-7, 11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    text(ctx, `${metres} m`, cx, cy + 42, 15, PALETTE.parchment, 'center', FONT_UI, 800);
  }

  function drawBanner(ctx, state) {
    if (!state.banner) return;
    const { title, subtitle, t, duration } = state.banner;
    const fadeIn = clamp(t / 0.35, 0, 1);
    const fadeOut = clamp((duration - t) / 0.5, 0, 1);
    const alpha = Math.min(fadeIn, fadeOut);
    const slide = (1 - fadeIn) * -26;
    ctx.save();
    ctx.globalAlpha = alpha;
    const w = 620;
    const x = VIEW.width / 2 - w / 2;
    const y = 190 + slide;
    panel(ctx, x, y, w, 84, 18);
    drawStar(ctx, x + 44, y + 42, 17, PALETTE.gold);
    drawStar(ctx, x + w - 44, y + 42, 17, PALETTE.gold);
    text(ctx, title, VIEW.width / 2, y + 31, 26, PALETTE.parchment, 'center', FONT, 700);
    text(ctx, subtitle, VIEW.width / 2, y + 60, 17, PALETTE.quest, 'center');
    ctx.restore();
  }

  function drawDialogue(ctx, state) {
    if (!state.dialogue) return;
    const [speaker, line] = state.dialogue.lines[state.dialogue.index];
    const w = 860;
    const x = VIEW.width / 2 - w / 2;
    const y = VIEW.height - 158;
    panel(ctx, x, y, w, 128, 18);
    // Speaker portrait medallion.
    ctx.fillStyle = speaker === 'You' ? '#1f8a8c' : '#6e4a8c';
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 62, y + 64, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath();
    ctx.arc(x + 62, y + 56, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22303c';
    ctx.beginPath();
    ctx.arc(x + 54, y + 54, 3, 0, Math.PI * 2);
    ctx.arc(x + 70, y + 54, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a86a4a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x + 62, y + 60, 7, 0.25 * Math.PI, 0.75 * Math.PI);
    ctx.stroke();
    text(ctx, speaker, x + 126, y + 32, 21, PALETTE.gold, 'left', FONT, 700);
    ctx.font = `500 20px ${FONT_UI}`;
    wrapText(ctx, line, w - 170).slice(0, 2).forEach((wrapped, i) => {
      text(ctx, wrapped, x + 126, y + 64 + i * 27, 20, PALETTE.parchment, 'left', FONT_UI, 500);
    });
    const pulse = 0.6 + Math.sin(state.time * 4) * 0.4;
    ctx.save();
    ctx.globalAlpha = pulse;
    text(ctx, 'E / Click ▸', x + w - 26, y + 104, 16, PALETTE.quest, 'right', FONT_UI, 800);
    ctx.restore();
  }

  function drawTitle(ctx, state, world) {
    // A soft shade at the foot of the vista so the title sits on the world.
    const shade = ctx.createLinearGradient(0, VIEW.height * 0.34, 0, VIEW.height);
    shade.addColorStop(0, 'rgba(16, 26, 40, 0)');
    shade.addColorStop(1, 'rgba(16, 26, 40, 0.72)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    drawMinimap(ctx, state, world);

    const cx = VIEW.width / 2;
    drawStar(ctx, cx - 318, 452, 17, PALETTE.gold);
    drawStar(ctx, cx + 318, 452, 17, PALETTE.gold);
    ctx.font = `700 96px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(22, 34, 46, 0.85)';
    ctx.strokeText(GAME_TITLE, cx, 452);
    const titleGradient = ctx.createLinearGradient(0, 404, 0, 500);
    titleGradient.addColorStop(0, '#fff3cf');
    titleGradient.addColorStop(1, '#f6c453');
    ctx.fillStyle = titleGradient;
    ctx.fillText(GAME_TITLE, cx, 452);
    text(ctx, GAME_SUBTITLE, cx, 516, 27, PALETTE.parchment, 'center', FONT, 600);
    text(
      ctx,
      'The stars fell in the night. Cross the vale — village, lighthouse, snowpeak and shrine — and set the sky alight again.',
      cx, 556, 18.5, 'rgba(255, 246, 224, 0.92)', 'center', FONT_UI, 500,
    );

    // Feature chips.
    const chips = ['11 landmarks', '6 quests', 'Day & night', '36 hidden stardust'];
    ctx.font = `700 16px ${FONT_UI}`;
    const widths = chips.map((chip) => ctx.measureText(chip).width + 36);
    let chipX = cx - widths.reduce((a, b) => a + b, 0) / 2 - 18;
    chips.forEach((chip, i) => {
      panel(ctx, chipX, 584, widths[i], 36, 18);
      text(ctx, chip, chipX + widths[i] / 2, 603, 16, PALETTE.parchment, 'center', FONT_UI, 700);
      chipX += widths[i] + 12;
    });

    const pulse = 0.72 + Math.sin(state.time * 3.4) * 0.28;
    ctx.save();
    ctx.globalAlpha = pulse;
    text(ctx, 'Press Enter or click to begin', cx, 658, 24, '#ffe9a3', 'center', FONT, 700);
    ctx.restore();
    text(
      ctx,
      'WASD / arrows — walk   ·   Shift — sprint   ·   E — talk   ·   M — map   ·   Click — walk there',
      cx, 692, 16, 'rgba(255, 246, 224, 0.85)', 'center',
    );
  }

  function drawWin(ctx, state, world) {
    const shade = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    shade.addColorStop(0, 'rgba(16, 26, 40, 0.55)');
    shade.addColorStop(0.35, 'rgba(16, 26, 40, 0)');
    shade.addColorStop(0.72, 'rgba(16, 26, 40, 0)');
    shade.addColorStop(1, 'rgba(16, 26, 40, 0.72)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    drawMinimap(ctx, state, world);
    const cx = VIEW.width / 2 - 70;
    drawStar(ctx, cx - 392, 84, 20, '#ffd166');
    drawStar(ctx, cx + 392, 84, 20, '#ffd166');
    ctx.font = `700 58px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(22, 34, 46, 0.85)';
    ctx.strokeText('The Star Heart Shines Again!', cx, 84);
    const titleGradient = ctx.createLinearGradient(0, 52, 0, 116);
    titleGradient.addColorStop(0, '#fff3cf');
    titleGradient.addColorStop(1, '#f6c453');
    ctx.fillStyle = titleGradient;
    ctx.fillText('The Star Heart Shines Again!', cx, 84);
    text(ctx, 'Gullwatch burns, the Moonshrine glows, and the vale sleeps under a whole sky.', cx, 134, 19, PALETTE.parchment, 'center', FONT_UI, 600);
    // Stats strip along the foot, leaving the shrine and fireworks centre stage.
    const w = 760;
    const x = cx - w / 2;
    const y = 548;
    panel(ctx, x, y, w, 118, 20);
    const stats = [
      ['Time', formatTime(state.elapsed)],
      ['Stardust', `${state.stardust} / ${state.stardustTotal}`],
      ['Landmarks', `${state.discovered.size} / ${Object.keys(LANDMARKS).length}`],
      ['Quests', '6 / 6'],
    ];
    stats.forEach(([label, value], i) => {
      const sx = x + 104 + i * 186;
      text(ctx, value, sx, y + 38, 34, PALETTE.quest, 'center', FONT, 700);
      text(ctx, label.toUpperCase(), sx, y + 72, 14, PALETTE.parchmentDim, 'center', FONT_UI, 800);
    });
    const pulse = 0.72 + Math.sin(state.time * 3.4) * 0.28;
    ctx.save();
    ctx.globalAlpha = pulse;
    text(ctx, 'Press Enter to wander the vale again', cx, y + 98, 18, '#ffe9a3', 'center', FONT, 700);
    ctx.restore();
  }

  function drawPaused(ctx) {
    ctx.fillStyle = 'rgba(16, 26, 40, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const cx = VIEW.width / 2;
    panel(ctx, cx - 300, 168, 600, 384, 22);
    text(ctx, 'Paused', cx, 222, 44, PALETTE.parchment, 'center', FONT, 700);
    const rows = [
      ['WASD / Arrow keys', 'Walk the vale'],
      ['Shift', 'Sprint (watch stamina)'],
      ['E / Space / Click', 'Talk and continue'],
      ['Click the world', 'Walk there'],
      ['M / Tab', 'Big map'],
      ['N', 'Sound on / off'],
      ['P / Esc', 'Pause'],
    ];
    rows.forEach(([key, does], i) => {
      text(ctx, key, cx - 252, 282 + i * 36, 18, PALETTE.quest, 'left', FONT_UI, 800);
      text(ctx, does, cx + 252, 282 + i * 36, 18, PALETTE.parchmentDim, 'right');
    });
  }

  function drawBigMap(ctx, state, world) {
    ctx.fillStyle = 'rgba(16, 26, 40, 0.62)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const w = 1008;
    const h = 672;
    const x = VIEW.width / 2 - w / 2;
    const y = 14;
    panel(ctx, x - 14, y - 6, w + 28, h + 44, 20);
    drawMapContents(ctx, state, world, x, y, w, h, true);
    text(ctx, 'Stardust Vale — follow the gold star', VIEW.width / 2, y + h + 20, 19, PALETTE.parchment, 'center', FONT, 700);
  }

  function drawPlayHud(ctx, state, world, ui) {
    drawQuestTracker(ctx, state, world);
    drawCounters(ctx, state);
    drawClock(ctx, state);
    drawMinimap(ctx, state, world);
    drawObjectiveArrow(ctx, state, world);
    drawBanner(ctx, state);
    // Controls hint, bottom-left.
    text(
      ctx,
      'WASD walk · Shift sprint · E talk · M map · P pause',
      20, VIEW.height - 22, 15, 'rgba(255, 246, 224, 0.88)', 'left', FONT_UI, 700,
    );
    if (ui.muted) text(ctx, 'Sound off (N)', VIEW.width - 20, VIEW.height - 22, 15, 'rgba(255, 246, 224, 0.8)', 'right', FONT_UI, 700);
    // Stamina bar appears while sprinting or recovering.
    const stamina = state.player.stamina;
    if (stamina < 99) {
      const w = 240;
      const x = VIEW.width / 2 - w / 2;
      const y = VIEW.height - 44;
      panel(ctx, x - 6, y - 6, w + 12, 24, 12);
      ctx.fillStyle = state.player.exhausted ? '#e06a4f' : '#8ee08a';
      ctx.beginPath();
      ctx.roundRect(x, y, (w * stamina) / 100, 12, 6);
      ctx.fill();
    }
    // Talk prompt above the player.
    if (state.prompt && !state.dialogue) {
      const camera = state.camera;
      const px = VIEW.width / 2 + (state.player.x - camera.x) * camera.zoom;
      const py = VIEW.height / 2 + (state.player.y - camera.y) * camera.zoom;
      const label = state.prompt.text;
      ctx.font = `800 16px ${FONT_UI}`;
      const w = ctx.measureText(label).width + 30;
      panel(ctx, px - w / 2, py - 132, w, 36, 18);
      text(ctx, label, px, py - 113, 16, PALETTE.parchment, 'center', FONT_UI, 800);
    }
    drawDialogue(ctx, state);
    // Touch joystick.
    if (ui.joystick && ui.joystick.active) {
      const rect = ui.canvasRect;
      const scaleX = VIEW.width / rect.width;
      const scaleY = VIEW.height / rect.height;
      const baseX = (ui.joystick.baseX - rect.left) * scaleX;
      const baseY = (ui.joystick.baseY - rect.top) * scaleY;
      ctx.strokeStyle = 'rgba(255, 246, 224, 0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(baseX, baseY, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
      ctx.beginPath();
      ctx.arc(baseX + ui.joystick.dx * scaleX, baseY + ui.joystick.dy * scaleY, 24, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** Draw the HUD and screen furniture for the current screen. */
  function draw(ctx, state, world, screen, ui = {}) {
    if (screen === SCREEN_TITLE) {
      drawTitle(ctx, state, world);
      return;
    }
    if (screen === SCREEN_WIN) {
      drawWin(ctx, state, world);
      drawBanner(ctx, state);
      return;
    }
    drawPlayHud(ctx, state, world, ui);
    if (ui.mapOpen) drawBigMap(ctx, state, world);
    if (screen === SCREEN_PAUSED) drawPaused(ctx);
  }

  return { draw };
}
