import * as THREE from 'three';
import { AppearanceConfig, BuildingDef, EnemyDef, EquipmentSlot, NpcDef, PetDef, WorldEventRuntime, WorldObjectDef } from '../game/types';
import { ITEMS } from '../game/data/items';

export interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  weaponMount: THREE.Group;
  shieldMount: THREE.Group;
  helmMount: THREE.Group;
  capeMesh: THREE.Mesh;
  torsoMesh: THREE.Mesh;
  legsMesh: THREE.Mesh[];
  headMesh: THREE.Mesh;
  hairMesh: THREE.Mesh;
  overheadRing: THREE.Mesh;
  equipKey: string;
}

function makeMat(hex: string, roughness = 0.75, metalness = 0.05, emissive?: string, emissiveIntensity = 0) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness,
    metalness,
    emissive: emissive ? new THREE.Color(emissive) : undefined,
    emissiveIntensity,
  });
}

export function createCharacterRig(appearance: AppearanceConfig): CharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinMat = makeMat(appearance.skinColor, 0.68, 0.02);
  const hairMat = makeMat(appearance.hairColor, 0.8, 0.04);
  const tunicMat = makeMat(appearance.tunicColor, 0.72, 0.08);
  const pantsMat = makeMat(appearance.pantsColor, 0.8, 0.05);
  const bootMat = makeMat('#3b2c22', 0.78, 0.08);
  const leatherMat = makeMat('#4f3622', 0.68, 0.14);
  const goldMat = makeMat('#d9b25a', 0.3, 0.84);
  const capeMat = makeMat(appearance.capeColor, 0.84, 0.04);
  capeMat.side = THREE.DoubleSide;

  // Sculpted Legs (smooth capsules + knee cuffs + rounded boots)
  const buildLeg = (sideX: number) => {
    const leg = new THREE.Group();
    leg.position.set(sideX, 0.82, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.36, 8, 12), pantsMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.088, 0.34, 12), bootMat);
    calf.position.y = -0.54;
    calf.castShadow = true;
    const bootCuff = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.024, 6, 14), leatherMat);
    bootCuff.rotation.x = Math.PI / 2;
    bootCuff.position.y = -0.39;
    const bootFoot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), bootMat);
    bootFoot.scale.set(0.95, 0.66, 1.52);
    bootFoot.position.set(0, -0.73, 0.065);
    bootFoot.castShadow = true;
    leg.add(thigh, calf, bootCuff, bootFoot);
    return { leg, mesh: thigh };
  };
  const left = buildLeg(-0.155);
  const right = buildLeg(0.155);
  bodyGroup.add(left.leg, right.leg);

  // Sculpted Torso (tapered capsule chest + waist + tunic skirt + rounded shoulder yoke)
  const torsoMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.38, 10, 16), tunicMat);
  torsoMesh.scale.set(1.16, 1.0, 0.78);
  torsoMesh.position.y = 1.18;
  torsoMesh.castShadow = true;
  bodyGroup.add(torsoMesh);

  // Tunic lower flare / tabard skirt
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.33, 0.24, 16), tunicMat);
  skirt.scale.set(1.08, 1, 0.78);
  skirt.position.y = 0.82;
  skirt.castShadow = true;
  bodyGroup.add(skirt);

  // Neck cylinder
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.18, 12), skinMat);
  neck.position.y = 1.52;
  bodyGroup.add(neck);

  // Curved waist belt + metallic round clasp
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.044, 8, 22), leatherMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.12, 0.82, 1.0);
  belt.position.y = 0.92;
  bodyGroup.add(belt);
  const buckle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.035, 12), goldMat);
  buckle.rotation.x = Math.PI / 2;
  buckle.position.set(0, 0.92, 0.25);
  bodyGroup.add(buckle);

  // Collar / scarf mantle around shoulders
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.052, 8, 18), capeMat);
  collar.rotation.x = Math.PI / 2 + 0.18;
  collar.scale.set(1.16, 0.88, 1.0);
  collar.position.set(0, 1.44, -0.02);
  bodyGroup.add(collar);

  // Gently arched tapered flowing cape (curved ribbon geometry!)
  const capeGeo = new THREE.PlaneGeometry(0.62, 1.08, 6, 8);
  const cp = capeGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const u = cp.getX(i); // -0.31..0.31
    const v = cp.getY(i); // -0.54..0.54 (top positive)
    const tDown = 0.5 - v / 1.08; // 0 top, 1 bottom
    const flare = 0.78 + tDown * 0.42;
    cp.setX(i, u * flare);
    cp.setY(i, v - 0.52); // pivot nicely from shoulder line
    cp.setZ(i, -Math.pow(u * 2.1, 2) * 0.08 - Math.sin(tDown * Math.PI * 0.65) * 0.08);
  }
  capeGeo.computeVertexNormals();
  const capeMesh = new THREE.Mesh(capeGeo, capeMat);
  capeMesh.position.set(0, 1.44, -0.2);
  capeMesh.rotation.x = 0.16;
  capeMesh.castShadow = true;
  bodyGroup.add(capeMesh);

  // Sculpted Head + ears + nose + expressive eyes + brows
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.235, 18, 14), skinMat);
  headMesh.scale.set(0.95, 1.06, 0.98);
  headMesh.position.y = 1.78;
  headMesh.castShadow = true;
  bodyGroup.add(headMesh);

  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skinMat);
  earL.scale.set(0.55, 1.0, 0.85);
  earL.position.set(-0.22, 1.77, 0);
  const earR = earL.clone();
  earR.position.x = 0.22;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.095, 8), skinMat);
  nose.rotation.x = Math.PI / 2 - 0.15;
  nose.position.set(0, 1.75, 0.23);
  bodyGroup.add(earL, earR, nose);

  const eyeWhiteMat = makeMat('#f5f2eb', 0.22, 0.0);
  const eyePupilMat = makeMat('#1f1a16', 0.18, 0.1);
  for (const sx of [-0.082, 0.082]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), eyeWhiteMat);
    sclera.position.set(sx, 1.81, 0.195);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyePupilMat);
    pupil.position.set(sx, 1.81, 0.22);
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.048, 4, 6), hairMat);
    brow.rotation.z = Math.PI / 2 + (sx < 0 ? 0.08 : -0.08);
    brow.position.set(sx, 1.865, 0.205);
    bodyGroup.add(sclera, pupil, brow);
  }

  // Sculpted layered hair cap + back tuft
  const hairMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.252, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairMesh.position.set(0, 1.82, -0.018);
  hairMesh.scale.set(0.98, 1.05, 1.02);
  hairMesh.rotation.x = -0.18;
  hairMesh.castShadow = true;
  const hairBack = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.14, 6, 10), hairMat);
  hairBack.position.set(0, 1.72, -0.17);
  hairBack.rotation.x = 0.28;
  hairMesh.add(hairBack);
  bodyGroup.add(hairMesh);

  // Helm mount
  const helmMount = new THREE.Group();
  helmMount.position.y = 1.82;
  bodyGroup.add(helmMount);

  // Sculpted Arms (shoulder pauldron + capsule sleeve + rounded hand)
  const buildArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.39, 1.44, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), tunicMat);
    shoulder.position.set(0, -0.02, 0);
    shoulder.castShadow = true;
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.36, 8, 12), tunicMat);
    upper.position.set(side * 0.02, -0.26, 0);
    upper.castShadow = true;
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.02, 6, 12), leatherMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(side * 0.02, -0.44, 0);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), skinMat);
    hand.position.set(side * 0.02, -0.53, 0.015);
    hand.castShadow = true;
    arm.add(shoulder, upper, cuff, hand);
    return arm;
  };
  const leftArm = buildArm(-1);
  const shieldMount = new THREE.Group();
  shieldMount.position.set(-0.12, -0.42, 0.14);
  leftArm.add(shieldMount);
  bodyGroup.add(leftArm);

  const rightArm = buildArm(1);
  const weaponMount = new THREE.Group();
  weaponMount.position.set(0.02, -0.52, 0.14);
  rightArm.add(weaponMount);
  bodyGroup.add(rightArm);

  // Subtle overhead prayer ring
  const overheadRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.036, 10, 32),
    makeMat('#f0d278', 0.25, 0.6, '#f0d278', 0.9)
  );
  overheadRing.rotation.x = Math.PI / 2;
  overheadRing.position.y = 2.42;
  overheadRing.visible = false;
  bodyGroup.add(overheadRing);

  return {
    root,
    bodyGroup,
    leftArm,
    rightArm,
    leftLeg: left.leg,
    rightLeg: right.leg,
    weaponMount,
    shieldMount,
    helmMount,
    capeMesh,
    torsoMesh,
    legsMesh: [left.mesh, right.mesh],
    headMesh,
    hairMesh,
    overheadRing,
    equipKey: '',
  };
}

