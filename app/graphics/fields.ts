const tau = Math.PI * 2;
const orbitPaths = [
  // Major/minor radius, tilt, phase, angular velocity, satellite radius
  [294, 96, -0.32, 3.77, 0.085, 10],
  [230, 121, 0.46, 0.1, -0.115, 14],
  [197, 71, -0.74, 2.64, -0.16, 13],
  [262, 63, -0.35, 5.89, 0.14, 7],
  [163, 130, 0.98, 4.3, -0.095, 5],
] as const;
const dashes = [2, 5];
const solid: number[] = [];

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.moveTo(x + r, y);
  ctx.arc(x, y, r, 0, tau);
}

// Satellites share one lens in unit coordinates, scaled at draw time.
let lens: CanvasGradient | undefined;

function satellite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
) {
  if (!lens) {
    lens = ctx.createRadialGradient(-0.34, -0.42, 0, 0, 0, 1);
    lens.addColorStop(0, "#fff");
    lens.addColorStop(0.28, "#b8e8ff");
    lens.addColorStop(0.7, "#499eff");
    lens.addColorStop(0.87, "#2b74ee");
    lens.addColorStop(1, "#94dfff");
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius);
  ctx.fillStyle = lens;
  ctx.beginPath();
  dot(ctx, 0, 0, 1);
  ctx.fill();
  ctx.lineWidth = 0.9 / radius;
  ctx.strokeStyle = "#ffffffd9";
  ctx.stroke();
  if (radius > 6) {
    ctx.beginPath();
    ctx.arc(0, 0, 0.81, 0.2, 1.81);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-0.32, -0.47, 0.32, 0.14, -0.58, 0, tau);
    ctx.fillStyle = "white";
    ctx.fill();
  }
  ctx.restore();
}

const wake = ["#3b98ff29", "#3b98ff5c", "#398aff99", "#2683f8cc", "#48baff"];

export function renderOrbits(
  ctx: CanvasRenderingContext2D,
  time: number,
  dx: number,
  dy: number,
) {
  ctx.save();
  ctx.translate(-10 * dx, -6 * dy);
  ctx.fillStyle = "#539bff99";
  ctx.beginPath();
  for (let i = 1; i < 160; i++) {
    dot(
      ctx,
      ((i * 197.3) % 800) - 400,
      ((i * i * 37.7) % 410) - 205,
      0.45 + (i % 7) * 0.19,
    );
  }
  ctx.fill();
  ctx.restore();

  for (const [a, b, tilt, phase, speed, size] of orbitPaths) {
    const angle = phase + speed * time;
    const depth = Math.sin(angle);
    ctx.save();
    ctx.translate(dx * size, dy * size * 0.6);
    ctx.rotate(tilt + 0.13 * Math.sin(time * 0.17 + phase) + dy * 0.045);
    ctx.lineWidth = size > 8 ? 1.1 : 0.9;
    ctx.setLineDash(size < 10 ? dashes : solid);
    ctx.strokeStyle = size > 8 ? "#519fffaa" : "#69acffbd";
    ctx.beginPath();
    ctx.ellipse(0, 0, a, b, 0, 0, tau);
    ctx.stroke();
    ctx.setLineDash(solid);
    const step = Math.sign(speed) * 0.105;
    ctx.lineCap = "round";
    for (let i = 0; i < wake.length; i++) {
      const start = angle - (wake.length - i) * step;
      ctx.strokeStyle = wake[i]!;
      ctx.lineWidth = 0.9 + i * 0.42;
      ctx.beginPath();
      ctx.ellipse(0, 0, a, b, 0, start, start + step, speed < 0);
      ctx.stroke();
    }
    const x = a * Math.cos(angle);
    const y = b * depth;
    const radius = size * (1 + 0.16 * depth);
    if (size > 9) {
      ctx.beginPath();
      dot(ctx, x, y, radius + 4);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#459dffa8";
      ctx.stroke();
    }
    satellite(ctx, x, y, radius);
    satellite(
      ctx,
      a * Math.cos(angle + 3.3),
      b * Math.sin(angle + 3.3),
      size * 0.38,
    );
    ctx.restore();
  }
}

const routes = [
  [
    [-19, -1],
    [-15, -1],
    [-15, 2],
    [-12, 2],
    [-12, -1],
    [-10, -1],
  ],
  [
    [9, 0],
    [11, 0],
    [11, -4],
    [15, -4],
    [15, -7],
    [18, -7],
  ],
  [
    [-15, 7],
    [-10, 7],
    [-10, 10],
    [-4, 10],
    [-4, 12],
    [2, 12],
  ],
] as const;
const signal = [42, 280];

function elevation(col: number, row: number, t: number) {
  return (
    row * 13 +
    Math.sin(col * 0.32 + t + row * 0.2) * 12 +
    Math.cos(row * 0.44 - t) * 5
  );
}

export function renderLattice(
  ctx: CanvasRenderingContext2D,
  time: number,
  dx: number,
  dy: number,
) {
  const t = time * 0.5;
  ctx.save();
  ctx.translate(-9 * dx, -6 * dy);
  ctx.rotate(-0.17 + 0.025 * dy);
  ctx.transform(1, 0, -0.38, 1, 0, 0);
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = "#3ab88d35";
  ctx.beginPath();
  for (let i = -22; i <= 22; i += 2) {
    ctx.moveTo(i * 17, elevation(i, -14, t));
    for (let j = -13; j <= 14; j++) ctx.lineTo(i * 17, elevation(i, j, t));
  }
  for (let j = -14; j <= 14; j += 2) {
    ctx.moveTo(-374, elevation(-22, j, t));
    for (let i = -21; i <= 22; i++) ctx.lineTo(i * 17, elevation(i, j, t));
  }
  ctx.stroke();
  ctx.fillStyle = "#28b58785";
  ctx.beginPath();
  for (let j = -14; j <= 14; j++) {
    for (let i = -22; i <= 22; i++) {
      const amplitude = Math.sin(t - i * 0.4 + j * 0.25);
      dot(ctx, i * 17, elevation(i, j, t), 1.4 + 0.68 * amplitude);
    }
  }
  ctx.fill();
  ctx.lineJoin = "round";
  for (const path of routes) {
    ctx.beginPath();
    for (const [x, y] of path) ctx.lineTo(x * 17, elevation(x, y, t));
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = "#20b387bd";
    ctx.stroke();
    ctx.setLineDash(signal);
    ctx.lineDashOffset = -time * 36;
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#12a87d";
    ctx.stroke();
    ctx.setLineDash(solid);
    ctx.beginPath();
    for (const [x, y] of path) dot(ctx, x * 17, elevation(x, y, t), 4.2);
    ctx.fillStyle = "#12b386";
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = "#eefffa";
    ctx.stroke();
  }
  ctx.restore();
}
