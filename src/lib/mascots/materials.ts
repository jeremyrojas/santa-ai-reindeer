import * as THREE from 'three';

export interface FinishOptions {
  roughness?: number;
  metalness?: number;
  /** Strength of the frosty glow around the silhouette. */
  rim?: number;
  emissive?: THREE.ColorRepresentation;
  emissiveIntensity?: number;
  opacity?: number;
  vertexColors?: boolean;
}

/** Soft vinyl with a frosty edge glow, like a toy left out in the snow. */
export function vinyl(color: THREE.ColorRepresentation, options: FinishOptions = {}): THREE.MeshPhysicalMaterial {
  const { roughness = 0.46, metalness = 0, rim = 0.3, emissive = 0x000000, emissiveIntensity = 1, opacity = 1, vertexColors = false } = options;
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness,
    emissive,
    emissiveIntensity,
    vertexColors,
    opacity,
    transparent: opacity < 1,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
  });
  material.onBeforeCompile = shader => {
    shader.uniforms.rimStrength = { value: rim };
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform float rimStrength;\nvoid main() {')
      .replace(
        '#include <opaque_fragment>',
        `float rimFacing = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
        outgoingLight += mix(diffuseColor.rgb, vec3(1.0), 0.45) * pow(rimFacing, 3.0) * rimStrength;
        #include <opaque_fragment>`
      );
  };
  return material;
}

/** Unlit colour for the drawn-on 2D artwork. */
export function ink(color: THREE.ColorRepresentation, opacity = 1): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color,
    opacity,
    transparent: opacity < 1,
    depthWrite: opacity === 1,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
}

/** Round, soft-edged sprite texture for glows and contact shadows. */
export function softDotTexture(): THREE.DataTexture {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = ((i % size) + 0.5) / size - 0.5;
    const y = (Math.floor(i / size) + 0.5) / size - 0.5;
    const fade = Math.max(0, 1 - Math.hypot(x, y) * 2);
    data.set([255, 255, 255, 255 * fade * fade * (3 - 2 * fade)], i * 4);
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
