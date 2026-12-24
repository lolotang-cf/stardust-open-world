// Drawing people and critters: the traveller you play, the seven neighbours,
// sheep, rabbits, birds and butterflies. Everyone is drawn from simple shapes
// with a walk bob, swinging arms and a soft shadow — no image files at all.

function shadow(ctx, x, y, rx) {
  ctx.fillStyle = 'rgba(30, 44, 34, 0.24)';
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.2, y, rx, rx * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draw one person standing at (x, y) — y is their feet.
 * person: { color, hat, role, facing (radians), walkPhase, moving, scale }
 */
export function drawPerson(ctx, person, x, y, time, night) {
  const scale = person.scale ?? 1;
  const bob = person.moving ? Math.abs(Math.sin(person.walkPhase)) * 4 : Math.sin(time * 2 + x * 0.01) * 1.2;
  const swing = person.moving ? Math.sin(person.walkPhase) * 9 : 0;
  const flip = Math.cos(person.facing) < 0 ? -1 : 1;
  shadow(ctx, x, y + 2, 17 * scale);
  ctx.save();
  ctx.translate(x, y - bob * scale);
  ctx.scale(flip * scale, scale);

  // Boots stepping under the cloak hem.
  ctx.fillStyle = '#4a3826';
  ctx.beginPath();
  ctx.ellipse(-7 + swing * 0.7, -2, 7, 4.4, 0, 0, Math.PI * 2);
  ctx.ellipse(7 - swing * 0.7, -2, 7, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cloak / robe body.
  ctx.fillStyle = person.color;
  ctx.beginPath();
  ctx.moveTo(-15, -4);
  ctx.quadraticCurveTo(-17, -34, -10, -46);
  ctx.quadraticCurveTo(0, -52, 10, -46);
  ctx.quadraticCurveTo(17, -34, 15, -4);
  ctx.quadraticCurveTo(0, 2, -15, -4);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.beginPath();
  ctx.moveTo(2, -50);
  ctx.quadraticCurveTo(15, -40, 14, -6);
  ctx.quadraticCurveTo(8, -2, 4, -4);
  ctx.closePath();
  ctx.fill();
  // Belt and satchel.
  ctx.fillStyle = 'rgba(74, 56, 38, 0.85)';
  ctx.fillRect(-13, -26, 26, 5);
  ctx.fillStyle = '#8a6844';
  ctx.beginPath();
  ctx.roundRect(8, -24, 13, 15, 3);
  ctx.fill();

  // Arms swinging opposite the steps; the traveller carries a lantern.
  ctx.strokeStyle = person.color;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, -42);
  ctx.lineTo(-16, -24 + swing * 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(11, -42);
  ctx.lineTo(17, -24 - swing * 0.55);
  ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(-16, -22 + swing * 0.55, 4.6, 0, Math.PI * 2);
  ctx.arc(17, -22 - swing * 0.55, 4.6, 0, Math.PI * 2);
  ctx.fill();
  if (person.role === 'traveller') {
    const lx = 21;
    const ly = -16 - swing * 0.55;
    if (night > 0.06) {
      const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, 86);
      halo.addColorStop(0, `rgba(255, 220, 140, ${0.5 * night})`);
      halo.addColorStop(1, 'rgba(255, 220, 140, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly, 86, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#31435c';
    ctx.fillRect(lx - 6, ly - 9, 12, 16);
    ctx.fillStyle = `rgba(255, 224, 150, ${0.55 + night * 0.45})`;
    ctx.fillRect(lx - 4, ly - 6, 8, 10);
  }
  if (person.role === 'elder' || person.role === 'hermit') {
    ctx.strokeStyle = '#7a5c3e';
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(19, -2);
    ctx.lineTo(21, -64);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.arc(21, -68, 5.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head, face and hair or hat by role.
  const headY = -62;
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(0, headY, 14, 0, Math.PI * 2);
  ctx.fill();
  if (person.role === 'keeper' || person.role === 'hermit') {
    ctx.fillStyle = person.role === 'keeper' ? '#8a5a3c' : '#c9ccd4';
    ctx.beginPath();
    ctx.arc(0, headY + 7, 11, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.quadraticCurveTo(0, headY + 26, -11, headY + 7);
    ctx.fill();
  }
  ctx.fillStyle = '#22303c';
  const lookX = Math.cos(person.facing) * 3.4 * flip;
  const lookY = Math.sin(person.facing) * 2.2;
  ctx.beginPath();
  ctx.arc(-5 + lookX, headY + lookY, 2.1, 0, Math.PI * 2);
  ctx.arc(5 + lookX, headY + lookY, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240, 140, 140, 0.55)';
  ctx.beginPath();
  ctx.arc(-9, headY + 5, 3.6, 0, Math.PI * 2);
  ctx.arc(9, headY + 5, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a86a4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(lookX, headY + 4 + lookY, 4.4, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();

  drawHat(ctx, person, headY);
  ctx.restore();
}

function drawHat(ctx, person, headY) {
  ctx.fillStyle = person.hat;
  if (person.role === 'traveller') {
    // Teal hood with a gold scarf.
    ctx.beginPath();
    ctx.arc(0, headY - 2, 16.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(0, headY - 26, -16.5, headY - 2);
    ctx.fill();
    ctx.fillStyle = '#5a3d2b';
    ctx.beginPath();
    ctx.arc(0, headY - 7, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f6c453';
    ctx.beginPath();
    ctx.roundRect(-12, headY + 11, 24, 8, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, headY + 17);
    ctx.lineTo(16, headY + 17);
    ctx.lineTo(13, headY + 32);
    ctx.closePath();
    ctx.fill();
  } else if (person.role === 'elder') {
    ctx.fillStyle = '#d8dbe2';
    ctx.beginPath();
    ctx.arc(0, headY - 8, 13.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, headY - 21, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f6c453';
    ctx.beginPath();
    ctx.arc(9, headY - 16, 3.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (person.role === 'keeper') {
    ctx.beginPath();
    ctx.roundRect(-14, headY - 20, 28, 13, 5);
    ctx.fill();
    ctx.fillRect(-14, headY - 9, 34, 5);
  } else if (person.role === 'fisher' || person.role === 'sage') {
    ctx.beginPath();
    ctx.ellipse(0, headY - 9, 21, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, headY - 10, 12, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (person.role === 'merchant') {
    ctx.beginPath();
    ctx.arc(0, headY - 3, 15, Math.PI * 0.9, Math.PI * 2.1);
    ctx.quadraticCurveTo(0, headY - 24, -15, headY - 3);
    ctx.fill();
    ctx.fillStyle = '#f6c453';
    ctx.beginPath();
    ctx.arc(12, headY - 12, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (person.role === 'child') {
    ctx.fillStyle = '#6e4c30';
    ctx.beginPath();
    ctx.arc(-13, headY - 6, 6.5, 0, Math.PI * 2);
    ctx.arc(13, headY - 6, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, headY - 7, 13.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = person.hat;
    ctx.beginPath();
    ctx.arc(-13, headY - 12, 4, 0, Math.PI * 2);
    ctx.arc(13, headY - 12, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, headY - 4, 15, Math.PI, Math.PI * 2);
    ctx.fill();
  }
}

/** A rounded speech bubble with a tail, centred above (x, y). */
export function drawSpeechBubble(ctx, x, y, text, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '600 17px system-ui, sans-serif';
  const width = ctx.measureText(text).width + 30;
  const height = 38;
  const left = x - width / 2;
  const top = y - height;
  ctx.fillStyle = 'rgba(255, 250, 238, 0.96)';
  ctx.strokeStyle = 'rgba(110, 76, 48, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(left, top, width, height, 12);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 8, top + height - 2);
  ctx.lineTo(x, top + height + 11);
  ctx.lineTo(x + 8, top + height - 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#31435c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, top + height / 2 + 1);
  ctx.restore();
}

/** The floating gold ! or ? above whoever the current quest points at. */
export function drawQuestMarker(ctx, x, y, symbol, time) {
  const bobY = y + Math.sin(time * 3.2) * 6;
  const halo = ctx.createRadialGradient(x, bobY, 2, x, bobY, 34);
  halo.addColorStop(0, 'rgba(255, 209, 102, 0.65)');
  halo.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, bobY, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6c453';
  ctx.strokeStyle = '#8c6420';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x, bobY, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5d4310';
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, x, bobY + 1);
}

/** A woolly sheep grazing in the pasture. */
export function drawSheep(ctx, sheep, time) {
  const bob = sheep.moving ? Math.abs(Math.sin(sheep.walkPhase)) * 2.4 : 0;
  shadow(ctx, sheep.x, sheep.y, 24);
  ctx.fillStyle = '#4a4238';
  for (const dx of [-13, 11]) ctx.fillRect(sheep.x + dx - 3, sheep.y - 12, 6, 12);
  ctx.fillStyle = '#f4efe4';
  const puffs = [[0, -26, 21], [-17, -20, 15], [17, -20, 15], [-8, -36, 15], [9, -36, 15]];
  for (const [dx, dy, r] of puffs) {
    ctx.beginPath();
    ctx.arc(sheep.x + dx, sheep.y + dy - bob, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const headDip = sheep.moving ? 0 : (Math.sin(time * 0.7 + sheep.phase) > 0.4 ? 12 : 0);
  ctx.fillStyle = '#5d5348';
  ctx.beginPath();
  ctx.ellipse(sheep.x + 30 * sheep.facing, sheep.y - 26 + headDip, 11, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(sheep.x + 33 * sheep.facing, sheep.y - 29 + headDip, 2.6, 0, Math.PI * 2);
  ctx.fill();
}

/** A rabbit that hops around the meadow. */
export function drawRabbit(ctx, rabbit) {
  const hop = rabbit.moving ? Math.abs(Math.sin(rabbit.walkPhase)) * 12 : 0;
  shadow(ctx, rabbit.x, rabbit.y, 13);
  const y = rabbit.y - hop;
  ctx.fillStyle = '#cfd4da';
  ctx.beginPath();
  ctx.ellipse(rabbit.x, y - 11, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(rabbit.x + 13 * rabbit.facing, y - 19, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b7c8';
  for (const dx of [-3, 3]) {
    ctx.beginPath();
    ctx.ellipse(rabbit.x + 13 * rabbit.facing + dx, y - 36, 3.6, 11, dx * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(rabbit.x - 15 * rabbit.facing, y - 14, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22303c';
  ctx.beginPath();
  ctx.arc(rabbit.x + 16 * rabbit.facing, y - 21, 1.9, 0, Math.PI * 2);
  ctx.fill();
}

/** One bird of a wheeling flock, wings flapping. */
export function drawBird(ctx, x, y, time, phase) {
  const flap = Math.sin(time * 10 + phase) * 7;
  ctx.strokeStyle = 'rgba(49, 67, 92, 0.85)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 15, y - flap);
  ctx.quadraticCurveTo(x - 5, y + 3, x, y);
  ctx.quadraticCurveTo(x + 5, y + 3, x + 15, y - flap);
  ctx.stroke();
}

/** A butterfly drifting over flowers, wings opening and closing. */
export function drawButterfly(ctx, x, y, time, phase, colour) {
  const open = 0.35 + Math.abs(Math.sin(time * 9 + phase)) * 0.65;
  ctx.fillStyle = colour;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(x + side * 7 * open, y - 3, 8 * open, 5.4, side * -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + side * 6 * open, y + 4, 6.4 * open, 4.4, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#31435c';
  ctx.beginPath();
  ctx.ellipse(x, y, 2.2, 6.4, 0, 0, Math.PI * 2);
  ctx.fill();
}
