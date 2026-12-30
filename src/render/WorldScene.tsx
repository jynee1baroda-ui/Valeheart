import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GameEngine } from '../game/gameEngine';
import { gameAudio } from '../game/audio';
import {
  BUILDINGS,
  DECOR_TREES,
  groundHeightAt,
  isNearBuilding,
  isNearFountain,
  isNearPlaza,
  isNearBridge,
  isNearRiver,
  isNearRoad,
  isNearWorldObject,
  regionAtPosition,
  REGIONS,
  RIVERS,
  ROADS,
  WORLD_OBJECTS,
} from '../game/data/worldData';
import { ENEMIES, NPCS } from '../game/data/npcsAndEnemies';
import { ITEMS } from '../game/data/items';
import { PETS } from '../game/data/collections';
import { ContextMenuState, EngineSnapshot, HoverInfo } from '../game/types';
import {
  CharacterRig,
  createBannerMesh,
  createBoulderMesh,
  createBuildingMesh,
  createCampSkeletonMesh,
  createCharacterRig,
  createCrateStackMesh,
  createCritterMesh,
  createEnemyModel,
  createEstateUpgradeProp,
  createFallenLogMesh,
  createFenceSegmentMesh,
  createFountainMesh,
  createGravestoneMesh,
  createGroundLootVisual,
  createLamppostMesh,
  createMushroomClusterMesh,
  createNpcModel,
  createPetModel,
  createSignpostMesh,
  createStumpMesh,
  createWindmillMesh,
  createWoodenCartMesh,
  createWorldEventMesh,
  createWorldObjectMesh,
  RARITY_COLOR_HEX,
  updateRigAppearance,
} from './models';
import {
  createAwningStripeTexture,
  createBarkTexture,
  createBoardwalkTexture,
  createCobbleBumpTexture,
  createCobbleTexture,
  createFlagstoneTexture,
  createGrassBumpTexture,
  createGrassTexture,
  createRoadEdgeAlphaTexture,
  createRoadTexture,
  createRoofShingleTexture,
  createSandTexture,
  createShadowBlobTexture,
  createSnowTexture,
  createStoneWallTexture,
  createTrailTexture,
  createWaterTexture,
  createWoodTexture,
} from './textures';

interface WorldSceneProps {
  engine: GameEngine;
  snapshot: EngineSnapshot;
  isTitleScreen: boolean;
  controlsBlocked?: boolean;
  onHover: (info: HoverInfo | null) => void;
  onContextMenu: (menu: ContextMenuState | null) => void;
}

interface ProjectedLabel {
  id: string;
  x: number;
  y: number;
  text: string;
  kind:
    | 'hit'
    | 'miss'
    | 'crit'
    | 'poison'
    | 'heal'
    | 'xp'
    | 'loot'
    | 'level'
    | 'quest_avail'
    | 'quest_done'
    | 'enemy_hp'
    | 'npc_name'
    | 'obj_label'
    | 'ground_loot';
  hpRatio?: number;
  opacity?: number;
  isBoss?: boolean;
  entityId?: string;
  color?: string;
  qty?: number;
}