export function updateRigAppearance(rig: CharacterRig, appearance: AppearanceConfig, equipment: Partial<Record<EquipmentSlot, string>>) {
  const key = JSON.stringify({ appearance, equipment });
  if (rig.equipKey === key) return;
  rig.equipKey = key;

  (rig.headMesh.material as THREE.MeshStandardMaterial).color.set(appearance.skinColor);
  (rig.hairMesh.material as THREE.MeshStandardMaterial).color.set(appearance.hairColor);

  const bodyDef = equipment.body ? ITEMS[equipment.body] : null;
  const bodyColor = bodyDef?.color ?? appearance.tunicColor;
  const torsoMat = rig.torsoMesh.material as THREE.MeshStandardMaterial;
  torsoMat.color.set(bodyColor);
  const isMetalBody = Boolean(bodyDef?.category === 'armour' && bodyDef.color !== '#8c613b');
  torsoMat.metalness = isMetalBody ? 0.62 : 0.06;
  torsoMat.roughness = isMetalBody ? 0.34 : 0.72;

  const legDef = equipment.legs ? ITEMS[equipment.legs] : null;
  const legColor = legDef?.color ?? appearance.pantsColor;
  rig.legsMesh.forEach((m) => {
    const lm = m.material as THREE.MeshStandardMaterial;
    lm.color.set(legColor);
    lm.metalness = legDef ? 0.55 : 0.05;
    lm.roughness = legDef ? 0.38 : 0.78;
  });

  const capeDef = equipment.cape ? ITEMS[equipment.cape] : null;
  (rig.capeMesh.material as THREE.MeshStandardMaterial).color.set(capeDef?.color ?? appearance.capeColor);

  // Clear mounts
  rig.weaponMount.clear();
  rig.shieldMount.clear();
  rig.helmMount.clear();

  // Smooth sculpted Weapon mesh
  const wDef = equipment.weapon ? ITEMS[equipment.weapon] : null;
  if (wDef) {
    const bladeMat = makeMat(
      wDef.color,
      0.24,
      wDef.weaponStyle === 'bow' || wDef.weaponStyle === 'staff' ? 0.14 : 0.88,
      wDef.rarity === 'relic' ? wDef.secondaryColor : undefined,
      wDef.rarity === 'relic' ? 0.48 : 0
    );
    const gripMat = makeMat('#543a24', 0.82, 0.06);
    const brassMat = makeMat('#d4a84f', 0.28, 0.86);
    if (wDef.weaponStyle === 'bow') {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.036, 10, 22, Math.PI), bladeMat);
      arc.rotation.z = -Math.PI / 2;
      arc.position.set(0, 0.05, 0.12);
      const string = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.9, 6), makeMat('#e8e0cf', 0.55));
      string.position.set(0, 0.05, -0.02);
      rig.weaponMount.add(arc, string);
    } else if (wDef.weaponStyle === 'staff') {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 1.62, 12), bladeMat);
      pole.position.y = 0.26;
      const cradle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 18), brassMat);
      cradle.position.y = 1.08;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.115, 14, 12),
        makeMat(wDef.secondaryColor ?? '#85c4f0', 0.12, 0.3, wDef.secondaryColor ?? '#85c4f0', 1.05)
      );
      orb.position.y = 1.08;
      rig.weaponMount.add(pole, cradle, orb);
    } else if (wDef.weaponStyle === 'axe' || wDef.weaponStyle === 'mace') {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.038, 0.96, 10), gripMat);
      handle.rotation.x = Math.PI / 2.2;
      handle.position.z = 0.34;
      const head =
        wDef.weaponStyle === 'mace'
          ? new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 1), bladeMat)
          : new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 12, 1, false, -0.8, 1.6), bladeMat);
      if (wDef.weaponStyle === 'axe') head.rotation.z = Math.PI / 2;
      head.position.set(0, 0.08, 0.72);
      rig.weaponMount.add(handle, head);
    } else {
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.26, 10), gripMat);
      hilt.rotation.x = Math.PI / 2;
      const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), brassMat);
      pommel.position.z = -0.14;
      const guard = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.24, 6, 10), brassMat);
      guard.rotation.z = Math.PI / 2;
      guard.position.z = 0.14;
      const len = wDef.weaponStyle === 'greatsword' ? 1.24 : 0.92;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.085, len, 6), bladeMat);
      blade.scale.set(0.36, 1.0, 1.12);
      blade.rotation.x = Math.PI / 2;
      blade.position.z = 0.16 + len * 0.5;
      rig.weaponMount.add(hilt, pommel, guard, blade);
    }
  }

  // Smooth curved Shield mesh (rounded dome kite shield + metallic rim + boss)
  const shDef = equipment.shield ? ITEMS[equipment.shield] : null;
  if (shDef) {
    const shMat = makeMat(shDef.color, 0.36, shDef.id === 'wooden_shield' ? 0.12 : 0.8);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.065, 14), shMat);
    sh.scale.set(0.85, 1.0, 1.22);
    sh.rotation.z = Math.PI / 2;
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), makeMat('#d9b25a', 0.28, 0.88));
    boss.position.x = -0.04;
    boss.scale.set(0.55, 1, 1);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.024, 8, 20), makeMat('#d9b25a', 0.3, 0.85));
    rim.rotation.y = Math.PI / 2;
    rim.scale.set(1.18, 0.86, 1);
    rig.shieldMount.add(sh, boss, rim);
  }

  // Smooth sculpted Helm / Hat mesh
  const hDef = equipment.head ? ITEMS[equipment.head] : null;
  if (hDef) {
    const hMat = makeMat(hDef.color, 0.3, hDef.category === 'armour' ? 0.78 : 0.12);
    if (hDef.id === 'wizard_hat') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.04, 20), hMat);
      brim.position.y = 0.16;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 16), hMat);
      cone.position.set(0, 0.42, -0.03);
      cone.rotation.x = -0.14;
      rig.helmMount.add(brim, cone);
    } else if (hDef.id === 'valeheart_crown') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 10, 22), makeMat('#f5d25c', 0.18, 0.92, '#ffd859', 0.45));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.22;
      rig.helmMount.add(ring);
    } else {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.272, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), hMat);
      dome.scale.set(0.98, 1.05, 1.04);
      dome.position.y = 0.04;
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.258, 0.025, 8, 20), makeMat('#d4a84f', 0.3, 0.85));
      brow.rotation.x = Math.PI / 2;
      brow.position.y = 0.06;
      const crest = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.26, 6, 10), makeMat('#b8382c', 0.72));
      crest.rotation.x = Math.PI / 2;
      crest.position.set(0, 0.32, -0.02);
      rig.helmMount.add(dome, brow, crest);
    }
  }
}

export function createNpcModel(npc: NpcDef): THREE.Group {
  const g = new THREE.Group();
  const rig = createCharacterRig({
    skinColor: npc.skinColor ?? '#d9b28c',
    hairColor: npc.hairColor,
    tunicColor: npc.tunicColor,
    pantsColor: '#3d342b',
    capeColor: npc.cloakColor,
  });
  g.add(rig.root);

  if (npc.hat === 'crown') {
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.042, 8, 20), makeMat('#e5b84b', 0.22, 0.92));
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 2.04;
    g.add(crown);
  } else if (npc.hat === 'chef') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.23, 0.16, 16), makeMat('#f2ede4', 0.88));
    band.position.y = 2.04;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), makeMat('#faf7f0', 0.9));
    puff.scale.set(1.05, 0.72, 1.05);
    puff.position.y = 2.18;
    g.add(band, puff);
  } else if (npc.hat === 'helm') {
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), makeMat('#9aa3ab', 0.28, 0.86));
    helm.position.y = 1.84;
    g.add(helm);
  } else if (npc.hat === 'hood' || npc.hat === 'mitre') {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), makeMat(npc.cloakColor, 0.84));
    hood.scale.set(1.02, 1.16, 1.12);
    hood.position.set(0, 1.88, -0.05);
    g.add(hood);
  }

  g.position.set(npc.x, 0, npc.z);
  g.rotation.y = npc.rotation ?? 0;
  g.userData = { entityKind: 'npc', entityId: npc.id };
  g.traverse((c) => {
    c.userData = { entityKind: 'npc', entityId: npc.id };
  });
  return g;
}

