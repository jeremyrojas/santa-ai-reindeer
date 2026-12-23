import * as THREE from 'three';

/** Where the viewer is pointing, from -1 to 1 on each axis. */
export interface Look {
  x: number;
  y: number;
}

export type Trick = 'hop' | 'spin' | 'wiggle' | 'dash';
export type Animator = (time: number) => void;

export interface Temperament {
  /** Breaths and bobs per second. */
  pace: number;
  /** How far the character sways and bobs, 1 being average. */
  energy: number;
  trick: Trick;
}

const TRICK_SECONDS = 1;
const BLINK_SECONDS = 0.16;

const easeInOut = (t: number) => t * t * (3 - 2 * t);

/**
 * Skeleton shared by Santa and the reindeer. `body` turns to follow the viewer,
 * `stance` squashes and hops around the feet, and `root` is free for the stage
 * to place.
 */
export class Rig {
  readonly root = new THREE.Group();
  readonly stance = new THREE.Group();
  readonly body = new THREE.Group();
  private readonly eyes: { mesh: THREE.Object3D; home: THREE.Vector3; blinks: boolean }[] = [];
  private readonly animators: Animator[] = [];
  private trickStart = -Infinity;
  private time = 0;

  constructor(bodyHeight: number, private readonly temperament: Temperament, private readonly phase: number) {
    this.body.position.y = bodyHeight;
    this.stance.add(this.body);
    this.root.add(this.stance);
  }

  addEye(eye: THREE.Object3D, blinks = true): void {
    this.eyes.push({ mesh: eye, home: eye.position.clone(), blinks });
    this.body.add(eye);
  }

  animate(animator: Animator): void {
    this.animators.push(animator);
  }

  poke(): void {
    if (this.time - this.trickStart > TRICK_SECONDS) this.trickStart = this.time;
  }

  update(time: number, look: Look): void {
    this.time = time;
    const { pace, energy, trick } = this.temperament;
    const beat = time * pace * Math.PI * 2 + this.phase;
    const breath = Math.sin(beat);

    this.body.rotation.set(-look.y * 0.16, look.x * 0.42, Math.sin(beat / 2) * 0.035 * energy);
    this.stance.position.set(0, 0, 0);
    this.stance.rotation.set(0, 0, 0);
    let squash = breath * 0.014 * energy;

    const progress = (time - this.trickStart) / TRICK_SECONDS;
    if (progress >= 0 && progress < 1) squash += this.performTrick(trick, progress);
    this.stance.scale.set(1 - squash * 0.6, 1 + squash, 1 - squash * 0.6);

    this.updateEyes(time, look);
    this.animators.forEach(animator => animator(time));
  }

  private performTrick(trick: Trick, progress: number): number {
    // Crouch, fly, land.
    const airtime = THREE.MathUtils.clamp((progress - 0.18) / 0.5, 0, 1);
    this.stance.position.y = Math.sin(airtime * Math.PI) * (trick === 'wiggle' ? 0.16 : 0.42);
    if (trick === 'spin') this.stance.rotation.y = easeInOut(airtime) * Math.PI * 2;
    if (trick === 'wiggle') this.stance.rotation.z = Math.sin(progress * Math.PI * 6) * 0.16 * (1 - progress);
    if (trick === 'dash') {
      this.stance.position.x = Math.sin(progress * Math.PI * 2) * 0.3;
      this.stance.rotation.z = -Math.sin(progress * Math.PI * 2) * 0.18;
    }
    if (progress < 0.18) return -0.16 * Math.sin((progress / 0.18) * (Math.PI / 2));
    if (progress < 0.68) return 0.1 * Math.sin(airtime * Math.PI);
    const landing = (progress - 0.68) / 0.32;
    return -0.14 * Math.sin(landing * Math.PI * 2.5) * (1 - landing);
  }

  private updateEyes(time: number, look: Look): void {
    const cycle = 3.4 + (this.phase % 1.7);
    const sinceBlink = (time + this.phase * 1.3 + 1) % cycle;
    const isBlinking = sinceBlink < BLINK_SECONDS;
    const lid = isBlinking ? Math.max(0.08, Math.abs(1 - (2 * sinceBlink) / BLINK_SECONDS)) : 1;
    this.eyes.forEach(({ mesh, home, blinks }) => {
      mesh.position.set(home.x + look.x * 0.025, home.y + look.y * 0.025, home.z + (isBlinking ? 0.01 : 0));
      if (blinks) mesh.scale.y = lid;
    });
  }
}
