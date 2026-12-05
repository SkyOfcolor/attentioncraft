import * as THREE from 'three';
import type { Enemy } from './types';
import type { MobGeometries } from './models/mobs';

export function createQueenEffects(scene: THREE.Scene, mobs: MobGeometries) {
  const root = new THREE.Group(), body = new THREE.Group(), egg = new THREE.Group();
  const skin = new THREE.MeshBasicMaterial({vertexColors:true});
  const shell = new THREE.MeshBasicMaterial({color:0x382045});
  const glow = new THREE.MeshBasicMaterial({color:0xe091ff});
  const path = new THREE.MeshBasicMaterial({color:0xffba70, transparent:true, opacity:.65, depthWrite:false});
  const block = new THREE.BoxGeometry();
  const shard = new THREE.OctahedronGeometry();
  function part(g: THREE.BufferGeometry,m: THREE.Material,parent: THREE.Group,x=0,y=0,z=0) {
    const obj = new THREE.Mesh(g,m);
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  scene.add(root);
  root.add(body,egg);
  part(mobs.bossBody,skin,body);
  const left=part(mobs.bossWingL,skin,body,-1.1,.3,0);
  const right=part(mobs.bossWingR,skin,body,1.1,.3,0);
  for (const side of [-1,1]) {
    const horn=part(shard,glow,body,side*.85,1.3,2.3);
    horn.scale.set(.32,1.2,.4);
    horn.rotation.z=-side*.4;
  }
  for (const [y,w] of [[-.75,1.1],[-.3,1.8],[.2,2],[.7,1.55],[1.1,.9]]) {
    part(block,shell,egg,0,y,0).scale.set(w,.5,w*.82);
  }
  for(let i=0;i<5;i++) part(block,glow,egg, .18*Math.sin(i*2),.35+i*.05,(i-2)*.30).scale.set(.16,.88,.34);
  const fragments=Array.from({length:10},()=>part(shard,glow,root));
  const lane=part(block,path,root);
  return {
    update(e: Enemy | undefined, time: number, reduced: boolean) {
      const q=e?.queen;
      root.visible=!!q;
      if (!e || !q) return;
      root.position.set(e.x,0,e.z);
      const folding=q.move==='cocoon', hatching=q.move==='hatch';
      const t=Math.min(1,q.age);
      body.visible=q.move!=='egg';
      egg.visible=folding || hatching || q.move==='egg';
      body.scale.setScalar(folding ? 1-t : hatching ? .65*t : .65);
      body.rotation.y=q.angle;
      left.rotation.z=Math.sin(reduced ? 0 : time*10)*.4;
      right.rotation.z=-left.rotation.z;
      egg.scale.setScalar(folding ? t : hatching ? 1-t : 1);
      egg.rotation.y=reduced ? .3 : .3+.12*Math.sin(time*4);
      glow.color.setHex(q.bar===2 ? 0xff9764 : 0xe091ff);
      for(let i=0;i<fragments.length;i++) {
        const f=fragments[i];
        f.visible=folding || hatching;
        if(!f.visible) continue;
        const a=i*2.4+(reduced ? 0 : t);
        const r=(folding ? 1-t : t)*(2+i%3);
        f.position.set(Math.cos(a)*r,.4+Math.sin(t*Math.PI)*1.5,Math.sin(a)*r);
        f.scale.setScalar(.2+.1*Math.sin(t*Math.PI));
      }
      lane.visible=q.move==='aim';
      if(lane.visible) {
        const dx=q.targetX-e.x,dz=q.targetZ-e.z;
        lane.position.set(dx/2,.15,dz/2);
        lane.scale.set(.26,.08,Math.hypot(dx,dz));
        lane.rotation.y=q.angle;
      }
    },
    dispose() {
      scene.remove(root);
      for(const resource of [skin,shell,glow,path,block,shard]) resource.dispose();
    },
  };
}