export function createEnemyModel(def: EnemyDef): { group: THREE.Group; body: THREE.Group; hitMaterials: THREE.MeshStandardMaterial[] } {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const scale = def.scale ?? 1;
  body.scale.setScalar(scale);

  const primary = makeMat(def.primaryColor, def.archetype === 'slime' ? 0.16 : 0.66, def.archetype === 'golem' ? 0.68 : 0.08);
  const accent = makeMat(def.accentColor, 0.38, 0.32, def.isBoss ? def.accentColor : undefined, def.isBoss ? 0.45 : 0);
  const hitMaterials = [primary, accent];

  switch (def.archetype) {
    case 'slime': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.64), primary);
      dome.scale.set(1.06, 0.84, 1.06);
      dome.position.y = 0.04;
      dome.castShadow = true;
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), accent);
      core.position.set(0, 0.28, 0);
      const eyeMat = makeMat('#161412', 0.18);
      for (const sx of [-0.18, 0.18]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), eyeMat);
        eye.position.set(sx, 0.34, 0.56);
        body.add(eye);
      }
      body.add(dome, core);
      break;
    }
    case 'rat': {
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.44, 10, 14), primary);
      torso.rotation.x = Math.PI / 2;
      torso.position.y = 0.3;
      torso.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), primary);
      head.scale.set(0.9, 0.85, 1.35);
      head.position.set(0, 0.32, 0.48);
      const earL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), accent);
      earL.scale.set(0.45, 1, 1);
      earL.position.set(-0.15, 0.48, 0.38);
      const earR = earL.clone();
      earR.position.x = 0.15;
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.26, -0.44),
        new THREE.Vector3(0.08, 0.22, -0.74),
        new THREE.Vector3(-0.06, 0.3, -1.04),
      ]);
      const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.036, 8, false), accent);
      body.add(torso, head, earL, earR, tail);
      break;
    }
    case 'wolf': {
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.72, 10, 16), primary);
      torso.rotation.x = Math.PI / 2;
      torso.position.y = 0.72;
      torso.castShadow = true;
      const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), accent);
      ruff.scale.set(1.0, 0.95, 0.9);
      ruff.position.set(0, 0.8, 0.38);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), primary);
      head.position.set(0, 0.96, 0.68);
      const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.22, 6, 10), primary);
      snout.rotation.x = Math.PI / 2;
      snout.position.set(0, 0.9, 0.92);
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 8), accent);
      earL.position.set(-0.14, 1.2, 0.62);
      const earR = earL.clone();
      earR.position.x = 0.14;
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.44, 6, 10), accent);
      tail.rotation.x = -0.75;
      tail.position.set(0, 0.78, -0.72);
      for (const [lx, lz] of [[-0.17, 0.38], [0.17, 0.38], [-0.17, -0.38], [0.17, -0.38]]) {
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.44, 6, 10), primary);
        leg.position.set(lx, 0.32, lz);
        leg.castShadow = true;
        body.add(leg);
      }
      body.add(torso, ruff, head, snout, earL, earR, tail);
      break;
    }
    case 'scorpion': {
      const carapace = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), primary);
      carapace.scale.set(1.05, 0.56, 1.48);
      carapace.position.y = 0.36;
      carapace.castShadow = true;
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.42, -0.52),
        new THREE.Vector3(0, 0.88, -0.82),
        new THREE.Vector3(0, 1.26, -0.45),
        new THREE.Vector3(0, 1.18, -0.1),
      ]);
      const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 14, 0.11, 10, false), primary);
      const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 10), accent);
      stinger.position.set(0, 1.14, 0.04);
      stinger.rotation.x = Math.PI / 1.8;
      for (const sx of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.42, 6, 10), accent);
        arm.rotation.x = Math.PI / 2;
        arm.rotation.z = sx * 0.35;
        arm.position.set(sx * 0.46, 0.34, 0.58);
        body.add(arm);
        for (const lz of [-0.28, 0, 0.28]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.42, 6), primary);
          leg.rotation.z = sx * 0.82;
          leg.position.set(sx * 0.52, 0.18, lz);
          body.add(leg);
        }
      }
      body.add(carapace, tail, stinger);
      break;
    }
    case 'hydra': {
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.76, 16, 12), primary);
      torso.scale.set(1.12, 0.92, 1.2);
      torso.position.y = 0.72;
      torso.castShadow = true;
      body.add(torso);
      for (const ox of [-0.56, 0, 0.56]) {
        const neckCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(ox * 0.55, 1.0, 0.25),
          new THREE.Vector3(ox * 1.1, 1.65, 0.6),
          new THREE.Vector3(ox, 2.25, 0.85),
        ]);
        const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 12, 0.15, 10, false), primary);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), accent);
        head.scale.set(0.95, 0.82, 1.45);
        head.position.set(ox, 2.26, 0.95);
        body.add(neck, head);
      }
      break;
    }
    case 'wisp': {
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), makeMat(def.accentColor, 0.12, 0.1, def.accentColor, 1.4));
      core.position.y = 1.45;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.048, 10, 28), makeMat(def.primaryColor, 0.18, 0.2, def.primaryColor, 0.95));
      halo.position.y = 1.45;
      halo.rotation.x = Math.PI / 3;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.92, 12), primary);
      tail.position.y = 0.82;
      tail.rotation.x = Math.PI;
      body.add(core, halo, tail);
      break;
    }
    case 'cryovax': {
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.54, 1.05, 12, 16), primary);
      torso.rotation.x = Math.PI / 2 - 0.15;
      torso.position.y = 1.42;
      torso.castShadow = true;
      const neckCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.55, 0.65),
        new THREE.Vector3(0, 2.15, 1.1),
        new THREE.Vector3(0, 2.65, 1.52),
      ]);
      const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 12, 0.26, 10, false), primary);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), accent);
      head.scale.set(0.95, 0.82, 1.65);
      head.position.set(0, 2.66, 1.72);
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.15, -0.78),
        new THREE.Vector3(0.25, 0.72, -1.65),
        new THREE.Vector3(-0.18, 0.56, -2.45),
      ]);
      const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 14, 0.18, 10, false), primary);
      const wingMat = makeMat(def.accentColor, 0.22, 0.3, def.accentColor, 0.52);
      wingMat.side = THREE.DoubleSide;
      const wShape = new THREE.Shape();
      wShape.moveTo(0, 0);
      wShape.quadraticCurveTo(1.2, 0.85, 2.55, 0.35);
      wShape.quadraticCurveTo(1.85, -0.35, 1.25, -0.25);
      wShape.quadraticCurveTo(0.65, -0.6, 0, -0.15);
      const wingGeo = new THREE.ShapeGeometry(wShape);
      const wingL = new THREE.Mesh(wingGeo, wingMat);
      wingL.position.set(0.42, 1.85, 0.2);
      wingL.rotation.set(-0.35, 0.15, 0.32);
      const wingR = new THREE.Mesh(wingGeo, wingMat);
      wingR.scale.x = -1;
      wingR.position.set(-0.42, 1.85, 0.2);
      wingR.rotation.set(-0.35, -0.15, -0.32);
      body.add(torso, neck, head, tail, wingL, wingR);
      break;
    }
    default: {
      // Sculpted smooth Humanoid / Giant / Boss composite rig
      const h = def.archetype === 'goblin' ? 0.78 : def.isBoss ? 1.28 : 1.0;
      const headMat = def.archetype === 'skeleton' ? makeMat('#ebe4d3', 0.62) : primary;
      for (const sx of [-0.17, 0.17]) {
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.115 * h, 0.44 * h, 8, 12), primary);
        leg.position.set(sx * h, 0.38 * h, 0);
        leg.castShadow = true;
        body.add(leg);
      }
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32 * h, 0.48 * h, 10, 16), primary);
      torso.scale.set(1.16, 1.0, 0.8);
      torso.position.y = 1.18 * h;
      torso.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.26 * h, 16, 14), headMat);
      head.scale.set(0.95, 1.05, 0.98);
      head.position.y = 1.88 * h;
      head.castShadow = true;
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.048 * h, 10, 8), accent);
      eyeL.position.set(-0.095 * h, 1.92 * h, 0.235 * h);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.095 * h;
      const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.105 * h, 0.5 * h, 8, 12), primary);
      armL.position.set(-0.48 * h, 1.18 * h, 0.04);
      armL.rotation.z = 0.14;
      const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.105 * h, 0.5 * h, 8, 12), primary);
      armR.position.set(0.48 * h, 1.18 * h, 0.2);
      armR.rotation.x = -0.55;
      armR.rotation.z = -0.14;
      const weapon = new THREE.Mesh(new THREE.ConeGeometry(0.12 * h, 1.25 * h, 6), accent);
      weapon.scale.set(0.38, 1, 1);
      weapon.position.set(0.52 * h, 1.28 * h, 0.68);
      weapon.rotation.x = Math.PI / 2.2;
      body.add(torso, head, eyeL, eyeR, armL, armR, weapon);

      if (def.archetype === 'demon' || def.archetype === 'ignaroth' || def.archetype === 'briar_king' || def.archetype === 'vaelkor' || def.archetype === 'raider') {
        const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.11 * h, 0.68 * h, 10), accent);
        hornL.position.set(-0.24 * h, 2.3 * h, 0);
        hornL.rotation.z = 0.42;
        const hornR = hornL.clone();
        hornR.position.x = 0.24 * h;
        hornR.rotation.z = -0.42;
        for (const sx of [-0.46, 0.46]) {
          const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.22 * h, 12, 10), accent);
          pauldron.scale.set(1.1, 0.85, 1.0);
          pauldron.position.set(sx * h, 1.54 * h, 0);
          body.add(pauldron);
        }
        body.add(hornL, hornR);
      } else if (def.archetype === 'khepri' || def.archetype === 'mummy') {
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.34 * h, 0.08 * h, 8, 20), accent);
        collar.rotation.x = Math.PI / 2;
        collar.position.y = 1.56 * h;
        body.add(collar);
        if (def.archetype === 'khepri') {
          const sunDisc = new THREE.Mesh(new THREE.TorusGeometry(0.36 * h, 0.075 * h, 10, 24), makeMat('#ffda59', 0.18, 0.88, '#ffca38', 1.15));
          sunDisc.position.set(0, 2.48 * h, 0);
          body.add(sunDisc);
        }
      } else if (def.archetype === 'ice_giant') {
        for (const sx of [-0.48, 0.48]) {
          const spike = new THREE.Mesh(new THREE.OctahedronGeometry(0.26 * h, 1), accent);
          spike.position.set(sx * h, 1.66 * h, 0);
          body.add(spike);
        }
      }
      break;
    }
  }

  return { group, body, hitMaterials };
}

export interface BuildingTextures {
  woodTex: THREE.CanvasTexture;
  stoneTex?: THREE.CanvasTexture;
  shingleTex?: THREE.CanvasTexture;
}

