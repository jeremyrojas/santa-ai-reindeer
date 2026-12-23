import * as THREE from 'three';

/** Distance from the centre to the skin, for a unit direction. */
export type RadiusFn = (direction: THREE.Vector3) => number;

export type Point2 = readonly [number, number];

const NORMAL_STEP = 0.02;

/**
 * A soft, star-shaped body. Because any (x, y) on the front maps to exactly one
 * depth, flat 2D artwork can be painted straight onto the 3D form. That mix is
 * the look of the whole mascot family.
 */
export class Surface {
  constructor(private readonly radius: RadiusFn) {}

  point(direction: THREE.Vector3): THREE.Vector3 {
    const unit = direction.clone().normalize();
    return unit.multiplyScalar(this.radius(unit));
  }

  normal(direction: THREE.Vector3): THREE.Vector3 {
    const unit = direction.clone().normalize();
    const helper = Math.abs(unit.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const tangent = helper.cross(unit).normalize();
    const bitangent = unit.clone().cross(tangent);
    const sample = (axis: THREE.Vector3, step: number) =>
      this.point(unit.clone().addScaledVector(axis, step));
    const du = sample(tangent, NORMAL_STEP).sub(sample(tangent, -NORMAL_STEP));
    const dv = sample(bitangent, NORMAL_STEP).sub(sample(bitangent, -NORMAL_STEP));
    return du.cross(dv).normalize();
  }

  /** The point on the front of the skin directly behind (x, y). */
  front(x: number, y: number): THREE.Vector3 {
    let near = 0;
    let far = 2.5;
    const probe = new THREE.Vector3();
    for (let i = 0; i < 18; i++) {
      const z = (near + far) / 2;
      const distance = probe.set(x, y, z).length();
      if (distance < this.radius(probe.divideScalar(distance))) near = z;
      else far = z;
    }
    return new THREE.Vector3(x, y, near);
  }

  /** Mesh of the skin, shaded from `top` to `bottom` through vertex colours. */
  geometry(top: THREE.Color, bottom: THREE.Color, segments = 56): THREE.BufferGeometry {
    const geometry = new THREE.SphereGeometry(1, segments, Math.round(segments * 0.7));
    const position = geometry.attributes.position;
    const normal = geometry.attributes.normal;
    const colors = new Float32Array(position.count * 3);
    const direction = new THREE.Vector3();
    const color = new THREE.Color();
    for (let i = 0; i < position.count; i++) {
      direction.fromBufferAttribute(position, i).normalize();
      const p = this.point(direction);
      const n = this.normal(direction);
      position.setXYZ(i, p.x, p.y, p.z);
      normal.setXYZ(i, n.x, n.y, n.z);
      color.lerpColors(bottom, top, THREE.MathUtils.smoothstep(direction.y, -0.9, 0.7));
      color.toArray(colors, i * 3);
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geometry;
  }

  /**
   * Paints a filled outline onto the front. Vertices are relative to `center`,
   * so the mesh can be scaled in place (that is how the eyes blink).
   */
  paintFill(outline: readonly Point2[], center: Point2, lift: number): THREE.BufferGeometry {
    const rings = 5;
    const origin = this.front(center[0], center[1]);
    const positions: number[] = [0, 0, lift];
    const indices: number[] = [];
    const count = outline.length;
    for (let ring = 1; ring <= rings; ring++) {
      const t = ring / rings;
      outline.forEach(([x, y]) => {
        const p = this.front(center[0] + x * t, center[1] + y * t).sub(origin);
        positions.push(p.x, p.y, p.z + lift);
      });
    }
    for (let i = 0; i < count; i++) {
      const next = (i + 1) % count;
      indices.push(0, 1 + i, 1 + next);
      for (let ring = 0; ring < rings - 1; ring++) {
        const a = 1 + ring * count + i;
        const b = 1 + ring * count + next;
        indices.push(a, a + count, b, b, a + count, b + count);
      }
    }
    return toGeometry(positions, indices);
  }

  /** Paints a round-capped brush stroke onto the front, relative to `center`. */
  paintStroke(path: readonly Point2[], center: Point2, width: number, lift: number): THREE.BufferGeometry {
    const curve = new THREE.SplineCurve(path.map(([x, y]) => new THREE.Vector2(x, y)));
    const origin = this.front(center[0], center[1]);
    const half = width / 2;
    const length = curve.getLength();
    const positions: number[] = [];
    const indices: number[] = [];
    const across = [-1, -0.5, 0, 0.5, 1];
    // Run past both ends by half a brush, with extra samples there, for round caps.
    const cap = Array.from({ length: 8 }, (_, i) => half * Math.cos((i / 8) * (Math.PI / 2)));
    const stops = [
      ...cap.map(reach => -reach),
      ...Array.from({ length: 21 }, (_, i) => (i / 20) * length),
      ...cap.map(reach => length + reach).reverse(),
    ];
    stops.forEach((travel, i) => {
      const t = THREE.MathUtils.clamp(travel / length, 0, 1);
      const overshoot = travel - t * length;
      const spread = Math.sqrt(Math.max(0, half * half - overshoot * overshoot));
      const at = curve.getPointAt(t);
      const along = curve.getTangentAt(t);
      across.forEach(side => {
        const x = at.x + along.x * overshoot - along.y * side * spread;
        const y = at.y + along.y * overshoot + along.x * side * spread;
        const p = this.front(center[0] + x, center[1] + y).sub(origin);
        positions.push(p.x, p.y, p.z + lift);
      });
      if (i === stops.length - 1) return;
      for (let j = 0; j < across.length - 1; j++) {
        const a = i * across.length + j;
        const b = a + across.length;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    });
    return toGeometry(positions, indices);
  }
}

function toGeometry(positions: number[], indices: number[]): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// --- Body shapes -----------------------------------------------------------

const planar = (d: THREE.Vector3) => Math.hypot(d.x, d.y);
const bump = (value: number, center: number, width: number) =>
  Math.exp(-(((value - center) / width) ** 2));

/** Ball at power 2, turning into a soft cushion as the power grows. */
export function cushion(width: number, height: number, depth: number, power = 2.2): RadiusFn {
  return d =>
    (Math.abs(d.x / width) ** power + Math.abs(d.y / height) ** power + Math.abs(d.z / depth) ** power) **
    (-1 / power);
}

/** Narrow on top and wide below. A negative amount flips it. */
export function gumdrop(base: RadiusFn, amount: number): RadiusFn {
  return d => base(d) * (1 - amount * 2.6 * d.y * (1 - d.y * d.y));
}

export function star(base: RadiusFn, points: number, amount: number): RadiusFn {
  return d => {
    const angle = Math.atan2(d.y, d.x) - Math.PI / 2;
    return base(d) * (1 + amount * planar(d) ** 2 * Math.cos(points * angle));
  };
}

export function heart(base: RadiusFn): RadiusFn {
  return d => {
    // 0 straight up, PI straight down, mirrored left to right.
    const fromTop = Math.abs(Math.atan2(d.x, d.y));
    const shape = -0.24 * bump(fromTop, 0, 0.3) + 0.1 * bump(fromTop, 0.75, 0.4) - 0.13 * bump(fromTop, 2.35, 0.45);
    return base(d) * (1 + planar(d) ** 3 * shape);
  };
}

/** Pulls the left side out into a tail, as if the body is still catching up. */
export function windswept(base: RadiusFn, amount: number): RadiusFn {
  const tail = new THREE.Vector3(-0.92, 0.32, -0.2).normalize();
  return d => base(d) * (1 + amount * Math.max(0, d.dot(tail)) ** 5);
}

export function waisted(base: RadiusFn, amount: number): RadiusFn {
  return d => base(d) * (1 - amount * bump(d.y, 0.3, 0.28));
}

/** Curly bumps, for beards and snow. */
export function fluffy(base: RadiusFn, bumps: number, amount: number): RadiusFn {
  return d => {
    const angle = Math.atan2(d.x, -d.y);
    return base(d) * (1 + amount * planar(d) ** 2 * Math.abs(Math.cos((bumps / 2) * angle)));
  };
}

// --- Outlines --------------------------------------------------------------

function sampleOutline(count: number, at: (angle: number) => Point2): Point2[] {
  return Array.from({ length: count }, (_, i) => at((i / count) * Math.PI * 2));
}

export const ellipse = (rx: number, ry: number): Point2[] =>
  sampleOutline(28, a => [Math.cos(a) * rx, Math.sin(a) * ry]);

export const heartOutline = (size: number): Point2[] =>
  sampleOutline(36, a => [
    -size * Math.sin(a) ** 3,
    (size / 16) * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)),
  ]);

/** Open, laughing mouth: flat along the top and round below. */
export const grin = (width: number, height: number): Point2[] =>
  sampleOutline(32, a => [Math.cos(a) * width, Math.sin(a) > 0 ? Math.sin(a) * height * 0.12 : Math.sin(a) * height]);

/** Eye with the top cut off by a lazy lid. */
export const halfMoon = (radius: number): Point2[] =>
  sampleOutline(32, a => [Math.cos(a) * radius, Math.min(Math.sin(a) * radius, radius * 0.18)]);
