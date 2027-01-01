(() => {
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function signedArea(points) {
  return points.reduce((sum, point, index) => {
    const next = points[(index + 1) % points.length];
    return sum + point.x * next.y - next.x * point.y;
  }, 0) / 2;
}

function validateQuad(points) {
  if (!Array.isArray(points) || points.length !== 4) return { valid: false, reason: "A surface needs four corners." };
  if (points.some((p) => !Number.isFinite(p?.x) || !Number.isFinite(p?.y))) return { valid: false, reason: "Corner coordinates must be numbers." };
  if (points.some((p) => p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1)) return { valid: false, reason: "Corners must stay inside the projector frame." };
  const crosses = points.map((point, index) => {
    const a = points[(index + 1) % 4];
    const b = points[(index + 2) % 4];
    return (a.x - point.x) * (b.y - a.y) - (a.y - point.y) * (b.x - a.x);
  });
  if (!crosses.every((cross) => cross > 0)) return { valid: false, reason: "Corners cannot cross or fold. Keep TL, TR, BR, BL clockwise." };
  if (signedArea(points) < 0.002) return { valid: false, reason: "The surface is too small to map safely." };
  const [topLeft, ...otherCorners] = points;
  const diagonal = topLeft.x + topLeft.y;
  if (otherCorners.some(({ x, y }) => x + y < diagonal || (x + y === diagonal && y < topLeft.y))) {
    return { valid: false, reason: "Start with the top-left corner, then continue clockwise." };
  }
  return { valid: true };
}

function denormalize(points, frame) {
  return points.map((point) => ({ x: point.x * frame.width, y: point.y * frame.height }));
}

function bilinearPoint(points, u, v) {
  const [tl, tr, br, bl] = points;
  return {
    x: (1 - u) * (1 - v) * tl.x + u * (1 - v) * tr.x + u * v * br.x + (1 - u) * v * bl.x,
    y: (1 - u) * (1 - v) * tl.y + u * (1 - v) * tr.y + u * v * br.y + (1 - u) * v * bl.y
  };
}

function pointInQuad(point, quad) {
  let sign = 0;
  for (let index = 0; index < 4; index += 1) {
    const a = quad[index];
    const b = quad[(index + 1) % 4];
    const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
    if (Math.abs(cross) > 1e-9) {
      if (sign && Math.sign(cross) !== sign) return false;
      sign = Math.sign(cross);
    }
  }
  return true;
}

const FFGeometry = { clamp, clone, signedArea, validateQuad, denormalize, bilinearPoint, pointInQuad };
if (typeof window !== "undefined") window.FFGeometry = FFGeometry;
if (typeof module !== "undefined") module.exports = FFGeometry;
})();
