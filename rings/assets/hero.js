// Golden Reader Captain: polished gold figure, violet cape, star-crest antenna and clear bubble helmet.
const FIGURE = Object.freeze({ helmetTop: 0.545, antennaTop: 0.655, bodyR: 0.105, helmetR: 0.17 });
const CAPE_COLOR = 0x6a3cff, CREST_COLOR = 0xfff1a6;
const HEAD_Y = .3, ARM_X = .118, ARM_Y = .25;

export function createReaderCaptain(T, opts = {}) {
  const { envMap = null, cape: wantCape = true, crest: wantCrest = true, armTilt = 0 } = opts;
  const env = envMap ? { envMap } : {};
  const root = new T.Group(); root.name = 'reader-captain';
  const figure = new T.Group(); figure.name = 'world-reader-figure'; root.add(figure);
  const sway = new T.Group(); figure.add(sway); sway.rotation.order = 'YZX';

  const gold = new T.MeshPhysicalMaterial({ color: 0xf0b93a, metalness: 1, roughness: .2, ...env });
  gold.envMapIntensity = (gold.envMapIntensity ?? 1) * 1.15;
  const eyeWhite = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .3, ...env });
  const eyeDark = new T.MeshStandardMaterial({ color: 0x101020, roughness: .3, ...env });
  const helmetMat = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, metalness: 0, transparent: true, opacity: .2, clearcoat: 1, clearcoatRoughness: .02, ...env, envMapIntensity: 1.6, depthWrite: false, specularIntensity: 1 });
  helmetMat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', [
    '#include <dithering_fragment>',
    '{ float fr=pow(1.-abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.2); gl_FragColor.rgb+=vec3(.75,.9,1.)*fr*.55; gl_FragColor.a=clamp(gl_FragColor.a+fr*.55,0.,1.); }'].join('\n')); };
  helmetMat.customProgramCacheKey = () => 'crowd-helmet-captain';

  const mesh = (geo, mat, name, parent) => { const m = new T.Mesh(geo, mat); m.name = name; parent.add(m); return m; };
  const pivot = (name, parent, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); return g; };

  const torso = pivot('reader-captain-torso', sway);
  const body = mesh(new T.CapsuleGeometry(FIGURE.bodyR, .13, 4, 12).translate(0, .17, 0), gold, 'reader-captain-body', torso);
  const collar = mesh(new T.TorusGeometry(.128, .026, 8, 28).rotateX(Math.PI / 2).translate(0, .236, 0), gold, 'reader-captain-collar', torso);
  const headC = HEAD_Y + .07;
  const head = pivot('reader-captain-head', torso, 0, headC, 0);
  const headMesh = mesh(new T.SphereGeometry(.115, 18, 12), gold, 'reader-captain-head-mesh', head);
  const eyes = [];
  for (const s of [-1, 1]) {
    eyes.push(mesh(new T.SphereGeometry(.036, 10, 8).translate(s * .045, HEAD_Y + .09 - headC, .095), eyeWhite, 'reader-captain-eye-white', head));
    eyes.push(mesh(new T.SphereGeometry(.019, 8, 6).translate(s * .047, HEAD_Y + .09 - headC, .124), eyeDark, 'reader-captain-eye-pupil', head));
  }
  const helmet = pivot('reader-captain-helmet', head);
  const helmetMesh = mesh(new T.SphereGeometry(FIGURE.helmetR, 28, 18, 0, Math.PI * 2, 0, Math.PI * .8).translate(0, HEAD_Y + .07 + .005 - headC, 0), helmetMat, 'crowd-helmet', helmet);
  helmetMesh.renderOrder = 2;
  const antenna = pivot('reader-captain-antenna', head);
  mesh(new T.CylinderGeometry(.007, .007, .09, 6).translate(0, FIGURE.helmetTop + .04 - headC, 0), gold, 'reader-captain-antenna-rod', antenna);
  mesh(new T.SphereGeometry(.024, 10, 8).translate(0, FIGURE.antennaTop - .024 - headC, 0), gold, 'reader-captain-antenna-tip', antenna);
  const armPivot = (side, name) => {
    const a = pivot(name, torso, side * ARM_X, ARM_Y, 0);
    mesh(new T.CapsuleGeometry(.026, .12, 3, 6).translate(0, -.075, 0), gold, name + '-mesh', a);
    a.rotation.z = -side * armTilt;
    a.userData.restZ = a.rotation.z;
    return a;
  };
  const leftArm = armPivot(-1, 'reader-captain-left-arm'), rightArm = armPivot(1, 'reader-captain-right-arm');

  const u = { uT: { value: 0 }, uFlap: { value: .25 } };
  let cape = null, crest = null;
  if (wantCape) {
    const capeGeo = new T.PlaneGeometry(1, 1, 10, 8), p = capeGeo.attributes.position, flap = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const uu = p.getX(i) * 2, v = .5 - p.getY(i);
      const R = .13 + .17 * v, th = uu * (1.25 + .55 * v), top = .3 + .05 * Math.cos(uu * 1.6);
      p.setXYZ(i, R * Math.sin(th), top - (top - .015) * v, -R * Math.cos(th) - .02 * v); flap[i] = v;
    }
    capeGeo.setAttribute('aV', new T.BufferAttribute(flap, 1)); capeGeo.computeVertexNormals();
    const capeMat = new T.MeshPhysicalMaterial({ color: CAPE_COLOR, roughness: .5, sheen: .6, sheenColor: new T.Color(0xa98bff), sheenRoughness: .5, emissive: CAPE_COLOR, emissiveIntensity: .38, side: T.DoubleSide });
    capeMat.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = 'attribute float aV; uniform float uT, uFlap;\n' + s.vertexShader.replace('#include <begin_vertex>', [
        '#include <begin_vertex>',
        '{ float k=uFlap*aV*aV; float r=1.+.16*k*(.6+.4*sin(uT*3.1-aV*3.)); transformed.xz*=r; transformed.x+=.012*k*sin(uT*2.3+aV*4.); }'].join('\n'));
    };
    capeMat.customProgramCacheKey = () => 'reader-cape';
    cape = new T.Mesh(capeGeo, capeMat); cape.name = 'world-reader-cape'; sway.add(cape);
  }
  if (wantCrest) {
    const sh = new T.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? .45 : 1; sh[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    const crestGeo = new T.ExtrudeGeometry(sh, { depth: .22, bevelEnabled: true, bevelSize: .1, bevelThickness: .08, bevelSegments: 2 }).translate(0, 0, -.11).scale(.085, .085, .085);
    crest = new T.Mesh(crestGeo, new T.MeshStandardMaterial({ color: CREST_COLOR, emissive: 0xffd84a, emissiveIntensity: 1.1, roughness: .25, metalness: .1 }));
    crest.name = 'world-reader-crest'; crest.position.y = FIGURE.antennaTop + .055; sway.add(crest);
  }

  function setArm(side, { swing = 0, lift = 0 } = {}) {
    const a = side < 0 ? leftArm : rightArm;
    a.rotation.set(-swing, 0, a.userData.restZ + (side < 0 ? -lift : lift));
  }
  function reset() {
    torso.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0);
    leftArm.rotation.set(0, 0, leftArm.userData.restZ); rightArm.rotation.set(0, 0, rightArm.userData.restZ);
  }
  function pose(name, k = 1, t = 0) {
    reset();
    if (name === 'seated') { setArm(-1, { swing: .95 * k, lift: .18 * k }); setArm(1, { swing: .95 * k, lift: .18 * k }); }
    else if (name === 'lean') { torso.rotation.x = .22 * k; setArm(-1, { swing: 1.25 * k }); setArm(1, { swing: 1.25 * k }); }
    else if (name === 'push') { torso.rotation.x = .24 * k; setArm(-1, { swing: 1.35 * k, lift: .12 * k }); setArm(1, { swing: 1.35 * k, lift: .12 * k }); }
    else if (name === 'wave') {
      const w = Math.sin(t * 9);
      setArm(-1, { lift: (2.45 + .18 * w) * k }); setArm(1, { lift: (2.45 - .18 * w) * k });
    }
  }
  function frame(t) { u.uT.value = t; }

  return {
    root, figure, sway, cape, crest,
    pivots: { torso, head, helmet, antenna, leftArm, rightArm, cape, crest },
    parts: { body, collar, head: headMesh, eyes, helmet: helmetMesh },
    materials: { gold, eyeWhite, eyeDark, helmet: helmetMat },
    setArm, pose, reset, frame,
  };
}
// Little Watchers in clear bubble space helmets.
// Pass the captain position, in the same coordinates as the crowd, as poseCrowd(..., captain).
// The default captain position is the origin. The crowd must always face the captain.
const C = (() => {
const WATCHER_COUNT = Object.freeze({ desktop: 16, phone: 12 });
const WATCHER_COLORS = Object.freeze([0xffaacd, 0x91e6c3, 0xc3afff, 0xfff5e2, 0xffbf99, 0xffdf72, 0x89cfff]);
const PUPIL = 0x101020;
function watcherSlot(index, count, viewWidth = 16, viewHeight = 9) {
  const i=Math.floor(index/2)%12,j=Math.floor(index/24)
  if(viewWidth===-1)return {east:(index%2?1:-1)*(1.65+.36*i),depth:-1.5-i*.83,y:-1+.28*i}
  return {east:(index%2?1:-1)*((i>=4&&i<=7?7.6:5.55)+.48*(j-1)),depth:-i*5.6+.24*Math.sin(j*4),y:.51}
}
function watcherScale(phone){return 1.42}
return { PUPIL, WATCHER_COLORS, WATCHER_COUNT, watcherScale, watcherSlot };
})();


