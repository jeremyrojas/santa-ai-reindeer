import * as THREE from 'three';
import { ink, softDotTexture, vinyl } from './materials';
import {
  INK, ball, box, brush, bug, doodle, goggles, group, heartPuff, mesh, miniBot, muzzleSurface, noodle, paint, puffy, sparkle,
  type Vec3,
} from './parts';
import { Rig, type Temperament } from './rig';
import {
  Surface, cushion, ellipse, grin, gumdrop, halfMoon, heart, star, waisted, windswept,
  type Point2, type RadiusFn,
} from './surface';

export const REINDEER_NAMES = [
  'DASHER', 'PRANCER', 'BLITZEN', 'CUPID', 'RUDOLPH', 'VIXEN', 'COMET', 'DONNER', 'DANCER',
] as const;

export type ReindeerName = (typeof REINDEER_NAMES)[number];

type Eyes = 'round' | 'wide' | 'happy' | 'sly';
type Mouth = 'grin' | 'smile' | 'smirk' | 'flat';

interface Anatomy {
  rig: Rig;
  skin: Surface;
  muzzle: THREE.Group;
  antlers: THREE.Group[];
}

interface ReindeerSpec {
  coat: string;
  shade: string;
  belly: string;
  antler: string;
  shape: RadiusFn;
  eyes: Eyes;
  eyeAt: Point2;
  mouth: Mouth;
  /** Right antler as [trunk, ...branches]; the left one is mirrored. */
  antlers: readonly (readonly Vec3[])[];
  antlerAt: Vec3;
  temperament: Temperament;
  /** Things the character wears. Always shown. */
  wear?: (anatomy: Anatomy) => void;
  /** Things floating around the character. Left out of the group picture. */
  surround?: (anatomy: Anatomy) => void;
}

const BODY_Y = 1.12;

const CLASSIC_ANTLERS: ReindeerSpec['antlers'] = [
  [[0, -0.1, 0], [0.08, 0.32, 0], [0.3, 0.72, 0]],
  [[0.1, 0.36, 0], [0.34, 0.42, 0.04]],
];

function bob(rig: Rig, object: THREE.Object3D, phase: number, distance = 0.06): void {
  const home = object.position.y;
  const tilt = object.rotation.z;
  rig.animate(time => {
    object.position.y = home + Math.sin(time * 1.9 + phase) * distance;
    object.rotation.z = tilt + Math.sin(time * 1.3 + phase) * 0.07;
  });
}

/** Sends objects round the character on a tilted ring. */
function orbit(rig: Rig, objects: THREE.Object3D[], radius: number, height: number, speed: number, startAngle = 0): void {
  rig.root.add(...objects);
  rig.animate(time => {
    objects.forEach((object, i) => {
      const angle = startAngle + time * speed + (i / objects.length) * Math.PI * 2;
      object.position.set(Math.cos(angle) * radius, height + Math.sin(angle) * 0.38, Math.sin(angle) * -1.35);
      object.rotation.set(0, 0, Math.sin(time * 1.5 + i * 2) * 0.12);
    });
  });
}

