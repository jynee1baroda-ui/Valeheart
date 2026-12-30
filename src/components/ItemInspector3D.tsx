import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import {
  getUnifiedItemMeta,
  RARITY_HEX,
  RARITY_LABEL,
  RARITY_TEXT_CLASS,
} from '../game/data/itemDatabase';
import { SKILLS } from '../game/data/skills';
import { ItemDefinition, SkillId } from '../game/types';

function createItemModel3D(def: ItemDefinition): THREE.Group {
  const g = new THREE.Group();
  const baseColor = new THREE.Color(def.color || '#b88f54');
  const secColor = new THREE.Color(def.secondaryColor || '#f0cf78');
  const isMetal =
    def.category === 'weapon' ||
    def.category === 'armour' ||
    def.category === 'tool' ||
    def.category === 'jewellery' ||
    def.icon === 'bar' ||
    def.icon === 'coins';
  const isGem = def.icon === 'gem' || def.icon === 'crystal' || def.icon === 'rune';
  const isWood = def.icon === 'logs' || def.icon === 'plank' || def.icon === 'bow' || def.icon === 'rod';

  const primaryMat = new THREE.MeshStandardMaterial({
    color: baseColor,
    metalness: isGem ? 0.15 : isMetal ? 0.85 : isWood ? 0.05 : 0.15,
    roughness: isGem ? 0.12 : isMetal ? 0.22 : isWood ? 0.72 : 0.45,
    emissive: def.rarity === 'relic' ? secColor : baseColor,
    emissiveIntensity: def.rarity === 'relic' ? 0.22 : def.rarity === 'epic' ? 0.12 : 0,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#d9b159',
    metalness: 0.9,
    roughness: 0.2,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: '#6e4926',
    metalness: 0.04,
    roughness: 0.78,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: '#4a311c',
    metalness: 0.05,
    roughness: 0.82,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: secColor,
    metalness: 0.25,
    roughness: 0.2,
    emissive: secColor,
    emissiveIntensity: 0.28,
  });

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  const id = def.id.toLowerCase();

  switch (def.icon) {
    case 'sword': {
      const isScimitar = id.includes('scimitar') || id.includes('dawnbreaker');
      const isGreat = id.includes('cinderblade') || id.includes('greatsword');
      const bladeShape = new THREE.Shape();
      if (isScimitar) {
        bladeShape.moveTo(-0.08, 0);
        bladeShape.quadraticCurveTo(0.24, 0.72, 0.06, 1.48);
        bladeShape.quadraticCurveTo(0.02, 0.75, -0.1, 0);
      } else {
        const w = isGreat ? 0.14 : 0.095;
        const len = isGreat ? 1.62 : 1.32;
        bladeShape.moveTo(-w, 0);
        bladeShape.lineTo(-w * 0.78, len * 0.82);
        bladeShape.lineTo(0, len);
        bladeShape.lineTo(w * 0.78, len * 0.82);
        bladeShape.lineTo(w, 0);
      }
      bladeShape.closePath();
      const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
        depth: 0.036,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.014,
        bevelSegments: 2,
      });
      bladeGeo.center();
      add(bladeGeo, primaryMat, 0, 0.42, 0);
      add(new THREE.BoxGeometry(isGreat ? 0.56 : 0.42, 0.075, 0.11), trimMat, 0, -0.24, 0);
      add(new THREE.CylinderGeometry(0.044, 0.052, 0.36, 12), leatherMat, 0, -0.45, 0);
      add(new THREE.SphereGeometry(0.078, 16, 12), trimMat, 0, -0.66, 0);
      add(new THREE.SphereGeometry(0.045, 12, 10), accentMat, 0, -0.24, 0.06);
      g.rotation.set(0.1, 0.3, -0.42);
      break;
    }
    case 'axe':
    case 'pickaxe': {
      add(new THREE.CylinderGeometry(0.042, 0.055, 1.55, 12), woodMat, 0, 0.02, 0);
      if (def.icon === 'axe') {
        const s = new THREE.Shape();
        s.moveTo(0, 0.25);
        s.quadraticCurveTo(0.45, 0.42, 0.56, 0);
        s.quadraticCurveTo(0.42, -0.35, 0, -0.2);
        s.closePath();
        const head = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015 });
        head.center();
        add(head, primaryMat, 0.24, 0.56, 0);
        if (id.includes('greataxe') || id.includes('ironfang')) {
          add(head, primaryMat, -0.24, 0.56, 0, 0, Math.PI, 0);
        }
      } else {
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(-0.58, 0.42, 0),
          new THREE.Vector3(0, 0.72, 0),
          new THREE.Vector3(0.58, 0.42, 0)
        );
        add(new THREE.TubeGeometry(curve, 18, 0.055, 8, false), primaryMat, 0, 0.12, 0);
      }
      add(new THREE.CylinderGeometry(0.078, 0.078, 0.18, 12), trimMat, 0, 0.62, 0);
      g.rotation.set(0.08, 0.25, -0.32);
      break;
    }
    case 'bow': {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.18, -0.82, 0),
        new THREE.Vector3(0.52, 0, 0),
        new THREE.Vector3(-0.18, 0.82, 0)
      );
      add(new THREE.TubeGeometry(curve, 24, 0.045, 10, false), primaryMat, 0, 0, 0);
      add(new THREE.CylinderGeometry(0.008, 0.008, 1.62, 6), new THREE.MeshStandardMaterial({ color: '#ede2cb', roughness: 0.7 }), -0.18, 0, 0);
      add(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 12), leatherMat, 0.17, 0, 0);
      add(new THREE.CylinderGeometry(0.018, 0.018, 1.1, 8), woodMat, 0.24, 0.05, 0, 0, 0, Math.PI / 2);
      add(new THREE.ConeGeometry(0.045, 0.14, 4), trimMat, 0.8, 0.05, 0, 0, 0, -Math.PI / 2);
      break;
    }
    case 'staff': {
      add(new THREE.CylinderGeometry(0.036, 0.046, 1.65, 12), woodMat, 0, -0.08, 0);
      add(new THREE.TorusGeometry(0.16, 0.025, 10, 24), trimMat, 0, 0.82, 0);
      add(new THREE.SphereGeometry(0.14, 24, 18), accentMat, 0, 0.84, 0);
      add(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 12), trimMat, 0, 0.62, 0);
      g.rotation.set(0.08, 0.2, -0.22);
      break;
    }
    case 'shield': {
      if (id.includes('wooden')) {
        add(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 24), primaryMat, 0, 0, 0, Math.PI / 2, 0, 0);
        add(new THREE.TorusGeometry(0.61, 0.04, 10, 28), trimMat, 0, 0, 0);
        add(new THREE.SphereGeometry(0.16, 16, 12), trimMat, 0, 0, 0.05);
      } else {
        const s = new THREE.Shape();
        s.moveTo(0, 0.72);
        s.lineTo(0.56, 0.48);
        s.lineTo(0.52, -0.08);
        s.quadraticCurveTo(0.32, -0.58, 0, -0.78);
        s.quadraticCurveTo(-0.32, -0.58, -0.52, -0.08);
        s.lineTo(-0.56, 0.48);
        s.closePath();
        const geo = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025 });
        geo.center();
        add(geo, primaryMat, 0, 0, 0);
        add(new THREE.BoxGeometry(0.1, 0.85, 0.14), trimMat, 0, 0.04, 0.04);
        add(new THREE.BoxGeometry(0.52, 0.1, 0.14), trimMat, 0, 0.14, 0.04);
      }
      break;
    }
    case 'helm':
    case 'crown': {
      if (id.includes('crown') || def.icon === 'crown') {
        add(new THREE.TorusGeometry(0.42, 0.075, 12, 32), primaryMat, 0, -0.08, 0, Math.PI / 2, 0, 0);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          add(new THREE.ConeGeometry(0.08, 0.28, 6), primaryMat, Math.cos(a) * 0.4, 0.12, Math.sin(a) * 0.4);
          add(new THREE.SphereGeometry(0.045, 10, 8), accentMat, Math.cos(a) * 0.42, -0.04, Math.sin(a) * 0.42);
        }
      } else {
        add(new THREE.SphereGeometry(0.46, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), primaryMat, 0, 0.06, 0);
        add(new THREE.CylinderGeometry(0.45, 0.48, 0.34, 24, 1, true), primaryMat, 0, -0.1, 0);
        add(new THREE.BoxGeometry(0.48, 0.06, 0.08), new THREE.MeshStandardMaterial({ color: '#14100c', roughness: 0.9 }), 0, -0.02, 0.44);
        add(new THREE.BoxGeometry(0.07, 0.38, 0.08), trimMat, 0, 0.12, 0.46);
      }
      break;
    }
    case 'body':
    case 'armour': {
      add(new THREE.CylinderGeometry(0.44, 0.36, 0.85, 16), primaryMat, 0, 0, 0);
      add(new THREE.SphereGeometry(0.24, 16, 12), primaryMat, -0.46, 0.28, 0);
      add(new THREE.SphereGeometry(0.24, 16, 12), primaryMat, 0.46, 0.28, 0);
      add(new THREE.TorusGeometry(0.41, 0.045, 10, 24), trimMat, 0, -0.4, 0, Math.PI / 2, 0, 0);
      add(new THREE.BoxGeometry(0.1, 0.72, 0.12), trimMat, 0, 0.04, 0.38);
      break;
    }
    case 'potion': {
      const pts = [
        new THREE.Vector2(0.01, -0.58),
        new THREE.Vector2(0.38, -0.52),
        new THREE.Vector2(0.48, -0.18),
        new THREE.Vector2(0.36, 0.12),
        new THREE.Vector2(0.16, 0.28),
        new THREE.Vector2(0.16, 0.56),
        new THREE.Vector2(0.21, 0.62),
      ];
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: '#e8f6ff',
        roughness: 0.08,
        metalness: 0.0,
        transparent: true,
        opacity: 0.4,
        ior: 1.5,
        clearcoat: 1.0,
        depthWrite: false,
      });
      if (id !== 'vial') {
        add(new THREE.SphereGeometry(0.36, 20, 16), accentMat, 0, -0.22, 0);
      }
      const bottle = add(new THREE.LatheGeometry(pts, 28), glassMat, 0, 0, 0);
      bottle.renderOrder = 2;
      add(new THREE.CylinderGeometry(0.12, 0.1, 0.22, 16), woodMat, 0, 0.66, 0);
      add(new THREE.TorusGeometry(0.17, 0.025, 8, 20), trimMat, 0, 0.3, 0, Math.PI / 2, 0, 0);
      break;
    }
    case 'gem':
    case 'crystal':
    case 'rune': {
      if (def.icon === 'rune') {
        add(new THREE.CylinderGeometry(0.48, 0.52, 0.18, 7), new THREE.MeshStandardMaterial({ color: '#6b655d', roughness: 0.85, metalness: 0.08 }), 0, 0, 0, Math.PI / 2, 0, 0);
        add(new THREE.OctahedronGeometry(0.22, 0), accentMat, 0, 0, 0.1);
      } else {
        add(new THREE.OctahedronGeometry(0.55, 0), primaryMat, 0, 0, 0);
        add(new THREE.TorusGeometry(0.68, 0.02, 8, 32), trimMat, 0, 0, 0, 0.6, 0.4, 0);
      }
      break;
    }
    case 'ring': {
      add(new THREE.TorusGeometry(0.45, 0.11, 18, 36), trimMat, 0, -0.06, 0);
      add(new THREE.OctahedronGeometry(0.24, 0), accentMat, 0, 0.46, 0);
      break;
    }
    case 'amulet': {
      add(new THREE.TorusGeometry(0.42, 0.028, 10, 32), trimMat, 0, 0.24, 0, 0.35, 0, 0);
      add(new THREE.OctahedronGeometry(0.32, 0), accentMat, 0, -0.26, 0.06);
      break;
    }
    case 'ore': {
      add(new THREE.IcosahedronGeometry(0.52, 1), new THREE.MeshStandardMaterial({ color: '#5b5650', roughness: 0.92, metalness: 0.05 }), 0, -0.04, 0);
      add(new THREE.OctahedronGeometry(0.22, 0), primaryMat, 0.28, 0.22, 0.28);
      add(new THREE.OctahedronGeometry(0.18, 0), primaryMat, -0.26, 0.14, 0.32);
      add(new THREE.OctahedronGeometry(0.16, 0), accentMat, 0.05, -0.18, 0.42);
      break;
    }
    case 'bar': {
      const s = new THREE.Shape();
      s.moveTo(-0.56, -0.22);
      s.lineTo(0.56, -0.22);
      s.lineTo(0.4, 0.22);
      s.lineTo(-0.4, 0.22);
      s.closePath();
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03 });
      geo.center();
      add(geo, primaryMat, 0, 0, 0);
      break;
    }
    case 'chest': {
      add(new THREE.BoxGeometry(0.95, 0.52, 0.62), primaryMat, 0, -0.16, 0);
      add(new THREE.CylinderGeometry(0.31, 0.31, 0.95, 16, 1, false, 0, Math.PI), primaryMat, 0, 0.1, 0, 0, 0, Math.PI / 2);
      add(new THREE.BoxGeometry(0.12, 0.56, 0.66), trimMat, -0.3, -0.14, 0);
      add(new THREE.BoxGeometry(0.12, 0.56, 0.66), trimMat, 0.3, -0.14, 0);
      add(new THREE.BoxGeometry(0.2, 0.22, 0.1), trimMat, 0, 0.04, 0.33);
      break;
    }
    case 'coins': {
      for (let i = 0; i < 6; i++) {
        add(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 20), trimMat, -0.2, -0.34 + i * 0.072, 0.08);
      }
      for (let i = 0; i < 4; i++) {
        add(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 20), trimMat, 0.22, -0.34 + i * 0.072, -0.06);
      }
      break;
    }
    case 'lantern': {
      add(new THREE.CylinderGeometry(0.28, 0.34, 0.14, 12), trimMat, 0, -0.45, 0);
      add(new THREE.CylinderGeometry(0.24, 0.26, 0.58, 12), accentMat, 0, -0.08, 0);
      add(new THREE.ConeGeometry(0.36, 0.24, 12), trimMat, 0, 0.32, 0);
      add(new THREE.TorusGeometry(0.16, 0.025, 8, 20, Math.PI), trimMat, 0, 0.44, 0);
      break;
    }
    default: {
      add(new THREE.DodecahedronGeometry(0.46, 0), primaryMat, 0, 0, 0);
      add(new THREE.TorusGeometry(0.6, 0.032, 10, 28), trimMat, 0, 0, 0, 0.5, 0.3, 0);
      add(new THREE.OctahedronGeometry(0.2, 0), accentMat, 0, 0.52, 0);
      break;
    }
  }

  // Grounding offset so item sits neatly centered above pedestal
  const box = new THREE.Box3().setFromObject(g);
  const center = new THREE.Vector3();
  box.getCenter(center);
  g.position.sub(center);
  const wrapper = new THREE.Group();
  wrapper.add(g);
  return wrapper;
}

