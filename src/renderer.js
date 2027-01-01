(() => {
const { bilinearPoint, clamp, denormalize } = window.FFGeometry;

const wallBuffer = document.createElement("canvas");
const shelfBuffer = document.createElement("canvas");
wallBuffer.width = 960; wallBuffer.height = 600;
shelfBuffer.width = 960; shelfBuffer.height = 300;
const flower = { u: .25, v: .78 };
const landing = { u: .72, v: .15 };

function ease(value) {
  value = clamp(value);
  return value * value * (3 - 2 * value);
}

function triangle(ctx, image, source, destination) {
  const [s0, s1, s2] = source;
  const [d0, d1, d2] = destination;
  const det = s0.x * (s1.y - s2.y) + s1.x * (s2.y - s0.y) + s2.x * (s0.y - s1.y);
  if (Math.abs(det) < 1e-6) return;
  const a = (d0.x * (s1.y - s2.y) + d1.x * (s2.y - s0.y) + d2.x * (s0.y - s1.y)) / det;
  const c = (d0.x * (s2.x - s1.x) + d1.x * (s0.x - s2.x) + d2.x * (s1.x - s0.x)) / det;
  const e = (d0.x * (s1.x * s2.y - s2.x * s1.y) + d1.x * (s2.x * s0.y - s0.x * s2.y) + d2.x * (s0.x * s1.y - s1.x * s0.y)) / det;
  const b = (d0.y * (s1.y - s2.y) + d1.y * (s2.y - s0.y) + d2.y * (s0.y - s1.y)) / det;
  const d = (d0.y * (s2.x - s1.x) + d1.y * (s0.x - s2.x) + d2.y * (s1.x - s0.x)) / det;
  const f = (d0.y * (s1.x * s2.y - s2.x * s1.y) + d1.y * (s2.x * s0.y - s0.x * s2.y) + d2.y * (s0.x * s1.y - s1.x * s0.y)) / det;
  ctx.save();
  ctx.beginPath(); ctx.moveTo(d0.x, d0.y); ctx.lineTo(d1.x, d1.y); ctx.lineTo(d2.x, d2.y); ctx.closePath(); ctx.clip();
  ctx.setTransform(a, b, c, d, e, f); ctx.drawImage(image, 0, 0); ctx.restore();
}

function drawMappedImage(ctx, image, quad, columns = 10, rows = 6) {
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const u0 = column / columns, u1 = (column + 1) / columns, v0 = row / rows, v1 = (row + 1) / rows;
      const source = {
        tl: { x: u0 * image.width, y: v0 * image.height }, tr: { x: u1 * image.width, y: v0 * image.height },
        br: { x: u1 * image.width, y: v1 * image.height }, bl: { x: u0 * image.width, y: v1 * image.height }
      };
      const destination = { tl: bilinearPoint(quad, u0, v0), tr: bilinearPoint(quad, u1, v0), br: bilinearPoint(quad, u1, v1), bl: bilinearPoint(quad, u0, v1) };
      triangle(ctx, image, [source.tl, source.tr, source.br], [destination.tl, destination.tr, destination.br]);
      triangle(ctx, image, [source.tl, source.br, source.bl], [destination.tl, destination.br, destination.bl]);
    }
  }
}