const SPECS: Record<ReindeerName, ReindeerSpec> = {
  DASHER: {
    coat: '#FF7A2F', shade: '#E24A12', belly: '#FFDDC4', antler: '#8A3B12',
    shape: windswept(cushion(1, 0.92, 0.9), 0.42),
    eyes: 'round', eyeAt: [0.34, 0.16], mouth: 'grin',
    antlers: [
      [[0, -0.08, 0], [0.24, 0.24, 0], [0.74, 0.34, 0]],
      [[0.34, 0.28, 0], [0.44, 0.58, 0]],
    ],
    antlerAt: [0.4, 0.9, 0],
    temperament: { pace: 0.95, energy: 1.5, trick: 'dash' },
    wear: ({ rig }) => {
      const note = group(
        box([0.46, 0.44, 0.03], vinyl('#FFE066', { rim: 0 }), [0, 0, 0], 0.015),
        // T O D O, drawn by hand because a texture would need a font.
        ...([
          [[[-0.18, 0.05], [-0.1, 0.05]], [[-0.14, 0.05], [-0.14, -0.06]]],
          [[[-0.03, 0.05], [-0.065, 0], [-0.03, -0.06], [0.005, 0], [-0.03, 0.05]]],
          [[[0.045, 0.05], [0.045, -0.06]], [[0.045, 0.05], [0.1, 0], [0.045, -0.06]]],
          [[[0.165, 0.05], [0.13, 0], [0.165, -0.06], [0.2, 0], [0.165, 0.05]]],
        ] as Point2[][][]).flat().map(path => doodle(path, 0.026, ink(INK), [0, 0, 0.018]))
      );
      note.position.set(0.8, -0.34, 0.74);
      note.rotation.set(0.12, 0.55, -0.14);
      rig.body.add(note);
    },
    surround: ({ rig }) => {
      const streaks = ([[0.55, 1.55, 0.55], [0.85, 1.15, 0.8], [0.5, 0.75, 0.6]] as const).map(([length, y, delay], i) => {
        const streak = noodle([[-length / 2, 0, 0], [length / 2, 0, 0]], 0.05, vinyl('#FFB48A', { rim: 0.6 }));
        rig.root.add(streak);
        rig.animate(time => {
          const travel = (time * 1.1 + delay * 1.7) % 1;
          streak.position.set(-1.5 - travel * 0.45 + i * 0.05, y, -0.1);
          streak.scale.setScalar(Math.max(0.001, Math.sin(travel * Math.PI)));
        });
        return streak;
      });
      streaks[1].renderOrder = 1;
    },
  },

  PRANCER: {
    coat: '#B7A2FF', shade: '#7F62E6', belly: '#F3EEFF', antler: '#5A3CC4',
    shape: cushion(0.86, 1.08, 0.82, 2.5),
    eyes: 'round', eyeAt: [0.3, 0.26], mouth: 'flat',
    antlers: [
      [[0, -0.1, 0], [0.04, 0.36, 0], [0.12, 0.8, 0]],
      [[0.05, 0.3, 0], [0.3, 0.42, 0]],
      [[0.08, 0.54, 0], [0.32, 0.68, 0]],
      [[0.08, 0.5, 0], [-0.13, 0.66, 0]],
    ],
    antlerAt: [0.34, 1.0, 0],
    temperament: { pace: 0.42, energy: 0.6, trick: 'spin' },
    wear: ({ rig, skin }) => {
      const gold = vinyl('#E9B52C', { metalness: 0.55, roughness: 0.2 });
      const eye = skin.front(0.3, 0.26);
      const monocle = mesh(new THREE.TorusGeometry(0.21, 0.032, 12, 40), gold, [eye.x + 0.01, eye.y, eye.z + 0.05]);
      monocle.rotation.y = 0.3;
      const chain = noodle([[0.5, 0.2, 0.68], [0.68, 0, 0.6], [0.72, -0.3, 0.5]], 0.014, gold);
      const silk = vinyl('#FF4646', { roughness: 0.35 });
      const wing = (side: number) => {
        const result = puffy([[0, 0.05], [side * 0.3, 0.17], [side * 0.3, -0.17], [0, -0.05]], 0.14, silk);
        return result;
      };
      const bow = group(wing(-1), wing(1), ball(0.09, vinyl('#C92A2A'), [0, 0, 0.05]));
      bow.position.set(0, -0.76, 0.78);
      bow.rotation.x = 0.3;
      rig.body.add(monocle, chain, bow);
    },
    surround: ({ rig }) => {
      const approved = group(
        mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 40).rotateX(Math.PI / 2), vinyl('#4CAF84')),
        noodle([[-0.13, 0, 0.09], [-0.04, -0.1, 0.09], [0.14, 0.11, 0.09]], 0.034, vinyl('#ffffff'), 0)
      );
      approved.position.set(1.35, 2.2, 0.1);
      approved.rotation.set(0, -0.25, 0.1);
      const shine = sparkle(0.16, '#FFD700', [-1.3, 1.75, 0]);
      rig.root.add(approved, shine);
      bob(rig, approved, 0);
      bob(rig, shine, 2);
    },
  },

  BLITZEN: {
    coat: '#FFD23F', shade: '#F59E0B', belly: '#FFF4C7', antler: '#1F78F2',
    shape: star(cushion(0.96, 0.96, 0.86), 8, 0.075),
    eyes: 'wide', eyeAt: [0.32, 0.18], mouth: 'grin',
    antlers: [
      [[0, -0.08, 0], [0.28, 0.26, 0]],
      [[0.28, 0.26, 0], [0.08, 0.38, 0]],
      [[0.08, 0.38, 0], [0.42, 0.88, 0]],
    ],
    antlerAt: [0.36, 0.88, 0],
    temperament: { pace: 1.25, energy: 1.7, trick: 'wiggle' },
    surround: ({ rig }) => {
      const windows = ['#FF4646', '#4CAF84', '#C2297A', '#3AA0FF'].map(color => {
        const line = (y: number, width: number) =>
          doodle([[-0.17, y], [-0.17 + width, y]], 0.025, ink('#C9D3E6'), [0, 0, 0.04]);
        return group(
          box([0.52, 0.38, 0.07], vinyl('#ffffff'), [0, 0, 0], 0.035),
          box([0.52, 0.11, 0.08], vinyl(color, { roughness: 0.3 }), [0, 0.14, 0], 0.035),
          line(0, 0.3), line(-0.07, 0.2), line(-0.14, 0.26)
        );
      });
      orbit(rig, windows, 1.55, 1.3, 0.75, 0.6);
    },
  },

  CUPID: {
    coat: '#FF8FA3', shade: '#F0506E', belly: '#FFE7EB', antler: '#A3213F',
    shape: heart(cushion(1.04, 1, 0.86)),
    eyes: 'happy', eyeAt: [0.36, 0.2], mouth: 'grin',
    antlers: CLASSIC_ANTLERS,
    antlerAt: [0.5, 0.84, 0],
    temperament: { pace: 0.7, energy: 1.1, trick: 'hop' },
    wear: ({ muzzle }) => {
      const nose = heartPuff(0.13, '#D61F45', [0, 0.17, 0.42]);
      muzzle.add(nose);
    },
    surround: ({ rig }) => {
      const cone = mesh(new THREE.CylinderGeometry(0.09, 0.27, 0.42, 32, 1, true), vinyl('#FFD23F', { roughness: 0.3 }));
      (cone.material as THREE.Material).side = THREE.DoubleSide;
      const megaphone = group(cone, ball([0.1, 0.12, 0.1], vinyl('#A3213F'), [0, 0.25, 0]),
        mesh(new THREE.TorusGeometry(0.27, 0.03, 10, 36).rotateX(Math.PI / 2), vinyl('#A3213F'), [0, -0.21, 0]));
      megaphone.rotation.set(0.35, 0, 1.15);
      megaphone.position.set(1.12, 0.92, 0.72);
      const bubble = group(
        box([0.84, 0.52, 0.16], vinyl('#ffffff'), [0, 0, 0], 0.08),
        puffy([[-0.24, -0.2], [0, -0.2], [-0.26, -0.42]], 0.1, vinyl('#ffffff')),
        heartPuff(0.12, '#FF4646', [-0.18, 0.02, 0.1]),
        heartPuff(0.12, '#FF4646', [0.18, 0.02, 0.1])
      );
      bubble.position.set(1.25, 2.35, 0);
      bubble.rotation.y = -0.2;
      rig.root.add(bubble);
      rig.body.add(megaphone);
      megaphone.position.y -= BODY_Y;
      bob(rig, bubble, 0);
      const love = [0, 1, 2].map(i => heartPuff(0.1, '#FF6B81', [-1.35, 1 + i * 0.4, 0]));
      rig.root.add(...love);
      rig.animate(time => {
        love.forEach((puff, i) => {
          const rise = (time * 0.3 + i / 3 + 0.2) % 1;
          puff.position.set(-1.3 + Math.sin(rise * 7 + i) * 0.1, 0.9 + rise * 1.5, 0);
          puff.scale.setScalar(Math.max(0.001, Math.sin(rise * Math.PI)));
        });
      });
    },
  },

  RUDOLPH: {
    coat: '#B97A4B', shade: '#83492A', belly: '#F6E0C8', antler: '#5B3217',
    shape: cushion(1, 0.95, 0.9),
    eyes: 'round', eyeAt: [0.34, 0.18], mouth: 'smile',
    antlers: CLASSIC_ANTLERS,
    antlerAt: [0.36, 0.86, 0],
    temperament: { pace: 0.6, energy: 1, trick: 'hop' },
    wear: ({ rig, muzzle }) => {
      const bulb = vinyl('#FF2D2D', { roughness: 0.12, emissive: '#FF1A1A', emissiveIntensity: 0.55 });
      const nose = ball([0.2, 0.175, 0.17], bulb, [0, 0.17, 0.4]);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: softDotTexture(), color: '#FF5A4A', transparent: true, opacity: 0.6, depthWrite: false,
      }));
      glow.position.set(0, 0.17, 0.48);
      glow.scale.setScalar(0.95);
      muzzle.add(nose, glow, ball([0.055, 0.035, 0.02], ink('#ffffff', 0.9), [-0.07, 0.25, 0.54]));
      rig.animate(time => {
        const pulse = 0.5 + 0.5 * Math.sin(time * 2.4);
        bulb.emissiveIntensity = 0.4 + pulse * 0.4;
        glow.material.opacity = 0.42 + pulse * 0.3;
      });
    },
    surround: ({ rig }) => {
      const caught = bug('#4CAF84');
      caught.position.y = -0.1;
      const jar = group(
        mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.56, 36), vinyl('#CFEFFF', { opacity: 0.45, roughness: 0.05, rim: 1.2 })),
        mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 36), vinyl('#C23B22'), [0, 0.33, 0]),
        caught
      );
      jar.position.set(-1.2, 0.32, 0.5);
      const loose = bug('#4CAF84');
      rig.root.add(jar, loose);
      rig.animate(time => {
        caught.rotation.y = Math.sin(time * 3) * 0.6;
        caught.position.x = Math.sin(time * 2.1) * 0.06;
        loose.position.set(1.35 + Math.sin(time * 1.7) * 0.16, 1.5 + Math.sin(time * 2.6 + 1) * 0.22, 0.3);
        loose.rotation.set(0.5, Math.sin(time * 1.7) * 0.8 - 0.3, Math.sin(time * 9) * 0.12);
      });
    },
  },

  VIXEN: {
    coat: '#35C9AE', shade: '#0E9480', belly: '#DDF8F1', antler: '#0F6350',
    shape: gumdrop(cushion(1, 0.98, 0.88, 2.3), 0.2),
    eyes: 'sly', eyeAt: [0.31, 0.14], mouth: 'smirk',
    antlers: [
      [[0, -0.1, 0], [0.1, 0.36, 0], [0.42, 0.7, 0]],
      [[0.14, 0.4, 0], [0.08, 0.7, 0]],
    ],
    antlerAt: [0.28, 0.9, 0],
    temperament: { pace: 0.5, energy: 0.8, trick: 'dash' },
    wear: ({ rig, skin }) => {
      const pair = goggles('#7A4A28', '#A9E4FF', 0.2);
      const brow = skin.front(0, 0.56);
      pair.position.set(0, brow.y, brow.z + 0.1);
      pair.rotation.x = -0.62;
      const strap = mesh(new THREE.TorusGeometry(0.655, 0.05, 10, 48).rotateX(Math.PI / 2), vinyl('#4F2E18'), [0, 0.55, 0]);
      strap.scale.z = 0.9;
      rig.body.add(strap, pair);
    },
    surround: ({ rig }) => {
      const dash = (from: Point2, to: Point2) => doodle([from, to], 0.035, ink('#FF4646'), [0, 0, 0.03]);
      const map = group(
        box([0.66, 0.78, 0.05], vinyl('#0F6350'), [0, 0, 0], 0.025),
        box([0.58, 0.7, 0.05], vinyl('#FFF6DF', { rim: 0 }), [0, 0, 0.01], 0.025),
        dash([-0.18, -0.24], [-0.15, -0.15]), dash([-0.1, -0.08], [-0.02, -0.05]), dash([0.05, -0.05], [0.12, 0]), dash([0.13, 0.06], [0.1, 0.12])
      );
      map.children.slice(2).forEach(stroke => { stroke.position.z = 0.04; });
      map.add(ball(0.065, vinyl('#FF4646', { roughness: 0.2 }), [0.1, 0.23, 0.07]));
      map.position.set(1.28, 0.78, 0.55);
      map.rotation.set(-0.08, -0.3, -0.16);
      const shine = sparkle(0.15, '#FFD700', [-1.35, 1.9, 0]);
      rig.root.add(map, shine);
      bob(rig, map, 0, 0.04);
      bob(rig, shine, 1);
    },
  },

  COMET: {
    coat: '#5B78FF', shade: '#2F45D8', belly: '#E1E8FF', antler: '#2B3596',
    shape: star(cushion(0.97, 0.97, 0.86), 5, 0.12),
    eyes: 'round', eyeAt: [0.32, 0.12], mouth: 'smile',
    antlers: CLASSIC_ANTLERS,
    antlerAt: [0.32, 0.86, 0],
    temperament: { pace: 0.75, energy: 1.2, trick: 'spin' },
    wear: ({ antlers }) => {
      // One tool per antler tip: a bauble and a brush for the tool collector.
      const [right, left] = antlers;
      left.add(ball(0.11, vinyl('#FFD23F', { roughness: 0.15 }), [0.42, 0.4, 0.05]));
      const brushTool = group(
        noodle([[0, 0, 0], [0, 0.2, 0]], 0.035, vinyl('#FF4646')),
        ball([0.055, 0.09, 0.055], vinyl('#FFF6DF'), [0, 0.28, 0])
      );
      brushTool.position.set(0.36, 0.42, 0.05);
      brushTool.rotation.z = -0.9;
      right.add(brushTool);
    },
    surround: ({ rig }) => {
      const ribbon = (color: string, offset: number) =>
        noodle([[0.6, 0.55 + offset, -0.55], [1.2, 0.6 + offset, -0.35], [1.62, 0.28 + offset, -0.1], [1.85, -0.1 + offset, 0.1]], 0.075, vinyl(color));
      const tail = group(ribbon('#FFD23F', 0.36), ribbon('#FF8FC8', 0.51), ribbon('#7DE0FF', 0.66));
      const head = sparkle(0.27, '#FFD700', [1.3, 1.95, 0.1]);
      const small = sparkle(0.15, '#FFD700', [-1.35, 1.3, 0.1]);
      const tiny = sparkle(0.1, '#FFD700', [-1.15, 2.15, 0]);
      rig.root.add(tail, head, small, tiny);
      rig.animate(time => {
        tail.rotation.z = Math.sin(time * 1.6) * 0.05;
      });
      [head, small, tiny].forEach((spark, i) => bob(rig, spark, i * 2));
    },
  },

  DONNER: {
    coat: '#4F78C9', shade: '#284B96', belly: '#E0E9FA', antler: '#1B3F8B',
    shape: cushion(1.06, 0.94, 0.9, 3.4),
    eyes: 'round', eyeAt: [0.36, 0.1], mouth: 'smile',
    antlers: [[[0, -0.1, 0], [0.12, 0.3, 0], [0.32, 0.66, 0]]],
    antlerAt: [0.62, 0.82, 0],
    temperament: { pace: 0.4, energy: 0.7, trick: 'hop' },
    wear: ({ rig }) => {
      const cloth = vinyl('#1B3F8B');
      const crown = ball([0.6, 0.27, 0.56], cloth, [0, 1.06, 0.06]);
      const band = mesh(new THREE.CylinderGeometry(0.55, 0.56, 0.15, 48), vinyl(INK, { roughness: 0.3 }), [0, 0.95, 0.06]);
      const peak = ball([0.5, 0.045, 0.36], vinyl(INK, { roughness: 0.2 }), [0, 0.93, 0.56]);
      peak.rotation.x = 0.28;
      const badge = sparkle(0.12, '#FFD700', [0, 1.12, 0.6]);
      badge.rotation.x = -0.25;
      rig.body.add(crown, band, peak, badge);
    },
    surround: ({ rig }) => {
      const navy = vinyl('#1B3F8B');
      const line = ink('#1B3F8B');
      const board = group(
        box([0.66, 0.86, 0.07], navy, [0, 0, 0], 0.035),
        box([0.56, 0.72, 0.05], vinyl('#FFF6DF', { rim: 0 }), [0, -0.03, 0.03], 0.02),
        box([0.26, 0.12, 0.1], vinyl('#B8C4DA', { metalness: 0.5, roughness: 0.25 }), [0, 0.42, 0.03], 0.04),
        doodle([[0, 0.12], [0, -0.02]], 0.025, line, [0, 0, 0.065]),
        doodle([[-0.15, -0.02], [0.15, -0.02]], 0.025, line, [0, 0, 0.065]),
        doodle([[-0.15, -0.02], [-0.15, -0.14]], 0.025, line, [0, 0, 0.065]),
        doodle([[0.15, -0.02], [0.15, -0.14]], 0.025, line, [0, 0, 0.065]),
        box([0.18, 0.14, 0.05], navy, [0, 0.16, 0.06], 0.02),
        box([0.18, 0.14, 0.05], vinyl('#4CAF84'), [-0.15, -0.18, 0.06], 0.02),
        box([0.18, 0.14, 0.05], vinyl('#4CAF84'), [0.15, -0.18, 0.06], 0.02)
      );
      board.position.set(1.3, 0.75, 0.5);
      board.rotation.set(-0.06, -0.3, -0.08);
      rig.root.add(board);
      bob(rig, board, 1, 0.03);
      orbit(rig, [miniBot(), miniBot(), miniBot()], 1.5, 1.75, 0.45, 0.9);
    },
  },

  DANCER: {
    coat: '#FF74B8', shade: '#E0358F', belly: '#FFE0EF', antler: '#7D2457',
    shape: waisted(gumdrop(cushion(1, 1.02, 0.88), 0.1), 0.09),
    eyes: 'happy', eyeAt: [0.33, 0.22], mouth: 'grin',
    antlers: CLASSIC_ANTLERS,
    antlerAt: [0.32, 0.92, 0],
    temperament: { pace: 1.05, energy: 3, trick: 'wiggle' },
    wear: ({ rig, antlers }) => {
      const plastic = vinyl(INK, { roughness: 0.25 });
      const arc = new THREE.TorusGeometry(0.93, 0.075, 14, 48, Math.PI);
      const band = mesh(arc, plastic, [0, 0.16, 0]);
      band.scale.y = 0.98;
      const cups = [-1, 1].map(side => group(
        ball([0.17, 0.32, 0.3], vinyl('#7D2457', { roughness: 0.3 }), [side * 0.93, 0.14, 0.08]),
        ball([0.1, 0.2, 0.19], vinyl('#FFD23F', { roughness: 0.25 }), [side * 1.05, 0.14, 0.1])
      ));
      rig.body.add(band, ...cups);

      const tips: Vec3[] = [[0.32, 0.8, 0], [0.42, 0.44, 0.05]];
      const colors = ['#3AA0FF', '#FF4646', '#FFD23F', '#4CAF84'];
      antlers.flatMap(antler => tips.map(tip => ({ antler, tip }))).forEach(({ antler, tip }, i) => {
        const bulb = vinyl(colors[i], { roughness: 0.15, emissive: colors[i], emissiveIntensity: 0.4 });
        antler.add(ball([0.1, 0.12, 0.1], bulb, tip));
        rig.animate(time => {
          bulb.emissiveIntensity = Math.sin(time * 4 + i * 1.6) > 0 ? 0.75 : 0.15;
        });
      });
    },
    surround: ({ rig }) => {
      const magenta = vinyl('#C2297A', { roughness: 0.25 });
      const single = group(
        ball([0.13, 0.1, 0.09], magenta), noodle([[0.11, 0, 0], [0.11, 0.42, 0]], 0.03, magenta),
        noodle([[0.11, 0.42, 0], [0.22, 0.32, 0], [0.24, 0.2, 0]], 0.03, magenta)
      );
      const double = group(
        ball([0.13, 0.1, 0.09], magenta), ball([0.13, 0.1, 0.09], magenta, [0.38, 0.06, 0]),
        noodle([[0.11, 0, 0], [0.11, 0.42, 0]], 0.03, magenta), noodle([[0.49, 0.06, 0], [0.49, 0.48, 0]], 0.03, magenta),
        noodle([[0.11, 0.42, 0], [0.49, 0.48, 0]], 0.05, magenta)
      );
      single.position.set(-1.5, 1.75, 0.1);
      double.position.set(1.15, 2.1, 0.1);
      rig.root.add(single, double);
      bob(rig, single, 0, 0.12);
      bob(rig, double, 2, 0.12);
    },
  },
};