export const ItemInspector3D: React.FC<{
  itemId: string;
  onClose: () => void;
}> = ({ itemId, onClose }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRef = useRef(true);
  autoRef.current = autoRotate;

  const meta = getUnifiedItemMeta(itemId);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !meta) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(120, container.clientWidth);
    const height = Math.max(120, container.clientHeight);
    const renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, alpha: true });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(1.9, 1.35, 3.1);
    cameraRef.current = camera;

    const hemi = new THREE.HemisphereLight('#d6e8ff', '#5c4632', 0.85);
    scene.add(hemi);
    const key = new THREE.DirectionalLight('#fff2d6', 2.4);
    key.position.set(3.5, 4.5, 3);
    scene.add(key);
    const rim = new THREE.DirectionalLight(RARITY_HEX[meta.def.rarity], 1.4);
    rim.position.set(-3, 2, -2.5);
    scene.add(rim);

    // Ornate wooden/brass pedestal
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.12, 0.18, 32),
      new THREE.MeshStandardMaterial({ color: '#2b2117', roughness: 0.72, metalness: 0.18 })
    );
    pedestal.position.y = -1.08;
    scene.add(pedestal);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.96, 0.025, 10, 48),
      new THREE.MeshStandardMaterial({ color: RARITY_HEX[meta.def.rarity], metalness: 0.85, roughness: 0.25 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.99;
    scene.add(ring);

    const model = createItemModel3D(meta.def);
    scene.add(model);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.6;
    controls.maxDistance = 6.2;
    controls.enablePan = false;
    controls.autoRotate = !isSoftwareGl && autoRef.current;
    controls.autoRotateSpeed = 1.8;
    controlsRef.current = controls;

    let frameId = 0;
    let alive = true;
    const clock = new THREE.Clock();

    const tick = () => {
      if (!alive) return;
      const dt = Math.min(0.05, clock.getDelta());
      controls.autoRotate = !isSoftwareGl && autoRef.current;
      model.position.y = Math.sin(clock.elapsedTime * 1.4) * 0.05;
      if (isSoftwareGl && autoRef.current) {
        model.rotation.y += dt * 0.6;
      }
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        frameId = window.setTimeout(tick, 90);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };
    tick();

    const onResize = () => {
      if (!container) return;
      const nw = Math.max(120, container.clientWidth);
      const nh = Math.max(120, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      alive = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
      scene.environment?.dispose();
      renderer.dispose();
    };
  }, [itemId]);

  if (!meta) return null;
  const { def } = meta;
  const rHex = RARITY_HEX[def.rarity];

  const handleZoom = (factor: number) => {
    const cam = cameraRef.current;
    if (!cam) return;
    const next = cam.position.clone().multiplyScalar(factor);
    const len = Math.max(1.6, Math.min(6.2, next.length()));
    cam.position.copy(next.normalize().multiplyScalar(len));
  };

  const handleReset = () => {
    const cam = cameraRef.current;
    const ctr = controlsRef.current;
    if (cam && ctr) {
      cam.position.set(1.9, 1.35, 3.1);
      ctr.target.set(0, 0, 0);
      ctr.update();
    }
  };

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/75 p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="rpg-panel rounded-lg w-full max-w-2xl overflow-hidden flex flex-col sm:flex-row"
        style={{ borderColor: `${rHex}aa` }}
      >
        {/* 3D Viewport */}
        <div className="relative flex-1 min-h-[290px] sm:min-h-[340px] bg-[radial-gradient(circle_at_50%_40%,#2a2016_0%,#110d09_78%)]">
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
            <button
              onClick={() => setAutoRotate((a) => !a)}
              className="rpg-btn p-1.5 rounded text-[#e5d2a4]"
              title={autoRotate ? 'Pause rotation' : 'Resume rotation'}
            >
              {autoRotate ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <button onClick={() => handleZoom(0.84)} className="rpg-btn p-1.5 rounded" title="Zoom in">
              <ZoomIn size={13} />
            </button>
            <button onClick={() => handleZoom(1.18)} className="rpg-btn p-1.5 rounded" title="Zoom out">
              <ZoomOut size={13} />
            </button>
            <button onClick={handleReset} className="rpg-btn p-1.5 rounded" title="Reset view">
              <RotateCcw size={13} />
            </button>
          </div>
          <div className="absolute top-3 left-3 text-[10px] text-[#a89b87]">Drag to rotate · Scroll to zoom</div>
        </div>

        {/* Item Details Sidebar */}
        <div className="w-full sm:w-[248px] p-4 border-t sm:border-t-0 sm:border-l border-[#c4a058]/25 flex flex-col justify-between gap-3 bg-[#15100b]">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className={`font-display text-base font-bold leading-snug ${RARITY_TEXT_CLASS[def.rarity]}`}>
                  {def.name}
                </h3>
                <div className="text-[11px] text-[#a89b87]">
                  <span style={{ color: rHex }}>{RARITY_LABEL[def.rarity]}</span> · iLv {meta.itemLevel}
                </div>
              </div>
              <button onClick={onClose} className="text-[#a89b87] hover:text-[#f7ebd2] p-0.5">
                <X size={16} />
              </button>
            </div>
            <p className="text-xs italic text-[#dfd4be] leading-relaxed">{def.description}</p>
            {def.stats && (
              <div className="rpg-panel-inset rounded p-2.5 grid grid-cols-2 gap-1 font-mono text-[10.5px] tabular-nums">
                {Object.entries(def.stats)
                  .filter(([k]) => k !== 'twoHanded')
                  .map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-1">
                      <span className="text-[#9e927f] capitalize truncate">
                        {k.replace('Attack', 'Atk').replace('Strength', 'Str').replace('Damage', 'Dmg').replace('attackSpeed', 'Spd')}
                      </span>
                      <span className="text-[#f7ebd2]">{typeof v === 'number' ? (k === 'attackSpeed' ? `${v}s` : `+${v}`) : ''}</span>
                    </div>
                  ))}
              </div>
            )}
            {def.requirements && (
              <div className="text-[10.5px] text-[#c9b896] space-y-0.5">
                {Object.entries(def.requirements).map(([sk, req]) => (
                  <div key={sk}>Requires {SKILLS[sk as SkillId]?.name ?? sk} Lv {req}</div>
                ))}
              </div>
            )}
            {meta.usedInRecipes.length > 0 && (
              <div className="text-[10.5px] text-[#b8aa93]">
                Used in: <span className="text-[#ece0c6]">{meta.usedInRecipes.slice(0, 3).map((r) => r.name).join(', ')}</span>
              </div>
            )}
          </div>
          <div className="pt-2 border-t border-[#c4a058]/20 flex items-center justify-between text-xs font-mono">
            <span className="text-[#f5d26a]">{def.value.toLocaleString()} gp</span>
            <button onClick={onClose} className="rpg-btn px-3 py-1 rounded text-xs font-sans">Close</button>
          </div>
        </div>
      </div>
    </div>
  );
};