export function createBuildingMesh(
  b: BuildingDef,
  woodTex: THREE.CanvasTexture,
  stoneTex?: THREE.CanvasTexture,
  shingleTex?: THREE.CanvasTexture
): THREE.Group {
  const g = new THREE.Group();
  const isStoneWall = b.kind === 'wall' || b.kind === 'pillar' || b.kind === 'ruin' || b.kind === 'gate' || b.kind === 'tower' || b.kind === 'keep';
  const wallMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(b.wallColor ?? '#c4baaa'),
    map: stoneTex && (isStoneWall || b.kind === 'temple') ? stoneTex : undefined,
    roughness: 0.88,
    metalness: 0.04,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(b.roofColor ?? '#6b432b'),
    map: shingleTex ?? undefined,
    roughness: 0.84,
    metalness: 0.06,
  });
  const trimMat = makeMat('#4f3722', 0.88, 0.05);
  const stoneTrimMat = makeMat('#756c60', 0.92, 0.04);

  if (b.kind === 'bridge' || b.kind === 'dock') {
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(b.w, b.h, b.d),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.88 })
    );
    deck.position.y = b.h * 0.5;
    deck.receiveShadow = true;
    deck.castShadow = true;
    g.add(deck);

    const railMat = makeMat('#5c4128', 0.88);
    const railN = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.14, 0.16), railMat);
    railN.position.set(0, b.h + 0.72, -b.d * 0.45);
    const railS = railN.clone();
    railS.position.z = b.d * 0.45;
    g.add(railN, railS);

    const postCount = Math.max(2, Math.floor(b.w / 3.2) + 1);
    for (let i = 0; i < postCount; i++) {
      const px = -b.w * 0.46 + (i / (postCount - 1)) * (b.w * 0.92);
      for (const pz of [-b.d * 0.45, b.d * 0.45]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 0.24), railMat);
        post.position.set(px, b.h + 0.42, pz);
        post.castShadow = true;
        g.add(post);
      }
    }
  } else if (b.kind === 'wall' || b.kind === 'pillar' || b.kind === 'ruin' || b.kind === 'gate') {
    const main = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), wallMat);
    main.position.y = b.h * 0.5;
    main.castShadow = true;
    main.receiveShadow = true;
    g.add(main);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.25, 0.28, b.d + 0.25), stoneTrimMat);
    cap.position.y = b.h + 0.08;
    g.add(cap);
    if (b.kind === 'gate') {
      const top = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1.4, 1.2, b.d + 0.9), makeMat('#7a2c1c', 0.65, 0.2, '#e05d2c', 0.28));
      top.position.y = b.h + 0.2;
      g.add(top);
    }
  } else {
    // Grounded stone plinth foundation
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.42, 0.65, b.d + 0.42), stoneTrimMat);
    plinth.position.y = 0.32;
    plinth.receiveShadow = true;
    g.add(plinth);

    // Main wall body
    const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), wallMat);
    body.position.y = b.h * 0.5 + 0.1;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Corner timber beams / stone quoins
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, b.h + 0.12, 0.28), trimMat);
        beam.position.set(sx * (b.w * 0.5 - 0.02), b.h * 0.5 + 0.1, sz * (b.d * 0.5 - 0.02));
        g.add(beam);
      }
    }

    // Mid-wall horizontal timber cornice
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.28, 0.22, b.d + 0.28), trimMat);
    cornice.position.y = b.h + 0.08;
    g.add(cornice);

    // Recessed framed wooden door + handle + overhang awning
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.48, 0.24), trimMat);
    doorFrame.position.set(0, 1.24, b.d * 0.5 + 0.02);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.24, 0.16), makeMat('#422a16', 0.86));
    door.position.set(0, 1.16, b.d * 0.5 + 0.08);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), makeMat('#e0b965', 0.3, 0.88));
    knob.position.set(0.42, 1.05, b.d * 0.5 + 0.18);
    const porchAwning = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 0.85), roofMat);
    porchAwning.position.set(0, 2.65, b.d * 0.5 + 0.38);
    porchAwning.rotation.x = 0.24;
    g.add(doorFrame, door, knob, porchAwning);

    // Warm lit multi-pane windows with wooden sills & shutters
    const winMat = makeMat('#f5d88e', 0.24, 0.1, '#f0b848', 0.65);
    const shutterMat = makeMat('#4a3420', 0.85);
    for (const wx of [-b.w * 0.29, b.w * 0.29]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.98, 0.14), winMat);
      win.position.set(wx, b.h * 0.56, b.d * 0.5 + 0.05);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 0.26), stoneTrimMat);
      sill.position.set(wx, b.h * 0.56 - 0.54, b.d * 0.5 + 0.1);
      const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.98, 0.18), trimMat);
      mullionV.position.set(wx, b.h * 0.56, b.d * 0.5 + 0.07);
      const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.18), trimMat);
      mullionH.position.set(wx, b.h * 0.56, b.d * 0.5 + 0.07);
      const shutL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.0, 0.1), shutterMat);
      shutL.position.set(wx - 0.64, b.h * 0.56, b.d * 0.5 + 0.07);
      const shutR = shutL.clone();
      shutR.position.x = wx + 0.64;
      g.add(win, sill, mullionV, mullionH, shutL, shutR);
    }

    // Small glowing lantern beside the doorway
    const lanArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.42), makeMat('#2b2622', 0.5, 0.7));
    lanArm.position.set(1.12, 2.25, b.d * 0.5 + 0.22);
    const lanGlow = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), makeMat('#ffe088', 0.15, 0, '#ffba3b', 1.35));
    lanGlow.position.set(1.12, 2.08, b.d * 0.5 + 0.4);
    g.add(lanArm, lanGlow);

    if (b.kind === 'tower') {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(Math.max(b.w, b.d) * 0.78, 4.4, 4), roofMat);
      cone.position.y = b.h + 2.3;
      cone.rotation.y = Math.PI / 4;
      cone.castShadow = true;
      const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 1.1, 6), makeMat('#d4a84f', 0.25, 0.88));
      finial.position.y = b.h + 4.8;
      g.add(cone, finial);
    } else {
      const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(b.w, b.d) * 0.78, 3.2, 4), roofMat);
      roof.position.y = b.h + 1.68;
      roof.rotation.y = Math.PI / 4;
      roof.scale.set((b.w + 0.6) / Math.max(b.w, b.d), 1, (b.d + 0.6) / Math.max(b.w, b.d));
      roof.castShadow = true;
      g.add(roof);

      // Stone chimney on houses & cottages
      if (b.w >= 5.5) {
        const chim = new THREE.Mesh(new THREE.BoxGeometry(0.78, 2.1, 0.78), stoneTrimMat);
        chim.position.set(b.w * 0.26, b.h + 1.65, -b.d * 0.18);
        chim.castShadow = true;
        const chimCap = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 0.96), makeMat('#4d463e', 0.9));
        chimCap.position.set(b.w * 0.26, b.h + 2.75, -b.d * 0.18);
        g.add(chim, chimCap);
      }
    }
  }

  g.position.set(b.x, 0, b.z);
  g.rotation.y = b.rotation ?? 0;
  return g;
}

