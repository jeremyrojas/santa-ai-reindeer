import * as THREE from 'three';
import { softDotTexture, vinyl } from './materials';
import { ball, group, mesh } from './parts';
import { createReindeer, type ReindeerName } from './reindeer';
import type { Look, Rig } from './rig';
import { createSanta } from './santa';
import { Surface, cushion } from './surface';

export type MascotSubject = ReindeerName | 'SANTA_AND_CREW';

interface Framing {
  /** World units covered by the canvas from top to bottom. */
  height: number;
  /** World height at the middle of the canvas. */
  middle: number;
}

interface Placement {
  name: ReindeerName;
  x: number;
  y: number;
  z: number;
  scale: number;
  turn: number;
}

const FRAMING: Record<'solo' | 'crew', Framing> = {
  solo: { height: 4.6, middle: 1.45 },
  crew: { height: 6.9, middle: 1.48 },
};

const CREW: readonly Placement[] = [
  { name: 'COMET', x: -2.95, y: 1.6, z: -1.6, scale: 0.72, turn: 0.2 },
  { name: 'CUPID', x: -1.72, y: 2.35, z: -2.2, scale: 0.72, turn: 0.1 },
  { name: 'VIXEN', x: 1.85, y: 2.35, z: -2.2, scale: 0.72, turn: -0.1 },
  { name: 'DONNER', x: 3.05, y: 1.6, z: -1.6, scale: 0.72, turn: -0.2 },
  { name: 'PRANCER', x: -2.95, y: -0.2, z: 0, scale: 0.7, turn: 0.2 },
  { name: 'BLITZEN', x: 2.95, y: -0.2, z: 0, scale: 0.7, turn: -0.2 },
  { name: 'DASHER', x: -1.55, y: -0.92, z: 1, scale: 0.68, turn: 0.12 },
  { name: 'RUDOLPH', x: 0, y: -1.05, z: 1.4, scale: 0.7, turn: 0 },
  { name: 'DANCER', x: 1.55, y: -0.92, z: 1, scale: 0.68, turn: -0.12 },
];

const FIELD_OF_VIEW = 24;
const MAX_PIXEL_RATIO = 2;
/** How quickly the characters turn towards the pointer. */
const LOOK_EASE = 5;
/** After this long without a pointer the characters look around on their own. */
const IDLE_AFTER_SECONDS = 2.5;

export interface MascotStageOptions {
  canvas: HTMLCanvasElement;
  subject: MascotSubject;
  /** Set to false for a bare character, as on the favicon. The crew never has props. */
  withProps?: boolean;
}

export class MascotStage {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly rigs: Rig[] = [];
  private readonly look: Look = { x: 0, y: 0 };
  private readonly target: Look = { x: 0, y: 0 };
  private environment: THREE.WebGLRenderTarget | null = null;
  private lastPointerAt = -Infinity;
  private time = 0;
  private lastFrame: number | null = null;
  private frame = 0;

