// Device orientation -> aim angles. Same convention as three.js DeviceOrientationControls:
// an upright phone whose back camera points north gives yaw 0, pitch 0.
const D2R = Math.PI / 180;

function qMul(a, b) {
  return {
    x: a.x * b.w + a.w * b.x + a.y * b.z - a.z * b.y,
    y: a.y * b.w + a.w * b.y + a.z * b.x - a.x * b.z,
    z: a.z * b.w + a.w * b.z + a.x * b.y - a.y * b.x,
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  };
}

function qEulerYXZ(x, y, z) {
  const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2);
  const s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2);
  return {
    x: s1 * c2 * c3 + c1 * s2 * s3,
    y: c1 * s2 * c3 - s1 * c2 * s3,
    z: c1 * c2 * s3 - s1 * s2 * c3,
    w: c1 * c2 * c3 + s1 * s2 * s3,
  };
}

function rotate(q, v) {
  const ix = q.w * v.x + q.y * v.z - q.z * v.y;
  const iy = q.w * v.y + q.z * v.x - q.x * v.z;
  const iz = q.w * v.z + q.x * v.y - q.y * v.x;
  const iw = -q.x * v.x - q.y * v.y - q.z * v.z;
  return {
    x: ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y,
    y: iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z,
    z: iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x,
  };
}

/** Returns {yaw, pitch} in degrees; yaw grows to the right, pitch grows upward. */
export function orientationToAim(alpha, beta, gamma, screenAngle) {
  let q = qEulerYXZ(beta * D2R, alpha * D2R, -gamma * D2R);
  q = qMul(q, { x: -Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 });
  const half = -screenAngle * D2R / 2;
  q = qMul(q, { x: 0, y: 0, z: Math.sin(half), w: Math.cos(half) });
  const f = rotate(q, { x: 0, y: 0, z: -1 });
  return { yaw: Math.atan2(f.x, -f.z) / D2R, pitch: Math.asin(Math.max(-1, Math.min(1, f.y))) / D2R };
}

export function wrap180(a) {
  while (a > 180) a -= 360;
  while (a < -180) a += 360;
  return a;
}