function addEyes(rig: Rig, skin: Surface, { eyes, eyeAt: [x, y] }: ReindeerSpec): void {
  const dark = ink(INK);
  const white = ink('#ffffff');
  [-1, 1].forEach(side => {
    const at: Point2 = [side * x, y];
    if (eyes === 'happy') {
      rig.addEye(brush(skin, [[-0.15, -0.05], [-0.08, 0.05], [0, 0.085], [0.08, 0.05], [0.15, -0.05]], at, 0.07, dark), false);
      return;
    }
    if (eyes === 'sly') {
      rig.addEye(group(
        paint(skin, halfMoon(0.15), at, dark),
        brush(skin, [[-0.18, 0.045], [0.18, 0.045]], at, 0.065, dark, 0.018),
        paint(skin, ellipse(0.04, 0.035), [at[0] + 0.05, at[1] - 0.05], white, 0.022)
      ));
      return;
    }
    const parts = [
      paint(skin, ellipse(0.145, 0.165), at, dark, 0.018),
      paint(skin, ellipse(0.055, 0.06), [at[0] + 0.045, at[1] + 0.06], white, 0.026),
      paint(skin, ellipse(0.026, 0.028), [at[0] - 0.05, at[1] - 0.07], white, 0.026),
    ];
    if (eyes === 'wide') parts.unshift(paint(skin, ellipse(0.23, 0.25), at, white, 0.01));
    rig.addEye(recenter(group(...parts), skin.front(...at)));
  });
}