export function createWorldObjectMesh(
  obj: WorldObjectDef,
  barkTex?: THREE.CanvasTexture
): { group: THREE.Group; activePart: THREE.Group; depletedPart?: THREE.Group } {
  const group = new THREE.Group();
  const activePart = new THREE.Group();
  group.add(activePart);
  let depletedPart: THREE.Group | undefined;

  const setPick = (target: THREE.Object3D) => {
    target.userData = { entityKind: 'object', entityId: obj.id };
    target.traverse((c) => {
      c.userData = { entityKind: 'object', entityId: obj.id };
    });
  };

  switch (obj.kind) {
    case 'tree': {
      const trunkColor =
        obj.variant === 'magic'
          ? '#5c6c82'
          : obj.variant === 'yew'
          ? '#4a2f22'
          : obj.variant === 'palm'
          ? '#8c6e46'
          : obj.variant === 'amber'
          ? '#6e4e2a'
          : '#6b4d30';
      const leafColor =
        obj.variant === 'magic'
          ? '#6b94e6'
          : obj.variant === 'yew'
          ? '#2f5429'
          : obj.variant === 'willow'
          ? '#6f8f47'
          : obj.variant === 'amber'
          ? '#cf9230'
          : obj.variant === 'palm'
          ? '#4f8a42'
          : obj.variant === 'oak'
          ? '#3b6e34'
          : '#4c853c';

      if (obj.variant === 'palm') {
        const palmCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(-0.22, 1.35, 0.08),
          new THREE.Vector3(-0.32, 2.75, 0.12),
          new THREE.Vector3(-0.12, 3.85, 0.06),
        ]);
        const trunk = new THREE.Mesh(
          new THREE.TubeGeometry(palmCurve, 10, 0.24, 10, false),
          new THREE.MeshStandardMaterial({ color: trunkColor, map: barkTex, roughness: 0.92 })
        );
        trunk.castShadow = true;
        activePart.add(trunk);
        const frondMat = makeMat(leafColor, 0.78);
        for (let i = 0; i < 7; i++) {
          const ang = (i / 7) * Math.PI * 2;
          const fCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.12, 3.8, 0.06),
            new THREE.Vector3(-0.12 + Math.cos(ang) * 0.95, 4.18, 0.06 + Math.sin(ang) * 0.95),
            new THREE.Vector3(-0.12 + Math.cos(ang) * 1.9, 3.55, 0.06 + Math.sin(ang) * 1.9),
          ]);
          const frond = new THREE.Mesh(new THREE.TubeGeometry(fCurve, 8, 0.12, 6, false), frondMat);
          frond.scale.set(1.0, 0.35, 1.0);
          frond.position.y = 2.48;
          frond.castShadow = true;
          activePart.add(frond);
        }
      } else {
        const trunkMat = new THREE.MeshStandardMaterial({ color: trunkColor, map: barkTex, roughness: 0.92 });
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.44, 2.8, 12), trunkMat);
        trunk.position.y = 1.4;
        trunk.castShadow = true;
        activePart.add(trunk);
        // Subtle flared root buttresses for grounded realism
        for (let r = 0; r < 3; r++) {
          const ang = (r / 3) * Math.PI * 2 + 0.4;
          const root = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.48, 4, 8), trunkMat);
          root.position.set(Math.cos(ang) * 0.34, 0.28, Math.sin(ang) * 0.34);
          root.rotation.set(Math.sin(ang) * 0.65, 0, -Math.cos(ang) * 0.65);
          activePart.add(root);
        }
        const glowHex = obj.variant === 'magic' ? '#7a9cff' : obj.variant === 'amber' ? '#e89d2e' : undefined;
        const glowAmt = obj.variant === 'magic' ? 0.42 : obj.variant === 'amber' ? 0.14 : 0;
        const baseCanopyMat = makeMat(leafColor, 0.84, 0, glowHex, glowAmt);
        const hiColor = new THREE.Color(leafColor).offsetHSL(0.01, 0.04, 0.09).getHexString();
        const loColor = new THREE.Color(leafColor).offsetHSL(-0.01, 0, -0.07).getHexString();
        const canopyDefs: [number, number, number, number, number, string][] = [
          [0, 3.35, 0, 1.55, 0.88, `#${loColor}`],
          [0.72, 3.72, 0.42, 1.18, 0.82, leafColor],
          [-0.75, 3.65, -0.35, 1.15, 0.82, leafColor],
          [-0.18, 3.85, 0.72, 1.05, 0.78, leafColor],
          [0.18, 4.45, -0.15, 1.12, 0.8, `#${hiColor}`],
        ];
        canopyDefs.forEach(([cx, cy, cz, cr, sy, colHex]) => {
          const puff = new THREE.Mesh(
            new THREE.SphereGeometry(cr, 14, 10),
            colHex === leafColor ? baseCanopyMat : makeMat(colHex, 0.82, 0, glowHex, glowAmt * 0.75)
          );
          puff.position.set(cx, cy, cz);
          puff.scale.set(1.05, sy, 1.0);
          puff.castShadow = true;
          puff.receiveShadow = true;
          activePart.add(puff);
        });
      }

      depletedPart = new THREE.Group();
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.44, 0.56, 12), makeMat(trunkColor, 0.92));
      stump.position.y = 0.28;
      const rings = new THREE.Mesh(new THREE.CircleGeometry(0.28, 12), makeMat('#c4a373', 0.88));
      rings.rotation.x = -Math.PI / 2;
      rings.position.y = 0.57;
      depletedPart.add(stump, rings);
      depletedPart.visible = false;
      group.add(depletedPart);
      break;
    }
    case 'ore': {
      const veinColors: Record<string, string> = {
        copper: '#cc7a3d',
        tin: '#b8c4cc',
        iron: '#8c4c3a',
        coal: '#242429',
        mithril: '#4c84cc',
        adamant: '#479c5b',
        runite: '#38bdd6',
        frost: '#7be0ff',
      };
      const isGlowing = obj.variant === 'runite' || obj.variant === 'frost';
      const rockMat = makeMat(obj.variant === 'frost' ? '#7ea6bf' : '#6e6a63', 0.84);
      const baseRock = new THREE.Mesh(new THREE.IcosahedronGeometry(1.02, 2), rockMat);
      baseRock.position.y = 0.62;
      baseRock.scale.set(1.22, 0.76, 1.06);
      baseRock.castShadow = true;
      const subRock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), rockMat);
      subRock.position.set(-0.62, 0.36, 0.34);
      subRock.scale.set(1.1, 0.72, 1.0);
      const veinMat = makeMat(veinColors[obj.variant ?? 'copper'] ?? '#cc7a3d', 0.24, 0.72, isGlowing ? veinColors[obj.variant!] : undefined, isGlowing ? 0.7 : 0);
      for (const [ox, oy, oz, rx, rz] of [
        [0.48, 0.92, 0.34, 0.2, -0.35],
        [-0.42, 0.78, 0.42, 0.35, 0.28],
        [0.08, 1.24, -0.18, -0.18, 0.15],
        [0.24, 0.72, -0.58, -0.3, -0.25],
      ] as [number, number, number, number, number][]) {
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), veinMat);
        gem.position.set(ox, oy, oz);
        gem.scale.set(1.15, 0.85, 0.95);
        gem.rotation.set(rx, ox * 2, rz);
        activePart.add(gem);
      }
      activePart.add(baseRock, subRock);

      depletedPart = new THREE.Group();
      const empty = new THREE.Mesh(new THREE.IcosahedronGeometry(0.92, 2), makeMat('#54514c', 0.95));
      empty.position.y = 0.5;
      empty.scale.set(1.12, 0.62, 1.0);
      depletedPart.add(empty);
      depletedPart.visible = false;
      group.add(depletedPart);
      break;
    }
    case 'fishing_spot': {
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.055, 8, 28), makeMat('#9ce3ff', 0.2, 0.1, '#71c6df', 0.75));
      ring1.rotation.x = Math.PI / 2;
      ring1.position.y = 0.15;
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 8, 24), makeMat('#d4f5ff', 0.2, 0.1, '#71c6df', 0.85));
      ring2.rotation.x = Math.PI / 2;
      ring2.position.y = 0.2;
      activePart.add(ring1, ring2);
      break;
    }
    case 'farming_patch': {
      const soil = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 2.8), makeMat('#5c4128', 0.96));
      soil.position.y = 0.12;
      const border = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.18, 3.1), makeMat('#806646', 0.92));
      border.position.y = 0.05;
      activePart.add(border, soil);
      for (let r = -1; r <= 1; r++) {
        const furrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 2.3, 4, 8), makeMat('#47311e', 0.98));
        furrow.rotation.z = Math.PI / 2;
        furrow.position.set(0, 0.24, r * 0.72);
        activePart.add(furrow);
      }
      break;
    }
    case 'waystone': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.32, 0.45, 14), makeMat('#7d7b74', 0.88));
      base.position.y = 0.22;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 2.95, 8), makeMat('#a8a59b', 0.7, 0.15));
      pillar.position.y = 1.72;
      pillar.castShadow = true;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.05, 8, 24), makeMat('#7ad8fa', 0.18, 0.3, '#5bc4e8', 0.9));
      halo.position.y = 3.72;
      halo.rotation.x = 0.45;
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), makeMat('#5bc4e8', 0.15, 0.3, '#5bc4e8', 1.05));
      crystal.position.y = 3.72;
      activePart.add(base, pillar, halo, crystal);
      break;
    }
    case 'furnace': {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.32, 1.9, 14), makeMat('#6e6860', 0.9));
      body.position.y = 0.95;
      body.castShadow = true;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.12, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), makeMat('#5d5850', 0.9));
      dome.position.y = 1.88;
      const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.26, 6, 10), makeMat('#ff7a2b', 0.2, 0, '#ff6a1c', 1.45));
      mouth.position.set(0, 0.68, 1.02);
      const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 1.65, 12), makeMat('#544e47', 0.92));
      chimney.position.set(0, 2.75, -0.25);
      activePart.add(body, dome, mouth, chimney);
      break;
    }
    case 'anvil': {
      const ironMat = makeMat('#42464d', 0.32, 0.9);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.6, 0.54, 12), makeMat('#5c4128', 0.88));
      base.position.y = 0.27;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.54), ironMat);
      foot.position.y = 0.6;
      const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.28, 10), ironMat);
      waist.position.y = 0.78;
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 0.44), ironMat);
      top.position.set(0.08, 0.98, 0);
      top.castShadow = true;
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.62, 10), ironMat);
      horn.rotation.z = Math.PI / 2;
      horn.position.set(-0.72, 0.98, 0);
      activePart.add(base, foot, waist, top, horn);
      break;
    }
    case 'range':
    case 'campfire': {
      if (obj.kind === 'campfire') {
        const stoneMat = makeMat('#6e6b65', 0.92);
        for (let s = 0; s < 8; s++) {
          const ang = (s / 8) * Math.PI * 2;
          const stone = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), stoneMat);
          stone.scale.set(1.15, 0.68, 1.0);
          stone.position.set(Math.cos(ang) * 0.72, 0.1, Math.sin(ang) * 0.72);
          activePart.add(stone);
        }
        const logs = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 1.08, 8), makeMat('#593b21', 0.95));
        logs.rotation.z = Math.PI / 2;
        logs.position.y = 0.16;
        const log2 = logs.clone();
        log2.rotation.y = Math.PI / 2;
        const flameOut = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.0, 10), makeMat('#ff721f', 0.2, 0, '#ff5914', 1.45));
        flameOut.position.y = 0.56;
        const flameIn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.62, 8), makeMat('#ffd966', 0.15, 0, '#ffbe33', 1.6));
        flameIn.position.y = 0.44;
        activePart.add(logs, log2, flameOut, flameIn);
      } else {
        const stove = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.15, 1.4), makeMat('#4c4743', 0.6, 0.55));
        stove.position.y = 0.58;
        const ember = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.18, 12), makeMat('#ff7a2b', 0.3, 0, '#ff6a1c', 1.25));
        ember.position.y = 1.2;
        activePart.add(stove, ember);
      }
      break;
    }
    case 'bank_chest':
    case 'chest': {
      const woodC = obj.kind === 'bank_chest' ? '#4a3c2e' : '#6e4e2a';
      const goldMat = makeMat('#e0b965', 0.28, 0.9);
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.72, 1.02), makeMat(woodC, 0.68, 0.18));
      box.position.y = 0.36;
      box.castShadow = true;
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.51, 0.51, 1.56, 12, 1, false, 0, Math.PI),
        makeMat(woodC, 0.64, 0.18)
      );
      lid.rotation.z = Math.PI / 2;
      lid.position.y = 0.72;
      lid.castShadow = true;
      const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.76, 1.06), goldMat);
      strapL.position.set(-0.5, 0.38, 0);
      const strapR = strapL.clone();
      strapR.position.x = 0.5;
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.14), goldMat);
      clasp.position.set(0, 0.64, 0.54);
      activePart.add(box, lid, strapL, strapR, clasp);
      break;
    }
    case 'prayer_altar':
    case 'runecraft_altar': {
      const color = obj.kind === 'prayer_altar' ? '#e6dec8' : obj.altarElement === 'fire' ? '#d95b38' : obj.altarElement === 'water' ? '#4c96d4' : '#78b896';
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 1.6), makeMat('#8c887d', 0.8));
      base.position.y = 0.22;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.95, 1.1), makeMat(color, 0.35, 0.25, color, 0.45));
      slab.position.y = 0.9;
      slab.castShadow = true;
      activePart.add(base, slab);
      break;
    }
    case 'portal': {
      const pColor =
        obj.targetRegion === 'ashborn_citadel'
          ? '#ff5a26'
          : obj.targetRegion === 'frost_sanctum'
          ? '#6ed8ff'
          : obj.targetRegion === 'sunken_ziggurat'
          ? '#f5c445'
          : obj.targetRegion === 'obsidian_vault'
          ? '#9c5ce8'
          : '#7ac7f5';
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.36, 8, 22, Math.PI), makeMat('#3b3342', 0.75, 0.35));
      arch.position.y = 1.6;
      const vortex = new THREE.Mesh(new THREE.CircleGeometry(1.7, 20), makeMat(pColor, 0.15, 0.1, pColor, 1.35));
      vortex.position.y = 1.7;
      vortex.material.side = THREE.DoubleSide;
      activePart.add(arch, vortex);
      break;
    }
    case 'brazier':
    case 'rune_pillar': {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.8, 7), makeMat('#544c59', 0.82));
      stand.position.y = 0.9;
      stand.castShadow = true;
      const glow = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), makeMat(obj.kind === 'brazier' ? '#b86be8' : '#7ae06c', 0.2, 0.1, obj.kind === 'brazier' ? '#b86be8' : '#7ae06c', 1.1));
      glow.position.y = 2.15;
      glow.name = 'puzzleGlow';
      activePart.add(stand, glow);
      break;
    }
    case 'thieving_stall': {
      const counter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 1.4), makeMat('#7d5836', 0.85));
      counter.position.y = 0.45;
      const awning = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.25, 1.8), makeMat(obj.name.includes('Gem') ? '#7d3a8a' : obj.name.includes('Silk') ? '#3a628a' : '#b84b3e', 0.8));
      awning.position.y = 2.2;
      const goods = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.25, 0.7), makeMat('#e0bd65', 0.5));
      goods.position.y = 1.02;
      activePart.add(counter, awning, goods);
      break;
    }
    case 'agility_obstacle': {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 4.2, 8), makeMat('#7a5838', 0.9));
      log.rotation.z = Math.PI / 2;
      log.position.y = 0.35;
      const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), makeMat('#6baef0', 0.2, 0.2, '#6baef0', 0.9));
      marker.position.y = 1.35;
      activePart.add(log, marker);
      break;
    }
    case 'construction_plot': {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 2.8), makeMat('#9c7f54', 0.9));
      pad.position.y = 0.11;
      const sign = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 0.2), makeMat('#6e4e2e', 0.88));
      sign.position.set(1.2, 0.8, 0.8);
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.14), makeMat('#c4a472', 0.82));
      board.position.set(1.2, 1.4, 0.8);
      activePart.add(pad, sign, board);
      break;
    }
    case 'archaeology_site': {
      const soil = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.85, 0.36, 10), makeMat('#6e5539', 0.94));
      soil.position.y = 0.18;
      soil.receiveShadow = true;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.14, 6, 12), makeMat('#8b7d68', 0.9));
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.24;
      const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 1.55, 5), makeMat('#a89a82', 0.78));
      obelisk.position.set(0.2, 0.92, -0.1);
      obelisk.rotation.z = 0.18;
      obelisk.castShadow = true;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), makeMat('#ffd86e', 0.18, 0.3, '#ffb838', 0.9));
      gem.position.set(-0.35, 0.65, 0.35);
      const stakeMat = makeMat('#7a5330', 0.88);
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + Math.PI / 4;
        const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 5), stakeMat);
        stake.position.set(Math.cos(ang) * 1.65, 0.42, Math.sin(ang) * 1.65);
        activePart.add(stake);
      }
      activePart.add(soil, rim, obelisk, gem);

      depletedPart = new THREE.Group();
      depletedPart.visible = false;
      const dug = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.65, 0.2, 10), makeMat('#4d3c28', 0.96));
      dug.position.y = 0.1;
      depletedPart.add(dug);
      group.add(depletedPart);
      break;
    }
    case 'lore_stone': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.12, 0.34, 7), makeMat('#66625a', 0.94));
      base.position.y = 0.17;
      base.receiveShadow = true;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.36), makeMat('#7d7970', 0.88));
      slab.position.y = 1.25;
      slab.rotation.z = 0.04;
      slab.castShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.5, 4), makeMat('#7d7970', 0.88));
      cap.rotation.y = Math.PI / 4;
      cap.scale.set(1.0, 0.8, 0.42);
      cap.position.y = 2.45;
      const rune = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.95, 0.4), makeMat('#8cd4ff', 0.22, 0.2, '#5cb4ff', 1.1));
      rune.position.y = 1.32;
      activePart.add(base, slab, cap, rune);

      depletedPart = new THREE.Group();
      depletedPart.visible = false;
      const slab2 = slab.clone();
      const cap2 = cap.clone();
      const base2 = base.clone();
      const runeDim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.95, 0.4), makeMat('#9cb0bd', 0.55, 0.1, '#7a9fb8', 0.3));
      runeDim.position.y = 1.32;
      depletedPart.add(base2, slab2, cap2, runeDim);
      group.add(depletedPart);
      break;
    }
    case 'secret_wall': {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.5, 1.05), makeMat('#666159', 0.94));
      wall.position.y = 1.25;
      wall.castShadow = true;
      wall.receiveShadow = true;
      const crackMat = makeMat('#24201c', 0.96);
      const crack1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.7, 1.1), crackMat);
      crack1.position.set(0.15, 1.15, 0);
      crack1.rotation.z = 0.2;
      const glint = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), makeMat('#ffd970', 0.15, 0.4, '#ffc23d', 1.25));
      glint.position.set(0.1, 1.1, 0.56);
      const moss = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), makeMat('#42663b', 0.9));
      moss.position.set(-0.95, 2.15, 0.45);
      activePart.add(wall, crack1, glint, moss);

      depletedPart = new THREE.Group();
      depletedPart.visible = false;
      const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.4, 1.05), makeMat('#615c54', 0.94));
      pillarL.position.set(-1.05, 1.2, 0);
      const pillarR = pillarL.clone();
      pillarR.position.x = 1.05;
      const rubble = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), makeMat('#57524b', 0.95));
      rubble.scale.set(1.4, 0.45, 1.0);
      rubble.position.set(0, 0.22, 0.3);
      const emptyBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.65), makeMat('#6b4f32', 0.84));
      emptyBox.position.set(0, 0.28, -0.15);
      depletedPart.add(pillarL, pillarR, rubble, emptyBox);
      group.add(depletedPart);
      break;
    }
    case 'broken_bridge': {
      const postMat = makeMat('#543d28', 0.92);
      const plankMat = makeMat('#735538', 0.88);
      for (const sx of [-4.2, -1.6, 1.6, 4.2]) {
        for (const sz of [-1.2, 1.2]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 1.5, 6), postMat);
          post.position.set(sx, 0.55, sz);
          post.castShadow = true;
          activePart.add(post);
        }
      }
      // Left and right broken stubs with a gap in the middle
      const leftStub = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 2.5), plankMat);
      leftStub.position.set(-3.2, 0.42, 0);
      const rightStub = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 2.5), plankMat);
      rightStub.position.set(3.2, 0.42, 0);
      const brokenBoard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.52), plankMat);
      brokenBoard.position.set(-1.1, 0.3, 0.5);
      brokenBoard.rotation.set(0.12, 0.4, -0.35);
      activePart.add(leftStub, rightStub, brokenBoard);

      // Repaired complete timber footbridge
      depletedPart = new THREE.Group();
      depletedPart.visible = false;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.26, 2.7), makeMat('#85623f', 0.85));
      deck.position.y = 0.45;
      deck.receiveShadow = true;
      deck.castShadow = true;
      depletedPart.add(deck);
      for (const sx of [-4.2, -1.6, 1.6, 4.2]) {
        for (const sz of [-1.25, 1.25]) {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 1.75, 6), postMat);
          p.position.set(sx, 0.72, sz);
          depletedPart.add(p);
        }
      }
      for (const sz of [-1.25, 1.25]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.12, 0.12), makeMat('#9c744c', 0.82));
        rail.position.set(0, 1.32, sz);
        depletedPart.add(rail);
      }
      group.add(depletedPart);
      break;
    }
    default: {
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 1.2), makeMat('#785738', 0.82));
      table.position.y = 0.5;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.35, 8), makeMat('#5ab89a', 0.3, 0.2, '#5ab89a', 0.5));
      top.position.y = 1.18;
      activePart.add(table, top);
    }
  }

  group.position.set(obj.x, 0, obj.z);
  group.rotation.y = obj.rotation ?? 0;
  setPick(group);
  return { group, activePart, depletedPart };
}

