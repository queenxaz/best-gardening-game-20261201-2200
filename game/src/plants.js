// plants.js — all the drawn art for crops and weather: every plant is drawn
// from code at four growth stages, and every weather icon is a vector shape
// (no emoji, so the art renders the same in any browser).

// A four-point sparkle, used on ripe crops.
export function drawSparkle(ctx, x, y, r, time, phase) {
  const pulse = 0.6 + 0.4 * Math.sin(time * 3 + phase);
  const rr = r * pulse;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255, 240, 150, 0.95)';
  ctx.beginPath();
  ctx.moveTo(0, -rr);
  ctx.quadraticCurveTo(rr * 0.25, -rr * 0.25, rr, 0);
  ctx.quadraticCurveTo(rr * 0.25, rr * 0.25, 0, rr);
  ctx.quadraticCurveTo(-rr * 0.25, rr * 0.25, -rr, 0);
  ctx.quadraticCurveTo(-rr * 0.25, -rr * 0.25, 0, -rr);
  ctx.fill();
  ctx.restore();
}

function leaf(ctx, x, y, rx, ry, rot, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, yTop, yBottom, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, yBottom);
  ctx.quadraticCurveTo(x + 4, (yTop + yBottom) / 2, x, yTop);
  ctx.stroke();
}

// Draw one crop inside a plot. (cx, cy) is the plot centre, s scales the art
// to the plot, stage is 0..3, time drives the sparkle.
export function drawCrop(ctx, crop, stage, cx, cy, s, time) {
  const base = cy + 34 * s;
  ctx.save();
  if (stage === 0) {
    // Freshly sown seeds: three dots on a little mound.
    ctx.fillStyle = '#5d3d22';
    ctx.beginPath();
    ctx.ellipse(cx, base, 26 * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d9a0';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, base - 4 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (stage === 1) {
    // Sprout: a short stem and two leaves.
    stem(ctx, cx, base - 26 * s, base, crop.stem);
    leaf(ctx, cx - 10 * s, base - 22 * s, 11 * s, 5 * s, -0.5, crop.leaf);
    leaf(ctx, cx + 10 * s, base - 22 * s, 11 * s, 5 * s, 0.5, crop.leaf);
    ctx.restore();
    return;
  }
  if (stage === 2) {
    drawGrowing(ctx, crop, cx, base, s);
    ctx.restore();
    return;
  }
  // Stage 3: mature plant, fruit showing, golden glow and sparkles.
  ctx.save();
  ctx.strokeStyle = `rgba(255, 215, 90, ${0.55 + 0.3 * Math.sin(time * 2.5)})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, base - 20 * s, 52 * s, 40 * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  drawGrowing(ctx, crop, cx, base, s);
  drawFruit(ctx, crop, cx, base, s);
  drawSparkle(ctx, cx - 34 * s, base - 52 * s, 7, time, 0);
  drawSparkle(ctx, cx + 36 * s, base - 30 * s, 5, time, 2);
  drawSparkle(ctx, cx + 8 * s, base - 66 * s, 5, time, 4);
  ctx.restore();
}

function drawGrowing(ctx, crop, cx, base, s) {
  const L = crop.leaf;
  switch (crop.id) {
    case 'pea': {
      stem(ctx, cx, base - 52 * s, base, crop.stem);
      stem(ctx, cx - 14 * s, base - 38 * s, base, crop.stem);
      stem(ctx, cx + 14 * s, base - 38 * s, base, crop.stem);
      leaf(ctx, cx - 20 * s, base - 34 * s, 13 * s, 7 * s, -0.6, L);
      leaf(ctx, cx + 20 * s, base - 34 * s, 13 * s, 7 * s, 0.6, L);
      leaf(ctx, cx, base - 50 * s, 12 * s, 6 * s, -0.2, L);
      leaf(ctx, cx - 6 * s, base - 14 * s, 11 * s, 6 * s, 0.3, '#6cbf4e');
      break;
    }
    case 'carrot': {
      for (let i = -2; i <= 2; i++) {
        stem(ctx, cx + i * 8 * s, base - 44 * s - Math.abs(i) * -2 * s, base, crop.stem);
        leaf(ctx, cx + i * 9 * s, base - 44 * s, 12 * s, 4 * s, i * 0.35, i % 2 ? L : '#54b364');
      }
      break;
    }
    case 'chili': {
      leaf(ctx, cx - 22 * s, base - 26 * s, 20 * s, 12 * s, -0.5, L);
      leaf(ctx, cx + 22 * s, base - 26 * s, 20 * s, 12 * s, 0.5, L);
      leaf(ctx, cx, base - 44 * s, 20 * s, 13 * s, 0, '#3aa84a');
      leaf(ctx, cx - 8 * s, base - 12 * s, 14 * s, 9 * s, -0.3, L);
      leaf(ctx, cx + 10 * s, base - 12 * s, 14 * s, 9 * s, 0.3, L);
      break;
    }
    case 'melon': {
      leaf(ctx, cx - 26 * s, base - 22 * s, 24 * s, 14 * s, -0.4, L);
      leaf(ctx, cx + 26 * s, base - 22 * s, 24 * s, 14 * s, 0.4, L);
      leaf(ctx, cx, base - 40 * s, 22 * s, 13 * s, 0, '#63b95c');
      stem(ctx, cx, base - 30 * s, base, crop.stem);
      break;
    }
    case 'berry': {
      leaf(ctx, cx - 24 * s, base - 24 * s, 22 * s, 14 * s, -0.5, L);
      leaf(ctx, cx + 24 * s, base - 24 * s, 22 * s, 14 * s, 0.5, L);
      leaf(ctx, cx, base - 46 * s, 22 * s, 14 * s, 0, '#6f8fd6');
      leaf(ctx, cx - 10 * s, base - 10 * s, 16 * s, 10 * s, -0.2, L);
      leaf(ctx, cx + 12 * s, base - 10 * s, 16 * s, 10 * s, 0.2, L);
      break;
    }
    case 'gourd': {
      stem(ctx, cx, base - 46 * s, base, crop.stem);
      stem(ctx, cx - 20 * s, base - 30 * s, base, crop.stem);
      stem(ctx, cx + 20 * s, base - 30 * s, base, crop.stem);
      leaf(ctx, cx - 26 * s, base - 30 * s, 18 * s, 11 * s, -0.6, L);
      leaf(ctx, cx + 26 * s, base - 30 * s, 18 * s, 11 * s, 0.6, L);
      leaf(ctx, cx, base - 48 * s, 17 * s, 10 * s, 0, '#55b3a6');
      break;
    }
    default:
      break;
  }
}

function drawFruit(ctx, crop, cx, base, s) {
  const F = crop.fruit;
  const D = crop.fruitDark;
  switch (crop.id) {
    case 'pea': {
      ctx.fillStyle = F;
      for (const [dx, dy] of [[-16, -30], [14, -36], [2, -18]]) {
        ctx.save();
        ctx.translate(cx + dx * s, base + dy * s);
        ctx.rotate(dx * 0.03);
        ctx.beginPath();
        ctx.ellipse(0, 0, 5 * s, 13 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = D;
        ctx.beginPath();
        ctx.arc(0, -4 * s, 2 * s, 0, Math.PI * 2);
        ctx.arc(0, 4 * s, 2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = F;
        ctx.restore();
      }
      break;
    }
    case 'carrot': {
      ctx.fillStyle = F;
      for (const dx of [-14, 2, 16]) {
        ctx.beginPath();
        ctx.moveTo(cx + (dx - 7) * s, base - 6 * s);
        ctx.lineTo(cx + (dx + 7) * s, base - 6 * s);
        ctx.lineTo(cx + dx * s, base + 16 * s);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = D;
      ctx.fillRect(cx - 16 * s, base - 4 * s, 32 * s, 3 * s);
      break;
    }
    case 'chili': {
      ctx.fillStyle = F;
      for (const [dx, dy, rot] of [[-14, -26, 0.5], [12, -30, -0.4], [0, -16, 0.1]]) {
        ctx.save();
        ctx.translate(cx + dx * s, base + dy * s);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, 5 * s, 14 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'melon': {
      ctx.fillStyle = F;
      ctx.beginPath();
      ctx.arc(cx, base - 12 * s, 20 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = D;
      ctx.lineWidth = 2.5 * s;
      for (const off of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.arc(cx, base - 12 * s, 20 * s, Math.PI * 0.15 + off * 0.03, Math.PI * 0.85 - off * 0.02);
        ctx.stroke();
      }
      break;
    }
    case 'berry': {
      ctx.fillStyle = F;
      for (const [dx, dy] of [[-18, -30], [16, -34], [-2, -44], [6, -20], [-10, -14]]) {
        ctx.beginPath();
        ctx.arc(cx + dx * s, base + dy * s, 7 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(cx + (dx - 2) * s, base + (dy - 2) * s, 2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = F;
      }
      break;
    }
    case 'gourd': {
      ctx.fillStyle = F;
      ctx.beginPath();
      ctx.ellipse(cx, base - 8 * s, 22 * s, 16 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = D;
      ctx.lineWidth = 2.5 * s;
      ctx.beginPath();
      ctx.ellipse(cx, base - 8 * s, 14 * s, 10 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    default:
      break;
  }
}

// Weather icons, drawn as vector shapes.
export function drawWeatherIcon(ctx, weather, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  if (weather === 'sunny') {
    ctx.fillStyle = '#f7b731';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f7b731';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
  } else if (weather === 'cloudy' || weather === 'rainy' || weather === 'storm') {
    const cloud = weather === 'storm' ? '#6b7280' : '#9aa5b1';
    ctx.fillStyle = cloud;
    ctx.beginPath();
    ctx.arc(-r * 0.35, r * 0.1, r * 0.42, 0, Math.PI * 2);
    ctx.arc(r * 0.1, -r * 0.2, r * 0.5, 0, Math.PI * 2);
    ctx.arc(r * 0.45, r * 0.12, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-r * 0.75, -r * 0.05, r * 1.5, r * 0.4);
    if (weather === 'rainy') {
      ctx.strokeStyle = '#4a90d9';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      for (const dx of [-0.5, 0, 0.5]) {
        ctx.beginPath();
        ctx.moveTo(dx * r, r * 0.55);
        ctx.lineTo((dx - 0.12) * r, r * 0.9);
        ctx.stroke();
      }
    }
    if (weather === 'storm') {
      ctx.fillStyle = '#f7d154';
      ctx.beginPath();
      ctx.moveTo(r * 0.1, r * 0.4);
      ctx.lineTo(-r * 0.15, r * 0.95);
      ctx.lineTo(r * 0.05, r * 0.95);
      ctx.lineTo(-r * 0.1, r * 1.35);
      ctx.lineTo(r * 0.35, r * 0.7);
      ctx.lineTo(r * 0.15, r * 0.7);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

// A weed tuft and a grub pest, drawn on a plot.
export function drawWeed(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#2c5d23';
  ctx.lineWidth = 3 * s;
  ctx.lineCap = 'round';
  for (const [dx, h, lean] of [[-10, 18, -6], [0, 24, 0], [10, 18, 6]]) {
    ctx.beginPath();
    ctx.moveTo(dx * s, 0);
    ctx.quadraticCurveTo((dx + lean / 2) * s, -h * s * 0.6, (dx + lean) * s, -h * s);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPest(ctx, x, y, s, time) {
  const wiggle = Math.sin(time * 6) * 2 * s;
  ctx.save();
  ctx.translate(x + wiggle, y);
  ctx.strokeStyle = '#4a2c14';
  ctx.lineWidth = 2 * s;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 5 * s, 0);
    ctx.lineTo((i * 8) * s, 8 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i * 5 * s, -2 * s);
    ctx.lineTo((i * 8) * s, -9 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3517';
  ctx.beginPath();
  ctx.arc(9 * s, -1 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The tool the player is holding, drawn at the mouse position.
export function drawHeldTool(ctx, tool, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  if (tool === 'can') {
    // Watering can, tilted, with drops falling from the spout.
    ctx.rotate(-0.25);
    ctx.fillStyle = '#4a90d9';
    ctx.beginPath();
    ctx.roundRect(-16, -12, 34, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#3574b8';
    ctx.beginPath();
    ctx.roundRect(-16, 8, 34, 6, 3);
    ctx.fill();
    ctx.strokeStyle = '#3574b8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-20, -2, 10, Math.PI * 0.6, Math.PI * 1.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(18, -6);
    ctx.lineTo(38, -22);
    ctx.stroke();
    ctx.fillStyle = '#3574b8';
    ctx.beginPath();
    ctx.arc(40, -23, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = 'rgba(74, 144, 217, 0.85)';
    const drop = (time * 60) % 26;
    for (let i = 0; i < 3; i++) {
      const dy = (drop + i * 9) % 26;
      ctx.beginPath();
      ctx.ellipse(42 + i * 4, -14 + dy, 2.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (tool === 'hoe') {
    ctx.rotate(0.5);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(0, -14);
    ctx.stroke();
    ctx.fillStyle = '#9aa5b1';
    ctx.beginPath();
    ctx.moveTo(-12, -14);
    ctx.lineTo(12, -14);
    ctx.lineTo(8, -26);
    ctx.lineTo(-8, -26);
    ctx.closePath();
    ctx.fill();
  } else if (tool === 'seeds') {
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.roundRect(-14, -18, 28, 36, 4);
    ctx.fill();
    ctx.fillStyle = '#c98f2d';
    ctx.fillRect(-14, -18, 28, 8);
    ctx.fillStyle = '#5d3d22';
    for (const [dx, dy] of [[-6, 4], [6, 4], [0, 12], [-6, 20], [6, 20]]) {
      ctx.beginPath();
      ctx.ellipse(dx, dy, 3, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (tool === 'basket') {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -6, 14, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#b07a3e';
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(18, -4);
    ctx.lineTo(13, 18);
    ctx.lineTo(-13, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e33b2f';
    ctx.beginPath();
    ctx.arc(-7, -8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f08a1d';
    ctx.beginPath();
    ctx.arc(6, -9, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