/** Moves a painted group's origin so that scaling it happens around `origin`. */
function recenter(painted: THREE.Group, origin: THREE.Vector3): THREE.Group {
  painted.children.forEach(child => child.position.sub(origin));
  painted.position.copy(origin);
  return painted;
}

function buildMuzzle({ belly, mouth }: ReindeerSpec, hasPlainNose: boolean): THREE.Group {
  const surface = muzzleSurface(0.52, 0.4, 0.42);
  const dark = ink(INK);
  const muzzle = group(mesh(surface.geometry(new THREE.Color(belly), new THREE.Color(belly), 40), vinyl('#ffffff', { vertexColors: true })));
  const strokes: Record<Mouth, () => THREE.Mesh[]> = {
    grin: () => [
      paint(surface, grin(0.15, 0.16), [0, -0.04], dark),
      paint(surface, ellipse(0.075, 0.04), [0, -0.145], ink('#FF6B7D'), 0.018),
    ],
    smile: () => [brush(surface, [[-0.13, 0.03], [-0.075, -0.03], [0, -0.05], [0.075, -0.03], [0.13, 0.03]], [0, -0.07], 0.05, dark)],
    smirk: () => [brush(surface, [[-0.12, -0.03], [-0.04, -0.05], [0.05, -0.04], [0.12, 0], [0.16, 0.06]], [0, -0.07], 0.05, dark)],
    flat: () => [brush(surface, [[-0.09, 0], [0.09, 0]], [0, -0.07], 0.05, dark)],
  };
  muzzle.add(...strokes[mouth]());
  if (hasPlainNose) {
    muzzle.add(
      ball([0.165, 0.125, 0.12], vinyl('#3A2530', { roughness: 0.15 }), [0, 0.19, 0.37]),
      ball([0.045, 0.025, 0.02], ink('#ffffff', 0.85), [-0.05, 0.255, 0.465])
    );
  }
  return muzzle;
}

