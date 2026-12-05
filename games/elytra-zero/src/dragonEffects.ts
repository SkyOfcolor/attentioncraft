import * as THREE from 'three';
import { BREATH_LENGTH, BREATH_WIDTH, SAFE_RADIUS } from './dragonBattle';
import type { MobGeometries } from './models/mobs';
import type { Enemy } from './types';

function wrap(value: number, span: number) {
  return value - Math.floor(value / span) * span - span / 2;
}

export function createDragonEffects(scene: THREE.Scene, mobs: MobGeometries) {
  const root = new THREE.Group();
  scene.add(root);
  const ring = new THREE.RingGeometry(0.9,1,40);
  ring.rotateX(-Math.PI/2);
  const cube = new THREE.BoxGeometry();
  const gem = new THREE.OctahedronGeometry();
  const disc = new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2);
  const arc = new THREE.RingGeometry(.92,1,12,1,0,Math.PI*.42).rotateX(-Math.PI/2);
  const violet = new THREE.MeshBasicMaterial({color: 0xc265ff});
  const ember = new THREE.MeshBasicMaterial({color: 0xffb9ff});
  const fire = new THREE.MeshBasicMaterial({color: 0xff702f});
  const hot = new THREE.MeshBasicMaterial({color: 0xffe894});
  const green = new THREE.MeshBasicMaterial({color: 0x58ff88, depthTest: false});
  const gust = new THREE.MeshBasicMaterial({color: 0xc1eef2, transparent: true, opacity: 0.4, depthWrite: false});
  const skin = new THREE.MeshBasicMaterial({vertexColors:true});
  const danger = new THREE.MeshBasicMaterial({color: 0xff9947, transparent: true, opacity: .85, depthWrite: false});
  const mist = new THREE.MeshBasicMaterial({color: 0xb24aff, transparent: true, opacity: .27, depthWrite: false});
  const shelter = new THREE.MeshBasicMaterial({color: 0x49ef98, transparent: true, opacity: .31, depthWrite: false});
  function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = root) {
    const obj = new THREE.Mesh(geometry,material);
    parent.add(obj);
    return obj;
  }
  function hatchling() {
    const group = new THREE.Group();
    root.add(group);
    mesh(mobs.bossBody,skin,group);
    mesh(mobs.bossWingL,skin,group).position.set(-1.1,0.3,0);
    mesh(mobs.bossWingR,skin,group).position.set(1.1,0.3,0);
    group.scale.setScalar(0.24);
    return group;
  }
  const drops = Array.from({length:8},()=>({
    ring:mesh(ring,danger), countdown:mesh(ring,ember), trail:mesh(gem,violet),
    ball:mesh(gem,hot), tongues: [mesh(gem,fire), mesh(gem,fire)], dragon:hatchling()
  }));
  const blasts = Array.from({length:8}, () => {
    const group = new THREE.Group();
    root.add(group);
    return { group, flash: mesh(gem,hot,group),
      sparks: Array.from({length:6}, (_,i) => mesh(cube,i%2 ? fire : violet,group)) };
  });
  const flameCount = 32;
  const flamePose = new THREE.Object3D();
  const flameMaterial = new THREE.MeshBasicMaterial({color: 0xffffff});
  const flameColors = [hot.color, fire.color, violet.color];
  const summons = Array.from({length:5},() => {
    const plume = new THREE.InstancedMesh(gem, flameMaterial, flameCount);
    plume.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    plume.frustumCulled = false;
    for (let j=0; j<flameCount; j++) plume.setColorAt(j, flameColors[j % flameColors.length]);
    root.add(plume);
    return { dragon:hatchling(), beam:mesh(cube,mist), core:mesh(cube,ember), wake:mesh(gem,violet), plume };
  });
  // Horizontal tongues remain legible from the overhead camera.
  const flames = [[-.52,.9,3.65],[.52,.9,3.65],[-7,.4,0],[7,.4,0],[0,.4,-4.6]].map(([x,y,z])=>({
    x,y,z,outer:mesh(gem,violet),core:mesh(gem,ember),wisp:mesh(gem,mist)
  }));
  const hull = new THREE.Group();
  root.add(hull);
  for (const flame of flames) hull.add(flame.outer, flame.core, flame.wisp);
  const portal = Array.from({length:3},()=>mesh(arc,violet));
  const wind = Array.from({length:28},()=>mesh(cube,gust));
  const safe = mesh(ring,green);
  safe.scale.setScalar(SAFE_RADIUS);
  safe.renderOrder = 110;
  const safeFill = mesh(disc,shelter);
  safeFill.scale.setScalar(SAFE_RADIUS);
  return {
    update(e: Enemy | undefined, time: number, reducedMotion: boolean) {
      const d = e?.dragon;
      root.visible = !!d;
      if (!e || !d) return;
      const motion = reducedMotion ? 0 : time;
      const flap = Math.sin(e.age*4.5)*.42;
      const hover = Math.sin(e.age*2.2)*.4;
      hull.position.set(e.x,hover,e.z);
      hull.rotation.y = Math.sin(e.age*.9)*.12;
      for (const f of flames) {
        f.outer.visible = f.core.visible = f.wisp.visible = d.move !== 'dive';
        const wing = Math.abs(f.x)>5;
        const size = wing ? 1.35 : f.z < 0 ? 1.6 : .62;
        const h = size*(1+.16*Math.sin(motion*8+f.x));
        const x = wing ? Math.sign(f.x)*(1.1+5.9*Math.cos(flap)) : f.x;
        const y = f.y - (wing ? 5.9*Math.sin(flap) : 0);
        f.outer.position.set(x,y+.25*h,f.z-.55*h);
        f.outer.scale.set(.38*size,.64*h,1.1*h);
        f.outer.rotation.x = .38;
        f.core.position.copy(f.outer.position);
        f.core.position.y += .18*size;
        f.core.position.z += .32*h;
        f.core.scale.set(.24*size,.52*h,.62*h);
        const drift = reducedMotion ? .45 : (motion*1.3+Math.abs(f.x))%1;
        f.wisp.position.set(x+.22*Math.sin(f.x+drift*4),y+.5+drift,f.z-h*(1+drift));
        f.wisp.scale.setScalar(.22*size*(1-drift));
      }
      for (let i=0;i<portal.length;i++) {
        const part=portal[i];
        part.visible=d.move==='dive' && (d.age<.45 || d.age>4.55);
        if (!part.visible) continue;
        part.position.set(e.x,.3,e.z);
        part.rotation.y=i*Math.PI*2/3+motion*1.5;
        part.scale.setScalar(1+3*Math.min(1,Math.abs(2.5-d.age)/2.5)**8);
      }
      for (let i=0;i<drops.length;i++) {
        const slot = drops[i], m = d.meteors[i];
        slot.ring.visible = slot.countdown.visible = slot.trail.visible = !!m;
        slot.dragon.visible = !!m?.hatchling;
        slot.ball.visible = !!m && !m.hatchling;
        for (const tongue of slot.tongues) tongue.visible = slot.ball.visible;
        if (!m) continue;
        slot.ring.scale.setScalar(m.radius);
        slot.ring.position.set(m.x,.12,m.z);
        const body = m.hatchling ? slot.dragon : slot.ball;
        const remaining = 1-m.age/m.delay;
        slot.countdown.position.set(m.x,.16,m.z);
        slot.countdown.scale.setScalar(m.radius*(.14+.86*remaining));
        body.position.set(m.x,5*remaining+.25,m.z-2.4*remaining);
        slot.trail.position.copy(body.position);
        slot.trail.position.y += .55;
        slot.trail.position.z -= .38;
        slot.trail.rotation.x = -.55;
        slot.trail.scale.set(.26,1.35,.26);
        if (m.hatchling) {
          body.rotation.x = 1;
          body.scale.setScalar(.24 * d.formScale);
        }
        else {
          const size = m.radius * .44;
          body.scale.set(size, size*1.2, size);
          slot.trail.scale.set(size*.65, size*2.5, size*.65);
          for (let j=0; j<slot.tongues.length; j++) {
            const side = j===0 ? -1 : 1;
            const tongue = slot.tongues[j];
            const length = size*(1.3+.24*Math.sin(motion*11+i+j*2));
            tongue.position.set(body.position.x+side*size*.55,body.position.y+length*.38,body.position.z-size*.35);
            tongue.rotation.set(-.57,0,-side*.25);
            tongue.scale.set(size*.53,length,size*.55);
          }
        }
      }
      for (let i=0;i<blasts.length;i++) {
        const slot = blasts[i], hit = d.impacts[i];
        slot.group.visible = !!hit;
        if (!hit) continue;
        const t = hit.age/.32;
        slot.group.position.set(hit.x,.18,hit.z);
        slot.flash.scale.setScalar(hit.radius*.58*(1-t));
        for (let j=0;j<slot.sparks.length;j++) {
          const spark = slot.sparks[j];
          const a = j*Math.PI/3+i;
          const distance = hit.radius*Math.sin(t*Math.PI/2)*(reducedMotion ? .6 : .95);
          spark.position.set(Math.cos(a)*distance, .55*Math.sin(t*Math.PI), Math.sin(a)*distance);
          spark.scale.setScalar(hit.radius*.2*(1-t));
          spark.rotation.y = a+t;
        }
      }
      const breathLength = BREATH_LENGTH * d.breathScale;
      const breathWidth = BREATH_WIDTH * d.breathScale * d.formScale;
      for (let i=0;i<summons.length;i++) {
        const slot = summons[i], w = d.wyrms[i];
        slot.dragon.visible = !!w;
        slot.beam.visible = slot.core.visible = !!w && d.age < 1.65;
          slot.plume.visible = !!w && d.age >= .65 && d.age < 1.65;
        slot.wake.visible = !!w && d.age >= 1.65;
        if (!w) continue;
        slot.dragon.position.set(w.x,.6,w.z);
        slot.dragon.scale.setScalar(.24 * d.formScale);
        slot.dragon.rotation.y = w.angle;
        slot.beam.position.set(w.x+Math.sin(w.angle)*breathLength/2,.14,w.z+Math.cos(w.angle)*breathLength/2);
        slot.beam.rotation.y = w.angle;
        slot.beam.scale.set(2*breathWidth,.12,breathLength);
        slot.core.position.copy(slot.beam.position);
        slot.core.position.y += .09;
        slot.core.rotation.y = w.angle;
        slot.core.scale.set(d.age<.65 ? .055 : .34+.08*Math.sin(motion*12),.12,breathLength);
          if (slot.plume.visible) {
            const plume = slot.plume;
            plume.position.set(w.x,.66,w.z);
            plume.rotation.y = w.angle;
            const elapsed = d.age-.65;
            const count = reducedMotion ? 12 : flameCount;
            plume.count = 0;
            for (let j=0; j<count; j++) {
              const travel = reducedMotion ? (j+.5)/count : (elapsed*2.6+j/count)%1;
              // Build the jet from the mouth and stop emitting just before the charge.
              if (travel > elapsed*2.6 || travel < (elapsed-.9)*2.6) continue;
              const curl = j*2.4+i+travel*4;
              const size = (.12+.12*Math.sin(Math.PI*travel))*(1-.55*travel);
              flamePose.position.set(Math.cos(curl)*breathWidth*(.2+.48*travel),
                Math.sin(curl)*.19+travel*.22, 1+travel*(breathLength-1.4));
              flamePose.scale.set(size,size*1.2,size*(2.2+travel));
              flamePose.rotation.set(0,0,curl);
              flamePose.updateMatrix();
              plume.setMatrixAt(plume.count++,flamePose.matrix);
            }
            plume.instanceMatrix.needsUpdate = true;
          }
        slot.wake.position.set(w.x-1.45*Math.sin(w.angle),.55,w.z-1.45*Math.cos(w.angle));
        slot.wake.rotation.y = w.angle;
        slot.wake.scale.set(.27,.28,1.3);
      }
      safe.visible = d.move === 'wind' && d.age >= 1.5;
      safe.position.set(d.safeX,.18,d.safeZ);
      safeFill.visible = safe.visible;
      safeFill.position.set(d.safeX,.13,d.safeZ);
      green.color.setHex(d.sheltered ? 0xd1ffe5 : 0x58ff88);
      for (let i=0;i<wind.length;i++) {
        const line = wind[i];
        line.visible = d.move === 'wind' && d.age < 2;
        if (!line.visible) continue;
        const flow = d.wind;
        const travel = motion * 19;
        const height = flow.down ? 3.4 - (motion * 5 + i * .63) % 3.4 : .3;
        line.position.set(wrap(i*7.2 + flow.x*travel, 28), height, wrap(i*3.7 + flow.z*travel, 30));
        line.rotation.set(flow.down ? .6 : 0, flow.x ? Math.PI/2 : 0, 0);
        line.scale.set(.1, flow.down ? .75 : .06, flow.down ? .7 : 2.2);
      }
    },
    dispose() {
      scene.remove(root);
      for (const slot of summons) slot.plume.dispose();
      flameMaterial.dispose();
      for (const asset of [ring,disc,arc,cube,gem,violet,ember,fire,hot,green,gust,skin,danger,mist,shelter]) asset.dispose();
    },
  };
}
