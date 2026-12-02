import * as THREE from 'three';

export interface BoxCornerOptions {
  rx?: number;
  ry?: number;
  rz?: number;
  aoBottom?: number;
  aoTop?: number;
  spec?: number;
  emissive?: number;
}

const tmpColor = new THREE.Color();
const tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const tmpMat4 = new THREE.Matrix4();
const tmpNormalMat3 = new THREE.Matrix3();
const tmpVec = new THREE.Vector3();
const tmpNorm = new THREE.Vector3();

type Vec3 = readonly [number, number, number];
type Vec2 = readonly [number, number];

const QUAD_UV: readonly [Vec2, Vec2, Vec2, Vec2] = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];

export class VoxelMeshBuilder {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly uvs: number[] = [];
  private readonly colors: number[] = [];
  private readonly emissives: number[] = [];

  get vertexCount(): number {
    return this.positions.length / 3;
  }

  get isEmpty(): boolean {
    return this.positions.length === 0;
  }

  private pushVertex(
    px: number,
    py: number,
    pz: number,
    nx: number,
    ny: number,
    nz: number,
    u: number,
    v: number,
    r: number,
    g: number,
    b: number,
    emissive: number,
  ): void {
    this.positions.push(px, py, pz);
    this.normals.push(nx, ny, nz);
    this.uvs.push(u, v);
    this.colors.push(r, g, b);
    this.emissives.push(emissive);
  }

  private addQuad(
    p0: Vec3,
    p1: Vec3,
    p2: Vec3,
    p3: Vec3,
    n: Vec3,
    r: number,
    g: number,
    b: number,
    aos: readonly [number, number, number, number],
    emissive: number,
    uvs: readonly [Vec2, Vec2, Vec2, Vec2] = QUAD_UV,
  ): void {
    const [nx, ny, nz] = n;
    const [a0, a1, a2, a3] = aos;

    this.pushVertex(p0[0], p0[1], p0[2], nx, ny, nz, uvs[0][0], uvs[0][1], r * a0, g * a0, b * a0, emissive);
    this.pushVertex(p1[0], p1[1], p1[2], nx, ny, nz, uvs[1][0], uvs[1][1], r * a1, g * a1, b * a1, emissive);
    this.pushVertex(p2[0], p2[1], p2[2], nx, ny, nz, uvs[2][0], uvs[2][1], r * a2, g * a2, b * a2, emissive);

    this.pushVertex(p0[0], p0[1], p0[2], nx, ny, nz, uvs[0][0], uvs[0][1], r * a0, g * a0, b * a0, emissive);
    this.pushVertex(p2[0], p2[1], p2[2], nx, ny, nz, uvs[2][0], uvs[2][1], r * a2, g * a2, b * a2, emissive);
    this.pushVertex(p3[0], p3[1], p3[2], nx, ny, nz, uvs[3][0], uvs[3][1], r * a3, g * a3, b * a3, emissive);
  }

  /**
   * Corner-anchored box (`x..x+w`, `y..y+h`, `z..z+d`) for skeletal character rigs.
   * Optional local rotation around the box center uses YXZ (`Ry * Rx * Rz`) order.
   */
  boxCorner(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    hex: string,
    opts: BoxCornerOptions = {},
  ): this {
    tmpColor.set(hex);
    const r = tmpColor.r;
    const g = tmpColor.g;
    const b = tmpColor.b;

    const spec = opts.spec ?? 0.08;
    const emissive = opts.emissive ?? (spec > 0.65 ? 0.32 : 0.0);
    const aoBot = opts.aoBottom ?? 0.86;
    const aoTop = opts.aoTop ?? 1.0;
    const rx = opts.rx ?? 0;
    const ry = opts.ry ?? 0;
    const rz = opts.rz ?? 0;
    const hasRot = rx !== 0 || ry !== 0 || rz !== 0;

    const x0 = x;
    const x1 = x + w;
    const y0 = y;
    const y1 = y + h;
    const z0 = z;
    const z1 = z + d;
    const cx = (x0 + x1) * 0.5;
    const cy = (y0 + y1) * 0.5;
    const cz = (z0 + z1) * 0.5;

    if (hasRot) {
      tmpEuler.set(rx, ry, rz, 'YXZ');
      tmpMat4.makeRotationFromEuler(tmpEuler);
    }
    const me = tmpMat4.elements;

    const xf = (px: number, py: number, pz: number): Vec3 => {
      if (!hasRot) return [px, py, pz];
      const lx = px - cx;
      const ly = py - cy;
      const lz = pz - cz;
      return [
        cx + me[0] * lx + me[4] * ly + me[8] * lz,
        cy + me[1] * lx + me[5] * ly + me[9] * lz,
        cz + me[2] * lx + me[6] * ly + me[10] * lz,
      ];
    };

    const nf = (nx: number, ny: number, nz: number): Vec3 => {
      if (!hasRot) return [nx, ny, nz];
      return [
        me[0] * nx + me[4] * ny + me[8] * nz,
        me[1] * nx + me[5] * ny + me[9] * nz,
        me[2] * nx + me[6] * ny + me[10] * nz,
      ];
    };

    const sideAo: readonly [number, number, number, number] = [aoBot, aoBot, aoTop, aoTop];
    const topAo: readonly [number, number, number, number] = [aoTop, aoTop, aoTop, aoTop];
    const botAoVal = aoBot * 0.9;
    const botAo: readonly [number, number, number, number] = [botAoVal, botAoVal, botAoVal, botAoVal];

    // +Z front
    this.addQuad(xf(x0, y0, z1), xf(x1, y0, z1), xf(x1, y1, z1), xf(x0, y1, z1), nf(0, 0, 1), r, g, b, sideAo, emissive);
    // -Z back
    this.addQuad(xf(x1, y0, z0), xf(x0, y0, z0), xf(x0, y1, z0), xf(x1, y1, z0), nf(0, 0, -1), r, g, b, sideAo, emissive);
    // +X right
    this.addQuad(xf(x1, y0, z1), xf(x1, y0, z0), xf(x1, y1, z0), xf(x1, y1, z1), nf(1, 0, 0), r, g, b, sideAo, emissive);
    // -X left
    this.addQuad(xf(x0, y0, z0), xf(x0, y0, z1), xf(x0, y1, z1), xf(x0, y1, z0), nf(-1, 0, 0), r, g, b, sideAo, emissive);
    // +Y top
    this.addQuad(xf(x0, y1, z1), xf(x1, y1, z1), xf(x1, y1, z0), xf(x0, y1, z0), nf(0, 1, 0), r, g, b, topAo, emissive);
    // -Y bottom
    this.addQuad(xf(x0, y0, z0), xf(x1, y0, z0), xf(x1, y0, z1), xf(x0, y0, z1), nf(0, -1, 0), r, g, b, botAo, emissive);

    return this;
  }