export const WATCHER_COUNT = C.WATCHER_COUNT;

export function createLittleWatchers(T, scene, { phone = false } = {}) {
  const sin = Math.sin, cos = Math.cos;
  const watcherCount = phone ? C.WATCHER_COUNT.phone : C.WATCHER_COUNT.desktop;
  const CROWD_LIFT = 0;
  function mergeGeos(T, geos) {
    const out = new T.BufferGeometry(); const parts = geos.map(g => g.index ? g.toNonIndexed() : g);
    for (const key of ['position', 'normal', 'uv']) {
      if (!parts.every(g => g.attributes[key])) continue;
      const size = parts[0].attributes[key].itemSize, arr = [];
      for (const g of parts) arr.push(...g.attributes[key].array);
      out.setAttribute(key, new T.Float32BufferAttribute(arr, size));
    }
    return out;
  }
  const dummyW = new T.Object3D(), pose = new T.Object3D(), matrix = new T.Matrix4();
  function batch(name, geometry, color, count, place, material) {
    const inst = new T.InstancedMesh(geometry, material, count); inst.name = name; scene.add(inst); inst.frustumCulled = false;
    for (let index = 0; index < count; index++) {
      dummyW.position.setScalar(0); dummyW.rotation.set(0, 0, 0); dummyW.scale.setScalar(1);
      const tint = place(dummyW, index); dummyW.updateMatrix(); inst.setMatrixAt(index, dummyW.matrix);
      if (tint != null) inst.setColorAt(index, new T.Color(tint));
    }
    return inst;
  }
  const watcherParts = [new T.CapsuleGeometry(.105, .13, 2, 8), new T.SphereGeometry(.145, 12, 8), new T.SphereGeometry(.042, 8, 8), new T.SphereGeometry(.024, 6, 4), ...Array.from({ length: 2 }, () => new T.CapsuleGeometry(.033, .12, 2, 6))].map((geo, part) => {
    const eyes = part === 2 || part === 3;
    return batch('Watchers ' + part, geo, 0xffffff, watcherCount * (eyes ? 2 : 1), (_, index) => eyes ? null : C.WATCHER_COLORS[index % 7], new T.MeshStandardMaterial({ color: part === 3 ? C.PUPIL : 0xffffff, roughness: eyes ? .36 : .55 }));
  });
  const HELMET_TOP = .545, ANTENNA_TOP = .655, HEAD_Y = .3;
  const collar = batch('Watchers collar', new T.TorusGeometry(.128, .026, 4, 14).rotateX(Math.PI / 2).translate(0, .236, 0), 0xffffff, watcherCount, (_, index) => C.WATCHER_COLORS[index % 7], new T.MeshStandardMaterial({ color: 0xffffff, roughness: .45 }));
  const antennaGeo = mergeGeos(T, [
    new T.CylinderGeometry(.007, .007, .09, 6).translate(0, HELMET_TOP + .04, 0),
    new T.SphereGeometry(.024, 6, 4).translate(0, ANTENNA_TOP - .024, 0),
  ]);
  const antenna = batch('Watchers antenna', antennaGeo, 0xffffff, watcherCount, (_, index) => C.WATCHER_COLORS[index % 7], new T.MeshStandardMaterial({ color: 0xffffff, roughness: .35 }));
  const helmetGeo = new T.SphereGeometry(.17, 16, 10, 0, Math.PI * 2, 0, Math.PI * .8).translate(0, HEAD_Y + .07 + .005, 0);
  const helmetMat = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, metalness: 0, transparent: true, opacity: .2, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.6, depthWrite: false, specularIntensity: 1 });
  helmetMat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
{ float fr=pow(1.-abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.2); gl_FragColor.rgb+=vec3(.75,.9,1.)*fr*.55; gl_FragColor.a=clamp(gl_FragColor.a+fr*.55,0.,1.); }`); };
  helmetMat.customProgramCacheKey = () => 'crowd-helmet-watchers';
  const helmets = new T.InstancedMesh(helmetGeo, helmetMat, watcherCount); helmets.name = 'Watchers helmets'; helmets.frustumCulled = false; helmets.renderOrder = 2; scene.add(helmets);
  watcherParts.push(collar, antenna, helmets);
  watcherParts.forEach(m => { m.userData.rwShell = 'watchers'; m.userData.rwRole = 'crowd'; });

  function poseCrowd(time, reduced, view, camera, captain = null) {
    const { viewWidth = 16, viewHeight = 9 } = view || {};
    const scale = view?.size ?? C.watcherScale(phone);
    const count = view?.slots?.length ?? watcherCount;
    watcherParts.forEach((m,i)=>m.count=count*((i===2||i===3)?2:1));
    for (let index = 0; index < count; index++) {
      const phase = (reduced ? 0 : time * 5) + index * 1.37;
      const { east, depth, y } = view?.slots?.[index] ?? C.watcherSlot(index, watcherCount, viewWidth, viewHeight);
      const hop = reduced ? 0 : (view?.jump ?? .32) * Math.abs(sin(phase));
      pose.position.set(east + (reduced ? 0 : .025 * sin(phase)), y + hop + CROWD_LIFT, depth);
      pose.rotation.set(0, Math.atan2((captain || {x: 0, z: 0}).x - east, (captain || {x: 0, z: 0}).z - depth), reduced ? 0 : .09 * sin(phase));
      pose.scale.setScalar(scale); pose.updateMatrix();
      function put(part, slot, x, yy, z, angle = 0) { matrix.makeRotationZ(angle).setPosition(x, yy, z).premultiply(pose.matrix); watcherParts[part].setMatrixAt(slot, matrix); }
      put(0, index, 0, .17, 0); put(1, index, 0, .36, 0);
      for (const sign of [-1, 1]) {
        const offset = sign > 0 ? 1 : 0, slot = index * 2 + offset;
        put(2, slot, sign * .052, .406, .123); put(3, slot, sign * .052, .416, .158);
        const wave = reduced ? .92 : .92 + .67 * sin(phase + sign);
        put(4 + offset, index, sign * (.105 + .07 * sin(wave)), .245 + .07 * cos(wave), 0, -sign * wave);
      }
    }
    for (let index = 0; index < count; index++) {
      const phase = (reduced ? 0 : time * 5) + index * 1.37;
      const { east, depth, y } = view?.slots?.[index] ?? C.watcherSlot(index, watcherCount, viewWidth, viewHeight);
      const hop = reduced ? 0 : (view?.jump ?? .32) * Math.abs(sin(phase));
      pose.position.set(east + (reduced ? 0 : .025 * sin(phase)), y + hop + CROWD_LIFT, depth);
      pose.rotation.set(0, Math.atan2((captain || {x: 0, z: 0}).x - east, (captain || {x: 0, z: 0}).z - depth), reduced ? 0 : .09 * sin(phase));
      pose.scale.setScalar(scale); pose.updateMatrix();
      collar.setMatrixAt(index, pose.matrix); antenna.setMatrixAt(index, pose.matrix); helmets.setMatrixAt(index, pose.matrix);
    }
    watcherParts.forEach(mesh => mesh.instanceMatrix.needsUpdate = true);
  }
  return { count: watcherCount, parts: watcherParts, pose: poseCrowd };
}
export function hero(T,phone){
 const g=new T.Group(),c=createReaderCaptain(T),w=createLittleWatchers(T,g,{phone})
 g.add(c.root);c.root.scale.setScalar(3.25)
 c.materials.gold.emissive.setHex(0x8d4805)
 c.materials.helmet.opacity=.09;w.parts.at(-1).material.opacity=.17
 g.actor=c.root;g.update=t=>{
 c.root.position.y=1.78+.1*Math.sin(t)
 c.sway.rotation.y=.3*Math.sin(t*.8)
 c.setArm(-1,{lift:1.35});c.setArm(1,{lift:1.85+.35*Math.sin(t*3)})
 c.frame(t);w.pose(t,false,null,null,c.root.position)
 };return g
}