  /** Throws when the browser cannot create a WebGL context. */
  constructor({ canvas, subject, withProps = true }: MascotStageOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = true;

    const isCrew = subject === 'SANTA_AND_CREW';
    const { height, middle } = isCrew ? FRAMING.crew : FRAMING.solo;
    const distance = height / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2));
    this.camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 60);
    this.camera.position.set(0, middle + 0.5, distance);
    this.camera.lookAt(0, middle, 0);

    this.addLights();
    if (isCrew) this.addCrew();
    else this.add(createReindeer(subject, { withProps }), 1);
    this.resize();
  }

  resize(): void {
    const { clientWidth, clientHeight } = this.renderer.domElement;
    if (!clientWidth || !clientHeight) return;
    const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    const current = this.renderer.getSize(new THREE.Vector2());
    if (current.x === clientWidth && current.y === clientHeight && this.renderer.getPixelRatio() === pixelRatio) return;
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(clientWidth, clientHeight, false);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
    // Resizing wipes the canvas, so redraw now or it flashes empty for a frame.
    this.render(this.time);
  }

  /** Draws one still at `time` seconds without starting the loop. */
  render(time: number): void {
    this.time = time;
    this.rigs.forEach(rig => rig.update(time, this.look));
    this.renderer.render(this.scene, this.camera);
  }

  start(): void {
    if (this.frame) return;
    this.lastFrame = null;
    this.frame = requestAnimationFrame(this.tick);
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  pointAt(clientX: number, clientY: number): void {
    const bounds = this.renderer.domElement.getBoundingClientRect();
    const reach = Math.max(window.innerWidth, 600) / 2;
    this.target.x = THREE.MathUtils.clamp((clientX - bounds.left - bounds.width / 2) / reach, -1, 1);
    this.target.y = THREE.MathUtils.clamp((bounds.top + bounds.height / 2 - clientY) / reach, -1, 1);
    this.lastPointerAt = this.time;
  }

  /** Makes the character under the pointer do its trick, or everyone if nobody was hit. */
  pokeAt(clientX: number, clientY: number): void {
    const bounds = this.renderer.domElement.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((clientX - bounds.left) / bounds.width) * 2 - 1,
      1 - ((clientY - bounds.top) / bounds.height) * 2
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(pointer, this.camera);
    const hits = this.rigs
      .map(rig => ({ rig, distance: ray.intersectObject(rig.stance, true)[0]?.distance ?? Infinity }))
      .sort((a, b) => a.distance - b.distance);
    if (hits[0].distance < Infinity) hits[0].rig.poke();
    else this.poke();
  }

  poke(): void {
    this.rigs.forEach(rig => rig.poke());
  }

  dispose(): void {
    this.stop();
    this.scene.traverse(object => {
      if (!(object instanceof THREE.Mesh || object instanceof THREE.Sprite)) return;
      object.geometry.dispose();
      const material: THREE.Material & { map?: THREE.Texture | null } = object.material;
      material.map?.dispose();
      material.dispose();
    });
    this.environment?.dispose();
    this.renderer.dispose();
  }

  private readonly tick = (now: number): void => {
    this.frame = requestAnimationFrame(this.tick);
    const delta = this.lastFrame === null ? 0 : Math.min((now - this.lastFrame) / 1000, 0.1);
    this.lastFrame = now;
    const time = this.time + delta;
    if (time - this.lastPointerAt > IDLE_AFTER_SECONDS) {
      this.target.x = Math.sin(time * 0.6) * 0.55;
      this.target.y = Math.sin(time * 0.43) * 0.3;
    }
    const ease = 1 - Math.exp(-LOOK_EASE * delta);
    this.look.x += (this.target.x - this.look.x) * ease;
    this.look.y += (this.target.y - this.look.y) * ease;
    this.render(time);
  };

  private add(rig: Rig, scale: number): void {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3, 2).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: softDotTexture(), color: '#16305F', transparent: true, opacity: 0.42, depthWrite: false })
    );
    shadow.position.y = 0.01;
    rig.root.add(shadow);
    rig.root.scale.setScalar(scale);
    this.scene.add(rig.root);
    this.rigs.push(rig);
  }

  private addCrew(): void {
    const santa = createSanta();
    this.add(santa, 1.05);
    santa.root.position.set(0, 0.45, -0.6);
    const snow = vinyl('#ffffff', { roughness: 0.8 });
    this.scene.add(this.buildHill(snow));
    CREW.forEach(({ name, x, y, z, scale, turn }) => {
      const rig = createReindeer(name, { withProps: false, segments: 40 });
      this.add(rig, scale);
      rig.root.position.set(x, y, z);
      rig.root.rotation.y = turn;
      rig.root.add(ball([1.25, 0.24, 0.85], snow, [0, -0.2, 0]));
    });
  }

  /** A round-topped hill behind Santa and a flat drift under the front row. */
  private buildHill(snow: THREE.Material): THREE.Group {
    const dome = cushion(4.3, 3, 1.9);
    const underside = cushion(4.3, 0.7, 1.9);
    const hill = new Surface(direction => (direction.y > 0 ? dome(direction) : underside(direction)));
    const white = new THREE.Color('#ffffff');
    return group(
      mesh(hill.geometry(white, white), snow, [0, -0.7, -2.6]),
      ball([4.1, 0.38, 2], snow, [0, -1.3, 0.3])
    );
  }

  private addLights(): void {
    const key = new THREE.DirectionalLight('#FFF3E0', 2.1);
    key.position.set(-3.5, 7, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 6;
    key.shadow.normalBias = 0.03;
    Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 20 });
    const winter = new THREE.HemisphereLight('#FFFFFF', '#F1D9E4', 1.35);
    const back = new THREE.DirectionalLight('#9CCBFF', 1.6);
    back.position.set(4, 3, -5);
    this.scene.add(key, winter, back);
    this.scene.environment = this.buildEnvironment();
    this.scene.environmentIntensity = 0.55;
  }

  /** Two studio softboxes on a pale sky, which give the vinyl its highlights. */
  private buildEnvironment(): THREE.Texture {
    const studio = new THREE.Scene();
    studio.background = new THREE.Color('#C9D8EE');
    const panel = (width: number, height: number, position: [number, number, number], intensity: number) => {
      const light = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(intensity, intensity, intensity), side: THREE.DoubleSide })
      );
      light.position.set(...position);
      light.lookAt(0, 0, 0);
      studio.add(light);
      return light;
    };
    const panels = [panel(5, 4, [-4, 5, 5], 7), panel(2, 6, [6, 2, 2], 4)];
    const generator = new THREE.PMREMGenerator(this.renderer);
    this.environment = generator.fromScene(studio, 0.03);
    generator.dispose();
    panels.forEach(({ geometry, material }) => {
      geometry.dispose();
      material.dispose();
    });
    return this.environment.texture;
  }
}
