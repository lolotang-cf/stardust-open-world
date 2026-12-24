// Drawing the vale's plants: oaks, pines, snow pines, blossom trees, palms,
// cacti, bushes and boulders. Each sways a little in the same breeze, phased
// by its own seed so the forest never moves in lockstep.

function groundShadow(ctx, x, y, rx) {
  ctx.fillStyle = 'rgba(30, 44, 34, 0.13)';
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.25, y, rx, rx * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
}

function trunk(ctx, x, y, height, width) {
  ctx.fillStyle = '#6e4c30';
  ctx.beginPath();
  ctx.moveTo(x - width, y);
  ctx.lineTo(x - width * 0.45, y - height);
  ctx.lineTo(x + width * 0.45, y - height);
  ctx.lineTo(x + width, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(46, 30, 18, 0.35)';
  ctx.fillRect(x + width * 0.1, y - height, width * 0.4, height);
}

/** A round-canopied oak (or, in pink, a blossom tree) with layered leaf blobs. */
function drawCanopyTree(ctx, tree, time, colours, fruit) {
  const s = tree.scale;
  const sway = Math.sin(time * 1.1 + tree.phase) * 3 * s;
  groundShadow(ctx, tree.x, tree.y, 40 * s);
  trunk(ctx, tree.x, tree.y, 44 * s, 9 * s);
  const blobs = [
    [0, -92, 46], [-36, -70, 34], [36, -70, 34], [-18, -108, 32], [20, -106, 30], [0, -66, 36],
  ];
  blobs.forEach(([dx, dy, r], i) => {
    ctx.fillStyle = colours[i % colours.length];
    ctx.beginPath();
    ctx.arc(tree.x + dx * s + sway * (1 + dy / -140), tree.y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.arc(tree.x - 14 * s + sway, tree.y - 106 * s, 19 * s, 0, Math.PI * 2);
  ctx.fill();
  if (fruit) {
    ctx.fillStyle = fruit;
    for (let i = 0; i < 5; i += 1) {
      const angle = tree.phase + i * 2.4;
      ctx.beginPath();
      ctx.arc(
        tree.x + Math.cos(angle) * 34 * s + sway,
        tree.y - 84 * s + Math.sin(angle) * 26 * s,
        4.4 * s, 0, Math.PI * 2,
      );
      ctx.fill();
    }
  }
}

/** A tiered pine; snow pines wear white on every tier. */
function drawPine(ctx, tree, time, snowy) {
  const s = tree.scale;
  const sway = Math.sin(time * 0.9 + tree.phase) * 2 * s;
  groundShadow(ctx, tree.x, tree.y, 34 * s);
  trunk(ctx, tree.x, tree.y, 30 * s, 8 * s);
  const tiers = [
    [52, -26, -78], [42, -62, -112], [30, -96, -142],
  ];
  tiers.forEach(([halfWidth, baseY, tipY], i) => {
    const lean = sway * (i + 1) * 0.5;
    ctx.fillStyle = snowy ? '#3d6e5c' : '#2f6e46';
    ctx.beginPath();
    ctx.moveTo(tree.x - halfWidth * s, tree.y + baseY * s);
    ctx.quadraticCurveTo(tree.x + lean, tree.y + (baseY - 16) * s, tree.x + lean, tree.y + tipY * s);
    ctx.quadraticCurveTo(tree.x + lean, tree.y + (baseY - 16) * s, tree.x + halfWidth * s, tree.y + baseY * s);
    ctx.quadraticCurveTo(tree.x, tree.y + (baseY + 12) * s, tree.x - halfWidth * s, tree.y + baseY * s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.moveTo(tree.x + lean, tree.y + tipY * s);
    ctx.lineTo(tree.x + halfWidth * s, tree.y + baseY * s);
    ctx.lineTo(tree.x, tree.y + (baseY + 6) * s);
    ctx.closePath();
    ctx.fill();
    if (snowy) {
      ctx.fillStyle = 'rgba(244, 248, 252, 0.92)';
      ctx.beginPath();
      ctx.moveTo(tree.x - halfWidth * 0.62 * s, tree.y + (baseY - 22) * s);
      ctx.quadraticCurveTo(tree.x + lean, tree.y + tipY * s, tree.x + halfWidth * 0.62 * s, tree.y + (baseY - 22) * s);
      ctx.quadraticCurveTo(tree.x, tree.y + (baseY - 34) * s, tree.x - halfWidth * 0.62 * s, tree.y + (baseY - 22) * s);
      ctx.fill();
    }
  });
}

/** A leaning palm with arcing fronds and coconuts. */
function drawPalm(ctx, tree, time) {
  const s = tree.scale;
  const sway = Math.sin(time * 1.3 + tree.phase) * 4 * s;
  groundShadow(ctx, tree.x, tree.y, 36 * s);
  ctx.strokeStyle = '#9a744c';
  ctx.lineWidth = 11 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tree.x, tree.y);
  ctx.quadraticCurveTo(tree.x + 14 * s, tree.y - 58 * s, tree.x + 30 * s + sway, tree.y - 104 * s);
  ctx.stroke();
  const topX = tree.x + 30 * s + sway;
  const topY = tree.y - 104 * s;
  ctx.strokeStyle = '#3f9e57';
  ctx.lineWidth = 7 * s;
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI * 0.95 + (i / 6) * Math.PI * 1.05 + Math.sin(time * 1.3 + tree.phase + i) * 0.04;
    const length = 62 * s;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(
      topX + Math.cos(angle) * length * 0.6,
      topY + Math.sin(angle) * length * 0.6 - 14 * s,
      topX + Math.cos(angle) * length,
      topY + Math.sin(angle) * length + 22 * s,
    );
    ctx.stroke();
  }
  ctx.fillStyle = '#7a5c3e';
  for (const dx of [-8, 6, 0]) {
    ctx.beginPath();
    ctx.arc(topX + dx * s, topY + 8 * s, 6 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A saguaro cactus with one raised arm and a desert flower. */
function drawCactus(ctx, tree) {
  const s = tree.scale;
  groundShadow(ctx, tree.x, tree.y, 26 * s);
  ctx.fillStyle = '#4d8c5a';
  const body = (x, y, w, h) => {
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h, w, h, w / 2);
    ctx.fill();
  };
  body(tree.x, tree.y, 30 * s, 96 * s);
  body(tree.x - 30 * s, tree.y - 34 * s, 18 * s, 44 * s);
  ctx.fillRect(tree.x - 32 * s, tree.y - 52 * s, 20 * s, 16 * s);
  body(tree.x + 30 * s, tree.y - 48 * s, 18 * s, 54 * s);
  ctx.fillRect(tree.x + 12 * s, tree.y - 66 * s, 20 * s, 16 * s);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(tree.x - 10 * s, tree.y - 92 * s, 6 * s, 88 * s);
  ctx.fillStyle = '#f2a7c3';
  ctx.beginPath();
  ctx.arc(tree.x, tree.y - 100 * s, 7 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(tree.x, tree.y - 100 * s, 3 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawTree(ctx, tree, time) {
  if (tree.kind === 'oak') drawCanopyTree(ctx, tree, time, ['#4d9448', '#5da34e', '#3f8340'], tree.phase > 2.4 ? '#e06a4f' : null);
  else if (tree.kind === 'blossom') drawCanopyTree(ctx, tree, time, ['#f2b8d0', '#f7c9dc', '#eaa4c4'], null);
  else if (tree.kind === 'pine') drawPine(ctx, tree, time, false);
  else if (tree.kind === 'snowpine') drawPine(ctx, tree, time, true);
  else if (tree.kind === 'palm') drawPalm(ctx, tree, time);
  else if (tree.kind === 'cactus') drawCactus(ctx, tree);
}

/** A mossy (or snow-capped) boulder. */
export function drawRock(ctx, rock) {
  const s = rock.scale;
  groundShadow(ctx, rock.x, rock.y, 30 * s);
  ctx.fillStyle = '#98a4ae';
  ctx.beginPath();
  ctx.moveTo(rock.x - 30 * s, rock.y);
  ctx.lineTo(rock.x - 20 * s, rock.y - 26 * s);
  ctx.lineTo(rock.x + 2 * s, rock.y - 38 * s);
  ctx.lineTo(rock.x + 26 * s, rock.y - 20 * s);
  ctx.lineTo(rock.x + 32 * s, rock.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(70, 88, 108, 0.4)';
  ctx.beginPath();
  ctx.moveTo(rock.x + 2 * s, rock.y - 38 * s);
  ctx.lineTo(rock.x + 26 * s, rock.y - 20 * s);
  ctx.lineTo(rock.x + 32 * s, rock.y);
  ctx.lineTo(rock.x + 6 * s, rock.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = rock.snow ? 'rgba(244, 248, 252, 0.95)' : 'rgba(93, 163, 78, 0.75)';
  ctx.beginPath();
  ctx.ellipse(rock.x - 4 * s, rock.y - 32 * s, 16 * s, 7 * s, -0.25, 0, Math.PI * 2);
  ctx.fill();
}

/** A leafy bush, sometimes dotted with berries. */
export function drawBush(ctx, bush, time) {
  const s = bush.scale;
  const sway = Math.sin(time * 1.6 + bush.x * 0.01) * 1.6 * s;
  groundShadow(ctx, bush.x, bush.y, 26 * s);
  const blobs = [[0, -20, 24], [-20, -12, 17], [20, -12, 17], [0, -34, 16]];
  blobs.forEach(([dx, dy, r], i) => {
    ctx.fillStyle = i % 2 ? '#5da34e' : '#4d9448';
    ctx.beginPath();
    ctx.arc(bush.x + dx * s + sway, bush.y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  });
  if (bush.berries) {
    ctx.fillStyle = '#c94f7d';
    for (let i = 0; i < 6; i += 1) {
      const angle = i * 2.39 + bush.x;
      ctx.beginPath();
      ctx.arc(bush.x + Math.cos(angle) * 20 * s + sway, bush.y - 20 * s + Math.sin(angle) * 13 * s, 3.4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