export function createEstateUpgradeProp(key: 'furnace' | 'anvil' | 'herbGarden' | 'storage' | 'altar' | 'banner'): THREE.Group {
  const g = new THREE.Group();
  if (key === 'furnace') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 1.3), makeMat('#6e6860', 0.9));
    body.position.y = 0.75;
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.15), makeMat('#ff7a2b', 0.2, 0, '#ff6a1c', 1.2));
    glow.position.set(0, 0.5, 0.65);
    g.add(body, glow);
  } else if (key === 'anvil') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.55), makeMat('#5c4128', 0.88));
    base.position.y = 0.22;
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.3, 0.45), makeMat('#42464d', 0.35, 0.88));
    top.position.y = 0.6;
    g.add(base, top);
  } else if (key === 'herbGarden') {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 1.6), makeMat('#593f26', 0.95));
    bed.position.y = 0.12;
    g.add(bed);
    for (const [ox, c] of [[-0.7, '#64c452'], [0, '#b478ff'], [0.7, '#e8b63a']] as [number, string][]) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), makeMat(c, 0.75));
      bush.position.set(ox, 0.42, 0);
      g.add(bush);
    }
  } else if (key === 'storage') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.78, 0.82), makeMat('#4a3c2e', 0.7));
    box.position.y = 0.39;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 0.86), makeMat('#e0b965', 0.3, 0.85));
    trim.position.y = 0.58;
    g.add(box, trim);
  } else if (key === 'altar') {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.9), makeMat('#e6dec8', 0.35, 0.2, '#e6dec8', 0.45));
    slab.position.y = 0.42;
    g.add(slab);
  } else if (key === 'banner') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 6), makeMat('#5c4128', 0.85));
    pole.position.y = 1.8;
    const flag = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, 0.06), makeMat('#a83228', 0.78, 0.1, '#d95c38', 0.15));
    flag.position.set(0.55, 2.7, 0);
    g.add(pole, flag);
  }
  return g;
}

export function createCritterMesh(kind: 'sheep' | 'rabbit'): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'sheep') {
    const woolMat = makeMat('#ece6d8', 0.94);
    const skinMat = makeMat('#3b3530', 0.82);
    // Fluffy overlapping rounded wool puffs
    const mainWool = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), woolMat);
    mainWool.scale.set(0.95, 0.82, 1.22);
    mainWool.position.set(0, 0.56, 0);
    mainWool.castShadow = true;
    const ruffWool = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), woolMat);
    ruffWool.position.set(0, 0.64, 0.34);
    const rearWool = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), woolMat);
    rearWool.position.set(0, 0.54, -0.34);
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), woolMat);
    tail.position.set(0, 0.52, -0.62);
    // Rounded dark face, ears & eyes
    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.18, 6, 10), skinMat);
    head.rotation.x = Math.PI / 2.6;
    head.position.set(0, 0.66, 0.58);
    const earGeo = new THREE.CapsuleGeometry(0.045, 0.12, 4, 6);
    const earL = new THREE.Mesh(earGeo, skinMat);
    earL.position.set(-0.18, 0.72, 0.48);
    earL.rotation.z = 1.05;
    const earR = earL.clone();
    earR.position.x = 0.18;
    earR.rotation.z = -1.05;
    const eyeMat = makeMat('#111111', 0.2);
    for (const ex of [-0.07, 0.07]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), eyeMat);
      eye.position.set(ex, 0.72, 0.72);
      g.add(eye);
    }
    g.add(mainWool, ruffWool, rearWool, tail, head, earL, earR);
    for (const [lx, lz] of [[-0.2, 0.26], [0.2, 0.26], [-0.2, -0.26], [0.2, -0.26]]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 4, 8), skinMat);
      leg.position.set(lx, 0.18, lz);
      g.add(leg);
    }
  } else {
    const furMat = makeMat('#c4ad8e', 0.9);
    const earInMat = makeMat('#e0b3a6', 0.85);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), furMat);
    body.scale.set(0.88, 0.78, 1.18);
    body.position.set(0, 0.2, 0);
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), furMat);
    head.position.set(0, 0.34, 0.22);
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), makeMat('#f2ece1', 0.92));
    tail.position.set(0, 0.2, -0.26);
    // Two long angled ears
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.18, 4, 6), furMat);
      ear.position.set(sx * 0.065, 0.52, 0.19);
      ear.rotation.set(-0.22, 0, sx * 0.14);
      const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.12, 4, 5), earInMat);
      inner.position.set(sx * 0.065, 0.52, 0.21);
      inner.rotation.set(-0.22, 0, sx * 0.14);
      g.add(ear, inner);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), earInMat);
    nose.position.set(0, 0.33, 0.35);
    g.add(body, head, tail, nose);
  }
  return g;
}

export const RARITY_COLOR_HEX: Record<string, string> = {
  common: '#e8dcc4',
  uncommon: '#5cd986',
  rare: '#5ba8ff',
  epic: '#bd7aff',
  relic: '#ffd04d',
};