const _vec3 = new THREE.Vector3();
const _targetColor = new THREE.Color();
const _nightColor = new THREE.Color('#090d1a');
const _duskColor = new THREE.Color('#7a4138');
const _sunsetColor = new THREE.Color('#d97a3e');
const _dawnColor = new THREE.Color('#d4916a');
const _moonColor = new THREE.Color('#7f9fd9');
const _caveColor = new THREE.Color('#13111c');
const _lightCol = new THREE.Color();

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.7)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const WorldScene: React.FC<WorldSceneProps> = ({
  engine,
  isTitleScreen,
  controlsBlocked = false,
  onHover,
  onContextMenu,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef(isTitleScreen);
  titleRef.current = isTitleScreen;
  const blockedRef = useRef(controlsBlocked);
  blockedRef.current = controlsBlocked;
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [webglError, setWebglError] = useState<string | null>(null);
  const onHoverRef = useRef(onHover);
  onHoverRef.current = onHover;
  const onContextRef = useRef(onContextMenu);
  onContextRef.current = onContextMenu;
  const clearKeysRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (controlsBlocked) {
      clearKeysRef.current();
    }
  }, [controlsBlocked]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL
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

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#b7c9d4');
    scene.fog = new THREE.FogExp2('#b7c9d4', 0.0068);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      48,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.2,
      440
    );

    // Three-point warm/cool lighting rig
    const hemi = new THREE.HemisphereLight('#c4dcf5', '#5a4e3c', 0.9);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fff0cc', 1.9);
    sun.position.set(24, 38, 22);
    if (!isSoftwareGl) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.near = 2;
      sun.shadow.camera.far = 140;
      const d = 44;
      sun.shadow.camera.left = -d;
      sun.shadow.camera.right = d;
      sun.shadow.camera.top = d;
      sun.shadow.camera.bottom = -d;
      sun.shadow.bias = -0.0005;
      sun.shadow.normalBias = 0.02;
    }
    scene.add(sun);
    scene.add(sun.target);

    const rim = new THREE.DirectionalLight('#9bc4eb', 0.5);
    rim.position.set(-28, 16, -24);
    scene.add(rim);

    // Fixed-budget dynamic warm PointLight pool (1 player carried light + 6 nearest world lights)
    const playerLight = new THREE.PointLight('#ffaa44', 0, 14, 1.35);
    playerLight.position.set(0, 2.2, 0);
    scene.add(playerLight);

    const WORLD_POOL_COUNT = 6;
    const worldLightPool: THREE.PointLight[] = [];
    for (let i = 0; i < WORLD_POOL_COUNT; i++) {
      const pl = new THREE.PointLight('#ffaa55', 0, 16, 1.4);
      pl.position.set(0, -100, 0);
      scene.add(pl);
      worldLightPool.push(pl);
    }

    // Dynamic Sky Dome with twinkling stars, moon disc, and warm horizon glow
    const skyUniforms = {
      uTopColor: { value: new THREE.Color(REGIONS.oakhaven.skyTop) },
      uHorizonColor: { value: new THREE.Color(REGIONS.oakhaven.skyHorizon) },
      uSunDir: { value: new THREE.Vector3(0.45, 0.58, 0.42).normalize() },
      uMoonDir: { value: new THREE.Vector3(-0.45, 0.52, -0.45).normalize() },
      uNightFactor: { value: 0.0 },
      uTime: { value: 0.0 },
    };
    const skyGeo = new THREE.SphereGeometry(280, 24, 14);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = position;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uMoonDir;
        uniform float uNightFactor;
        uniform float uTime;
        varying vec3 vWorldPos;
        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y * 1.15 + 0.08, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.65));
          float sunDot = max(dot(dir, uSunDir), 0.0);
          col += vec3(1.0, 0.90, 0.68) * pow(sunDot, 22.0) * 0.48 * (1.0 - uNightFactor * 0.9);
          // Moon disc & soft halo at night
          float moonDot = max(dot(dir, uMoonDir), 0.0);
          col += vec3(0.65, 0.78, 1.0) * pow(moonDot, 40.0) * 0.55 * uNightFactor;
          col += vec3(0.92, 0.95, 1.0) * smoothstep(0.9965, 0.9982, moonDot) * uNightFactor;
          // Twinkling procedural starfield above the horizon
          if (dir.y > 0.05 && uNightFactor > 0.12) {
            vec2 grid = floor(dir.xz / (dir.y + 0.25) * 42.0);
            float n = hash(grid);
            if (n > 0.986) {
              float tw = 0.55 + 0.45 * sin(uTime * 2.8 + n * 180.0);
              float fade = smoothstep(0.05, 0.3, dir.y);
              col += vec3(0.88, 0.92, 1.0) * tw * fade * uNightFactor * 0.95;
            }
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // Drifting low-poly clouds (overworld)
    const cloudGroup = new THREE.Group();
    const cloudMat = new THREE.MeshBasicMaterial({
      color: '#f5f2e9',
      transparent: true,
      opacity: 0.72,
      fog: true,
    });
    const cloudGeo = new THREE.SphereGeometry(1, 12, 8);
    const clouds: { mesh: THREE.Group; speed: number; baseX: number }[] = [];
    const cloudRand = seededRand(771);
    for (let i = 0; i < 18; i++) {
      const cg = new THREE.Group();
      const puffs = 3 + Math.floor(cloudRand() * 3);
      for (let p = 0; p < puffs; p++) {
        const puff = new THREE.Mesh(cloudGeo, cloudMat);
        puff.scale.set(5 + cloudRand() * 5, 2 + cloudRand() * 1.6, 4 + cloudRand() * 4);
        puff.position.set((p - puffs / 2) * 5.2, cloudRand() * 1.2, (cloudRand() - 0.5) * 3.5);
        cg.add(puff);
      }
      const bx = -135 + cloudRand() * 270;
      cg.position.set(bx, 48 + cloudRand() * 18, -165 + cloudRand() * 275);
      cloudGroup.add(cg);
      clouds.push({ mesh: cg, speed: 1.4 + cloudRand() * 2.2, baseX: bx });
    }
    scene.add(cloudGroup);

    // Procedural PBR Textures
    const grassTex = createGrassTexture(renderer);
    const grassBumpTex = createGrassBumpTexture(renderer);
    const cobbleTex = createCobbleTexture(renderer);
    const cobbleBumpTex = createCobbleBumpTexture(renderer);
    const roadTex = createRoadTexture(renderer);
    const roadEdgeAlphaTex = createRoadEdgeAlphaTexture(renderer);
    const awningRedTex = createAwningStripeTexture(renderer, '#ad3d31', '#f3e8cf');
    const awningBlueTex = createAwningStripeTexture(renderer, '#2e5d8c', '#f3e8cf');
    const awningGoldTex = createAwningStripeTexture(renderer, '#b88229', '#f6edd4');
    const trailTex = createTrailTexture(renderer);
    const boardwalkTex = createBoardwalkTexture(renderer);
    const flagstoneTex = createFlagstoneTexture(renderer);
    const sandTex = createSandTexture(renderer);
    const snowTex = createSnowTexture(renderer);
    const woodTex = createWoodTexture(renderer);
    const stoneTex = createStoneWallTexture(renderer);
    const shingleTex = createRoofShingleTexture(renderer);
    const barkTex = createBarkTexture(renderer);
    const waterTex = createWaterTexture(renderer);
    const shadowTex = createShadowBlobTexture();
    const particleTex = createSoftParticleTexture();

    // Base overworld terrain plane: x in [-148..152], z in [-179..131] (high-res rolling hills)
    const terrainGeo = new THREE.PlaneGeometry(300, 310, 96, 98);
    terrainGeo.rotateX(-Math.PI / 2);
    const tPos = terrainGeo.attributes.position;
    const tColors = new Float32Array(tPos.count * 3);
    const col = new THREE.Color();
    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i) + 2;
      const z = tPos.getZ(i) - 24;
      tPos.setX(i, x);
      tPos.setZ(i, z);
      tPos.setY(i, groundHeightAt(x, z));

      const rid = regionAtPosition(x, z);
      if (rid === 'amber_steppes') col.set('#b0944f');
      else if (rid === 'starfall_glade') col.set('#355754');
      else if (rid === 'golden_dunes') col.set('#d1ae68');
      else if (rid === 'frostpeak') col.set('#cfe2ed');
      else if (rid === 'cinderpeak') col.set('#4c332b');
      else if (rid === 'sunken_fen') col.set('#3e5241');
      else if (rid === 'whispering_woods') col.set('#3b5f33');
      else if (rid === 'highcrag') col.set('#7a7368');
      else if (rid === 'sunspire') col.set('#bfa773');
      else col.set('#5a8244');

      // Subtle height variation tint
      const hTint = 0.92 + Math.min(0.18, Math.max(-0.08, tPos.getY(i) * 0.025));
      col.multiplyScalar(hTint);
      tColors[i * 3] = col.r;
      tColors[i * 3 + 1] = col.g;
      tColors[i * 3 + 2] = col.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(tColors, 3));
    terrainGeo.computeVertexNormals();
    const groundMesh = new THREE.Mesh(
      terrainGeo,
      new THREE.MeshStandardMaterial({
        map: grassTex,
        bumpMap: grassBumpTex,
        bumpScale: 0.14,
        vertexColors: true,
        roughness: 0.96,
        metalness: 0.0,
      })
    );
    groundMesh.receiveShadow = true;
    groundMesh.userData = { entityKind: 'ground' };
    scene.add(groundMesh);

    // Biome-specific terrain-conforming textured overlays (rippled desert sand & alpine snow)
    const addBiomeOverlay = (
      cx: number,
      cz: number,
      w: number,
      d: number,
      tex: THREE.CanvasTexture,
      opacity: number
    ) => {
      const og = new THREE.PlaneGeometry(w, d, 18, 18);
      og.rotateX(-Math.PI / 2);
      const op = og.attributes.position;
      for (let i = 0; i < op.count; i++) {
        const wx = op.getX(i) + cx;
        const wz = op.getZ(i) + cz;
        op.setX(i, wx);
        op.setZ(i, wz);
        op.setY(i, groundHeightAt(wx, wz) + 0.03);
      }
      og.computeVertexNormals();
      const om = new THREE.Mesh(
        og,
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.96,
          metalness: 0,
          transparent: true,
          opacity,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      );
      om.receiveShadow = true;
      om.userData = { entityKind: 'ground' };
      scene.add(om);
    };
    addBiomeOverlay(120, 40, 56, 108, sandTex, 0.55);
    addBiomeOverlay(-73, -121, 102, 68, snowTex, 0.58);

    // Distant faceted mountain horizon ring encircling the overworld
    const peakGeo = new THREE.ConeGeometry(28, 42, 5);
    const peakMat = new THREE.MeshStandardMaterial({ color: '#6b737a', roughness: 0.96, flatShading: true });
    const peakInst = new THREE.InstancedMesh(peakGeo, peakMat, 28);
    const dummy = new THREE.Object3D();
    const pCol = new THREE.Color();
    const mRand = seededRand(404);
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2;
      const rx = Math.cos(ang) * (162 + mRand() * 14);
      const rz = -24 + Math.sin(ang) * (168 + mRand() * 14);
      const hScale = 0.75 + mRand() * 1.15;
      dummy.position.set(rx + 2, 16 * hScale - 2, rz);
      dummy.scale.set(0.9 + mRand() * 0.6, hScale, 0.9 + mRand() * 0.6);
      dummy.rotation.y = mRand() * Math.PI;
      dummy.updateMatrix();
      peakInst.setMatrixAt(i, dummy.matrix);
      if (rz < -90 && rx > 10) pCol.set('#9ec0d4'); // Frostpeak range
      else if (rz < -90) pCol.set('#4c3d38'); // Cinderpeak volcanic ridge
      else if (rx > 80) pCol.set('#ab9468'); // Desert mesas
      else pCol.set('#5a675c');
      peakInst.setColorAt(i, pCol);
    }
    peakInst.computeBoundingSphere();
    if (peakInst.instanceColor) peakInst.instanceColor.needsUpdate = true;
    scene.add(peakInst);

    // Dungeon floor pads + rune sigil rings (far east isolated coordinates)
    const addDungeonPad = (x: number, z: number, size: number, floorColor: string, sigilColor: string) => {
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(size, size),
        new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.9 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(x, 0.02, z);
      floor.receiveShadow = true;
      floor.userData = { entityKind: 'ground' };
      scene.add(floor);

      const sigilOuter = new THREE.Mesh(
        new THREE.RingGeometry(10.5, 11.4, 40),
        new THREE.MeshBasicMaterial({ color: sigilColor, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
      );
      sigilOuter.rotation.x = -Math.PI / 2;
      sigilOuter.position.set(x, 0.08, z);
      scene.add(sigilOuter);

      const sigilInner = new THREE.Mesh(
        new THREE.RingGeometry(5.6, 6.2, 6),
        new THREE.MeshBasicMaterial({ color: sigilColor, side: THREE.DoubleSide, transparent: true, opacity: 0.42 })
      );
      sigilInner.rotation.x = -Math.PI / 2;
      sigilInner.position.set(x, 0.09, z);
      scene.add(sigilInner);
      return { floor, sigilOuter, sigilInner };
    };

    const vaultPad = addDungeonPad(200, 0, 66, '#332d3b', '#9c5ce8');
    const citadelPad = addDungeonPad(200, -110, 60, '#3d2520', '#ff5a26');
    const frostPad = addDungeonPad(332, 0, 64, '#233344', '#6ed8ff');
    const zigguratPad = addDungeonPad(332, -110, 64, '#3a3121', '#f5c445');
    const dungeonSigils = [vaultPad.sigilInner, citadelPad.sigilInner, frostPad.sigilInner, zigguratPad.sigilInner];

    // Glowing Lava Pools in Cinderpeak & Ashborn Citadel
    const lavaMat = new THREE.MeshStandardMaterial({
      color: '#ff5d1a',
      emissive: '#ff3b00',
      emissiveIntensity: 1.5,
      roughness: 0.25,
    });
    const lavaCoords: [number, number, number][] = [
      [-16, -78, 5.5],
      [14, -84, 4.6],
      [2, -104, 6.2],
      [182, -118, 6.5],
      [218, -118, 6.5],
      [200, -132, 7.2],
    ];
    for (const [lx, lz, lr] of lavaCoords) {
      const ly = lz < -90 && lx > 152 ? 0.05 : groundHeightAt(lx, lz) + 0.06;
      const pool = new THREE.Mesh(new THREE.CircleGeometry(lr, 18), lavaMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(lx, ly, lz);
      scene.add(pool);
    }

    // Oakhaven central cobblestone square
    const plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshStandardMaterial({
        map: cobbleTex,
        bumpMap: cobbleBumpTex,
        bumpScale: 0.16,
        roughness: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(0, 0.055, 1.5);
    plaza.receiveShadow = true;
    plaza.userData = { entityKind: 'ground' };
    scene.add(plaza);

    // Seamless terrain-conforming CatmullRomCurve3 crowned road ribbons with feathered shoulders
    const roadGroup = new THREE.Group();
    const roadHubKeys = new Set<string>();
    const roadGeos: THREE.BufferGeometry[] = [];
    const roadMatCache = new Map<string, THREE.MeshStandardMaterial>();
    const getPathTex = (style?: string) =>
      style === 'cobble'
        ? cobbleTex
        : style === 'boardwalk'
        ? boardwalkTex
        : style === 'stone'
        ? flagstoneTex
        : style === 'trail'
        ? trailTex
        : style === 'mountain'
        ? flagstoneTex
        : roadTex;
    const isFeatheredPath = (style?: string) =>
      style !== 'cobble' && style !== 'boardwalk';
    const getPathMat = (color: string, style?: string, forHub = false) => {
      const key = `${style ?? 'dirt'}_${color}_${forHub ? 'hub' : 'rib'}`;
      const existing = roadMatCache.get(key);
      if (existing) return existing;
      const feathered = isFeatheredPath(style) && !forHub;
      const mat = new THREE.MeshStandardMaterial({
        map: getPathTex(style),
        bumpMap: style === 'cobble' ? cobbleBumpTex : undefined,
        bumpScale: style === 'cobble' ? 0.12 : 0,
        alphaMap: feathered ? roadEdgeAlphaTex : undefined,
        transparent: feathered,
        depthWrite: !feathered,
        color,
        roughness: style === 'boardwalk' ? 0.88 : style === 'stone' ? 0.86 : 0.94,
        polygonOffset: true,
        polygonOffsetFactor: forHub ? -1 : style === 'cobble' ? -3 : -2,
        polygonOffsetUnits: forHub ? -1 : style === 'cobble' ? -3 : -2,
      });
      roadMatCache.set(key, mat);
      return mat;
    };

    const addRoadHub = (hx: number, hz: number, width: number, hexColor: string, style?: string) => {
      const key = `${style ?? 'dirt'}_${Math.round(hx)}_${Math.round(hz)}`;
      if (roadHubKeys.has(key)) return;
      roadHubKeys.add(key);
      const radius = width * (isFeatheredPath(style) ? 0.42 : 0.5);
      const hubGeo = new THREE.CircleGeometry(radius, 20);
      hubGeo.rotateX(-Math.PI / 2);
      roadGeos.push(hubGeo);
      const hub = new THREE.Mesh(hubGeo, getPathMat(hexColor, style, true));
      hub.position.set(hx, groundHeightAt(hx, hz) + (style === 'cobble' ? 0.068 : 0.056), hz);
      hub.receiveShadow = true;
      hub.userData = { entityKind: 'ground' };
      roadGroup.add(hub);
    };

    const railMat = new THREE.MeshStandardMaterial({ map: woodTex, color: '#6e5034', roughness: 0.9 });
    const railPostGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.65, 6);
    const railPostMatrices: THREE.Matrix4[] = [];

    for (const road of ROADS) {
      if (road.points.length < 2) continue;
      const rMat = getPathMat(road.color, road.style, false);
      const isBoardwalk = road.style === 'boardwalk';
      // Feathered ribbons get slightly wider geometry so the playable opaque center matches road.width
      const halfW = road.width * (isFeatheredPath(road.style) ? 0.64 : 0.52);
      const ctrlPts = road.points.map(([px, pz]) => new THREE.Vector3(px, 0, pz));
      const curve = new THREE.CatmullRomCurve3(ctrlPts, false, 'centripetal', 0.45);
      const curveLen = curve.getLength();
      if (curveLen < 0.1) continue;
      const segs = Math.max(8, Math.ceil(curveLen / 1.4));
      const crownH = road.style === 'cobble' ? 0.095 : isBoardwalk ? 0.11 : 0.082;
      const edgeH = isBoardwalk ? 0.085 : 0.014;

      const positions = new Float32Array((segs + 1) * 3 * 3);
      const uvs = new Float32Array((segs + 1) * 3 * 2);
      const indices: number[] = [];
      const vRepeat = Math.max(1, curveLen / (isBoardwalk ? 3.2 : 4.6));

      const up = new THREE.Vector3(0, 1, 0);
      const side = new THREE.Vector3();
      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const p = curve.getPointAt(t);
        const tan = curve.getTangentAt(t);
        side.crossVectors(up, tan).normalize();
        const lx = p.x - side.x * halfW;
        const lz = p.z - side.z * halfW;
        const rx = p.x + side.x * halfW;
        const rz = p.z + side.z * halfW;

        const baseH = groundHeightAt(p.x, p.z);
        const ly = (isBoardwalk ? baseH : groundHeightAt(lx, lz)) + edgeH;
        const cy = baseH + crownH;
        const ry = (isBoardwalk ? baseH : groundHeightAt(rx, rz)) + edgeH;

        const base = s * 3;
        positions[base * 3] = lx;
        positions[base * 3 + 1] = ly;
        positions[base * 3 + 2] = lz;
        positions[(base + 1) * 3] = p.x;
        positions[(base + 1) * 3 + 1] = cy;
        positions[(base + 1) * 3 + 2] = p.z;
        positions[(base + 2) * 3] = rx;
        positions[(base + 2) * 3 + 1] = ry;
        positions[(base + 2) * 3 + 2] = rz;

        const v = t * vRepeat;
        uvs[base * 2] = 0;
        uvs[base * 2 + 1] = v;
        uvs[(base + 1) * 2] = 0.5;
        uvs[(base + 1) * 2 + 1] = v;
        uvs[(base + 2) * 2] = 1;
        uvs[(base + 2) * 2 + 1] = v;

        if (s < segs) {
          indices.push(base, base + 3, base + 1, base + 1, base + 3, base + 4);
          indices.push(base + 1, base + 4, base + 2, base + 2, base + 4, base + 5);
        }

        // Low rustic pilings along swamp boardwalk edges
        if (isBoardwalk && s % 3 === 0) {
          dummy.position.set(lx, baseH + 0.16, lz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          railPostMatrices.push(dummy.matrix.clone());
          dummy.position.set(rx, baseH + 0.16, rz);
          dummy.updateMatrix();
          railPostMatrices.push(dummy.matrix.clone());
        }
      }
      const ribGeo = new THREE.BufferGeometry();
      ribGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      ribGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      ribGeo.setIndex(indices);
      ribGeo.computeVertexNormals();
      roadGeos.push(ribGeo);
      const seg = new THREE.Mesh(ribGeo, rMat);
      seg.receiveShadow = true;
      seg.userData = { entityKind: 'ground' };
      roadGroup.add(seg);

      // Style-matched rounded caps at start & end junctions
      const firstPt = road.points[0];
      const lastPt = road.points[road.points.length - 1];
      addRoadHub(firstPt[0], firstPt[1], road.width, road.color, road.style);
      addRoadHub(lastPt[0], lastPt[1], road.width, road.color, road.style);
    }
    if (railPostMatrices.length > 0) {
      const postInst = new THREE.InstancedMesh(railPostGeo, railMat, railPostMatrices.length);
      railPostMatrices.forEach((m, i) => postInst.setMatrixAt(i, m));
      postInst.computeBoundingSphere();
      roadGroup.add(postInst);
    }
    scene.add(roadGroup);

    // Smooth curved CatmullRomCurve3 Rivers, Oasis & Glacial Lakes + Reeds & Lily Pads
    const waterMat = new THREE.MeshStandardMaterial({
      map: waterTex,
      alphaMap: roadEdgeAlphaTex,
      transparent: true,
      opacity: 0.9,
      roughness: 0.14,
      metalness: 0.28,
      depthWrite: false,
    });
    const riverGeos: THREE.BufferGeometry[] = [];
    const reedPositions: { x: number; z: number; h: number }[] = [];
    const lilyPositions: { x: number; z: number; s: number }[] = [];
    const waterRand = seededRand(612);
    for (const river of RIVERS) {
      if (river.points.length < 2) continue;
      const ctrl = river.points.map(([rx, rz]) => new THREE.Vector3(rx, 0, rz));
      const rCurve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal', 0.5);
      const rLen = rCurve.getLength();
      const segs = Math.max(8, Math.ceil(rLen / 1.8));
      const hw = river.width * 0.52;
      const positions = new Float32Array((segs + 1) * 2 * 3);
      const uvs = new Float32Array((segs + 1) * 2 * 2);
      const indices: number[] = [];
      const up = new THREE.Vector3(0, 1, 0);
      const side = new THREE.Vector3();

      // Compute gentle consistent water surface elevation per river
      let minBank = Infinity;
      for (let i = 0; i <= segs; i += Math.max(1, Math.floor(segs / 10))) {
        const pt = rCurve.getPointAt(i / segs);
        minBank = Math.min(minBank, groundHeightAt(pt.x, pt.z));
      }
      const waterY = minBank - 0.06;

      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const p = rCurve.getPointAt(t);
        const tan = rCurve.getTangentAt(t);
        side.crossVectors(up, tan).normalize();
        const lx = p.x - side.x * hw;
        const lz = p.z - side.z * hw;
        const rx = p.x + side.x * hw;
        const rz = p.z + side.z * hw;
        const base = s * 2;
        positions[base * 3] = lx;
        positions[base * 3 + 1] = waterY;
        positions[base * 3 + 2] = lz;
        positions[(base + 1) * 3] = rx;
        positions[(base + 1) * 3 + 1] = waterY;
        positions[(base + 1) * 3 + 2] = rz;
        const v = t * Math.max(1, rLen / 6.5);
        uvs[base * 2] = 0;
        uvs[base * 2 + 1] = v;
        uvs[(base + 1) * 2] = 1;
        uvs[(base + 1) * 2 + 1] = v;
        if (s < segs) {
          indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
        }
        // Scatter shoreline reeds & occasional lily pads (keep clear of road bridges)
        if (s % 2 === 0 && waterRand() < 0.65) {
          const bankSign = waterRand() < 0.5 ? -1 : 1;
          const bx = p.x + side.x * bankSign * (hw * 0.92);
          const bz = p.z + side.z * bankSign * (hw * 0.92);
          if (!isNearRoad(bx, bz, 1.8) && regionAtPosition(bx, bz) !== 'frostpeak') {
            reedPositions.push({ x: bx, z: bz, h: 0.75 + waterRand() * 0.65 });
          }
        }
        if (s % 3 === 1 && waterRand() < 0.35 && regionAtPosition(p.x, p.z) !== 'frostpeak') {
          const off = (waterRand() - 0.5) * hw * 1.1;
          const lxP = p.x + side.x * off;
          const lzP = p.z + side.z * off;
          if (!isNearRoad(lxP, lzP, 2.0)) {
            lilyPositions.push({ x: lxP, z: lzP, s: 0.24 + waterRand() * 0.22 });
          }
        }
      }
      const wGeo = new THREE.BufferGeometry();
      wGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      wGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      wGeo.setIndex(indices);
      wGeo.computeVertexNormals();
      riverGeos.push(wGeo);
      const riverMesh = new THREE.Mesh(wGeo, waterMat);
      riverMesh.receiveShadow = true;
      scene.add(riverMesh);
    }

    // Shoreline reeds
    if (reedPositions.length > 0) {
      const reedGeo = new THREE.CylinderGeometry(0.03, 0.045, 1.1, 5);
      const reedMat = new THREE.MeshStandardMaterial({ color: '#5c7c3e', roughness: 0.9 });
      const reedInst = new THREE.InstancedMesh(reedGeo, reedMat, reedPositions.length * 2);
      reedPositions.forEach((rp, idx) => {
        const ry = groundHeightAt(rp.x, rp.z);
        for (let k = 0; k < 2; k++) {
          dummy.position.set(rp.x + (k === 0 ? -0.14 : 0.14), ry + 0.35 * rp.h, rp.z + (k === 0 ? 0.08 : -0.1));
          dummy.scale.set(1, rp.h * (k === 0 ? 1 : 0.8), 1);
          dummy.rotation.set((k - 0.5) * 0.14, idx + k, (0.5 - k) * 0.12);
          dummy.updateMatrix();
          reedInst.setMatrixAt(idx * 2 + k, dummy.matrix);
        }
      });
      reedInst.computeBoundingSphere();
      scene.add(reedInst);
    }
    // Floating lily pads
    if (lilyPositions.length > 0) {
      const lilyGeo = new THREE.CircleGeometry(1, 10, 0.25, Math.PI * 1.82);
      lilyGeo.rotateX(-Math.PI / 2);
      const lilyMat = new THREE.MeshStandardMaterial({ color: '#467a3e', roughness: 0.65 });
      const lilyInst = new THREE.InstancedMesh(lilyGeo, lilyMat, lilyPositions.length);
      lilyPositions.forEach((lp, idx) => {
        dummy.position.set(lp.x, groundHeightAt(lp.x, lp.z) + 0.015, lp.z);
        dummy.scale.setScalar(lp.s);
        dummy.rotation.set(0, idx * 1.9, 0);
        dummy.updateMatrix();
        lilyInst.setMatrixAt(idx, dummy.matrix);
      });
      lilyInst.computeBoundingSphere();
      scene.add(lilyInst);
    }

    // Lush Multi-Tier Organic Instanced Forest Trees (oaks, starfall, cypress, tiered pines/snow pines, curved palms, dead trees)
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 2.3, 12);
    const trunkMat = new THREE.MeshStandardMaterial({ map: barkTex, color: '#6b4c30', roughness: 0.94 });
    const roundLeafGeo = new THREE.SphereGeometry(1.0, 12, 9);
    const pineTierGeo = new THREE.ConeGeometry(1.25, 1.9, 12);
    const frondGeo = new THREE.ConeGeometry(0.19, 1.95, 5);
    frondGeo.rotateX(Math.PI / 2);
    frondGeo.scale(1.25, 0.28, 1.0);
    frondGeo.translate(0, 0, 0.85);
    const foliageMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.84 });

    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, DECOR_TREES.length);
    const roundMatrices: { mat: THREE.Matrix4; color: string }[] = [];
    const pineMatrices: { mat: THREE.Matrix4; color: string }[] = [];
    const frondMatrices: { mat: THREE.Matrix4; color: string }[] = [];
    const tint = new THREE.Color();

    DECOR_TREES.forEach((t, i) => {
      const y = groundHeightAt(t.x, t.z);
      const isPalm = t.variant === 'palm';
      const isSnow = t.variant === 'snow_pine';
      const isStar = t.variant === 'starfall';
      const isOak = t.variant === 'oak';
      const isCypress = t.variant === 'cypress';
      const isDead = t.variant === 'dead';
      const s = t.scale;

      const trunkH = isPalm ? 1.85 : isSnow ? 1.2 : isCypress ? 1.3 : 1.05;
      dummy.position.set(t.x, y + 1.05 * s * trunkH, t.z);
      dummy.scale.set(s * (isPalm ? 0.65 : isOak ? 1.08 : 0.95), s * trunkH, s * (isPalm ? 0.65 : isOak ? 1.08 : 0.95));
      dummy.rotation.set(0, (i * 1.37) % Math.PI, isPalm ? 0.1 * ((i % 2) * 2 - 1) : 0);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      if (isDead) {
        // Minimal twisted dark branch nub
        dummy.position.set(t.x + 0.35 * s, y + 2.2 * s, t.z);
        dummy.scale.set(0.32 * s, 0.72 * s, 0.32 * s);
        dummy.rotation.set(0.2, i * 1.4, -0.8);
        dummy.updateMatrix();
        roundMatrices.push({ mat: dummy.matrix.clone(), color: '#504940' });
      } else if (isPalm) {
        // 6 graceful drooping radial palm fronds
        for (let f = 0; f < 6; f++) {
          const ang = (f / 6) * Math.PI * 2 + (i * 0.7);
          dummy.position.set(t.x + Math.sin(0.1 * ((i % 2) * 2 - 1)) * 0.35 * s, y + 4.05 * s, t.z);
          dummy.rotation.set(0.38, ang, 0);
          dummy.scale.set(s * 1.15, s, s * 1.08);
          dummy.updateMatrix();
          frondMatrices.push({ mat: dummy.matrix.clone(), color: f % 2 === 0 ? '#5c9c42' : '#4a8534' });
        }
      } else if (isOak || isStar || isCypress) {
        const baseColor = isStar ? '#4f6fd6' : isCypress ? '#2c5446' : '#467838';
        const hiColor = isStar ? '#7a98f5' : isCypress ? '#3c6e5b' : '#5e9649';
        const loColor = isStar ? '#3852a8' : isCypress ? '#224036' : '#35602b';
        const puffOffsets: [number, number, number, number, number, string][] = isCypress
          ? [
              [0, 2.35, 0, 0.92, 1.35, loColor],
              [0.12, 3.35, -0.1, 0.76, 1.25, baseColor],
              [-0.08, 4.25, 0.08, 0.56, 1.05, hiColor],
            ]
          : [
              [0, 2.65, 0, 1.38, 1.05, loColor],
              [0.58, 3.05, 0.32, 1.02, 0.88, baseColor],
              [-0.55, 2.95, -0.28, 0.98, 0.85, baseColor],
              [0.08, 3.62, -0.12, 0.96, 0.86, hiColor],
            ];
        for (const [ox, oy, oz, sr, sy, c] of puffOffsets) {
          dummy.position.set(t.x + ox * s, y + oy * s, t.z + oz * s);
          dummy.scale.set(sr * s, sy * s, sr * s);
          dummy.rotation.set(i * 0.25, i * 1.1 + ox, oz);
          dummy.updateMatrix();
          roundMatrices.push({ mat: dummy.matrix.clone(), color: c });
        }
      } else {
        // 3-tier lush spruce/pine (snow-dusted on Frostpeak!)
        const tiers: [number, number, number, string][] = [
          [2.15, 1.32, 1.05, isSnow ? '#4e7580' : '#264d2c'],
          [3.15, 1.06, 0.98, isSnow ? '#6c97a8' : '#2f5f35'],
          [4.05, 0.76, 0.92, isSnow ? '#cfe4f2' : '#3d7440'],
        ];
        for (const [ty, sr, sy, c] of tiers) {
          dummy.position.set(t.x, y + ty * s, t.z);
          dummy.scale.set(sr * s, sy * s, sr * s);
          dummy.rotation.set(0, (i * 1.9 + ty) % Math.PI, 0);
          dummy.updateMatrix();
          pineMatrices.push({ mat: dummy.matrix.clone(), color: c });
        }
      }
    });
    trunkInst.computeBoundingSphere();
    scene.add(trunkInst);

    if (roundMatrices.length > 0) {
      const roundInst = new THREE.InstancedMesh(roundLeafGeo, foliageMat, roundMatrices.length);
      roundMatrices.forEach((rm, idx) => {
        roundInst.setMatrixAt(idx, rm.mat);
        roundInst.setColorAt(idx, tint.set(rm.color));
      });
      roundInst.computeBoundingSphere();
      if (roundInst.instanceColor) roundInst.instanceColor.needsUpdate = true;
      scene.add(roundInst);
    }
    if (pineMatrices.length > 0) {
      const pineInst = new THREE.InstancedMesh(pineTierGeo, foliageMat, pineMatrices.length);
      pineMatrices.forEach((pm, idx) => {
        pineInst.setMatrixAt(idx, pm.mat);
        pineInst.setColorAt(idx, tint.set(pm.color));
      });
      pineInst.computeBoundingSphere();
      if (pineInst.instanceColor) pineInst.instanceColor.needsUpdate = true;
      scene.add(pineInst);
    }
    if (frondMatrices.length > 0) {
      const frondInst = new THREE.InstancedMesh(frondGeo, foliageMat, frondMatrices.length);
      frondMatrices.forEach((fm, idx) => {
        frondInst.setMatrixAt(idx, fm.mat);
        frondInst.setColorAt(idx, tint.set(fm.color));
      });
      frondInst.computeBoundingSphere();
      if (frondInst.instanceColor) frondInst.instanceColor.needsUpdate = true;
      scene.add(frondInst);
    }

    // Handcrafted village market stalls (Oakhaven square verge + Sunspire bazaar)
    const addMarketStall = (sx: number, sz: number, rotY: number, awningTex: THREE.CanvasTexture, goodsColors: string[]) => {
      const stall = new THREE.Group();
      const postGeo = new THREE.CylinderGeometry(0.06, 0.07, 2.1, 6);
      const postMat = new THREE.MeshStandardMaterial({ map: woodTex, color: '#6b4a2e', roughness: 0.9 });
      for (const [px, pz] of [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]]) {
        const post = new THREE.Mesh(postGeo, postMat);
        post.position.set(px, 1.05, pz);
        stall.add(post);
      }
      const counter = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.85, 1.15), postMat);
      counter.position.set(0, 0.42, 0.05);
      counter.castShadow = true;
      counter.receiveShadow = true;
      stall.add(counter);
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(2.65, 0.09, 1.65),
        new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.82 })
      );
      roof.position.set(0, 2.18, 0.02);
      roof.rotation.x = 0.22;
      roof.castShadow = true;
      stall.add(roof);
      // Display crates & produce
      goodsColors.forEach((gc, idx) => {
        const crate = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.22, 0.55),
          new THREE.MeshStandardMaterial({ color: '#7b5836', roughness: 0.92 })
        );
        crate.position.set((idx - 1) * 0.68, 0.96, 0.14);
        stall.add(crate);
        for (let g = 0; g < 3; g++) {
          const item = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 8, 6),
            new THREE.MeshStandardMaterial({ color: gc, roughness: 0.6 })
          );
          item.position.set((idx - 1) * 0.68 + (g - 1) * 0.15, 1.12, 0.14 + ((g % 2) - 0.5) * 0.12);
          stall.add(item);
        }
      });
      stall.position.set(sx, groundHeightAt(sx, sz), sz);
      stall.rotation.y = rotY;
      scene.add(stall);
    };
    addMarketStall(-7.8, 5.2, Math.PI * 0.36, awningRedTex, ['#d94736', '#e6b83c', '#5ca642']);
    addMarketStall(7.8, 5.2, -Math.PI * 0.36, awningBlueTex, ['#5995d1', '#e8dfd1', '#9c6bc9']);
    addMarketStall(106.5, 14.5, Math.PI * 0.12, awningGoldTex, ['#e69d30', '#d14f38', '#68b058']);

    // Lush low leafy bushes scattered outside towns and roads
    const bushGeo = new THREE.SphereGeometry(0.62, 10, 8);
    const bushMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 });
    const bushPos: { x: number; z: number; c: string; s: number }[] = [];
    const bushRand = seededRand(818);
    for (let i = 0; i < 110; i++) {
      const bx = -126 + bushRand() * 256;
      const bz = -134 + bushRand() * 224;
      if (
        isNearPlaza(bx, bz, 2.0) ||
        isNearRoad(bx, bz, 2.2) ||
        isNearBuilding(bx, bz, 2.0) ||
        isNearRiver(bx, bz, 1.6) ||
        isNearFountain(bx, bz, 2.0) ||
        isNearWorldObject(bx, bz, 1.8)
      ) continue;
      const rid = regionAtPosition(bx, bz);
      if (rid === 'cinderpeak' || rid === 'golden_dunes' || rid === 'frostpeak') continue;
      bushPos.push({
        x: bx,
        z: bz,
        c: rid === 'starfall_glade' ? '#3a7a6c' : rid === 'amber_steppes' ? '#6d823b' : '#3a6b31',
        s: 0.72 + bushRand() * 0.75,
      });
    }
    if (bushPos.length > 0) {
      const bushInst = new THREE.InstancedMesh(bushGeo, bushMat, bushPos.length);
      bushPos.forEach((bp, idx) => {
        const by = groundHeightAt(bp.x, bp.z);
        dummy.position.set(bp.x, by + 0.34 * bp.s, bp.z);
        dummy.scale.set(bp.s * 1.15, bp.s * 0.78, bp.s);
        dummy.rotation.set(0, idx * 1.3, 0);
        dummy.updateMatrix();
        bushInst.setMatrixAt(idx, dummy.matrix);
        bushInst.setColorAt(idx, tint.set(bp.c));
      });
      bushInst.computeBoundingSphere();
      if (bushInst.instanceColor) bushInst.instanceColor.needsUpdate = true;
      scene.add(bushInst);
    }

    // Floating Golden Tutorial Guide Beacon (guides new players clearly to next target)
    const tutorialBeaconGroup = new THREE.Group();
    const beaconRingGeo = new THREE.RingGeometry(0.95, 1.25, 28);
    beaconRingGeo.rotateX(-Math.PI / 2);
    const beaconRingMat = new THREE.MeshBasicMaterial({
      color: '#ffd966',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const beaconRing = new THREE.Mesh(beaconRingGeo, beaconRingMat);
    beaconRing.position.y = 0.14;
    const beaconArrowGeo = new THREE.ConeGeometry(0.42, 0.9, 12);
    beaconArrowGeo.rotateX(Math.PI);
    const beaconArrowMat = new THREE.MeshStandardMaterial({
      color: '#ffd959',
      emissive: '#f59e0b',
      emissiveIntensity: 0.95,
      roughness: 0.25,
    });
    const beaconArrow = new THREE.Mesh(beaconArrowGeo, beaconArrowMat);
    beaconArrow.position.y = 3.2;
    tutorialBeaconGroup.add(beaconRing, beaconArrow);
    tutorialBeaconGroup.visible = false;
    scene.add(tutorialBeaconGroup);

    // Instanced Biome Flora: Grass tufts, Wildflowers, Frost Crystals
    const floraRand = seededRand(909);
    const tuftGeo = new THREE.ConeGeometry(0.18, 0.52, 4);
    const tuftMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 });
    const tuftPositions: { x: number; z: number; c: string; s: number }[] = [];
    const flowerPositions: { x: number; z: number; c: string }[] = [];
    const crystalPositions: { x: number; z: number; s: number }[] = [];

    for (let i = 0; i < 460; i++) {
      const fx = -132 + floraRand() * 270;
      const fz = -146 + floraRand() * 242;
      // Skip central Oakhaven plaza, all road corridors, rivers, and fountain
      if (
        isNearPlaza(fx, fz, 1.0) ||
        isNearRoad(fx, fz, 1.2) ||
        isNearBuilding(fx, fz, 0.8) ||
        isNearRiver(fx, fz, 0.8) ||
        isNearFountain(fx, fz, 1.0)
      ) continue;
      const rid = regionAtPosition(fx, fz);
      if (rid === 'cinderpeak' || rid === 'golden_dunes') continue;
      if (rid === 'frostpeak') {
        if (crystalPositions.length < 70) crystalPositions.push({ x: fx, z: fz, s: 0.7 + floraRand() * 1.1 });
        continue;
      }
      const c =
        rid === 'amber_steppes'
          ? '#c4a44d'
          : rid === 'starfall_glade'
          ? '#469e8a'
          : rid === 'sunken_fen'
          ? '#425d42'
          : '#4e853c';
      tuftPositions.push({ x: fx, z: fz, c, s: 0.7 + floraRand() * 0.7 });
      if (floraRand() < 0.36 && (rid === 'oakhaven' || rid === 'amber_steppes' || rid === 'starfall_glade')) {
        const fc =
          rid === 'starfall_glade'
            ? floraRand() < 0.5
              ? '#7fd9ff'
              : '#c09bff'
            : floraRand() < 0.5
            ? '#f5d45e'
            : '#e888a4';
        flowerPositions.push({ x: fx + 0.35, z: fz - 0.25, c: fc });
      }
    }

    if (tuftPositions.length > 0) {
      const tuftInst = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftPositions.length);
      tuftPositions.forEach((tp, idx) => {
        const ty = groundHeightAt(tp.x, tp.z);
        dummy.position.set(tp.x, ty + 0.22 * tp.s, tp.z);
        dummy.scale.setScalar(tp.s);
        dummy.rotation.set(0, idx * 0.7, 0);
        dummy.updateMatrix();
        tuftInst.setMatrixAt(idx, dummy.matrix);
        tuftInst.setColorAt(idx, tint.set(tp.c));
      });
      tuftInst.computeBoundingSphere();
      if (tuftInst.instanceColor) tuftInst.instanceColor.needsUpdate = true;
      scene.add(tuftInst);
    }

    if (flowerPositions.length > 0) {
      const fGeo = new THREE.DodecahedronGeometry(0.18, 0);
      const fMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      const fInst = new THREE.InstancedMesh(fGeo, fMat, flowerPositions.length);
      flowerPositions.forEach((fp, idx) => {
        dummy.position.set(fp.x, groundHeightAt(fp.x, fp.z) + 0.28, fp.z);
        dummy.scale.set(1, 0.7, 1);
        dummy.rotation.set(0, idx, 0);
        dummy.updateMatrix();
        fInst.setMatrixAt(idx, dummy.matrix);
        fInst.setColorAt(idx, tint.set(fp.c));
      });
      fInst.computeBoundingSphere();
      if (fInst.instanceColor) fInst.instanceColor.needsUpdate = true;
      scene.add(fInst);
    }

    if (crystalPositions.length > 0) {
      const cGeo = new THREE.OctahedronGeometry(0.42, 0);
      const cMat = new THREE.MeshStandardMaterial({
        color: '#8ce6ff',
        emissive: '#3896bd',
        emissiveIntensity: 0.45,
        roughness: 0.15,
        metalness: 0.3,
      });
      const cInst = new THREE.InstancedMesh(cGeo, cMat, crystalPositions.length);
      crystalPositions.forEach((cp, idx) => {
        dummy.position.set(cp.x, groundHeightAt(cp.x, cp.z) + 0.45 * cp.s, cp.z);
        dummy.scale.set(0.6 * cp.s, 1.8 * cp.s, 0.6 * cp.s);
        dummy.rotation.set((idx % 3 - 1) * 0.18, idx * 0.9, 0.12);
        dummy.updateMatrix();
        cInst.setMatrixAt(idx, dummy.matrix);
      });
      cInst.computeBoundingSphere();
      scene.add(cInst);
    }

    // Desert Cacti in Golden Dunes (keep clear of oasis and desert roads)
    const cactusMat = new THREE.MeshStandardMaterial({ color: '#477a3f', roughness: 0.9 });
    for (let i = 0; i < 20; i++) {
      const cx = 64 + floraRand() * 64;
      const cz = 18 + floraRand() * 72;
      if (Math.hypot(cx - 114, cz - 32) < 15) continue;
      if (isNearRoad(cx, cz, 2.2) || isNearBuilding(cx, cz, 2.2) || isNearRiver(cx, cz, 1.4)) continue;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 2.2, 6), cactusMat);
      stem.position.set(cx, groundHeightAt(cx, cz) + 1.0, cz);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.95, 5), cactusMat);
      arm.position.set(0.38, 0.2, 0);
      arm.rotation.z = -0.7;
      stem.add(arm);
      scene.add(stem);
    }

    // Buildings & Estate Upgrade Props
    const buildingMeshes: Record<string, THREE.Group> = {};
    for (const b of BUILDINGS) {
      const mesh = createBuildingMesh(b, woodTex, stoneTex, shingleTex);
      mesh.position.y = groundHeightAt(b.x, b.z);
      buildingMeshes[b.id] = mesh;
      if (b.id === 'b_oak_estate') {
        mesh.visible = engine.save.estate.built;
      }
      scene.add(mesh);
    }

    // Oakhaven central courtyard fountain
    const fountain = createFountainMesh();
    fountain.group.position.set(0, groundHeightAt(0, 1.5), 1.5);
    scene.add(fountain.group);

    // Warm roadside lampposts strictly along verges (never blocking roads, water, or buildings)
    const lampCoords: [number, number][] = [
      [-6.8, -4.5], [6.8, -4.5], [-6.8, 7.8], [6.8, 7.8],
      [-21, -1.2], [-21, 5.2], [20.5, -1.2], [20.5, 5.2],
      [33, 1.4], [48, 5.8], [61, 4.6], [104, 12.6],
      [-40, 0.5], [-60, 56], [-110, -7.2],
    ];
    const lampMats: THREE.MeshStandardMaterial[] = [];
    const lightAnchors: { x: number; y: number; z: number; color: string; power: number }[] = [];
    for (const [lx, lz] of lampCoords) {
      if (isNearRoad(lx, lz, 0.55) || isNearRiver(lx, lz, 0.8) || isNearBuilding(lx, lz, 0.5) || isNearFountain(lx, lz, 0.9)) continue;
      const lp = createLamppostMesh();
      const ly = groundHeightAt(lx, lz);
      lp.position.set(lx, ly, lz);
      if (lp.userData.lampBulbMat) lampMats.push(lp.userData.lampBulbMat as THREE.MeshStandardMaterial);
      scene.add(lp);
      lightAnchors.push({ x: lx, y: ly + 3.2, z: lz, color: '#ffbb66', power: 1.0 });
    }
    // Register warm world light anchors on campfires, furnaces, braziers, portals & shrines
    for (const wo of WORLD_OBJECTS) {
      if (wo.kind === 'campfire' || wo.kind === 'furnace' || wo.kind === 'range') {
        lightAnchors.push({ x: wo.x, y: groundHeightAt(wo.x, wo.z) + 1.5, z: wo.z, color: '#ff7e38', power: 1.35 });
      } else if (wo.kind === 'brazier') {
        lightAnchors.push({ x: wo.x, y: groundHeightAt(wo.x, wo.z) + 2.0, z: wo.z, color: '#c47dff', power: 1.3 });
      } else if (wo.kind === 'portal') {
        lightAnchors.push({ x: wo.x, y: groundHeightAt(wo.x, wo.z) + 2.2, z: wo.z, color: '#7cc4ff', power: 1.15 });
      } else if (wo.kind === 'waystone' || wo.kind === 'prayer_altar') {
        lightAnchors.push({ x: wo.x, y: groundHeightAt(wo.x, wo.z) + 2.2, z: wo.z, color: '#9de0ff', power: 0.95 });
      }
    }

    // Wooden pasture & farmstead fences (kept clear of roads, dock spur, and river)
    const fenceSpecs: { x: number; z: number; ry: number; len?: number }[] = [
      { x: -23.5, z: 10.5, ry: Math.PI / 2, len: 12 },
      { x: -16.5, z: 17.5, ry: 0, len: 5.5 },
      { x: 11.5, z: 17.8, ry: 0, len: 5.2 },
      { x: 8.5, z: 27.2, ry: 0, len: 5.5 },
      { x: 4.5, z: 26.2, ry: Math.PI / 2, len: 4.5 },
    ];
    for (const fs of fenceSpecs) {
      const f = createFenceSegmentMesh(fs.len ?? 4.2);
      f.position.set(fs.x, groundHeightAt(fs.x, fs.z), fs.z);
      f.rotation.y = fs.ry;
      scene.add(f);
    }

    // Handcrafted landmark & micro-props (windmill, waving banners, carts, crates, signposts, graves, stumps, logs, mushrooms)
    const windmill = createWindmillMesh();
    windmill.group.position.set(-76, groundHeightAt(-76, 48), 48);
    windmill.group.rotation.y = 0.52;
    scene.add(windmill.group);

    const wavingBanners: THREE.Mesh[] = [];
    const bannerSpecs: [number, number, string, number][] = [
      [-4.8, -10.2, '#2e4c70', 0],
      [4.8, -10.2, '#2e4c70', 0],
      [56.5, 1.5, '#2d5c8c', 0],
      [71.5, 1.5, '#2d5c8c', 0],
      [-58, -130.5, '#3b6d96', 0],
      [-70, -130.5, '#3b6d96', 0],
    ];
    for (const [bx, bz, bcol, rot] of bannerSpecs) {
      if (isNearRoad(bx, bz, 0.45)) continue;
      const bm = createBannerMesh(bcol);
      bm.group.position.set(bx, groundHeightAt(bx, bz), bz);
      bm.group.rotation.y = rot;
      scene.add(bm.group);
      wavingBanners.push(bm.cloth);
    }

    const signpostCoords: [number, number, number][] = [
      [-25, 5.2, 0.4], [21.5, 5.0, -0.3], [-44, 7.2, 0.8], [41, 9.8, 0.2], [-2, -26.5, 0],
    ];
    for (const [sx, sz, srot] of signpostCoords) {
      if (isNearRoad(sx, sz, 0.35) || isNearRiver(sx, sz, 0.8)) continue;
      const sp = createSignpostMesh();
      sp.position.set(sx, groundHeightAt(sx, sz), sz);
      sp.rotation.y = srot;
      scene.add(sp);
    }

    const propPlacements: { kind: 'crates' | 'cart' | 'grave' | 'skel'; x: number; z: number; ry: number }[] = [
      { kind: 'crates', x: 16.5, z: -1.5, ry: 0.4 },
      { kind: 'crates', x: 13.5, z: 24.5, ry: -0.2 },
      { kind: 'crates', x: 52.5, z: 24.5, ry: 0.6 },
      { kind: 'cart', x: -19, z: -2.2, ry: 0.35 },
      { kind: 'cart', x: -79, z: 62.5, ry: -0.6 },
      { kind: 'cart', x: 46, z: -38.5, ry: 0.9 },
      { kind: 'grave', x: -45, z: -50, ry: 0.2 },
      { kind: 'grave', x: -48, z: -48, ry: -0.15 },
      { kind: 'grave', x: -41, z: -52, ry: 0.3 },
      { kind: 'skel', x: -11, z: -80, ry: 0.7 },
      { kind: 'skel', x: 128, z: 58, ry: 1.4 },
    ];
    for (const pp of propPlacements) {
      if (isNearRoad(pp.x, pp.z, 0.45) || isNearRiver(pp.x, pp.z, 0.8) || isNearBuilding(pp.x, pp.z, 0.4)) continue;
      const pm =
        pp.kind === 'crates'
          ? createCrateStackMesh()
          : pp.kind === 'cart'
          ? createWoodenCartMesh()
          : pp.kind === 'grave'
          ? createGravestoneMesh()
          : createCampSkeletonMesh();
      pm.position.set(pp.x, groundHeightAt(pp.x, pp.z), pp.z);
      pm.rotation.y = pp.ry;
      scene.add(pm);
    }

    const detailRand = seededRand(828);
    for (let i = 0; i < 42; i++) {
      const dx = -126 + detailRand() * 230;
      const dz = -92 + detailRand() * 175;
      if (isNearRoad(dx, dz, 2.6) || isNearPlaza(dx, dz, 2.8) || isNearBuilding(dx, dz, 2.8) || isNearWorldObject(dx, dz, 2.6) || isNearRiver(dx, dz, 1.4) || isNearFountain(dx, dz, 1.4)) continue;
      const rid = regionAtPosition(dx, dz);
      if (rid === 'golden_dunes' || rid === 'cinderpeak' || rid === 'frostpeak') continue;
      const pick = i % 3;
      const dm =
        pick === 0
          ? createStumpMesh(0.85 + detailRand() * 0.4)
          : pick === 1
          ? createFallenLogMesh(0.8 + detailRand() * 0.45)
          : createMushroomClusterMesh(rid === 'starfall_glade' ? '#7a96ff' : rid === 'sunken_fen' ? '#7cd49c' : '#c94a38');
      dm.position.set(dx, groundHeightAt(dx, dz), dz);
      dm.rotation.y = detailRand() * Math.PI * 2;
      scene.add(dm);
    }

    // Scattered biome-tinted boulders (strictly cleared off roads, plazas, buildings, stations, water, and fountain)
    const boulderRand = seededRand(515);
    for (let i = 0; i < 64; i++) {
      const bx = -132 + boulderRand() * 272;
      const bz = -146 + boulderRand() * 240;
      if (
        isNearRoad(bx, bz, 2.8) ||
        isNearPlaza(bx, bz, 3.0) ||
        isNearBuilding(bx, bz, 3.0) ||
        isNearWorldObject(bx, bz, 3.0) ||
        isNearRiver(bx, bz, 1.4) ||
        isNearFountain(bx, bz, 1.5)
      ) continue;
      const rid = regionAtPosition(bx, bz);
      const bCol =
        rid === 'frostpeak'
          ? '#a9c5d9'
          : rid === 'cinderpeak'
          ? '#3d302c'
          : rid === 'golden_dunes'
          ? '#b8965c'
          : rid === 'highcrag'
          ? '#756f66'
          : '#6b7068';
      const bMesh = createBoulderMesh(0.75 + boulderRand() * 0.95, bCol);
      bMesh.position.set(bx, groundHeightAt(bx, bz), bz);
      scene.add(bMesh);
    }

    // Estate Upgrade Props mounted around Oakhaven Estate (-14, 24)
    const estateBaseY = groundHeightAt(-14, 24);
    const estateUpgradeEntries: {
      key: 'furnace' | 'anvil' | 'herbGarden' | 'storage' | 'altar' | 'banner';
      ox: number;
      oz: number;
      mesh: THREE.Group;
    }[] = [
      { key: 'furnace', ox: -6.2, oz: 3.5, mesh: createEstateUpgradeProp('furnace') },
      { key: 'anvil', ox: -4.2, oz: 4.5, mesh: createEstateUpgradeProp('anvil') },
      { key: 'herbGarden', ox: 6.2, oz: 2.5, mesh: createEstateUpgradeProp('herbGarden') },
      { key: 'storage', ox: 3.8, oz: -4.6, mesh: createEstateUpgradeProp('storage') },
      { key: 'altar', ox: 0.0, oz: 6.4, mesh: createEstateUpgradeProp('altar') },
      { key: 'banner', ox: -3.2, oz: -4.8, mesh: createEstateUpgradeProp('banner') },
    ];
    for (const eu of estateUpgradeEntries) {
      eu.mesh.position.set(-14 + eu.ox, estateBaseY, 24 + eu.oz);
      eu.mesh.visible = Boolean(engine.save.estate[eu.key]);
      scene.add(eu.mesh);
    }

    // Ambient Fauna (wandering sheep & rabbits near Oakhaven & Amber Steppes)
    const critters: {
      mesh: THREE.Group;
      homeX: number;
      homeZ: number;
      phase: number;
      radius: number;
      speed: number;
    }[] = [];
    // Ambient Fauna (kept in open meadows clear of Silver River & docks)
    const critterSpecs: { kind: 'sheep' | 'rabbit'; x: number; z: number; r: number }[] = [
      { kind: 'sheep', x: -8, z: 29.5, r: 3.6 },
      { kind: 'sheep', x: 7, z: 31, r: 3.5 },
      { kind: 'sheep', x: 11, z: 29, r: 3.0 },
      { kind: 'sheep', x: -64, z: 54, r: 4.5 },
      { kind: 'sheep', x: -72, z: 62, r: 4.0 },
      { kind: 'rabbit', x: -16, z: -13, r: 3.2 },
      { kind: 'rabbit', x: -25, z: 14, r: 3.5 },
      { kind: 'rabbit', x: 16, z: -16, r: 3.0 },
      { kind: 'rabbit', x: -46, z: 42, r: 4.0 },
      { kind: 'rabbit', x: -94, z: -60, r: 3.5 },
    ];
    critterSpecs.forEach((cs, idx) => {
      const m = createCritterMesh(cs.kind);
      m.position.set(cs.x, groundHeightAt(cs.x, cs.z), cs.z);
      scene.add(m);
      critters.push({
        mesh: m,
        homeX: cs.x,
        homeZ: cs.z,
        phase: idx * 1.15,
        radius: cs.r,
        speed: cs.kind === 'rabbit' ? 0.55 : 0.25,
      });
    });

    // Overhead gliding birds with sculpted swept wings
    const birdMat = new THREE.MeshBasicMaterial({ color: '#2b2926', side: THREE.DoubleSide });
    const birdShape = new THREE.Shape();
    birdShape.moveTo(0, -0.06);
    birdShape.quadraticCurveTo(0.24, 0.2, 0.62, 0.06);
    birdShape.quadraticCurveTo(0.32, -0.05, 0, -0.14);
    const birdGeo = new THREE.ShapeGeometry(birdShape, 8);
    const birds: { mesh: THREE.Group; cx: number; cz: number; r: number; y: number; speed: number; phase: number }[] = [];
    for (let i = 0; i < 8; i++) {
      const bg = new THREE.Group();
      const lw = new THREE.Mesh(birdGeo, birdMat);
      lw.scale.x = -1;
      const rw = new THREE.Mesh(birdGeo, birdMat);
      bg.add(lw, rw);
      scene.add(bg);
      birds.push({
        mesh: bg,
        cx: -35 + (i % 4) * 32,
        cz: -50 + Math.floor(i / 4) * 65,
        r: 18 + (i % 3) * 8,
        y: 22 + (i % 3) * 5,
        speed: 0.22 + (i % 3) * 0.06,
        phase: i * 0.9,
      });
    }

    // World Objects (interactive)
    const interactiveMeshes: THREE.Object3D[] = [
      groundMesh,
      vaultPad.floor,
      citadelPad.floor,
      frostPad.floor,
      zigguratPad.floor,
      plaza,
    ];
    // Shared invisible click hitbox material so small/flat entities are effortless to click
    const hitboxMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false,
    });
    const npcHitGeo = new THREE.CylinderGeometry(0.95, 0.95, 2.5, 8);
    const smallObjHitGeo = new THREE.CylinderGeometry(1.55, 1.55, 2.2, 8);
    const flatObjHitGeo = new THREE.CylinderGeometry(1.75, 1.75, 1.2, 8);
    const enemyBaseHitGeo = new THREE.CylinderGeometry(1.05, 1.05, 2.3, 8);
    const groundItemHitGeo = new THREE.SphereGeometry(0.85, 8, 6);

    const objMap = new Map<
      string,
      { group: THREE.Group; activePart: THREE.Group; depletedPart?: THREE.Group; cropMesh?: THREE.Mesh }
    >();
    for (const obj of WORLD_OBJECTS) {
      const created = createWorldObjectMesh(obj, barkTex);
      created.group.position.y = groundHeightAt(obj.x, obj.z);
      if (
        obj.kind === 'fishing_spot' ||
        obj.kind === 'hunting_spot' ||
        obj.kind === 'farming_patch' ||
        obj.kind === 'campfire' ||
        obj.kind === 'construction_plot'
      ) {
        const hit = new THREE.Mesh(flatObjHitGeo, hitboxMat);
        hit.position.y = 0.6;
        hit.userData = { entityKind: 'object', entityId: obj.id };
        created.group.add(hit);
      } else if (
        obj.kind === 'ore' ||
        obj.kind === 'bank_chest' ||
        obj.kind === 'chest' ||
        obj.kind === 'anvil' ||
        obj.kind === 'agility_obstacle' ||
        obj.kind === 'waystone' ||
        obj.kind === 'thieving_stall'
      ) {
        const hit = new THREE.Mesh(smallObjHitGeo, hitboxMat);
        hit.position.y = 1.1;
        hit.userData = { entityKind: 'object', entityId: obj.id };
        created.group.add(hit);
      }
      scene.add(created.group);
      interactiveMeshes.push(created.group);

      let cropMesh: THREE.Mesh | undefined;
      if (obj.kind === 'farming_patch') {
        cropMesh = new THREE.Mesh(
          new THREE.ConeGeometry(0.9, 1.3, 6),
          new THREE.MeshStandardMaterial({ color: '#d4b45e', roughness: 0.78 })
        );
        cropMesh.position.y = 0.7;
        cropMesh.visible = false;
        created.group.add(cropMesh);
      }
      objMap.set(obj.id, { ...created, cropMesh });
    }

    // NPCs
    const npcEntries: { group: THREE.Group; homeX: number; homeZ: number; baseY: number; phase: number; homeFacing: number }[] = [];
    let npcIdx = 0;
    for (const npc of Object.values(NPCS)) {
      const m = createNpcModel(npc);
      const baseY = groundHeightAt(npc.x, npc.z);
      m.position.y = baseY;
      const hit = new THREE.Mesh(npcHitGeo, hitboxMat);
      hit.position.y = 1.25;
      hit.userData = { entityKind: 'npc', entityId: npc.id };
      m.add(hit);
      const blob = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 1.5),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.65 })
      );
      blob.rotation.x = -Math.PI / 2;
      blob.position.y = 0.04;
      m.add(blob);
      scene.add(m);
      interactiveMeshes.push(m);
      npcEntries.push({ group: m, homeX: npc.x, homeZ: npc.z, baseY, phase: npcIdx * 1.37, homeFacing: npc.rotation ?? 0 });
      npcIdx++;
    }

    // Dynamic World Event container
    let activeWorldEventId: string | null = null;
    let activeWorldEventVisual: { root: THREE.Group; spinPart: THREE.Group; beam: THREE.Mesh; ring: THREE.Mesh } | null = null;
    const worldEventGroup = new THREE.Group();
    scene.add(worldEventGroup);
    interactiveMeshes.push(worldEventGroup);

    // Active Companion Pet container
    let activePetVisualId: string | null = null;
    let activePetMesh: THREE.Group | null = null;
    const petGroup = new THREE.Group();
    petGroup.position.set(engine.save.x - 1.2, groundHeightAt(engine.save.x, engine.save.z), engine.save.z - 1.2);
    scene.add(petGroup);

    // Player Rig
    const playerRig: CharacterRig = createCharacterRig(engine.save.appearance);
    updateRigAppearance(playerRig, engine.save.appearance, engine.save.equipment);
    const pShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.6, 1.6),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.7 })
    );
    pShadow.rotation.x = -Math.PI / 2;
    pShadow.position.y = 0.05;
    playerRig.root.add(pShadow);
    scene.add(playerRig.root);

    // Selection rings (target enemy & active gathering node)
    const enemySelectRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.15, 28),
      new THREE.MeshBasicMaterial({ color: '#ff5247', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    enemySelectRing.rotation.x = -Math.PI / 2;
    enemySelectRing.visible = false;
    scene.add(enemySelectRing);

    const gatherSelectRing = new THREE.Mesh(
      new THREE.RingGeometry(1.25, 1.48, 28),
      new THREE.MeshBasicMaterial({ color: '#78e0f5', side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
    );
    gatherSelectRing.rotation.x = -Math.PI / 2;
    gatherSelectRing.visible = false;
    scene.add(gatherSelectRing);

    // Enemy Meshes + Boss Telegraph Rings
    const enemyMap = new Map<
      string,
      { group: THREE.Group; body: THREE.Group; hitMaterials: THREE.MeshStandardMaterial[]; telegraphRing: THREE.Mesh }
    >();
    for (const e of engine.enemies) {
      const def = ENEMIES[e.defId];
      if (!def) continue;
      const built = createEnemyModel(def);
      built.group.userData = { entityKind: 'enemy', entityId: e.spawnId };
      built.group.traverse((c) => {
        c.userData = { entityKind: 'enemy', entityId: e.spawnId };
      });
      const eScale = def.scale ?? 1;
      const eHit = new THREE.Mesh(enemyBaseHitGeo, hitboxMat);
      eHit.position.y = 1.15 * eScale;
      eHit.scale.set(Math.max(1.0, eScale), Math.max(1.0, eScale), Math.max(1.0, eScale));
      eHit.userData = { entityKind: 'enemy', entityId: e.spawnId };
      built.group.add(eHit);

      const eShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.8 * eScale, 1.8 * eScale),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.65 })
      );
      eShadow.rotation.x = -Math.PI / 2;
      eShadow.position.y = 0.04;
      built.group.add(eShadow);

      const telegraphRing = new THREE.Mesh(
        new THREE.RingGeometry(0.82, 1.0, 28),
        new THREE.MeshBasicMaterial({ color: '#ff4f2e', side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
      );
      telegraphRing.rotation.x = -Math.PI / 2;
      telegraphRing.position.y = 0.14;
      telegraphRing.visible = false;
      scene.add(telegraphRing);

      scene.add(built.group);
      interactiveMeshes.push(built.group);
      enemyMap.set(e.spawnId, { ...built, telegraphRing });
    }

    // Biome Weather Particles (260 soft drifting sprites anchored around player)
    const WEATHER_COUNT = 260;
    const weatherPositions = new Float32Array(WEATHER_COUNT * 3);
    const weatherSeeds = new Float32Array(WEATHER_COUNT * 3);
    const wRand = seededRand(314);
    for (let i = 0; i < WEATHER_COUNT; i++) {
      weatherSeeds[i * 3] = (wRand() - 0.5) * 44;
      weatherSeeds[i * 3 + 1] = wRand() * 20;
      weatherSeeds[i * 3 + 2] = (wRand() - 0.5) * 44;
      weatherPositions[i * 3] = weatherSeeds[i * 3];
      weatherPositions[i * 3 + 1] = weatherSeeds[i * 3 + 1];
      weatherPositions[i * 3 + 2] = weatherSeeds[i * 3 + 2];
    }
    const weatherGeo = new THREE.BufferGeometry();
    weatherGeo.setAttribute('position', new THREE.BufferAttribute(weatherPositions, 3));
    const weatherMat = new THREE.PointsMaterial({
      map: particleTex,
      color: '#fff6d1',
      size: 0.5,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const weatherPoints = new THREE.Points(weatherGeo, weatherMat);
    scene.add(weatherPoints);

    // Rain streak lines (slanted 3D rain drops anchored around player)
    const RAIN_COUNT = 260;
    const rainPositions = new Float32Array(RAIN_COUNT * 2 * 3);
    const rainSeeds = new Float32Array(RAIN_COUNT * 3);
    const rRand = seededRand(991);
    for (let i = 0; i < RAIN_COUNT; i++) {
      rainSeeds[i * 3] = (rRand() - 0.5) * 44;
      rainSeeds[i * 3 + 1] = rRand() * 22;
      rainSeeds[i * 3 + 2] = (rRand() - 0.5) * 44;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: '#bcd9f5',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const rainLines = new THREE.LineSegments(rainGeo, rainMat);
    rainLines.visible = false;
    scene.add(rainLines);
    let lightningFlash = 0;
    let nextFlashAt = 16;

    // Dynamic Composite Ground Loot (distinct item silhouettes + rarity rings + light beams)
    const groundItemGroup = new THREE.Group();
    scene.add(groundItemGroup);
    const groundItemMeshes = new Map<
      string,
      { group: THREE.Group; visual: ReturnType<typeof createGroundLootVisual>; key: string }
    >();
    const disposeGroundItemGroup = (grp: THREE.Group) => {
      grp.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (child.geometry !== groundItemHitGeo) child.geometry.dispose();
          if (child.material !== hitboxMat) {
            if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
            else child.material.dispose();
          }
        }
      });
    };

    // Pooled Projectiles (zero per-frame geometry allocation)
    const projArrowGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.88, 6);
    projArrowGeo.rotateX(Math.PI / 2);
    const projSpellGeo = new THREE.SphereGeometry(0.24, 10, 8);
    const projPool: THREE.Mesh[] = [];
    const projGroup = new THREE.Group();
    scene.add(projGroup);
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(projSpellGeo, new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      m.visible = false;
      projGroup.add(m);
      projPool.push(m);
    }

    // Pooled VFX Burst Particles
    const vfxGeo = new THREE.SphereGeometry(0.12, 6, 5);
    const vfxPool: THREE.Mesh[] = [];
    const vfxGroup = new THREE.Group();
    scene.add(vfxGroup);
    for (let i = 0; i < 120; i++) {
      const m = new THREE.Mesh(
        vfxGeo,
        new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 1 })
      );
      m.visible = false;
      vfxGroup.add(m);
      vfxPool.push(m);
    }

    // Pooled Melee Slash Arcs
    const slashGeo = new THREE.RingGeometry(0.95, 1.5, 18, 1, -Math.PI * 0.42, Math.PI * 0.84);
    slashGeo.rotateX(-Math.PI / 2);
    const slashPool: THREE.Mesh[] = [];
    const slashGroup = new THREE.Group();
    scene.add(slashGroup);
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(
        slashGeo,
        new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      m.visible = false;
      slashGroup.add(m);
      slashPool.push(m);
    }

    // Active ground click ripple
    const rippleMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.4, 0.7, 22),
      new THREE.MeshBasicMaterial({ color: '#e6c26e', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    rippleMesh.rotation.x = -Math.PI / 2;
    rippleMesh.visible = false;
    scene.add(rippleMesh);

    // Camera state
    let camYaw = 0.65;
    let camPitch = 0.66;
    let camDist = engine.save.settings.cameraZoom || 19;
    let isOrbitDragging = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let pointerDownOnCanvas = false;
    let pointerDownPos = { x: 0, y: 0 };

    // Keyboard input
    const keys: Record<string, boolean> = {};
    let lastSettingsZoom = engine.save.settings.cameraZoom || 19;
    let zoomPersistTimer: number | null = null;
    const clearAllKeys = () => {
      for (const k of Object.keys(keys)) delete keys[k];
      isOrbitDragging = false;
      pointerDownOnCanvas = false;
      onHoverRef.current(null);
    };
    clearKeysRef.current = clearAllKeys;

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) return;
      keys[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    const onBlur = () => clearAllKeys();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    // Raycasting
    const raycaster = new THREE.Raycaster();
    const mouseNdc = new THREE.Vector2();
    const updateNdc = (ev: PointerEvent | MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouseNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const resolveHit = (ev: PointerEvent | MouseEvent) => {
      updateNdc(ev);
      raycaster.setFromCamera(mouseNdc, camera);
      const targets = [...interactiveMeshes, groundItemGroup];
      const hits = raycaster.intersectObjects(targets, true);
      let groundHit: THREE.Intersection | null = null;
      for (const h of hits) {
        if (!h.object.visible) continue;
        let cur: THREE.Object3D | null = h.object;
        let visible = true;
        while (cur) {
          if (!cur.visible) {
            visible = false;
            break;
          }
          cur = cur.parent;
        }
        if (!visible) continue;
        const ud = h.object.userData;
        if (ud?.entityKind && ud.entityKind !== 'ground') {
          return { hit: h, kind: ud.entityKind as string, id: ud.entityId as string };
        }
        if (ud?.entityKind === 'ground' && !groundHit) {
          groundHit = h;
        }
      }
      if (groundHit) return { hit: groundHit, kind: 'ground', id: '' };
      return null;
    };

    const describeEntity = (kind: string, id: string): HoverInfo | null => {
      if (kind === 'enemy') {
        const e = engine.enemies.find((x) => x.spawnId === id && x.alive);
        if (!e) return null;
        const d = ENEMIES[e.defId];
        return { label: `${d.name} (Lv ${d.combatLevel})`, action: 'Attack', sublabel: `${e.hp}/${e.maxHp} HP`, color: '#f0827a' };
      }
      if (kind === 'npc') {
        const n = NPCS[id];
        if (!n) return null;
        return { label: n.name, action: 'Talk to', sublabel: n.title, color: '#f0d278' };
      }
      if (kind === 'object') {
        const o = WORLD_OBJECTS.find((x) => x.id === id);
        if (!o) return null;
        const dep = Boolean(engine.depletedObjects[o.id]);
        return {
          label: o.name,
          action: dep ? 'Respawning' : o.actionLabel,
          sublabel: o.levelReq ? `Lv ${o.levelReq} ${o.skill ?? ''}` : o.examine.slice(0, 40),
          color: '#7ed1eb',
        };
      }
      if (kind === 'world_event') {
        const ev = engine.worldEvent;
        if (!ev) return null;
        return { label: ev.name, action: 'Claim Event', sublabel: REGIONS[ev.region]?.name, color: ev.color };
      }
      if (kind === 'ground_item') {
        const gi = engine.groundItems.find((g) => g.id === id);
        if (!gi) return null;
        const item = ITEMS[gi.itemId];
        return { label: `${item?.name ?? gi.itemId}${gi.qty > 1 ? ` ×${gi.qty}` : ''}`, action: 'Take', color: '#e8c45e' };
      }
      return null;
    };

    let lastHoverTime = 0;
    const onPointerMove = (ev: PointerEvent) => {
      const cfg = engine.save.settings;
      if (isOrbitDragging) {
        const dx = ev.clientX - lastDragX;
        const dy = ev.clientY - lastDragY;
        lastDragX = ev.clientX;
        lastDragY = ev.clientY;
        const sens = cfg.cameraSensitivity ?? 1.0;
        const signX = cfg.invertOrbitX ? 1 : -1;
        const signY = cfg.invertOrbitY ? -1 : 1;
        camYaw += signX * dx * 0.007 * sens;
        camPitch = THREE.MathUtils.clamp(camPitch + signY * dy * 0.006 * sens, 0.34, 1.22);
        return;
      }
      if (titleRef.current || blockedRef.current) return;
      const now = performance.now();
      if (now - lastHoverTime < 65) return;
      lastHoverTime = now;
      const res = resolveHit(ev);
      if (res && res.kind !== 'ground') {
        onHoverRef.current(describeEntity(res.kind, res.id));
        renderer.domElement.style.cursor = 'pointer';
      } else {
        onHoverRef.current(null);
        renderer.domElement.style.cursor = 'default';
      }
    };

    const onPointerLeave = () => {
      onHoverRef.current(null);
      renderer.domElement.style.cursor = 'default';
    };

    const onPointerDown = (ev: PointerEvent) => {
      if (ev.target !== renderer.domElement || blockedRef.current) return;
      gameAudio.unlock();
      pointerDownOnCanvas = true;
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
      if (ev.button === 2 || ev.button === 1) {
        isOrbitDragging = true;
        lastDragX = ev.clientX;
        lastDragY = ev.clientY;
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      const startedOnCanvas = pointerDownOnCanvas;
      pointerDownOnCanvas = false;

      if (ev.button === 2 || ev.button === 1) {
        isOrbitDragging = false;
        if (!startedOnCanvas || ev.target !== renderer.domElement || blockedRef.current) return;
        const moved = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
        if (moved < 6 && ev.button === 2 && !titleRef.current) {
          const res = resolveHit(ev);
          if (res && res.kind !== 'ground') {
            if (res.kind === 'object') {
              const obj = WORLD_OBJECTS.find((o) => o.id === res.id);
              if (obj) {
                onContextRef.current({
                  x: ev.clientX,
                  y: ev.clientY,
                  title: obj.name,
                  actions: [
                    { label: obj.actionLabel, detail: obj.levelReq ? `Lv ${obj.levelReq}` : undefined, onSelect: () => engine.interactObject(obj.id) },
                    { label: 'Walk here', onSelect: () => engine.walkTo(obj.x, obj.z) },
                    { label: 'Examine', onSelect: () => engine.addLog('game', obj.examine) },
                  ],
                });
              }
            } else if (res.kind === 'enemy') {
              const e = engine.enemies.find((x) => x.spawnId === res.id && x.alive);
              if (e) {
                const d = ENEMIES[e.defId];
                onContextRef.current({
                  x: ev.clientX,
                  y: ev.clientY,
                  title: `${d.name} (Lv ${d.combatLevel})`,
                  actions: [
                    { label: 'Attack', onSelect: () => engine.interactEnemy(e.spawnId) },
                    { label: 'Examine', onSelect: () => engine.addLog('game', d.examine) },
                  ],
                });
              }
            } else if (res.kind === 'npc') {
              const n = NPCS[res.id];
              if (n) {
                onContextRef.current({
                  x: ev.clientX,
                  y: ev.clientY,
                  title: n.name,
                  actions: [
                    { label: 'Talk-to', onSelect: () => engine.interactNpc(n.id) },
                    ...(n.shopId ? [{ label: 'Trade', onSelect: () => engine.onOpenShop?.(n.shopId!) }] : []),
                    ...(n.role === 'banker' ? [{ label: 'Bank', onSelect: () => engine.onOpenBank?.() }] : []),
                    { label: 'Examine', onSelect: () => engine.addLog('game', n.examine) },
                  ],
                });
              }
            }
          }
        }
        return;
      }

      if (!startedOnCanvas || ev.target !== renderer.domElement || blockedRef.current) return;
      if (titleRef.current || ev.button !== 0) return;
      const moved = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (moved > 10) return;
      onContextRef.current(null);
      const res = resolveHit(ev);
      if (!res) return;
      if (res.kind === 'enemy') engine.interactEnemy(res.id);
      else if (res.kind === 'npc') engine.interactNpc(res.id);
      else if (res.kind === 'world_event') engine.interactWorldEvent();
      else if (res.kind === 'object') engine.interactObject(res.id);
      else if (res.kind === 'ground_item') engine.interactGroundItem(res.id);
      else if (engine.save.settings.movementMode !== 'wasd') engine.walkTo(res.hit.point.x, res.hit.point.z);
    };

    const onWheel = (ev: WheelEvent) => {
      if (ev.target !== renderer.domElement || blockedRef.current || titleRef.current) return;
      const cfg = engine.save.settings;
      const dir = cfg.invertZoom ? -1 : 1;
      const spd = cfg.zoomSensitivity ?? 1.0;
      camDist = THREE.MathUtils.clamp(camDist + dir * ev.deltaY * 0.015 * spd, 9, 34);
      lastSettingsZoom = camDist;
      if (zoomPersistTimer !== null) window.clearTimeout(zoomPersistTimer);
      zoomPersistTimer = window.setTimeout(() => {
        engine.updateSettings({ cameraZoom: Math.round(camDist * 10) / 10 }, true);
      }, 220);
    };

    const onContextPrevent = (e: MouseEvent) => e.preventDefault();

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });
    renderer.domElement.addEventListener('contextmenu', onContextPrevent);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // === MAIN RENDER LOOP ===
    const clock = new THREE.Clock();
    let frameId = 0;
    let lastLabelSync = 0;
    let lastPulseSeen = 0;
    let swingTimer = 0;
    let disposed = false;
    let appliedShadowQ = '';
    let appliedResScale = -1;
    let appliedFov = -1;
    let appliedFar = -1;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.08, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const now = Date.now();
      const cfg = engine.save.settings;
      const reducedMotion = Boolean(cfg.reducedMotion);

      // Sync Graphics settings live without remounting WebGL
      const targetExposure = cfg.exposure ?? 1.1;
      if (Math.abs(renderer.toneMappingExposure - targetExposure) > 0.005) {
        renderer.toneMappingExposure = targetExposure;
      }
      const targetRes = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio * (cfg.resolutionScale ?? 1), 2.5);
      if (Math.abs(appliedResScale - targetRes) > 0.01) {
        appliedResScale = targetRes;
        renderer.setPixelRatio(Math.max(0.5, targetRes));
        renderer.setSize(container.clientWidth, container.clientHeight);
      }
      const targetFov = cfg.cameraFov ?? 48;
      const targetFar = cfg.drawDistance ?? 440;
      if (Math.abs(appliedFov - targetFov) > 0.1 || Math.abs(appliedFar - targetFar) > 1) {
        appliedFov = targetFov;
        appliedFar = targetFar;
        camera.fov = targetFov;
        camera.far = targetFar;
        camera.updateProjectionMatrix();
      }
      if (!isSoftwareGl && appliedShadowQ !== (cfg.shadowQuality ?? 'medium')) {
        appliedShadowQ = cfg.shadowQuality ?? 'medium';
        if (appliedShadowQ === 'off') {
          renderer.shadowMap.enabled = false;
          sun.castShadow = false;
        } else {
          renderer.shadowMap.enabled = true;
          sun.castShadow = true;
          const sz = appliedShadowQ === 'high' ? 2048 : appliedShadowQ === 'low' ? 512 : 1024;
          if (sun.shadow.mapSize.x !== sz) {
            sun.shadow.mapSize.set(sz, sz);
            sun.shadow.map?.dispose();
            sun.shadow.map = null;
          }
        }
      }
      // Sync cameraZoom when updated from Settings slider
      if (Math.abs(cfg.cameraZoom - lastSettingsZoom) > 0.05) {
        lastSettingsZoom = cfg.cameraZoom;
        camDist = THREE.MathUtils.clamp(cfg.cameraZoom, 9, 34);
      }

      if (!titleRef.current) {
        if (!blockedRef.current) {
          const orbSens = cfg.cameraSensitivity ?? 1.0;
          const signX = cfg.invertOrbitX ? -1 : 1;
          const signY = cfg.invertOrbitY ? -1 : 1;
          if (keys['KeyQ'] || keys['ArrowLeft']) camYaw -= dt * 1.9 * orbSens * signX;
          if (keys['KeyE'] || keys['ArrowRight']) camYaw += dt * 1.9 * orbSens * signX;
          if (keys['ArrowUp']) camPitch = THREE.MathUtils.clamp(camPitch - dt * 0.9 * orbSens * signY, 0.34, 1.22);
          if (keys['ArrowDown']) camPitch = THREE.MathUtils.clamp(camPitch + dt * 0.9 * orbSens * signY, 0.34, 1.22);

          if (cfg.movementMode !== 'click') {
            let forward = 0;
            let right = 0;
            if (keys['KeyW']) forward += 1;
            if (keys['KeyS']) forward -= 1;
            if (keys['KeyA']) right -= 1;
            if (keys['KeyD']) right += 1;
            if (forward !== 0 || right !== 0) {
              const sinY = Math.sin(camYaw);
              const cosY = Math.cos(camYaw);
              const dx = -sinY * forward + cosY * right;
              const dz = -cosY * forward - sinY * right;
              engine.moveByKeyboard(dx, dz, dt);
            }
          }
        }
        engine.update(dt);
      }

      // Sync region lighting, fog, true 7-phase day/night cycle, cave darkness, and weather
      const reg = REGIONS[engine.save.region];
      const phase = engine.getDayPhase();
      const nightBright = THREE.MathUtils.clamp(cfg.nightBrightness ?? 0.55, 0.2, 1.0);
      const tCycle = (((engine.save.worldTime ?? 0.42) % 1) + 1) % 1;
      const sunAngle = (tCycle - 0.25) * Math.PI * 2;
      skyUniforms.uSunDir.value.set(Math.cos(sunAngle) * 0.72, Math.max(-0.2, Math.sin(sunAngle) * 0.85), 0.35).normalize();
      skyUniforms.uMoonDir.value.set(-Math.cos(sunAngle) * 0.72, Math.max(0.05, -Math.sin(sunAngle) * 0.82), -0.35).normalize();
      skyUniforms.uTime.value = elapsed;

      const nightAmt = reg.isDungeon
        ? 0.0
        : phase === 'late_night'
        ? 0.96
        : phase === 'night'
        ? 0.86
        : phase === 'dusk'
        ? 0.52
        : phase === 'sunset'
        ? 0.26
        : phase === 'dawn'
        ? 0.32
        : 0.0;
      skyUniforms.uNightFactor.value = THREE.MathUtils.lerp(skyUniforms.uNightFactor.value, reg.isDungeon ? 0 : nightAmt, 0.06);

      const dynSnap = engine.getSnapshot();
      const dynWeather = reg.isDungeon ? 'clear' : dynSnap.weather;
      const dynWInt = reg.isDungeon ? 0 : dynSnap.weatherIntensity;
      const stormDim = dynWeather === 'rain' ? dynWInt * 0.28 : dynWeather === 'fog' ? dynWInt * 0.16 : 0;

      // Occasional brief lightning flash during strong rain
      if (dynWeather === 'rain' && dynWInt > 0.6 && !reducedMotion && cfg.weatherEffects !== false) {
        nextFlashAt -= dt;
        if (nextFlashAt <= 0) {
          lightningFlash = 0.85;
          nextFlashAt = 16 + Math.random() * 24;
        }
      }
      lightningFlash = Math.max(0, lightningFlash - dt * 3.8);

      const fogBase = _targetColor.set(reg.isDungeon ? _caveColor : reg.fogColor);
      if (!reg.isDungeon && nightAmt > 0) {
        const tintCol = phase === 'dusk' ? _duskColor : phase === 'sunset' ? _sunsetColor : phase === 'dawn' ? _dawnColor : _nightColor;
        fogBase.lerp(tintCol, nightAmt * (1.0 - (nightBright - 0.55) * 0.25));
      }
      if (lightningFlash > 0.05) fogBase.lerp(_moonColor, lightningFlash * 0.55);
      (scene.background as THREE.Color).lerp(fogBase, 0.06);
      (scene.fog as THREE.FogExp2).color.copy(scene.background as THREE.Color);
      const weatherFogBoost = dynWeather === 'fog' ? 1.0 + dynWInt * 0.72 : dynWeather === 'rain' ? 1.0 + dynWInt * 0.34 : dynWeather === 'snow' ? 1.0 + dynWInt * 0.25 : 1.0;
      const ambMode =
        reg.isDungeon || cfg.weatherEffects === false || dynWeather === 'clear'
          ? 'none'
          : dynWeather;
      gameAudio.setWeatherAmbient(ambMode, ambMode === 'none' ? 0 : dynWInt);
      (scene.fog as THREE.FogExp2).density = THREE.MathUtils.lerp(
        (scene.fog as THREE.FogExp2).density,
        reg.fogDensity * (cfg.fogScale ?? 1.0) * (reg.isDungeon ? 1.08 : (1 + nightAmt * 0.38) * weatherFogBoost),
        0.05
      );

      const skyTop = _targetColor.set(reg.skyTop);
      if (!reg.isDungeon && nightAmt > 0) skyTop.lerp(_nightColor, Math.min(0.95, nightAmt * 0.96));
      skyUniforms.uTopColor.value.lerp(skyTop, 0.06);
      const skyHor = _targetColor.set(reg.skyHorizon);
      if (!reg.isDungeon && nightAmt > 0) {
        skyHor.lerp(phase === 'dusk' ? _duskColor : phase === 'sunset' ? _sunsetColor : phase === 'dawn' ? _dawnColor : _nightColor, nightAmt * 0.88);
      }
      skyUniforms.uHorizonColor.value.lerp(skyHor, 0.06);

      const sunCol = _targetColor.set(reg.sunHex);
      if (!reg.isDungeon && nightAmt > 0) {
        sunCol.lerp(phase === 'night' || phase === 'late_night' ? _moonColor : phase === 'sunset' ? _sunsetColor : phase === 'dusk' ? _duskColor : _dawnColor, Math.min(0.9, nightAmt * 0.88));
      }
      sun.color.lerp(sunCol, 0.06);

      const darknessFloor = reg.isDungeon ? 0.14 + nightBright * 0.42 : 0.12 + nightBright * 0.36;
      const targetSunInt = reg.isDungeon
        ? reg.sunIntensity * (0.28 + nightBright * 0.46)
        : reg.sunIntensity * Math.max(darknessFloor, (1 - nightAmt * 0.82) * (1 - stormDim)) + lightningFlash * 2.2;
      sun.intensity = THREE.MathUtils.lerp(sun.intensity, targetSunInt, 0.08);

      const targetHemiInt = reg.isDungeon
        ? 0.2 + nightBright * 0.44
        : Math.max(0.16 + nightBright * 0.36, 0.92 * (1 - nightAmt * 0.68) * (1 - stormDim * 0.5)) + lightningFlash * 0.8;
      hemi.intensity = THREE.MathUtils.lerp(hemi.intensity, targetHemiInt, 0.08);
      hemi.color.lerp(_targetColor.set(reg.isDungeon ? '#5d5370' : nightAmt > 0.6 ? '#3a4b78' : reg.ambientHex), 0.06);

      const lampIntensity = reg.isDungeon ? 2.8 : phase === 'night' || phase === 'late_night' ? 3.2 : phase === 'dusk' ? 2.4 : phase === 'sunset' ? 1.8 : phase === 'dawn' ? 1.7 : 0.85;
      for (const lm of lampMats) {
        lm.emissiveIntensity = THREE.MathUtils.lerp(lm.emissiveIntensity, lampIntensity, 0.05);
      }

      // Dynamic Player Carried Light (torch / brass lantern / warded candle / sunstone lantern)
      const activeLight = engine.getActiveLightSource();
      const darkBoost = reg.isDungeon ? 1.0 : THREE.MathUtils.clamp(nightAmt * 1.15 + 0.18, 0.18, 1.0);
      if (activeLight) {
        playerLight.color.lerp(_lightCol.set(activeLight.color), 0.15);
        const flicker = reducedMotion ? 1.0 : 0.94 + Math.sin(elapsed * 9.3) * 0.04 + Math.cos(elapsed * 15.1) * 0.025;
        playerLight.intensity = THREE.MathUtils.lerp(playerLight.intensity, 2.8 * darkBoost * flicker, 0.14);
        playerLight.distance = activeLight.radius;
        playerLight.position.set(
          engine.save.x + Math.sin(engine.playerFacing) * 0.55,
          groundHeightAt(engine.save.x, engine.save.z) + 2.15,
          engine.save.z + Math.cos(engine.playerFacing) * 0.55
        );
      } else {
        playerLight.intensity = THREE.MathUtils.lerp(playerLight.intensity, 0, 0.14);
      }

      // Assign the 6 nearest warm world PointLights around the player
      if (nightAmt > 0.18 || reg.isDungeon) {
        const px = engine.save.x;
        const pz = engine.save.z;
        const candidates = lightAnchors
          .map((a) => ({ a, d2: (a.x - px) * (a.x - px) + (a.z - pz) * (a.z - pz) }))
          .filter((it) => it.d2 < 2400)
          .sort((u, v) => u.d2 - v.d2);
        for (let i = 0; i < WORLD_POOL_COUNT; i++) {
          const pl = worldLightPool[i];
          const item = candidates[i];
          if (item) {
            pl.position.set(item.a.x, item.a.y, item.a.z);
            pl.color.set(item.a.color);
            const fl = reducedMotion ? 1 : 0.95 + Math.sin(elapsed * 6.5 + i * 2.1) * 0.05;
            pl.intensity = item.a.power * 2.1 * darkBoost * fl;
            pl.distance = 17;
          } else {
            pl.intensity = 0;
          }
        }
      } else {
        for (let i = 0; i < WORLD_POOL_COUNT; i++) worldLightPool[i].intensity = 0;
      }

      // Sync dynamic World Event 3D beacon
      const ev = engine.worldEvent;
      const evId = ev && ev.claimsLeft > 0 && ev.region === engine.save.region ? ev.id : null;
      if (evId !== activeWorldEventId) {
        if (activeWorldEventVisual) {
          worldEventGroup.remove(activeWorldEventVisual.root);
          activeWorldEventVisual = null;
        }
        activeWorldEventId = evId;
        if (ev && evId) {
          activeWorldEventVisual = createWorldEventMesh(ev);
          activeWorldEventVisual.root.position.y = groundHeightAt(ev.x, ev.z);
          activeWorldEventVisual.root.traverse((c) => {
            c.userData.entityKind = 'world_event';
            c.userData.entityId = ev.id;
          });
          worldEventGroup.add(activeWorldEventVisual.root);
        }
      }
      if (activeWorldEventVisual && !reducedMotion) {
        activeWorldEventVisual.spinPart.rotation.y = elapsed * 1.15;
        activeWorldEventVisual.spinPart.position.y = Math.sin(elapsed * 2.4) * 0.16;
        activeWorldEventVisual.ring.scale.setScalar(0.95 + Math.sin(elapsed * 3.0) * 0.08);
      }

      // Sync & gently follow active Companion Pet
      const curPetId = engine.save.activePetId ?? null;
      if (curPetId !== activePetVisualId) {
        if (activePetMesh) {
          petGroup.remove(activePetMesh);
          activePetMesh = null;
        }
        activePetVisualId = curPetId;
        if (curPetId && PETS[curPetId]) {
          activePetMesh = createPetModel(PETS[curPetId]);
          petGroup.add(activePetMesh);
          petGroup.position.set(engine.save.x - 1.4, groundHeightAt(engine.save.x, engine.save.z), engine.save.z - 1.4);
        }
      }
      if (activePetMesh) {
        const behindX = engine.save.x - Math.sin(engine.playerFacing + 0.65) * 1.65;
        const behindZ = engine.save.z - Math.cos(engine.playerFacing + 0.65) * 1.65;
        const distP = Math.hypot(behindX - petGroup.position.x, behindZ - petGroup.position.z);
        if (distP > 14) {
          petGroup.position.x = behindX;
          petGroup.position.z = behindZ;
        } else {
          petGroup.position.x = THREE.MathUtils.damp(petGroup.position.x, behindX, 4.5, dt);
          petGroup.position.z = THREE.MathUtils.damp(petGroup.position.z, behindZ, 4.5, dt);
        }
        const hop = !reducedMotion && distP > 0.35 ? Math.abs(Math.sin(elapsed * 8.5)) * 0.16 : Math.sin(elapsed * 2.6) * 0.04;
        const petBridgeH = isNearBridge(petGroup.position.x, petGroup.position.z);
        petGroup.position.y = groundHeightAt(petGroup.position.x, petGroup.position.z) + (petBridgeH !== null ? petBridgeH : 0) + hop;
        petGroup.rotation.y = Math.atan2(engine.save.x - petGroup.position.x, engine.save.z - petGroup.position.z);
      }

      // Subtle NPC living idle & face player when close
      if (cfg.ambientLife !== false) {
        for (const ne of npcEntries) {
          const d = Math.hypot(engine.save.x - ne.homeX, engine.save.z - ne.homeZ);
          if (d < 6.0) {
            ne.group.rotation.y = THREE.MathUtils.damp(
              ne.group.rotation.y,
              Math.atan2(engine.save.x - ne.homeX, engine.save.z - ne.homeZ),
              5,
              dt
            );
          } else {
            ne.group.rotation.y = THREE.MathUtils.damp(ne.group.rotation.y, ne.homeFacing, 2, dt);
          }
          if (!reducedMotion) {
            ne.group.position.y = ne.baseY + Math.sin(elapsed * 1.9 + ne.phase) * 0.02;
          }
        }
      }

      // Animate water UV, fountain ripples & lava glow pulse
      if (!reducedMotion) {
        waterTex.offset.y = (waterTex.offset.y + dt * 0.09) % 1;
        lavaMat.emissiveIntensity = 1.35 + Math.sin(elapsed * 2.4) * 0.35;
        const ringT = (elapsed * 0.75) % 1;
        fountain.waterRing.scale.setScalar(0.55 + ringT * 1.45);
        (fountain.waterRing.material as THREE.MeshBasicMaterial).opacity = (1 - ringT) * 0.55;
        fountain.waterTop.position.y = 0.72 + Math.sin(elapsed * 3.0) * 0.02;
      }

      // Rotate dungeon sigil rings
      if (!reducedMotion) {
        for (const sr of dungeonSigils) {
          sr.rotation.z = elapsed * 0.25;
        }
      }

      // Animate floating tutorial beacon toward current guide target
      const tutTarget = !titleRef.current ? engine.getTutorialTarget() : null;
      if (tutTarget) {
        const ty = groundHeightAt(tutTarget.x, tutTarget.z);
        tutorialBeaconGroup.visible = true;
        tutorialBeaconGroup.position.set(tutTarget.x, ty, tutTarget.z);
        if (!reducedMotion) {
          const pulse = 1 + Math.sin(elapsed * 3.8) * 0.14;
          beaconRing.scale.setScalar(pulse);
          beaconArrow.position.y = 3.15 + Math.sin(elapsed * 4.2) * 0.35;
          beaconArrow.rotation.y = elapsed * 1.4;
        }
      } else {
        tutorialBeaconGroup.visible = false;
      }

      // Animate clouds & birds (hide above dungeons or when ambientLife disabled)
      const showAmbient = cfg.ambientLife !== false;
      cloudGroup.visible = showAmbient && !reg.isDungeon;
      if (cloudGroup.visible && !reducedMotion) {
        for (const cl of clouds) {
          cl.mesh.position.x = cl.baseX + ((elapsed * cl.speed) % 270) - 135;
        }
      }
      for (const b of birds) {
        b.mesh.visible = showAmbient && !reg.isDungeon;
        if (b.mesh.visible && !reducedMotion) {
          const ang = elapsed * b.speed + b.phase;
          const bx = b.cx + Math.cos(ang) * b.r;
          const bz = b.cz + Math.sin(ang) * b.r;
          b.mesh.position.set(bx, b.y + Math.sin(elapsed * 1.4 + b.phase) * 0.8, bz);
          b.mesh.rotation.y = -ang;
          const flap = Math.sin(elapsed * 7.5 + b.phase) * 0.45;
          b.mesh.children[0].rotation.z = flap;
          b.mesh.children[1].rotation.z = -flap;
        }
      }

      // Animate ambient critters (sheep & rabbits)
      for (const c of critters) {
        c.mesh.visible = showAmbient;
        if (showAmbient && !reducedMotion) {
          const ang = elapsed * c.speed + c.phase;
          const nx = c.homeX + Math.sin(ang) * c.radius;
          const nz = c.homeZ + Math.cos(ang * 0.72) * c.radius;
          const dx = nx - c.mesh.position.x;
          const dz = nz - c.mesh.position.z;
          c.mesh.position.set(nx, groundHeightAt(nx, nz) + Math.abs(Math.sin(elapsed * 4 + c.phase)) * 0.08, nz);
          if (Math.hypot(dx, dz) > 0.001) c.mesh.rotation.y = Math.atan2(dx, dz);
        }
      }

      // Animate windmill sails & waving heraldic banners
      if (!reducedMotion && showAmbient) {
        windmill.blades.rotation.z = -elapsed * 0.52;
        for (let bi = 0; bi < wavingBanners.length; bi++) {
          wavingBanners[bi].rotation.x = Math.sin(elapsed * 2.4 + bi * 1.1) * 0.14;
        }
      }

      // Dynamic & biome weather particles
      const weather = dynWeather === 'snow' && dynWInt > 0.2 ? 'snow' : reg.weather ?? 'none';
      weatherPoints.visible = !reducedMotion && cfg.weatherEffects !== false && weather !== 'none';
      if (weatherPoints.visible) {
        const wColor =
          weather === 'snow'
            ? '#eaf6ff'
            : weather === 'sand'
            ? '#e8c27a'
            : weather === 'embers'
            ? '#ff7d3b'
            : weather === 'fireflies'
            ? '#a8ff8c'
            : weather === 'arcane'
            ? '#9ce8ff'
            : weather === 'mist'
            ? '#c8d6d0'
            : '#ffe89c';
        weatherMat.color.lerp(_targetColor.set(wColor), 0.12);
        weatherMat.opacity = weather === 'fireflies' ? 0.35 + nightAmt * 0.58 : 0.65;
        weatherMat.size = weather === 'snow' ? 0.52 : weather === 'sand' ? 0.35 : weather === 'fireflies' ? 0.42 + nightAmt * 0.24 : 0.44;
        const posAttr = weatherGeo.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const pwx = engine.save.x;
        const pwz = engine.save.z;
        for (let i = 0; i < WEATHER_COUNT; i++) {
          const sx = weatherSeeds[i * 3];
          const sy = weatherSeeds[i * 3 + 1];
          const sz = weatherSeeds[i * 3 + 2];
          let x = pwx + sx;
          let z = pwz + sz;
          let y = sy;
          if (weather === 'snow') {
            y = ((sy - elapsed * 2.2) % 20 + 20) % 20;
            x += Math.sin(elapsed * 0.8 + i) * 1.4;
          } else if (weather === 'embers') {
            y = ((sy + elapsed * 2.6) % 20);
            x += Math.sin(elapsed * 1.4 + i) * 0.9;
          } else if (weather === 'sand') {
            x = pwx + (((sx + elapsed * 7.5) % 44 + 44) % 44 - 22);
            y = 0.5 + (sy % 9);
          } else {
            y = 1.2 + ((sy + Math.sin(elapsed * 0.9 + i) * 1.8) % 14);
            z += Math.cos(elapsed * 0.5 + i) * 1.1;
          }
          arr[i * 3] = x;
          arr[i * 3 + 1] = y;
          arr[i * 3 + 2] = z;
        }
        posAttr.needsUpdate = true;
      }

      // Slanted 3D Rain streaks
      const showRain = !reducedMotion && cfg.weatherEffects !== false && dynWeather === 'rain' && dynWInt > 0.05;
      rainLines.visible = showRain;
      if (showRain) {
        rainMat.opacity = dynWInt * 0.52;
        const rAttr = rainGeo.attributes.position as THREE.BufferAttribute;
        const ra = rAttr.array as Float32Array;
        const px = engine.save.x;
        const pz = engine.save.z;
        for (let i = 0; i < RAIN_COUNT; i++) {
          const sx = rainSeeds[i * 3];
          const sy = rainSeeds[i * 3 + 1];
          const sz = rainSeeds[i * 3 + 2];
          const yTop = (((sy - elapsed * 19.0) % 22) + 22) % 22;
          const xTop = px + sx - (22 - yTop) * 0.14;
          const zTop = pz + sz;
          const o = i * 6;
          ra[o] = xTop;
          ra[o + 1] = yTop;
          ra[o + 2] = zTop;
          ra[o + 3] = xTop + 0.16;
          ra[o + 4] = yTop - 1.05;
          ra[o + 5] = zTop;
        }
        rAttr.needsUpdate = true;
      }

      // Update player visual rig & animations
      const bridgeH = isNearBridge(engine.save.x, engine.save.z);
      const py = groundHeightAt(engine.save.x, engine.save.z) + (bridgeH !== null ? bridgeH : 0);
      playerRig.root.position.set(engine.save.x, py, engine.save.z);
      playerRig.root.rotation.y = engine.playerFacing;
      updateRigAppearance(playerRig, engine.save.appearance, engine.save.equipment);
      playerRig.overheadRing.visible = engine.save.activePrayers.length > 0;
      if (playerRig.overheadRing.visible) {
        playerRig.overheadRing.rotation.z = elapsed * 1.4;
      }

      if (engine.playerAnimPulse !== lastPulseSeen) {
        lastPulseSeen = engine.playerAnimPulse;
        swingTimer = 0.42;
      }
      if (swingTimer > 0) swingTimer = Math.max(0, swingTimer - dt);

      const act = engine.playerAction;
      if (act === 'dead') {
        playerRig.bodyGroup.rotation.x = THREE.MathUtils.damp(playerRig.bodyGroup.rotation.x, -Math.PI / 2, 6, dt);
        playerRig.capeMesh.rotation.x = 0.14;
      } else {
        playerRig.bodyGroup.rotation.x = THREE.MathUtils.damp(playerRig.bodyGroup.rotation.x, 0, 8, dt);
        if (act === 'walk') {
          const isRun = engine.save.running && engine.save.runEnergy > 2;
          const freq = isRun ? 12.5 : 8.5;
          const amp = isRun ? 0.65 : 0.42;
          playerRig.leftLeg.rotation.x = Math.sin(elapsed * freq) * amp;
          playerRig.rightLeg.rotation.x = -Math.sin(elapsed * freq) * amp;
          playerRig.leftArm.rotation.x = -Math.sin(elapsed * freq) * amp * 0.7;
          playerRig.rightArm.rotation.x = Math.sin(elapsed * freq) * amp * 0.7;
          playerRig.bodyGroup.position.y = Math.abs(Math.sin(elapsed * freq)) * 0.08;
          playerRig.capeMesh.rotation.x = (isRun ? 0.56 : 0.34) + Math.sin(elapsed * freq * 0.8) * 0.1;
        } else if (act === 'chop' || act === 'mine' || act === 'smith' || act === 'build') {
          playerRig.leftLeg.rotation.x = 0;
          playerRig.rightLeg.rotation.x = 0;
          playerRig.rightArm.rotation.x = -1.25 + Math.sin(elapsed * 9.5) * 0.95;
          playerRig.leftArm.rotation.x = -0.45;
          playerRig.bodyGroup.position.y = 0;
          playerRig.capeMesh.rotation.x = 0.18 + Math.sin(elapsed * 3.0) * 0.04;
        } else if (act === 'fish') {
          playerRig.rightArm.rotation.x = -0.75 + Math.sin(elapsed * 3.0) * 0.12;
          playerRig.leftArm.rotation.x = -0.3;
          playerRig.leftLeg.rotation.x = 0;
          playerRig.rightLeg.rotation.x = 0;
          playerRig.capeMesh.rotation.x = 0.16 + Math.sin(elapsed * 1.8) * 0.03;
        } else if (swingTimer > 0) {
          playerRig.rightArm.rotation.x = -1.8 + (1 - swingTimer / 0.42) * 2.1;
          playerRig.capeMesh.rotation.x = 0.32;
        } else {
          playerRig.leftLeg.rotation.x = THREE.MathUtils.damp(playerRig.leftLeg.rotation.x, 0, 10, dt);
          playerRig.rightLeg.rotation.x = THREE.MathUtils.damp(playerRig.rightLeg.rotation.x, 0, 10, dt);
          playerRig.leftArm.rotation.x = THREE.MathUtils.damp(playerRig.leftArm.rotation.x, Math.sin(elapsed * 1.8) * 0.05, 8, dt);
          playerRig.rightArm.rotation.x = THREE.MathUtils.damp(playerRig.rightArm.rotation.x, -Math.sin(elapsed * 1.8) * 0.05, 8, dt);
          playerRig.bodyGroup.position.y = Math.sin(elapsed * 2.2) * 0.03;
          playerRig.capeMesh.rotation.x = 0.14 + Math.sin(elapsed * 2.0) * 0.03;
        }
      }

      // Estate visibility & upgrade props
      if (buildingMeshes['b_oak_estate']) {
        buildingMeshes['b_oak_estate'].visible = engine.save.estate.built;
      }
      for (const eu of estateUpgradeEntries) {
        eu.mesh.visible = Boolean(engine.save.estate[eu.key]);
      }

      // Update world objects (depletion, gather shake, farming growth, puzzle glows, discoveries)
      for (const obj of WORLD_OBJECTS) {
        const entry = objMap.get(obj.id);
        if (!entry) continue;
        const isAltState =
          obj.kind === 'broken_bridge'
            ? (engine.save.repairedStructures ?? []).includes(obj.id)
            : obj.kind === 'lore_stone' || obj.kind === 'secret_wall'
            ? (engine.save.discoveredSecrets ?? []).includes(obj.id)
            : Boolean(engine.depletedObjects[obj.id]);
        if (entry.depletedPart) {
          entry.activePart.visible = !isAltState;
          entry.depletedPart.visible = isAltState;
        }
        // Subtle shake on actively gathered tree or ore
        if (
          engine.gatheringObjectId === obj.id &&
          (act === 'chop' || act === 'mine') &&
          !reducedMotion
        ) {
          entry.activePart.rotation.z = Math.sin(elapsed * 28) * 0.055;
        } else {
          entry.activePart.rotation.z = 0;
        }
        if (obj.kind === 'farming_patch' && entry.cropMesh) {
          const plot = engine.save.farmingPlots[obj.id];
          if (plot?.cropId) {
            entry.cropMesh.visible = true;
            const ratio = Math.min(1, Math.max(0.25, (now - plot.plantedAt) / Math.max(1000, plot.readyAt - plot.plantedAt)));
            entry.cropMesh.scale.set(ratio, ratio, ratio);
            const mat = entry.cropMesh.material as THREE.MeshStandardMaterial;
            mat.color.set(now >= plot.readyAt ? '#e5c14c' : '#58a845');
          } else {
            entry.cropMesh.visible = false;
          }
        }
        if (obj.kind === 'waystone') {
          const crystal = entry.activePart.children[2];
          if (crystal) {
            crystal.rotation.y = elapsed * 1.2;
            crystal.position.y = 3.75 + Math.sin(elapsed * 2.4) * 0.16;
          }
        }
        if ((obj.kind === 'rune_pillar' || obj.kind === 'brazier') && obj.puzzleIndex) {
          const key = obj.kind === 'brazier' ? `vault_brazier_${obj.puzzleIndex}` : `briar_rune_${obj.puzzleIndex}`;
          const glow = entry.activePart.getObjectByName('puzzleGlow') as THREE.Mesh | undefined;
          if (glow) {
            const solved = Boolean(engine.save.solvedPuzzles[key]);
            glow.scale.setScalar(solved ? 1.55 : 0.72);
            (glow.material as THREE.MeshStandardMaterial).emissiveIntensity = solved ? 2.1 : 0.35;
          }
        }
      }

      // Target selection rings
      if (engine.targetEnemyId) {
        const te = engine.enemies.find((x) => x.spawnId === engine.targetEnemyId && x.alive);
        if (te) {
          const s = (ENEMIES[te.defId]?.scale ?? 1) * (1 + Math.sin(elapsed * 5.2) * 0.06);
          enemySelectRing.visible = true;
          enemySelectRing.position.set(te.x, groundHeightAt(te.x, te.z) + 0.08, te.z);
          enemySelectRing.scale.setScalar(s);
        } else {
          enemySelectRing.visible = false;
        }
      } else {
        enemySelectRing.visible = false;
      }

      if (engine.gatheringObjectId) {
        const go = WORLD_OBJECTS.find((x) => x.id === engine.gatheringObjectId);
        if (go) {
          gatherSelectRing.visible = true;
          gatherSelectRing.position.set(go.x, groundHeightAt(go.x, go.z) + 0.08, go.z);
          gatherSelectRing.scale.setScalar(1 + Math.sin(elapsed * 4.5) * 0.05);
        } else {
          gatherSelectRing.visible = false;
        }
      } else {
        gatherSelectRing.visible = false;
      }

      // Sync enemies
      for (const e of engine.enemies) {
        const em = enemyMap.get(e.spawnId);
        if (!em) continue;
        em.group.visible = e.alive;
        if (!e.alive) {
          em.telegraphRing.visible = false;
          continue;
        }
        const ey = groundHeightAt(e.x, e.z);
        em.group.position.set(e.x, ey, e.z);
        em.group.rotation.y = e.facing;
        const bob = Math.sin(elapsed * 3.2 + e.homeX) * 0.06;
        em.body.position.y = now < e.attackAnimUntil ? 0.22 : bob;
        const flashing = now < e.hitFlashUntil;
        const eDef = ENEMIES[e.defId];
        em.hitMaterials.forEach((m) => {
          m.emissive.set(flashing ? '#ff4433' : eDef.isBoss ? eDef.accentColor : '#000000');
          m.emissiveIntensity = flashing ? 0.8 : eDef.isBoss ? (e.enraged ? 0.95 : 0.4) : 0;
        });
        if (e.telegraph) {
          em.telegraphRing.visible = true;
          em.telegraphRing.position.set(e.telegraph.x, groundHeightAt(e.telegraph.x, e.telegraph.z) + 0.14, e.telegraph.z);
          const p = 1 - Math.max(0, (e.telegraph.triggersAt - now) / 2200);
          em.telegraphRing.scale.setScalar(e.telegraph.radius * (0.4 + p * 0.6));
        } else {
          em.telegraphRing.visible = false;
        }
      }

      // Sync Composite Ground Loot Meshes
      const aliveIds = new Set(engine.groundItems.map((g) => g.id));
      for (const [id, entry] of groundItemMeshes) {
        if (!aliveIds.has(id)) {
          groundItemGroup.remove(entry.group);
          disposeGroundItemGroup(entry.group);
          groundItemMeshes.delete(id);
        }
      }
      for (const gi of engine.groundItems) {
        const key = `${gi.itemId}:${gi.qty >= 250 ? 'big' : gi.qty >= 25 ? 'med' : 'sm'}`;
        let entry = groundItemMeshes.get(gi.id);
        if (entry && entry.key !== key) {
          groundItemGroup.remove(entry.group);
          disposeGroundItemGroup(entry.group);
          groundItemMeshes.delete(gi.id);
          entry = undefined;
        }
        if (!entry) {
          const grp = new THREE.Group();
          const visual = createGroundLootVisual(gi.itemId, gi.qty);
          visual.root.traverse((c) => {
            c.userData = { entityKind: 'ground_item', entityId: gi.id };
          });
          const hit = new THREE.Mesh(groundItemHitGeo, hitboxMat);
          hit.position.y = 0.45;
          hit.userData = { entityKind: 'ground_item', entityId: gi.id };
          grp.add(visual.root, hit);
          groundItemGroup.add(grp);
          entry = { group: grp, visual, key };
          groundItemMeshes.set(gi.id, entry);
        }
        entry.group.position.set(gi.x, groundHeightAt(gi.x, gi.z) + 0.04, gi.z);
        if (!reducedMotion) {
          entry.visual.spinPart.rotation.y = elapsed * 1.65;
          entry.visual.spinPart.position.y = Math.sin(elapsed * 3.1 + gi.x) * 0.06;
          if (entry.visual.beam) {
            (entry.visual.beam.material as THREE.MeshBasicMaterial).opacity = 0.14 + Math.sin(elapsed * 3.6 + gi.z) * 0.06;
          }
        }
      }

      // Sync Pooled Projectiles (oriented arrows + glowing spells)
      for (let i = 0; i < projPool.length; i++) {
        const pm = projPool[i];
        const pr = engine.projectiles[i];
        if (!pr) {
          pm.visible = false;
          continue;
        }
        pm.visible = true;
        pm.geometry = pr.kind === 'arrow' ? projArrowGeo : projSpellGeo;
        (pm.material as THREE.MeshBasicMaterial).color.set(pr.color);
        const t = Math.min(1, (now - pr.startTime) / pr.duration);
        const px = THREE.MathUtils.lerp(pr.startX, pr.targetX, t);
        const pz = THREE.MathUtils.lerp(pr.startZ, pr.targetZ, t);
        const arcH = pr.kind === 'arrow' ? 1.1 : 0.65;
        const pyP = THREE.MathUtils.lerp(pr.startY, pr.targetY, t) + Math.sin(t * Math.PI) * arcH;
        pm.position.set(px, pyP, pz);
        if (pr.kind === 'arrow') {
          pm.lookAt(pr.targetX, pr.targetY, pr.targetZ);
        } else {
          pm.rotation.set(elapsed * 4, elapsed * 5, 0);
        }
      }

      // Sync Pooled VFX Bursts
      let vIdx = 0;
      for (const burst of engine.vfxBursts) {
        const age = (now - burst.createdAt) / 720;
        if (age < 0 || age > 1) continue;
        const n = Math.min(burst.count, 10);
        for (let k = 0; k < n && vIdx < vfxPool.length; k++) {
          const vm = vfxPool[vIdx++];
          vm.visible = true;
          const seed = burst.id * 17 + k * 31;
          const ang = ((seed % 360) * Math.PI) / 180;
          const spd = burst.kind === 'slam_wave' ? 4.8 : burst.kind === 'level_burst' ? 3.2 : 2.1 + (k % 3) * 0.7;
          const spread = age * spd;
          const lift =
            burst.kind === 'level_burst'
              ? age * 3.4
              : burst.kind === 'heal_burst'
              ? age * 2.2
              : Math.sin(age * Math.PI) * (burst.kind === 'crit_burst' ? 1.8 : 1.0);
          vm.position.set(burst.x + Math.cos(ang) * spread, burst.y + lift, burst.z + Math.sin(ang) * spread);
          const sc = (1 - age) * (burst.kind === 'crit_burst' ? 1.45 : burst.kind === 'level_burst' ? 1.3 : 1.0);
          vm.scale.setScalar(Math.max(0.05, sc));
          const mat = vm.material as THREE.MeshBasicMaterial;
          mat.color.set(burst.color);
          mat.opacity = 1 - age;
        }
      }
      for (; vIdx < vfxPool.length; vIdx++) {
        vfxPool[vIdx].visible = false;
      }

      // Sync Pooled Melee Slash Arcs
      for (let i = 0; i < slashPool.length; i++) {
        const sm = slashPool[i];
        const arc = engine.slashArcs[i];
        if (!arc) {
          sm.visible = false;
          continue;
        }
        const t = (now - arc.createdAt) / arc.duration;
        if (t < 0 || t > 1) {
          sm.visible = false;
          continue;
        }
        sm.visible = true;
        sm.position.set(arc.x, arc.y + 1.05, arc.z);
        sm.rotation.y = arc.facing - Math.PI / 2 + (t - 0.5) * 0.85;
        sm.scale.setScalar(arc.scale * (0.85 + t * 0.35));
        const mat = sm.material as THREE.MeshBasicMaterial;
        mat.color.set(arc.color);
        mat.opacity = (1 - t) * 0.85;
      }

      // Active ground click ripple
      const latestRipple = engine.activeRipples[engine.activeRipples.length - 1];
      if (latestRipple && now - latestRipple.createdAt < 650) {
        const rt = (now - latestRipple.createdAt) / 650;
        rippleMesh.visible = true;
        rippleMesh.position.set(latestRipple.x, groundHeightAt(latestRipple.x, latestRipple.z) + 0.09, latestRipple.z);
        rippleMesh.scale.setScalar(0.5 + rt * 1.6);
        (rippleMesh.material as THREE.MeshBasicMaterial).color.set(latestRipple.color);
        (rippleMesh.material as THREE.MeshBasicMaterial).opacity = 1 - rt;
      } else {
        rippleMesh.visible = false;
      }

      // Smooth Camera Orbit / Follow + micro-shake
      if (titleRef.current) {
        const a = elapsed * 0.14;
        camera.position.set(Math.sin(a) * 28, 16, Math.cos(a) * 28 + 2);
        camera.lookAt(0, 1.5, 0);
      } else {
        const targetX = engine.save.x;
        const targetY = py + 1.4;
        const targetZ = engine.save.z;
        const shake = !reducedMotion && cfg.screenShake !== false && engine.cameraShake > 0 ? engine.cameraShake * 0.45 : 0;
        const sx = shake ? (Math.random() - 0.5) * shake : 0;
        const sy = shake ? (Math.random() - 0.5) * shake : 0;
        const cx = targetX + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
        const cy = targetY + Math.sin(camPitch) * camDist;
        const cz = targetZ + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, cx, 10, dt) + sx;
        camera.position.y = THREE.MathUtils.damp(camera.position.y, cy, 10, dt) + sy;
        camera.position.z = THREE.MathUtils.damp(camera.position.z, cz, 10, dt);
        camera.lookAt(targetX, targetY, targetZ);

        sun.position.set(targetX + 24, targetY + 34, targetZ + 22);
        sun.target.position.set(targetX, targetY, targetZ);
      }

      skyDome.position.copy(camera.position);
      renderer.render(scene, camera);

      // Update projected HTML labels at ~18Hz
      if (now - lastLabelSync > 55 && !titleRef.current) {
        lastLabelSync = now;
        const w = container.clientWidth;
        const h = container.clientHeight;
        const next: ProjectedLabel[] = [];

        const project = (wx: number, wy: number, wz: number) => {
          _vec3.set(wx, wy, wz).project(camera);
          if (_vec3.z > 1) return null;
          return { x: (_vec3.x * 0.5 + 0.5) * w, y: (-_vec3.y * 0.5 + 0.5) * h };
        };

        for (const ft of engine.floatingTexts) {
          const p = (now - ft.createdAt) / ft.duration;
          const pt = project(ft.x, ft.y + p * 1.4, ft.z);
          if (pt) {
            next.push({ id: `ft_${ft.id}`, x: pt.x, y: pt.y, text: ft.text, kind: ft.kind, opacity: 1 - Math.max(0, (p - 0.65) / 0.35) });
          }
        }

        for (const npc of Object.values(NPCS)) {
          if (Math.hypot(npc.x - engine.save.x, npc.z - engine.save.z) > 28) continue;
          const pt = project(npc.x, groundHeightAt(npc.x, npc.z) + 2.75, npc.z);
          if (!pt) continue;
          const qReady = npc.questIds?.some((qid) => engine.canTurnInQuest(qid));
          const qAvail = npc.questIds?.some((qid) => !engine.save.quests[qid]?.started && !engine.save.quests[qid]?.completed);
          if (qReady) next.push({ id: `qq_${npc.id}`, x: pt.x, y: pt.y - 16, text: '?', kind: 'quest_done' });
          else if (qAvail) next.push({ id: `qa_${npc.id}`, x: pt.x, y: pt.y - 16, text: '!', kind: 'quest_avail' });
          if (cfg.showNpcNames !== false) {
            next.push({ id: `npc_${npc.id}`, x: pt.x, y: pt.y, text: npc.name, kind: 'npc_name' });
          }
        }

        if (cfg.showEnemyBars !== false) {
          for (const e of engine.enemies) {
            if (!e.alive || e.region !== engine.save.region) continue;
            const def = ENEMIES[e.defId];
            if (!def) continue;
            const dist = Math.hypot(e.x - engine.save.x, e.z - engine.save.z);
            if (dist > 32) continue;
            if (e.hp < e.maxHp || def.isBoss || e.inCombatWithPlayer) {
              const pt = project(e.x, groundHeightAt(e.x, e.z) + 2.6 * (def.scale ?? 1), e.z);
              if (pt) {
                next.push({
                  id: `ehp_${e.spawnId}`,
                  x: pt.x,
                  y: pt.y,
                  text: def.name,
                  kind: 'enemy_hp',
                  hpRatio: e.hp / e.maxHp,
                  isBoss: def.isBoss,
                });
              }
            }
          }
        }

        if (cfg.showGroundLabels !== false) {
          for (const gi of engine.groundItems) {
            if (gi.region !== engine.save.region) continue;
            const dist = Math.hypot(gi.x - engine.save.x, gi.z - engine.save.z);
            if (dist > 26) continue;
            const pt = project(gi.x, groundHeightAt(gi.x, gi.z) + 1.15, gi.z);
            if (!pt) continue;
            const item = ITEMS[gi.itemId];
            const rHex = RARITY_COLOR_HEX[item?.rarity ?? 'common'] ?? '#e8d9be';
            next.push({
              id: `gloot_${gi.id}`,
              x: pt.x,
              y: pt.y,
              text: `${item?.name ?? gi.itemId}${gi.qty > 1 ? ` ×${gi.qty}` : ''}`,
              kind: 'ground_loot',
              entityId: gi.id,
              color: rHex,
              qty: gi.qty,
            });
          }
        }

        setLabels(next);
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      gameAudio.setWeatherAmbient('none', 0);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (zoomPersistTimer !== null) window.clearTimeout(zoomPersistTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('contextmenu', onContextPrevent);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      grassTex.dispose();
      grassBumpTex.dispose();
      cobbleTex.dispose();
      cobbleBumpTex.dispose();
      roadTex.dispose();
      roadEdgeAlphaTex.dispose();
      awningRedTex.dispose();
      awningBlueTex.dispose();
      awningGoldTex.dispose();
      trailTex.dispose();
      boardwalkTex.dispose();
      flagstoneTex.dispose();
      sandTex.dispose();
      snowTex.dispose();
      roadMatCache.forEach((m) => m.dispose());
      roadGeos.forEach((g) => g.dispose());
      riverGeos.forEach((g) => g.dispose());
      railMat.dispose();
      railPostGeo.dispose();
      beaconRingGeo.dispose();
      beaconRingMat.dispose();
      beaconArrowGeo.dispose();
      beaconArrowMat.dispose();
      woodTex.dispose();
      stoneTex.dispose();
      shingleTex.dispose();
      barkTex.dispose();
      waterTex.dispose();
      shadowTex.dispose();
      particleTex.dispose();
      for (const [, entry] of groundItemMeshes) disposeGroundItemGroup(entry.group);
      groundItemMeshes.clear();
      skyGeo.dispose();
      skyMat.dispose();
      projArrowGeo.dispose();
      projSpellGeo.dispose();
      vfxGeo.dispose();
      slashGeo.dispose();
      weatherGeo.dispose();
      weatherMat.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      hitboxMat.dispose();
      npcHitGeo.dispose();
      smallObjHitGeo.dispose();
      flatObjHitGeo.dispose();
      enemyBaseHitGeo.dispose();
      groundItemHitGeo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [engine]);

  if (webglError) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[#181410] text-[#f3ead8] p-6">
        <div className="rpg-panel p-6 max-w-md text-center">
          <h2 className="font-display text-xl mb-2">3D Viewport Unavailable</h2>
          <p className="text-sm text-[#c7bca7]">{webglError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div ref={mountRef} className="w-full h-full" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {labels.map((l) => {
          if (l.kind === 'enemy_hp') {
            return (
              <div
                key={l.id}
                className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center gap-0.5"
                style={{ left: l.x, top: l.y }}
              >
                <span
                  className={`text-[11px] font-semibold tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] whitespace-nowrap ${
                    l.isBoss ? 'text-[#f7c85c]' : 'text-[#f3ead8]'
                  }`}
                >
                  {l.text}
                </span>
                <div className={`${l.isBoss ? 'w-24 h-2' : 'w-14 h-1.5'} bg-black/80 border border-black/90 rounded-sm overflow-hidden`}>
                  <div
                    className="h-full bg-[#c93e34] transition-all duration-150"
                    style={{ width: `${Math.max(0, Math.min(100, (l.hpRatio ?? 1) * 100))}%` }}
                  />
                </div>
              </div>
            );
          }
          if (l.kind === 'quest_avail' || l.kind === 'quest_done') {
            return (
              <div
                key={l.id}
                className={`absolute -translate-x-1/2 -translate-y-1/2 font-display font-bold text-lg drop-shadow-[0_2px_3px_rgba(0,0,0,0.95)] ${
                  l.kind === 'quest_done' ? 'text-[#66e0a3]' : 'text-[#f5ca56]'
                }`}
                style={{ left: l.x, top: l.y }}
              >
                {l.text}
              </div>
            );
          }
          if (l.kind === 'npc_name') {
            return (
              <div
                key={l.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-[11px] font-medium text-[#f0dca8] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] whitespace-nowrap"
                style={{ left: l.x, top: l.y }}
              >
                {l.text}
              </div>
            );
          }
          if (l.kind === 'ground_loot') {
            return (
              <button
                key={l.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (l.entityId) engine.interactGroundItem(l.entityId);
                }}
                className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 text-[10px] font-semibold tracking-wide whitespace-nowrap bg-[#14110e]/88 border border-[#6e5a38]/75 hover:border-[#f0c76e] hover:bg-[#241c13]/95 transition-colors shadow-[0_2px_6px_rgba(0,0,0,0.65)] cursor-pointer rounded-[3px]"
                style={{ left: l.x, top: l.y, color: l.color ?? '#f3ead8' }}
              >
                {l.text}
              </button>
            );
          }
          const colorCls =
            l.kind === 'miss'
              ? 'text-[#7db8f0]'
              : l.kind === 'poison'
              ? 'text-[#5ee07b]'
              : l.kind === 'heal'
              ? 'text-[#6be8a5]'
              : l.kind === 'loot'
              ? 'text-[#ffd76a] text-[13px]'
              : l.kind === 'crit'
              ? 'text-[#ffd15c] text-base'
              : l.kind === 'level'
              ? 'text-[#ffe178] text-sm font-display'
              : 'text-[#ff5f52]';
          return (
            <div
              key={l.id}
              className={`absolute -translate-x-1/2 -translate-y-1/2 font-mono font-bold text-sm drop-shadow-[0_2px_2px_rgba(0,0,0,0.95)] tabular-nums whitespace-nowrap ${colorCls}`}
              style={{ left: l.x, top: l.y, opacity: l.opacity ?? 1 }}
            >
              {l.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};
