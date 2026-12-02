import * as THREE from 'three';

export interface VoxelMaterialUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTint: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uFlash: THREE.IUniform<number>;
  uOpacity: THREE.IUniform<number>;
  uFogStartY: THREE.IUniform<number>;
  uFogRangeY: THREE.IUniform<number>;
  uUseMap: THREE.IUniform<number>;
  uMap: THREE.IUniform<THREE.Texture | null>;
}

export interface VoxelMaterialOptions {
  tint?: THREE.ColorRepresentation;
  fogColor?: THREE.Color;
  flash?: number;
  opacity?: number;
  transparent?: boolean;
  depthWrite?: boolean;
  side?: THREE.Side;
  fogStartY?: number;
  fogRangeY?: number;
  map?: THREE.Texture | null;
}

export type VoxelShaderMaterial = THREE.ShaderMaterial & {
  uniforms: VoxelMaterialUniforms;
};

const VOXEL_VERTEX_SHADER = /* glsl */ `
attribute float aEmissive;

varying vec3 vNormalWorld;
varying vec3 vColor;
varying vec2 vUv;
varying float vEmit;
varying float vWorldY;

void main() {
  vec4 localPos = vec4(position, 1.0);
  vec3 localNormal = normal;

  #ifdef USE_INSTANCING
    localPos = instanceMatrix * localPos;
    localNormal = mat3(instanceMatrix) * localNormal;
  #endif

  vec4 worldPos = modelMatrix * localPos;
  vec3 worldNorm = mat3(modelMatrix) * localNormal;
  float normLen = length(worldNorm);
  vNormalWorld = normLen > 0.0001 ? worldNorm / normLen : vec3(0.0, 1.0, 0.0);

  vec3 col = vec3(1.0);
  #ifdef USE_COLOR
    col *= color;
  #endif
  #ifdef USE_INSTANCING_COLOR
    col *= instanceColor;
  #endif
  vColor = col;
  vUv = uv;
  vEmit = aEmissive;
  vWorldY = worldPos.y;

  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const VOXEL_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uTint;
uniform vec3 uFogColor;
uniform float uFlash;
uniform float uOpacity;
uniform float uFogStartY;
uniform float uFogRangeY;
uniform float uUseMap;
uniform sampler2D uMap;

varying vec3 vNormalWorld;
varying vec3 vColor;
varying vec2 vUv;
varying float vEmit;
varying float vWorldY;

void main() {
  vec3 N = normalize(vNormalWorld);
  vec3 sunDir = normalize(vec3(0.45, 0.88, 0.35));
  vec3 fillDir = normalize(vec3(-0.55, 0.35, -0.45));

  float diff = clamp((dot(N, sunDir) + 0.16) / 1.16, 0.0, 1.0);
  float fill = clamp((dot(N, fillDir) + 0.25) / 1.25, 0.0, 1.0);
  float hemi = N.y * 0.5 + 0.5;

  vec3 light = mix(vec3(0.14, 0.19, 0.24), vec3(0.32, 0.34, 0.33), hemi)
    + vec3(0.88, 0.84, 0.76) * diff * 0.76
    + vec3(0.22, 0.36, 0.52) * fill * 0.24;

  vec3 baseCol = vColor;
  if (uUseMap > 0.5) {
    baseCol *= texture2D(uMap, vUv).rgb;
  }

  vec3 col = baseCol * uTint * mix(light, vec3(1.25), clamp(vEmit, 0.0, 1.0));

  float fog = clamp((-vWorldY - uFogStartY) / max(0.001, uFogRangeY), 0.0, 0.68);
  col = mix(col, uFogColor, fog);

  col = mix(col, vec3(1.0, 0.91, 0.79), clamp(uFlash, 0.0, 1.0));
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), uOpacity);
  #include <colorspace_fragment>
}
`;

export function configurePixelTexture<T extends THREE.Texture>(tex: T): T {
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function srgbTupleToColor(
  rgb: readonly [number, number, number],
  out: THREE.Color = new THREE.Color(),
): THREE.Color {
  return out.setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace);
}

export function createVoxelMaterial(opts: VoxelMaterialOptions = {}): VoxelShaderMaterial {
  const opacity = opts.opacity ?? 1;
  const transparent = opts.transparent ?? opacity < 1;
  const tintColor = new THREE.Color(opts.tint ?? 0xffffff);
  const fogColor = opts.fogColor ?? new THREE.Color(0x1a2e29);
  const map = opts.map ?? null;

  const uniforms: VoxelMaterialUniforms = {
    uTint: { value: tintColor },
    uFogColor: { value: fogColor },
    uFlash: { value: opts.flash ?? 0 },
    uOpacity: { value: opacity },
    uFogStartY: { value: opts.fogStartY ?? 2.0 },
    uFogRangeY: { value: opts.fogRangeY ?? 20.0 },
    uUseMap: { value: map ? 1.0 : 0.0 },
    uMap: { value: map },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: VOXEL_VERTEX_SHADER,
    fragmentShader: VOXEL_FRAGMENT_SHADER,
    uniforms,
    vertexColors: true,
    transparent,
    depthWrite: opts.depthWrite ?? !transparent,
    side: opts.side ?? THREE.FrontSide,
  }) as VoxelShaderMaterial;

  return material;
}