const SPECIAL_NOSES: readonly ReindeerName[] = ['RUDOLPH', 'CUPID'];

export interface ReindeerOptions {
  /** Adds the floating props. Turn off when many characters share a stage. */
  withProps?: boolean;
  segments?: number;
}

export function createReindeer(name: ReindeerName, { withProps = true, segments = 64 }: ReindeerOptions = {}): Rig {
  const spec = SPECS[name];
  const rig = new Rig(BODY_Y, spec.temperament, REINDEER_NAMES.indexOf(name) * 0.9);
  const skin = new Surface(spec.shape);
  const coat = vinyl(spec.coat);
  const horn = vinyl(spec.antler, { roughness: 0.38 });

  rig.body.add(mesh(
    skin.geometry(new THREE.Color(spec.coat), new THREE.Color(spec.shade), segments),
    vinyl('#ffffff', { vertexColors: true })
  ));

  const muzzle = buildMuzzle(spec, !SPECIAL_NOSES.includes(name));
  const muzzleSeat = skin.front(0, spec.eyeAt[1] - 0.49);
  muzzle.position.set(0, muzzleSeat.y, muzzleSeat.z - 0.12);
  rig.body.add(muzzle);

  addEyes(rig, skin, spec);
  [-1, 1].forEach(side => {
    rig.body.add(paint(skin, ellipse(0.13, 0.08), [side * (spec.eyeAt[0] + 0.24), spec.eyeAt[1] - 0.24], ink('#FF9DB0', 0.7)));

    const earSeat = skin.point(new THREE.Vector3(side * 0.86, 0.5, -0.02));
    const ear = group(
      ball([0.3, 0.17, 0.11], coat),
      ball([0.2, 0.1, 0.06], vinyl(spec.belly), [side * 0.02, -0.01, 0.07])
    );
    ear.position.set(earSeat.x + side * 0.16, earSeat.y + 0.02, earSeat.z);
    ear.rotation.z = side * -0.32;
    rig.body.add(ear);
    rig.animate(time => {
      ear.rotation.z = side * (-0.32 + Math.sin(time * 2.2 + side) * 0.05);
    });

    const leg = (z: number) => group(
      mesh(new THREE.CapsuleGeometry(0.16, 0.24, 6, 20), vinyl(spec.shade), [side * 0.36, 0.3, z]),
      ball([0.19, 0.13, 0.2], vinyl(INK, { roughness: 0.3 }), [side * 0.36, 0.11, z + 0.02])
    );
    rig.stance.add(leg(0.3), leg(-0.3));
  });

  const antlers = [1, -1].map(side => {
    const antler = group(...spec.antlers.map(path => noodle(path, 0.082, horn)));
    antler.position.set(side * spec.antlerAt[0], spec.antlerAt[1], spec.antlerAt[2]);
    antler.scale.x = side;
    rig.body.add(antler);
    return antler;
  });

  const anatomy: Anatomy = { rig, skin, muzzle, antlers };
  spec.wear?.(anatomy);
  if (withProps) spec.surround?.(anatomy);
  return rig;
}