  /**
   * Center-anchored box (`cx - w/2 .. cx + w/2`) for gameplay props, mobs, and scenery.
   */
  boxCenter(
    cx: number,
    cy: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    hex: string,
    emissive = 0,
  ): this {
    tmpColor.set(hex);
    const r = tmpColor.r;
    const g = tmpColor.g;
    const b = tmpColor.b;

    const x0 = cx - w * 0.5;
    const x1 = cx + w * 0.5;
    const y0 = cy - h * 0.5;
    const y1 = cy + h * 0.5;
    const z0 = cz - d * 0.5;
    const z1 = cz + d * 0.5;
    const flatAo: readonly [number, number, number, number] = [1, 1, 1, 1];

    // +Z front
    this.addQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], r, g, b, flatAo, emissive);
    // -Z back
    this.addQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], r, g, b, flatAo, emissive);
    // +X right
    this.addQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], r, g, b, flatAo, emissive);
    // -X left
    this.addQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], r, g, b, flatAo, emissive);
    // +Y top
    this.addQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], r, g, b, flatAo, emissive);
    // -Y bottom
    this.addQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], r, g, b, flatAo, emissive);

    return this;
  }

  /**
   * Textured +Z face quad compatible with Three.js CanvasTexture (flipY = true).
   */
  faceQuad(x: number, y: number, z: number, w: number, h: number): this {
    this.addQuad(
      [x, y, z],
      [x + w, y, z],
      [x + w, y + h, z],
      [x, y + h, z],
      [0, 0, 1],
      1,
      1,
      1,
      [0.95, 0.95, 1.0, 1.0],
      0.08,
      QUAD_UV,
    );
    return this;
  }

  /**
   * Append an existing Voxel BufferGeometry transformed by an optional matrix.
   */
  appendGeometry(geometry: THREE.BufferGeometry, matrix?: THREE.Matrix4): this {
    const posAttr = geometry.getAttribute('position');
    if (!posAttr || posAttr.count === 0) return this;
    const normAttr = geometry.getAttribute('normal');
    const uvAttr = geometry.getAttribute('uv');
    const colAttr = geometry.getAttribute('color');
    const emitAttr = geometry.getAttribute('aEmissive');

    if (matrix) {
      tmpNormalMat3.getNormalMatrix(matrix);
    }

    for (let i = 0; i < posAttr.count; i++) {
      tmpVec.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
      if (matrix) tmpVec.applyMatrix4(matrix);

      if (normAttr) {
        tmpNorm.set(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i));
        if (matrix) tmpNorm.applyMatrix3(tmpNormalMat3).normalize();
      } else {
        tmpNorm.set(0, 1, 0);
      }

      const u = uvAttr ? uvAttr.getX(i) : 0;
      const v = uvAttr ? uvAttr.getY(i) : 0;
      const r = colAttr ? colAttr.getX(i) : 1;
      const g = colAttr ? colAttr.getY(i) : 1;
      const b = colAttr ? colAttr.getZ(i) : 1;
      const emit = emitAttr ? emitAttr.getX(i) : 0;

      this.pushVertex(
        tmpVec.x,
        tmpVec.y,
        tmpVec.z,
        tmpNorm.x,
        tmpNorm.y,
        tmpNorm.z,
        u,
        v,
        r,
        g,
        b,
        emit,
      );
    }

    return this;
  }

  build(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute('aEmissive', new THREE.Float32BufferAttribute(this.emissives, 1));
    geometry.computeBoundingSphere();
    return geometry;
  }
}

export function createVoxelGeometry(
  buildFn: (builder: VoxelMeshBuilder) => void,
): THREE.BufferGeometry {
  const builder = new VoxelMeshBuilder();
  buildFn(builder);
  return builder.build();
}
