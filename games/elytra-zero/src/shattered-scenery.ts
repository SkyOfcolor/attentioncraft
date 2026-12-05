import * as THREE from 'three';
import { AIRFLOW_HALF_WIDTH, AIRFLOW_LANES } from './constants';

/** Decorative layers sit below the playfield and never participate in collisions. */
export function createShatteredScenery(scene: THREE.Scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const material = (color: number, opacity: number) => {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
    materials.push(mat);
    return mat;
  };
  const plane = (geometry: THREE.BufferGeometry, mat: THREE.MeshBasicMaterial, y: number) => {
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    group.add(mesh);
    return mesh;
  };

  // Broad translucent nebulae and a spiral galaxy establish depth behind the islands.
  const nebulaMat = material(0x69449a, 0.14);
  const nebula = plane(new THREE.CircleGeometry(10, 32), nebulaMat, -16);
  nebula.position.set(-12, -16, -8);
  nebula.scale.set(1.7, 0.65, 1);
  const galaxyMat = material(0xc798f2, 0.35);
  const galaxyCore = plane(new THREE.CircleGeometry(1.1, 24), galaxyMat, -15.8);
  galaxyCore.position.set(9, -15.8, -12);
  galaxyCore.scale.set(1.5, 0.8, 1);

  const cube = new THREE.BoxGeometry(1, 1, 1);
  geometries.push(cube);
  const starMat = material(0xffe9cf, 0.8);
  const stars = new THREE.InstancedMesh(cube, starMat, 112);
  stars.frustumCulled = false;
  group.add(stars);
  const streamMat = material(0x8ce8ef, 0.45);
  const streams = new THREE.InstancedMesh(cube, streamMat, 44);
  streams.frustumCulled = false;
  group.add(streams);
  const matrix = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  for (let i = 0; i < 112; i++) {
    pos.set(((i * 37) % 73) - 36, -15.5, ((i * 53) % 79) - 39);
    const s = i % 13 === 0 ? 0.32 : 0.12 + (i % 4) * 0.035;
    scale.set(s, 0.08, s);
    matrix.compose(pos, quat, scale);
    stars.setMatrixAt(i, matrix);
  }
  for (let i = 0; i < 44; i++) {
    pos.set(((i * 29) % 67) - 33, -14.5, ((i * 41) % 67) - 33);
    scale.set(0.09 + (i % 3) * 0.04, 0.08, 0.9 + (i % 5) * 0.55);
    matrix.compose(pos, quat, scale);
    streams.setMatrixAt(i, matrix);
  }
  stars.instanceMatrix.needsUpdate = true;
  streams.instanceMatrix.needsUpdate = true;

  const galaxy = new THREE.InstancedMesh(cube, galaxyMat, 108);
  galaxy.position.set(9, -15.8, -12);
  galaxy.frustumCulled = false;
  group.add(galaxy);
  for (let i = 0; i < 108; i++) {
    const radius = 0.8 + i / 31;
    const angle = (i % 3) * Math.PI * 2 / 3 + radius * 1.45;
    pos.set(Math.cos(angle) * radius * 1.4, 0, Math.sin(angle) * radius * 0.68);
    const size = 0.14 + (i % 7) * 0.039;
    scale.set(size, 0.05, size);
    matrix.compose(pos, quat, scale);
    galaxy.setMatrixAt(i, matrix);
  }
  galaxy.instanceMatrix.needsUpdate = true;

  // Lane edges follow the same x(z) equations as the airflow simulation.
  const airflowMat = material(0x8ce8ef, 0.3);
  const laneGeometry = new THREE.BoxGeometry(0.08, 0.05, 74);
  geometries.push(laneGeometry);
  const chevrons = new THREE.InstancedMesh(cube, airflowMat, 32);
  chevrons.frustumCulled = false;
  group.add(chevrons);
  const yAxis = new THREE.Vector3(0, 1, 0);
  let marker = 0;
  for (const { slope, center } of AIRFLOW_LANES) {
    const yaw = Math.atan(slope);
    for (let edge = -1; edge <= 1; edge += 2) {
      const stripe = new THREE.Mesh(laneGeometry, airflowMat);
      stripe.position.set(center + edge * AIRFLOW_HALF_WIDTH, -1.45, 0);
      stripe.rotation.y = yaw;
      group.add(stripe);
      for (let i = 0; i < 8; i++) {
        const z = -23 + i * 6.1;
        pos.set(center + z * slope + edge * 0.29, -1.43, z);
        quat.setFromAxisAngle(yAxis, yaw + edge * 0.65);
        scale.set(0.085, 0.05, 0.89);
        matrix.compose(pos, quat, scale);
        chevrons.setMatrixAt(marker++, matrix);
      }
    }
  }
  chevrons.instanceMatrix.needsUpdate = true;

  const holeGeometry = new THREE.PlaneGeometry(29, 24);
  geometries.push(holeGeometry);
  const holeMaterial = new THREE.ShaderMaterial({
    uniforms: { uBlend: { value: 0 }, uTime: { value: 0 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uBlend;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * vec2(2.4, 2.0);
        float r = length(p);
        float angle = atan(p.y, p.x);
        float diskR = length(vec2(p.x, p.y * 2.3 + p.x * 0.28));
        float eventHorizon = 1.0 - smoothstep(0.28, 0.32, r);
        float lens = exp(-47.0 * abs(r - 0.35));
        float halo = exp(-9.5 * abs(r - 0.37));
        float warped = diskR + sin(angle * 3.0 - uTime * 0.8) * 0.04;
        float bands = 0.55 + 0.45 * cos(warped * 56.0 + sin(angle * 6.0 - uTime * 1.3) * 2.4);
        float disk = exp(-6.0 * abs(diskR - 0.49)) * bands * smoothstep(0.295, 0.35, r);
        float glints = pow(max(0.0, sin(angle * 17.0 + uTime * 2.5 + diskR * 21.0)), 11.0) * disk;
        vec3 amber = vec3(1.0, 0.42, 0.10);
        vec3 white = vec3(1.0, 0.91, 0.74);
        vec3 col = amber * (0.24 * halo + 0.85 * disk) + white * (0.78 * lens + glints);
        float alpha = max(eventHorizon, min(1.0, 0.58 * halo + 0.8 * disk + lens)) * uBlend;
        gl_FragColor = vec4(col * (1.0 - eventHorizon), alpha);
        #include <colorspace_fragment>
      }
    `,
  });
  materials.push(holeMaterial);
  const hole = new THREE.Mesh(holeGeometry, holeMaterial);
  hole.rotation.x = -Math.PI / 2;
  hole.position.set(0, -12.3, -5.0);
  hole.renderOrder = 1;
  group.add(hole);

  return {
    update(active: boolean, blend: number, time: number, reduced: boolean) {
      group.visible = active;
      if (!active) return;
      const b = THREE.MathUtils.clamp(blend, 0, 1);
      const t = reduced ? 0 : time;
      nebulaMat.opacity = 0.14 * (1 - b);
      galaxyMat.opacity = 0.35 * (1 - b);
      starMat.opacity = 0.8 - b * 0.28;
      streamMat.opacity = 0.45 - b * 0.2;
      airflowMat.opacity = 0.23 * (1 - Math.min(1, b * 2));
      galaxy.rotation.y = t * 0.08;
      streams.position.z = reduced ? 0 : (t * 1.4) % 5;
      hole.visible = b > 0.005;
      holeMaterial.uniforms.uBlend.value = b;
      holeMaterial.uniforms.uTime.value = t;
    },
    dispose() {
      scene.remove(group);
      for (const geometry of geometries) geometry.dispose();
      for (const mat of materials) mat.dispose();
    },
  };
}