export function createGroundLootVisual(
  itemId: string,
  qty: number
): { root: THREE.Group; spinPart: THREE.Group; ring: THREE.Mesh; beam?: THREE.Mesh } {
  const def = ITEMS[itemId];
  const rarity = def?.rarity ?? 'common';
  const beamColor = RARITY_COLOR_HEX[rarity] ?? '#e8dcc4';
  const itemColor = def?.color ?? '#e5b84b';

  const root = new THREE.Group();
  const spinPart = new THREE.Group();
  spinPart.position.y = 0.36;
  root.add(spinPart);

  // Distinct composite silhouette per item archetype
  if (itemId === 'coins' || def?.icon === 'coins') {
    const coinMat = makeMat('#f5c94c', 0.24, 0.9, '#d99a1e', 0.25);
    const stacks = qty >= 50 ? 4 : qty >= 10 ? 3 : 2;
    for (let i = 0; i < stacks; i++) {
      const h = 0.1 + (i % 3) * 0.08;
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, h, 10), coinMat);
      const ang = (i / stacks) * Math.PI * 2;
      coin.position.set(Math.cos(ang) * 0.14, h * 0.5 - 0.18, Math.sin(ang) * 0.14);
      spinPart.add(coin);
    }
  } else if (def?.icon === 'potion') {
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      makeMat(itemColor, 0.18, 0.15, itemColor, 0.55)
    );
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.22, 8), makeMat('#dcd6c8', 0.25, 0.1));
    neck.position.y = 0.22;
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 8), makeMat('#7d5432', 0.9));
    cork.position.y = 0.36;
    spinPart.add(glass, neck, cork);
  } else if (def?.icon === 'bones') {
    const boneMat = makeMat('#ebe4d3', 0.72, 0.02);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.58, 6), boneMat);
    shaft.rotation.z = Math.PI / 2.2;
    const shaft2 = shaft.clone();
    shaft2.rotation.y = Math.PI / 2;
    spinPart.add(shaft, shaft2);
  } else if (def?.icon === 'sword' || def?.icon === 'axe' || def?.icon === 'pickaxe') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.72), makeMat(itemColor, 0.26, 0.85, rarity !== 'common' ? beamColor : undefined, 0.28));
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.08), makeMat('#d4a84f', 0.3, 0.88));
    guard.position.z = -0.18;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.24, 6), makeMat('#543a24', 0.85));
    grip.rotation.x = Math.PI / 2;
    grip.position.z = -0.32;
    spinPart.rotation.set(0.25, 0, 0.35);
    spinPart.add(blade, guard, grip);
  } else if (def?.icon === 'rune' || def?.icon === 'crystal') {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 10), makeMat('#5c554c', 0.75, 0.1));
    const glyph = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 8), makeMat(itemColor, 0.2, 0.1, itemColor, 0.9));
    spinPart.rotation.x = 0.5;
    spinPart.add(disc, glyph);
  } else if (def?.icon === 'fish' || def?.icon === 'bread' || def?.icon === 'herb') {
    const sack = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), makeMat(itemColor, 0.65, 0.05));
    sack.scale.set(1.2, 0.75, 0.9);
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 6), makeMat('#8c6b43', 0.85));
    knot.position.y = 0.22;
    spinPart.add(sack, knot);
  } else {
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.29, 0),
      makeMat(itemColor, 0.22, 0.58, itemColor, 0.45)
    );
    spinPart.add(gem);
  }

  // Grounding rarity halo ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.38, 0.54, 20),
    new THREE.MeshBasicMaterial({
      color: beamColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: rarity === 'common' ? 0.38 : 0.72,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  root.add(ring);

  // Subtle vertical rarity beacon for uncommon+ drops
  let beam: THREE.Mesh | undefined;
  if (rarity !== 'common') {
    const beamH = rarity === 'relic' ? 5.2 : rarity === 'epic' ? 3.8 : rarity === 'rare' ? 2.8 : 2.0;
    beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.24, beamH, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: beamColor,
        transparent: true,
        opacity: rarity === 'relic' ? 0.32 : rarity === 'epic' ? 0.26 : 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    beam.position.y = beamH * 0.5 + 0.06;
    root.add(beam);
  }

  return { root, spinPart, ring, beam };
}

export function createLamppostMesh(): THREE.Group {
  const g = new THREE.Group();
  const iron = makeMat('#2b2622', 0.45, 0.78);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.35, 6), makeMat('#6e665c', 0.9));
  base.position.y = 0.175;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.3, 6), iron);
  post.position.y = 1.8;
  post.castShadow = true;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.09, 0.09), iron);
  arm.position.set(0.32, 3.35, 0);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 6), iron);
  cap.position.set(0.62, 3.22, 0);
  const bulbMat = makeMat('#ffe499', 0.15, 0, '#ffba38', 1.45);
  const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), bulbMat);
  bulb.position.set(0.62, 2.98, 0);
  g.userData.lampBulbMat = bulbMat;
  g.add(base, post, arm, cap, bulb);
  return g;
}

export function createFountainMesh(): { group: THREE.Group; waterRing: THREE.Mesh; waterTop: THREE.Mesh } {
  const group = new THREE.Group();
  const stone = makeMat('#9c9488', 0.82, 0.06);
  const darkStone = makeMat('#6e675c', 0.9, 0.04);
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#3ba2cf',
    emissive: '#1e6e94',
    emissiveIntensity: 0.25,
    roughness: 0.12,
    metalness: 0.28,
    transparent: true,
    opacity: 0.86,
  });

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.85, 0.72, 16), stone);
  rim.position.y = 0.36;
  rim.receiveShadow = true;
  rim.castShadow = true;
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.56, 16), darkStone);
  basin.position.y = 0.29;
  const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(2.26, 2.26, 0.12, 16), waterMat);
  waterPool.position.y = 0.6;
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 1.5, 10), stone);
  pedestal.position.y = 1.25;
  pedestal.castShadow = true;
  const upperBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.45, 0.48, 12), stone);
  upperBowl.position.y = 2.02;
  const waterTop = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 10), waterMat);
  waterTop.position.y = 2.58;
  const waterRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.75, 20),
    new THREE.MeshBasicMaterial({ color: '#c4f2ff', side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
  );
  waterRing.rotation.x = -Math.PI / 2;
  waterRing.position.y = 0.68;

  group.add(rim, basin, waterPool, pedestal, upperBowl, waterTop, waterRing);
  return { group, waterRing, waterTop };
}

export function createFenceSegmentMesh(len = 4.2): THREE.Group {
  const g = new THREE.Group();
  const mat = makeMat('#6b4d30', 0.92, 0.02);
  const pL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.05, 0.2), mat);
  pL.position.set(-len * 0.48, 0.52, 0);
  pL.castShadow = true;
  const pR = pL.clone();
  pR.position.x = len * 0.48;
  const rail1 = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 0.1), mat);
  rail1.position.set(0, 0.76, 0);
  const rail2 = rail1.clone();
  rail2.position.y = 0.36;
  g.add(pL, pR, rail1, rail2);
  return g;
}

export function createBoulderMesh(scale = 1, color = '#736d64'): THREE.Group {
  const g = new THREE.Group();
  const mat = makeMat(color, 0.92, 0.04);
  const main = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 * scale, 0), mat);
  main.position.y = 0.42 * scale;
  main.scale.set(1.25, 0.72, 1.0);
  main.castShadow = true;
  main.receiveShadow = true;
  const sub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 * scale, 0), mat);
  sub.position.set(0.68 * scale, 0.25 * scale, 0.3 * scale);
  sub.scale.set(1.0, 0.65, 1.15);
  g.add(main, sub);
  return g;
}

export function createWorldEventMesh(ev: WorldEventRuntime): {
  root: THREE.Group;
  spinPart: THREE.Group;
  beam: THREE.Mesh;
  ring: THREE.Mesh;
} {
  const root = new THREE.Group();
  const spinPart = new THREE.Group();
  const col = new THREE.Color(ev.color);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.9, 18, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beam.position.y = 9;
  root.add(beam);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.4, 2.0, 28),
    new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  root.add(ring);

  if (ev.kind === 'starfall_meteor') {
    const crater = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 0.34, 10), makeMat('#3b3d4a', 0.95));
    crater.position.y = 0.17;
    root.add(crater);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), makeMat('#425678', 0.4, 0.55, ev.color, 0.85));
    rock.position.y = 1.0;
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), makeMat(ev.color, 0.15, 0.3, ev.color, 1.25));
    shard.position.y = 1.85;
    spinPart.add(rock, shard);
  } else if (ev.kind === 'traveling_caravan') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.95, 1.15), makeMat('#7d5228', 0.72));
    base.position.y = 0.48;
    base.castShadow = true;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.36, 1.22), makeMat('#d9a632', 0.32, 0.72, '#d9a632', 0.25));
    lid.position.y = 1.08;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), makeMat('#fff099', 0.1, 0.2, '#ffd15c', 1.2));
    star.position.y = 1.75;
    spinPart.add(star);
    root.add(base, lid);
  } else {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.2, 0.55, 6), makeMat('#3c2d4a', 0.88));
    plinth.position.y = 0.28;
    root.add(plinth);
    const chest = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.85, 0.95), makeMat('#583075', 0.42, 0.35, ev.color, 0.45));
    chest.position.y = 0.95;
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), makeMat('#e4b8ff', 0.1, 0.2, ev.color, 1.4));
    orb.position.y = 1.85;
    spinPart.add(orb);
    root.add(chest);
  }

  root.add(spinPart);
  root.position.set(ev.x, 0, ev.z);
  root.traverse((c) => {
    c.userData.entityKind = 'world_event';
    c.userData.entityId = ev.id;
  });
  return { root, spinPart, beam, ring };
}

