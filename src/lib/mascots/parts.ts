import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ink, vinyl } from './materials';
import { Surface, cushion, heartOutline, type Point2 } from './surface';

export const INK = '#231A2B';

export type Vec3 = readonly [number, number, number];

export function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, position: Vec3 = [0, 0, 0]): THREE.Mesh {
  const result = new THREE.Mesh(geometry, material);
  result.position.set(...position);
  const isPainted = material instanceof THREE.MeshBasicMaterial;
  result.castShadow = !isPainted && !material.transparent;
  result.receiveShadow = !isPainted;
  return result;
}

export function group(...children: THREE.Object3D[]): THREE.Group {
  const result = new THREE.Group();
  result.add(...children);
  return result;
}

export function ball(radius: number | Vec3, material: THREE.Material, position?: Vec3): THREE.Mesh {
  const result = mesh(new THREE.SphereGeometry(1, 28, 20), material, position);
  if (typeof radius === 'number') result.scale.setScalar(radius);
  else result.scale.set(...radius);
  return result;
}

export function box(size: Vec3, material: THREE.Material, position?: Vec3, radius = 0.05): THREE.Mesh {
  return mesh(new RoundedBoxGeometry(...size, 3, Math.min(radius, Math.min(...size) / 2)), material, position);
}

/** Chunky bent tube with round ends. */
export function noodle(points: readonly Vec3[], radius: number, material: THREE.Material, tension = 0.5): THREE.Group {
  const path = points.map(p => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(path, false, 'catmullrom', tension);
  const tube = mesh(new THREE.TubeGeometry(curve, points.length * 7, radius, 12), material);
  return group(tube, ball(radius, material, points[0]), ball(radius, material, points[points.length - 1]));
}

/** Flat outline puffed up into a pillow. */
export function puffy(outline: readonly Point2[], depth: number, material: THREE.Material, position?: Vec3): THREE.Mesh {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: depth * 0.3,
    bevelThickness: depth * 0.35,
    bevelSize: depth * 0.35,
    bevelSegments: 5,
    curveSegments: 12,
  });
  geometry.translate(0, 0, -depth * 0.15);
  return mesh(geometry, material, position);
}

export function starOutline(points: number, outer: number, inner: number): Point2[] {
  return Array.from({ length: points * 2 }, (_, i) => {
    const angle = Math.PI / 2 + (i * Math.PI) / points;
    const radius = i % 2 === 0 ? outer : inner;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius] as const;
  });
}

// --- Things painted on a surface -------------------------------------------

export function paint(surface: Surface, outline: readonly Point2[], at: Point2, material: THREE.Material, lift = 0.012): THREE.Mesh {
  const origin = surface.front(...at);
  return mesh(surface.paintFill(outline, at, lift), material, [origin.x, origin.y, origin.z]);
}

export function brush(surface: Surface, path: readonly Point2[], at: Point2, width: number, material: THREE.Material, lift = 0.014): THREE.Mesh {
  const origin = surface.front(...at);
  return mesh(surface.paintStroke(path, at, width, lift), material, [origin.x, origin.y, origin.z]);
}

/** Flat stroke for signs, screens and notes. */
export function doodle(path: readonly Point2[], width: number, material: THREE.Material, position: Vec3): THREE.Mesh {
  const flat = new Surface(() => 0);
  return mesh(flat.paintStroke(path, [0, 0], width, 0), material, position);
}

// --- Reusable props --------------------------------------------------------

export function heartPuff(size: number, color: THREE.ColorRepresentation, position?: Vec3): THREE.Mesh {
  return puffy(heartOutline(size), size * 0.8, vinyl(color, { roughness: 0.25 }), position);
}

export function sparkle(size: number, color: THREE.ColorRepresentation, position?: Vec3): THREE.Mesh {
  return puffy(starOutline(4, size, size * 0.42), size * 0.5, vinyl(color, { emissive: color, emissiveIntensity: 0.25 }), position);
}

export function bug(color: THREE.ColorRepresentation): THREE.Group {
  const shell = vinyl(color, { roughness: 0.25 });
  const dark = vinyl(INK);
  const legs = [-1, 1].flatMap(side =>
    [-0.05, 0.03, 0.1].map(z => noodle([[side * 0.08, 0, z], [side * 0.17, 0.05, z], [side * 0.21, -0.04, z]], 0.014, dark))
  );
  return group(
    ball([0.13, 0.1, 0.15], shell),
    ball(0.07, dark, [0, 0.01, 0.15]),
    ball(0.022, ink('#ffffff'), [-0.035, 0.04, 0.205]),
    ball(0.022, ink('#ffffff'), [0.035, 0.04, 0.205]),
    ...legs
  );
}

export function goggles(frame: THREE.ColorRepresentation, lens: THREE.ColorRepresentation, lensRadius: number): THREE.Group {
  const rubber = vinyl(frame, { roughness: 0.5 });
  const glass = vinyl(lens, { roughness: 0.08, emissive: lens, emissiveIntensity: 0.18 });
  const shine = ink('#ffffff', 0.85);
  const lenses = [-1, 1].flatMap(side => {
    const x = side * lensRadius * 1.12;
    const rim = mesh(new THREE.TorusGeometry(lensRadius, lensRadius * 0.24, 14, 36), rubber, [x, 0, 0]);
    const pane = ball([lensRadius, lensRadius, lensRadius * 0.35], glass, [x, 0, 0.01]);
    const glint = ball([lensRadius * 0.34, lensRadius * 0.13, 0.01], shine, [x - lensRadius * 0.28, lensRadius * 0.42, lensRadius * 0.33]);
    glint.rotation.z = 0.5;
    return [rim, pane, glint];
  });
  const bridge = ball([lensRadius * 0.3, lensRadius * 0.2, lensRadius * 0.2], rubber);
  return group(bridge, ...lenses);
}


/** Small friendly robot that Donner directs. */
export function miniBot(): THREE.Group {
  const shell = vinyl('#CFE8FF');
  const dark = ink('#1B3F8B');
  const head = box([0.36, 0.28, 0.26], shell, [0, 0, 0], 0.1);
  const eyes = [-0.08, 0.08].map(x => ball([0.035, 0.045, 0.015], dark, [x, 0.01, 0.135]));
  const antenna = noodle([[0, 0.13, 0], [0, 0.22, 0]], 0.014, vinyl('#1B3F8B'));
  return group(head, ...eyes, antenna, ball(0.035, vinyl('#FFD700', { emissive: '#FFD700', emissiveIntensity: 0.3 }), [0, 0.25, 0]));
}

export function muzzleSurface(width: number, height: number, depth: number): Surface {
  return new Surface(cushion(width, height, depth, 2.2));
}

