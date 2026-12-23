import * as THREE from 'three';
import { ink, vinyl } from './materials';
import { INK, ball, box, brush, doodle, goggles, group, mesh, noodle } from './parts';
import { Rig } from './rig';
import { Surface, cushion, fluffy, gumdrop } from './surface';

const BODY_Y = 1.3;
const SUIT = '#F23A3A';
const FUR = '#FFFFFF';

export function createSanta(): Rig {
  const rig = new Rig(BODY_Y, { pace: 0.45, energy: 0.9, trick: 'hop' }, 0.4);
  const suit = vinyl(SUIT);
  const fur = vinyl(FUR, { roughness: 0.75 });
  const leather = vinyl(INK, { roughness: 0.28 });
  const gold = vinyl('#FFC933', { metalness: 0.5, roughness: 0.2 });

  const torso = new Surface(gumdrop(cushion(1.18, 1.12, 1, 2.3), 0.12));
  rig.body.add(mesh(torso.geometry(new THREE.Color('#FF5148'), new THREE.Color('#C41F2C'), 72), vinyl('#ffffff', { vertexColors: true })));

  // Belt, following the belly at its own height.
  const belt = mesh(new THREE.TorusGeometry(1, 0.1, 12, 64).rotateX(Math.PI / 2), leather, [0, -0.52, 0]);
  belt.scale.set(1.2, 1.25, 1.03);
  const buckle = group(
    box([0.4, 0.32, 0.08], gold, [0, 0, 0], 0.05),
    box([0.24, 0.17, 0.09], leather, [0, 0, 0.01], 0.03)
  );
  buckle.position.set(0, -0.52, 1.14);
  rig.body.add(belt, buckle);

  rig.body.add(...buildHead(rig, fur, suit));

  const laptop = buildLaptop(rig);
  laptop.position.set(0.52, -0.42, 1.22);
  laptop.rotation.set(-0.05, -0.28, 0.06);
  rig.body.add(laptop);

  const mitten = vinyl('#2FA36F');
  [-1, 1].forEach(side => {
    const sleeve = noodle([[side * 1.0, 0.12, 0.2], [side * 1.22, -0.2, 0.5], [side * 0.98, -0.42, 0.98]], 0.23, suit);
    const cuff = ball([0.25, 0.22, 0.24], fur, [side * 0.98, -0.42, 1.0]);
    const hand = ball([0.2, 0.2, 0.2], mitten, [side * 0.9, -0.42, 1.2]);
    rig.body.add(sleeve, cuff, hand);
    rig.stance.add(
      mesh(new THREE.CapsuleGeometry(0.24, 0.24, 6, 20), vinyl('#C41F2C'), [side * 0.44, 0.38, 0.05]),
      ball([0.31, 0.2, 0.4], leather, [side * 0.46, 0.17, 0.16])
    );
  });
  return rig;
}

function buildHead(rig: Rig, fur: THREE.Material, suit: THREE.Material): THREE.Object3D[] {
  const face = ball([0.78, 0.7, 0.7], vinyl('#FFD6BC'), [0, 0.98, 0.18]);

  const beardShape = new Surface(fluffy(gumdrop(cushion(0.82, 0.72, 0.5, 2.1), -0.16), 9, 0.07));
  const beard = mesh(beardShape.geometry(new THREE.Color('#ffffff'), new THREE.Color('#DCE9F7'), 80), vinyl('#ffffff', { vertexColors: true, roughness: 0.75 }), [0, 0.3, 0.56]);
  const smile = brush(beardShape, [[-0.13, 0.03], [-0.075, -0.03], [0, -0.05], [0.075, -0.03], [0.13, 0.03]], [0, 0.1], 0.055, ink(INK));
  smile.position.add(beard.position);
  const mustache = [-1, 1].map(side => {
    const half = ball([0.27, 0.13, 0.15], fur, [side * 0.2, 0.6, 1.0]);
    half.rotation.z = side * -0.22;
    return half;
  });
  const nose = ball([0.15, 0.13, 0.14], vinyl('#FF9C8F', { roughness: 0.25 }), [0, 0.76, 1.04]);

  const eyewear = goggles('#2B2233', '#3AA0FF', 0.25);
  eyewear.position.set(0, 1.08, 0.98);
  const strap = mesh(new THREE.TorusGeometry(0.77, 0.07, 10, 48).rotateX(Math.PI / 2), vinyl('#2B2233'), [0, 1.08, 0.2]);
  strap.scale.set(1, 1, 0.95);

  const brim = mesh(new THREE.TorusGeometry(0.72, 0.17, 18, 56).rotateX(Math.PI / 2), fur, [0, 1.52, 0.12]);
  brim.rotation.x = -0.1;
  brim.scale.z = 0.95;
  const crown = ball([0.72, 0.62, 0.68], suit, [0, 1.56, 0.1]);
  // The floppy end is a run of shrinking balls, close enough to read as one piece.
  const droop = new THREE.CatmullRomCurve3([[-0.2, -0.1, 0], [0.2, 0.12, 0], [0.62, -0.02, 0.05], [0.8, -0.42, 0.1]].map(p => new THREE.Vector3(...p)));
  const tip = group(
    ...Array.from({ length: 16 }, (_, i) => {
      const t = i / 15;
      const at = droop.getPoint(t);
      return ball(0.5 - t * 0.34, suit, [at.x, at.y, at.z]);
    }),
    ball(0.23, fur, [0.82, -0.62, 0.12])
  );
  tip.position.set(0.18, 1.98, 0.08);
  rig.animate(time => {
    tip.rotation.z = Math.sin(time * 1.4) * 0.06;
  });
  return [face, beard, smile, ...mustache, nose, eyewear, strap, crown, brim, tip];
}

function buildLaptop(rig: Rig): THREE.Group {
  const metal = vinyl('#C6D0E2', { metalness: 0.35, roughness: 0.3 });
  const green = ink('#7CFFB2');
  const cursor = doodle([[0.13, -0.05], [0.24, -0.05]], 0.04, green, [0, 0.02, 0.065]);
  const screen = group(
    box([0.86, 0.6, 0.07], metal, [0, 0, 0], 0.035),
    box([0.76, 0.5, 0.05], vinyl('#152A66', { roughness: 0.2, rim: 0 }), [0, 0, 0.025], 0.03),
    doodle([[-0.26, 0.13], [-0.16, 0.05]], 0.04, green, [0, 0.02, 0.065]),
    doodle([[-0.16, 0.05], [-0.26, -0.03]], 0.04, green, [0, 0.02, 0.065]),
    doodle([[-0.08, 0.05], [0.24, 0.05]], 0.04, green, [0, 0.02, 0.065]),
    doodle([[-0.08, -0.05], [0.06, -0.05]], 0.04, green, [0, 0.02, 0.065]),
    cursor
  );
  screen.position.y = 0.3;
  screen.rotation.x = -0.12;
  rig.animate(time => {
    cursor.visible = time % 1 < 0.6;
  });
  return group(screen, box([0.92, 0.07, 0.5], metal, [0, -0.02, 0.22], 0.035));
}