function drawButterfly(ctx, x, y, scale, flap = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(Math.sin(flap * Math.PI * 2) * .12);
  const wing = .35 + Math.abs(Math.sin(flap * Math.PI * 2)) * .65;
  ctx.shadowColor = "#7af5e8"; ctx.shadowBlur = 24;
  ctx.fillStyle = "#65e6db"; ctx.beginPath(); ctx.ellipse(-13, -4, 24 * wing, 14, -.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#b895ff"; ctx.beginPath(); ctx.ellipse(13, -4, 24 * wing, 14, .55, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 5; ctx.fillStyle = "#f8d574"; ctx.beginPath(); ctx.ellipse(0, 0, 4, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function wallScene(time, calibration = false) {
  const ctx = wallBuffer.getContext("2d");
  const w = wallBuffer.width, h = wallBuffer.height;
  const gradient = ctx.createRadialGradient(w * .42, h * .58, 10, w * .45, h * .55, w * .7);
  gradient.addColorStop(0, calibration ? "#183c50" : "#172c45"); gradient.addColorStop(1, "#07101d");
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
  if (calibration) {
    grid(ctx, w, h, "WALL", "#66e8df");
    return wallBuffer;
  }
  for (let i = 0; i < 45; i += 1) {
    const x = (i * 223) % w, y = (i * 97) % (h * .7), pulse = .35 + .35 * Math.sin(time * 1.4 + i);
    ctx.fillStyle = `rgba(198,232,255,${pulse})`; ctx.fillRect(x, y, 2, 2);
  }
  const bloom = ease(time / 4);
  ctx.save(); ctx.translate(w * flower.u, h * flower.v); ctx.scale(.7 + .3 * bloom, .7 + .3 * bloom);
  ctx.strokeStyle = "#4eb486"; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 65); ctx.quadraticCurveTo(12, 10, 0, -60); ctx.stroke();
  for (let i = 0; i < 7; i += 1) { ctx.save(); ctx.rotate(i * Math.PI * 2 / 7); ctx.fillStyle = `rgba(151,114,235,${.25 + .75 * bloom})`; ctx.beginPath(); ctx.ellipse(0, -58, 25, 53 * bloom, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = "#f5ce6a"; ctx.shadowColor = "#f5ce6a"; ctx.shadowBlur = 35 * bloom; ctx.beginPath(); ctx.arc(0, 0, 23 * bloom, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  if (time >= 18) { ctx.textAlign = "center"; ctx.fillStyle = `rgba(239,247,255,${ease((time - 18) / 1.2)})`; ctx.font = "600 34px system-ui"; ctx.fillText("Small lights can tell big stories.", w / 2, h * .28); }
  return wallBuffer;
}

function shelfScene(time, calibration = false) {
  const ctx = shelfBuffer.getContext("2d");
  const w = shelfBuffer.width, h = shelfBuffer.height;
  const gradient = ctx.createLinearGradient(0, 0, 0, h); gradient.addColorStop(0, calibration ? "#5a4927" : "#332817"); gradient.addColorStop(1, "#0a0d12");
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
  if (calibration) { grid(ctx, w, h, "SHELF", "#f6ca6e"); return shelfBuffer; }
  ctx.strokeStyle = "#d8ae55"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(w, 10); ctx.stroke();
  const targetX = w * landing.u, targetY = h * landing.v;
  ctx.strokeStyle = `rgba(244,198,106,${.45 + .35 * Math.sin(time * 3)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(targetX, targetY, 18, 0, Math.PI * 2); ctx.stroke();
  const lights = 8;
  for (let i = 0; i < lights; i += 1) {
    const on = ease((time - 14 - i * .35) / .35), x = w * (.12 + i * .105), y = h * .65;
    ctx.fillStyle = `rgba(250,211,114,${.12 + .88 * on})`; ctx.shadowColor = "#ffd976"; ctx.shadowBlur = 34 * on; ctx.beginPath(); ctx.arc(x, y, 9 + 4 * on, 0, Math.PI * 2); ctx.fill();
  }
  ctx.shadowBlur = 0;
  return shelfBuffer;
}

function grid(ctx, width, height, label, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.globalAlpha = .7;
  for (let x = 0; x <= 8; x += 1) { ctx.beginPath(); ctx.moveTo(x * width / 8, 0); ctx.lineTo(x * width / 8, height); ctx.stroke(); }
  for (let y = 0; y <= 5; y += 1) { ctx.beginPath(); ctx.moveTo(0, y * height / 5); ctx.lineTo(width, y * height / 5); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.fillStyle = color; ctx.font = "700 28px ui-monospace, monospace"; ctx.textAlign = "center"; ctx.fillText(label, width / 2, height / 2);
  [["TL",20,35],["TR",width-20,35],["BR",width-20,height-18],["BL",20,height-18]].forEach(([text,x,y]) => { ctx.textAlign = x < width / 2 ? "left" : "right"; ctx.fillText(text,x,y); });
}

function outline(ctx, quad, color, active) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = active ? 5 : 2; ctx.globalAlpha = active ? 1 : .48; ctx.setLineDash(active ? [] : [12, 10]);
  ctx.beginPath(); ctx.moveTo(quad[0].x, quad[0].y); quad.slice(1).forEach((p) => ctx.lineTo(p.x, p.y)); ctx.closePath(); ctx.stroke(); ctx.restore();
}

function drawFlight(ctx, time, quads, frame) {
  if (time < 4) return;
  const start = bilinearPoint(quads.wall, flower.u, flower.v);
  const end = bilinearPoint(quads.shelf, landing.u, landing.v);
  const progress = ease((time - 4) / 8);
  const arc = 4 * progress * (1 - progress);
  const x = start.x + (end.x - start.x) * progress + frame.width * .04 * arc * Math.sin(progress * Math.PI * 3);
  const baseline = start.y + (end.y - start.y) * progress;
  const y = baseline - Math.min(frame.height * .28, baseline * .8) * arc;
  const scale = Math.min(frame.width / 1920, frame.height / 1080);
  const flap = (Math.min(time, 12) - 12) * 3 + .25;
  drawButterfly(ctx, x, y, scale, flap);
}

function render(ctx, project, options) {
  const { width, height } = project.frame;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, width, height); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, width, height);
  const mapped = {
    wall: denormalize(project.surfaces.wall.corners, project.frame),
    shelf: denormalize(project.surfaces.shelf.corners, project.frame)
  };
  const calibration = options.mode === "calibrate";
  const quads = options.mode === "flat" ? {
    wall: [{x:width*.12,y:height*.08},{x:width*.88,y:height*.08},{x:width*.88,y:height*.68},{x:width*.12,y:height*.68}],
    shelf: [{x:width*.17,y:height*.68},{x:width*.83,y:height*.68},{x:width*.9,y:height*.9},{x:width*.1,y:height*.9}]
  } : mapped;
  drawMappedImage(ctx, wallScene(options.time, calibration), quads.wall);
  drawMappedImage(ctx, shelfScene(options.time, calibration), quads.shelf);
  if (calibration) { outline(ctx, mapped.wall, "#62e6dc", options.surface === "wall"); outline(ctx, mapped.shelf, "#f4c66a", options.surface === "shelf"); }
  else drawFlight(ctx, options.time, quads, project.frame);
}

window.FFRenderer = { drawMappedImage, render };
})();