export function createPetModel(pet: PetDef): THREE.Group {
  const g = new THREE.Group();
  const main = makeMat(pet.primaryColor, 0.65, 0.1);
  const acc = makeMat(pet.accentColor, 0.35, 0.2, pet.accentColor, pet.archetype === 'wisp' ? 1.1 : 0.25);

  if (pet.archetype === 'fox') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.42, 6, 12), main);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.32;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), main);
    head.position.set(0, 0.52, 0.34);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 8), makeMat('#f2e8d8', 0.8));
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.48, 0.54);
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 8), main);
    earL.position.set(-0.12, 0.72, 0.32);
    const earR = earL.clone();
    earR.position.x = 0.12;
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.34, -0.28),
      new THREE.Vector3(0, 0.48, -0.58),
      new THREE.Vector3(0, 0.72, -0.66),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.1, 8, false), acc);
    for (const [lx, lz] of [[-0.12, 0.22], [0.12, 0.22], [-0.12, -0.22], [0.12, -0.22]]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.18, 4, 8), main);
      leg.position.set(lx, 0.15, lz);
      g.add(leg);
    }
    g.add(body, head, snout, earL, earR, tail);
  } else if (pet.archetype === 'owl') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), main);
    body.scale.set(0.95, 1.15, 0.9);
    body.position.y = 1.18;
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), makeMat('#efe6d5', 0.85));
    belly.position.set(0, 1.1, 0.14);
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(0.28, 0.16, 0.56, 0.04);
    wingShape.quadraticCurveTo(0.32, -0.14, 0, -0.12);
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 });
    const wingL = new THREE.Mesh(wingGeo, acc);
    wingL.position.set(0.22, 1.24, -0.02);
    wingL.rotation.set(0.25, 0, 0.28);
    const wingR = wingL.clone();
    wingR.scale.x = -1;
    wingR.position.x = -0.22;
    wingR.rotation.z = -0.28;
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 8), makeMat('#f0b848', 0.35));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 1.28, 0.32);
    g.add(body, belly, wingL, wingR, beak);
  } else if (pet.archetype === 'golem') {
    const torso = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 1), main);
    torso.position.y = 0.52;
    torso.castShadow = true;
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), acc);
    core.position.set(0, 0.54, 0.3);
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.28, 6, 8), main);
    armL.position.set(-0.44, 0.46, 0);
    const armR = armL.clone();
    armR.position.x = 0.44;
    g.add(torso, core, armL, armR);
  } else if (pet.archetype === 'wisp') {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), acc);
    orb.position.y = 1.35;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 10, 28), main);
    ring.position.y = 1.35;
    ring.rotation.x = Math.PI / 3;
    g.add(orb, ring);
  } else if (pet.archetype === 'wyrmling') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.45, 6, 12), main);
    body.rotation.x = Math.PI / 2;
    body.position.y = 1.04;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), main);
    head.position.set(0, 1.22, 0.4);
    const hornGeo = new THREE.ConeGeometry(0.04, 0.2, 6);
    for (const sx of [-1, 1]) {
      const h = new THREE.Mesh(hornGeo, acc);
      h.position.set(sx * 0.1, 1.38, 0.34);
      h.rotation.set(-0.5, 0, sx * -0.25);
      g.add(h);
    }
    const wShape = new THREE.Shape();
    wShape.moveTo(0, 0);
    wShape.quadraticCurveTo(0.28, 0.3, 0.65, 0.18);
    wShape.quadraticCurveTo(0.38, -0.08, 0, -0.14);
    const wGeo = new THREE.ShapeGeometry(wShape, 8);
    const wMat = makeMat(pet.accentColor, 0.4, 0.2, pet.accentColor, 0.2);
    wMat.side = THREE.DoubleSide;
    const wingL = new THREE.Mesh(wGeo, wMat);
    wingL.position.set(0.12, 1.16, 0.05);
    wingL.rotation.set(-0.4, -0.2, 0.4);
    const wingR = wingL.clone();
    wingR.scale.x = -1;
    wingR.position.x = -0.12;
    wingR.rotation.set(-0.4, 0.2, -0.4);
    g.add(body, head, wingL, wingR);
  } else {
    // Golden Scarab
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), makeMat(pet.primaryColor, 0.2, 0.88, pet.primaryColor, 0.22));
    shell.scale.set(0.95, 0.6, 1.2);
    shell.position.y = 0.42;
    const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), acc);
    sunDisc.position.set(0, 0.62, 0.25);
    g.add(shell, sunDisc);
  }
  return g;
}

export function createStumpMesh(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const bark = new THREE.Mesh(new THREE.CylinderGeometry(0.36 * scale, 0.48 * scale, 0.42 * scale, 12), makeMat('#59402b', 0.94));
  bark.position.y = 0.21 * scale;
  bark.castShadow = true;
  bark.receiveShadow = true;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.33 * scale, 0.33 * scale, 0.04 * scale, 12), makeMat('#9c7b56', 0.88));
  top.position.y = 0.43 * scale;
  g.add(bark, top);
  return g;
}

export function createFallenLogMesh(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.23 * scale, 0.28 * scale, 2.4 * scale, 12), makeMat('#543d29', 0.95));
  log.rotation.z = Math.PI / 2;
  log.position.y = 0.22 * scale;
  log.castShadow = true;
  log.receiveShadow = true;
  const mossMat = makeMat('#426b36', 0.92);
  for (const [mx, mr] of [[-0.25, 0.24], [0.22, 0.3], [0.58, 0.2]] as [number, number][]) {
    const moss = new THREE.Mesh(new THREE.SphereGeometry(mr * scale, 10, 8), mossMat);
    moss.scale.set(1.4, 0.42, 0.95);
    moss.position.set(mx * scale, 0.4 * scale, 0.02 * scale);
    g.add(moss);
  }
  g.add(log);
  return g;
}

export function createMushroomClusterMesh(tint = '#c94a38'): THREE.Group {
  const g = new THREE.Group();
  const stemMat = makeMat('#e3d9c3', 0.88);
  const capMat = makeMat(tint, 0.65, 0.05, tint, 0.2);
  for (const [ox, oz, s] of [[0, 0, 1.0], [0.22, 0.14, 0.72], [-0.2, 0.12, 0.65]] as [number, number, number][]) {
    const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.055 * s, 0.18 * s, 4, 8), stemMat);
    stem.position.set(ox, 0.13 * s, oz);
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.2 * s, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
      capMat
    );
    cap.position.set(ox, 0.24 * s, oz);
    g.add(stem, cap);
  }
  return g;
}

export function createCrateStackMesh(): THREE.Group {
  const g = new THREE.Group();
  const wood = makeMat('#8c673f', 0.88);
  const dark = makeMat('#5c4128', 0.9);
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.7, 0.75), wood);
  c1.position.set(-0.22, 0.35, 0);
  c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, 0.55), wood);
  c2.position.set(0.45, 0.26, 0.22);
  c2.rotation.y = 0.25;
  c2.castShadow = true;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.78, 8), dark);
  barrel.position.set(0.28, 0.39, -0.42);
  barrel.castShadow = true;
  g.add(c1, c2, barrel);
  return g;
}

export function createWoodenCartMesh(): THREE.Group {
  const g = new THREE.Group();
  const wood = makeMat('#7d5938', 0.88);
  const iron = makeMat('#3a3d42', 0.48, 0.72);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.36, 2.4), wood);
  bed.position.y = 0.68;
  bed.castShadow = true;
  for (const sx of [-0.92, 0.92]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.14, 10), iron);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(sx, 0.52, 0);
    wheel.castShadow = true;
    g.add(wheel);
  }
  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 2.4), wood);
  railL.position.set(-0.8, 0.98, 0);
  const railR = railL.clone();
  railR.position.x = 0.8;
  const sack = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), makeMat('#c4ab7e', 0.92));
  sack.scale.set(1.1, 0.75, 1.3);
  sack.position.set(0, 1.02, -0.25);
  g.add(bed, railL, railR, sack);
  return g;
}

export function createSignpostMesh(): THREE.Group {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.3, 6), makeMat('#5e432a', 0.9));
  post.position.y = 1.15;
  post.castShadow = true;
  const sign1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.08), makeMat('#9c7850', 0.85));
  sign1.position.set(0.42, 1.92, 0);
  sign1.rotation.y = 0.25;
  const sign2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.22, 0.08), makeMat('#8f6c47', 0.85));
  sign2.position.set(-0.36, 1.6, 0);
  sign2.rotation.y = -0.5;
  g.add(post, sign1, sign2);
  return g;
}

export function createGravestoneMesh(): THREE.Group {
  const g = new THREE.Group();
  const stone = makeMat('#6e7370', 0.92);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.0, 0.18), stone);
  body.position.y = 0.5;
  body.rotation.z = 0.08;
  body.castShadow = true;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.18, 7), stone);
  top.rotation.x = Math.PI / 2;
  top.position.set(-0.04, 1.0, 0);
  g.add(body, top);
  return g;
}

export function createCampSkeletonMesh(): THREE.Group {
  const g = new THREE.Group();
  const bone = makeMat('#dfd6c1', 0.8);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 6), bone);
  skull.position.set(0, 0.18, 0.28);
  const ribs = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.45), bone);
  ribs.position.set(0, 0.08, -0.1);
  const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 5), makeMat('#5e432a', 0.9));
  spear.rotation.set(0.1, 0.45, Math.PI / 2.2);
  spear.position.set(0.28, 0.12, 0.05);
  g.add(skull, ribs, spear);
  return g;
}

export function createWindmillMesh(): { group: THREE.Group; blades: THREE.Group } {
  const group = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.55, 7.6, 8), makeMat('#c4b49a', 0.92));
  tower.position.y = 3.8;
  tower.castShadow = true;
  tower.receiveShadow = true;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.0, 2.2, 8), makeMat('#734229', 0.86));
  cap.position.y = 8.6;
  cap.castShadow = true;
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 0.25), makeMat('#543822', 0.9));
  door.position.set(0, 0.95, 2.35);
  group.add(tower, cap, door);

  const blades = new THREE.Group();
  blades.position.set(0, 6.7, 2.05);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.4, 8), makeMat('#4a3420', 0.85));
  hub.rotation.x = Math.PI / 2;
  blades.add(hub);
  const armMat = makeMat('#5c4128', 0.88);
  const sailMat = makeMat('#e8dcc4', 0.86);
  for (let i = 0; i < 4; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.z = (i * Math.PI) / 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.6, 0.14), armMat);
    arm.position.y = 2.3;
    const sail = new THREE.Mesh(new THREE.BoxGeometry(1.05, 3.6, 0.05), sailMat);
    sail.position.set(0.58, 2.65, 0.04);
    pivot.add(arm, sail);
    blades.add(pivot);
  }
  group.add(blades);
  return { group, blades };
}

export function createBannerMesh(colorHex = '#8f2e24'): { group: THREE.Group; cloth: THREE.Mesh } {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 6), makeMat('#4f3c28', 0.9));
  pole.position.y = 2.1;
  pole.castShadow = true;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 5), makeMat('#6b5336', 0.88));
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0.45, 3.85, 0);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 0.05), makeMat(colorHex, 0.82, 0.05, colorHex, 0.1));
  cloth.position.set(0.45, 2.9, 0.04);
  cloth.castShadow = true;
  group.add(pole, bar, cloth);
  return { group, cloth };
}



