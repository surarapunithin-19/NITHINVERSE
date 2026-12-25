import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { COLOR_PALETTES } from '../data/nithinData';
import type {
  ColorPaletteId,
  FloatingCalloutAnchor,
  UniverseMode,
} from '../types/universe';
import {
  buildAllUniverseShapes,
  NEURAL_EDGE_COUNT,
  PARTICLE_COUNT,
  PHONE_PARTICLE_COUNT,
  resolveCalloutOverlaps,
  type CalloutBox,
} from '../utils/particleShapes';
import {
  generateBackgroundAsteroids,
  sculptAsteroidVertices,
  stepBackgroundAsteroid,
} from '../utils/backgroundCosmos';

interface UniverseCanvasProps {
  mode: UniverseMode;
  paletteId: ColorPaletteId;
  splitApart: boolean;
  growTrigger: number;
  burstTrigger: number;
  searchQuery: string;
  reducedMotion: boolean;
  anchors: FloatingCalloutAnchor[];
  calloutRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
  lineRefs: React.MutableRefObject<Record<string, SVGLineElement | null>>;
  dotRefs: React.MutableRefObject<Record<string, SVGCircleElement | null>>;
}

const _projVec = new THREE.Vector3();
const _centerProj = new THREE.Vector3();
const _targetColorA = new THREE.Color();
const _targetColorB = new THREE.Color();
const _targetColorCore = new THREE.Color();
const _asteroidDummy = new THREE.Object3D();
const _asteroidTint = new THREE.Color();

const SHOOTING_STAR_COUNT = 5;
const SHOOTING_STAR_SEGMENTS = 24;

interface ShootingStarSlot {
  active: boolean;
  age: number;
  duration: number;
  trailLength: number;
  origin: THREE.Vector3;
  velocity: THREE.Vector3;
  positions: Float32Array;
  geo: THREE.BufferGeometry;
  mat: THREE.ShaderMaterial;
  line: THREE.Line;
  headMat: THREE.SpriteMaterial;
  headSprite: THREE.Sprite;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createNebulaBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 12, 256, 256, 256);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  grad.addColorStop(0.35, 'rgba(79, 70, 229, 0.13)');
  grad.addColorStop(0.7, 'rgba(15, 23, 42, 0.04)');
  grad.addColorStop(1, 'rgba(2, 4, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarCoreTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 2, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  grad.addColorStop(0.14, 'rgba(186, 230, 253, 0.72)');
  grad.addColorStop(0.4, 'rgba(56, 189, 248, 0.22)');
  grad.addColorStop(0.72, 'rgba(56, 189, 248, 0.05)');
  grad.addColorStop(1, 'rgba(2, 4, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAsteroidBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 42; i++) {
    const x = ((i * 73) % 128);
    const y = ((i * 41 + 19) % 128);
    const r = 4 + (i % 9);
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, 'rgba(42, 42, 42, 0.8)');
    g.addColorStop(0.7, 'rgba(165, 165, 165, 0.45)');
    g.addColorStop(1, 'rgba(128, 128, 128, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export const UniverseCanvas: React.FC<UniverseCanvasProps> = ({
  mode,
  paletteId,
  splitApart,
  growTrigger,
  burstTrigger,
  searchQuery,
  reducedMotion,
  anchors,
  calloutRefs,
  lineRefs,
  dotRefs,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Store reactive props in refs so WebGL mounts once and never resets on HUD updates
  const modeRef = useRef<UniverseMode>(mode);
  const paletteRef = useRef<ColorPaletteId>(paletteId);
  const splitRef = useRef<boolean>(splitApart);
  const searchRef = useRef<string>(searchQuery);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const anchorsRef = useRef<FloatingCalloutAnchor[]>(anchors);
  const growWaveRef = useRef<number>(1.0);
  const burstWaveRef = useRef<number>(0.0);
  const triggerShapeSwapRef = useRef<((nextMode: UniverseMode) => void) | null>(null);

  useEffect(() => {
    if (modeRef.current !== mode) {
      modeRef.current = mode;
      triggerShapeSwapRef.current?.(mode);
    }
  }, [mode]);

  useEffect(() => {
    paletteRef.current = paletteId;
  }, [paletteId]);

  useEffect(() => {
    splitRef.current = splitApart;
  }, [splitApart]);

  useEffect(() => {
    searchRef.current = searchQuery;
  }, [searchQuery]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    anchorsRef.current = anchors;
  }, [anchors]);

  useEffect(() => {
    if (growTrigger > 0) {
      growWaveRef.current = 0.0;
    }
  }, [growTrigger]);

  useEffect(() => {
    if (burstTrigger > 0) {
      burstWaveRef.current = 1.0;
      growWaveRef.current = 0.15;
    }
  }, [burstTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isCompactPhone = width < 768;
    const isPortraitPhone = isCompactPhone && height > width;

    // 2.5x denser particle cloud on phones (25,000 vs 10,000 on desktop)
    const particleBudget = isCompactPhone ? PHONE_PARTICLE_COUNT : PARTICLE_COUNT;
    const shapes = buildAllUniverseShapes(particleBudget, NEURAL_EDGE_COUNT);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02040a);
    scene.fog = new THREE.FogExp2(0x02040a, 0.026);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 140);
    camera.position.set(
      isPortraitPhone ? 0.2 : 0.4,
      isPortraitPhone ? 0.45 : 0.65,
      isPortraitPhone ? 11.4 : 9.2,
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl && !isCompactPhone,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('data-testid', 'nithinverse-canvas');
    renderer.domElement.setAttribute('data-particle-budget', String(particleBudget));
    renderer.domElement.setAttribute('data-active-particles', String(particleBudget));
    renderer.domElement.setAttribute('data-dpr', String(pixelRatio));
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0x60a5fa, 0x090d1f, 0.72);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.35);
    keyLight.position.set(6, 8, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x818cf8, 1.05);
    rimLight.position.set(-7, -4, -6);
    scene.add(rimLight);

    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl && !isCompactPhone) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.78,
        0.62,
        0.16,
      );
      composer.addPass(bloomPass);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(isCompactPhone ? 0 : -0.68, 0.04, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = isPortraitPhone ? 5.2 : 4.4;
    controls.maxDistance = isPortraitPhone ? 17.5 : 15.5;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.75;
    controls.update();

    let isUserDragging = false;
    let lastDragEndTime = 0;
    let spinEaseFactor = 1.0;

    const handleControlStart = () => {
      isUserDragging = true;
    };
    const handleControlEnd = () => {
      isUserDragging = false;
      lastDragEndTime = performance.now();
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('end', handleControlEnd);

    const universeGroup = new THREE.Group();
    universeGroup.rotation.y = 0.45;
    scene.add(universeGroup);

    const nebulaTex = createNebulaBackdropTexture();
    const nebulaMat = new THREE.SpriteMaterial({
      map: nebulaTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const nebulaSprite = new THREE.Sprite(nebulaMat);
    nebulaSprite.scale.set(14, 14, 1);
    nebulaSprite.position.set(0, 0, -2.5);
    scene.add(nebulaSprite);

    // Deep slow-floating twinkling starfield
    const starCount = isCompactPhone ? 1150 : 1550;
    const starPositions = new Float32Array(starCount * 3);
    const starPhase = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      const r = 16 + Math.random() * 44;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      starPhase[i] = Math.random() * Math.PI * 2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhase, 1));
    const starMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uMotionScale: { value: reducedMotionRef.current ? 0.0 : 1.0 },
      },
      vertexShader: `
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uMotionScale;
        varying float vAlpha;
        void main() {
          vec3 driftPos = position + vec3(
            sin(uTime * 0.18 + aPhase) * 0.16,
            cos(uTime * 0.16 + aPhase * 1.3) * 0.14,
            sin(uTime * 0.14 + aPhase * 0.7) * 0.16
          ) * uMotionScale;
          vec4 mvPosition = modelViewMatrix * vec4(driftPos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          float twinkle = 0.5 + 0.5 * sin((uTime * 0.55 * uMotionScale) + aPhase);
          vAlpha = 0.25 + twinkle * 0.55;
          gl_PointSize = (15.0 * uPixelRatio) / max(1.0, -mvPosition.z);
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float dist = length(uv) * 2.0;
          if (dist > 1.0) discard;
          float glow = exp(-dist * dist * 6.5) * (1.0 - smoothstep(0.75, 1.0, dist));
          gl_FragColor = vec4(0.74, 0.88, 1.0, glow * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const starCoreTex = createStarCoreTexture();

    // Shooting stars with crisp comet heads & fading trails (spawning every 2–4 seconds across every view)
    const shootingStarsGroup = new THREE.Group();
    scene.add(shootingStarsGroup);

    const trailTAttr = new Float32Array(SHOOTING_STAR_SEGMENTS);
    for (let s = 0; s < SHOOTING_STAR_SEGMENTS; s++) {
      trailTAttr[s] = s / (SHOOTING_STAR_SEGMENTS - 1);
    }

    const shootingStars: ShootingStarSlot[] = [];
    for (let i = 0; i < SHOOTING_STAR_COUNT; i++) {
      const positions = new Float32Array(SHOOTING_STAR_SEGMENTS * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('aTrailT', new THREE.BufferAttribute(trailTAttr, 1));

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uFade: { value: 0 },
          uHeadColor: { value: new THREE.Color(0xdbeafe) },
          uTailColor: { value: new THREE.Color(0x6366f1) },
        },
        vertexShader: `
          attribute float aTrailT;
          varying float vTrailT;
          void main() {
            vTrailT = aTrailT;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uFade;
          uniform vec3 uHeadColor;
          uniform vec3 uTailColor;
          varying float vTrailT;
          void main() {
            float trailCurve = pow(vTrailT, 2.25);
            vec3 col = mix(uTailColor, uHeadColor, smoothstep(0.3, 1.0, vTrailT));
            gl_FragColor = vec4(col, trailCurve * uFade * 0.94);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const line = new THREE.Line(geo, mat);
      line.visible = false;
      line.frustumCulled = false;
      shootingStarsGroup.add(line);

      const headMat = new THREE.SpriteMaterial({
        map: starCoreTex,
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const headSprite = new THREE.Sprite(headMat);
      headSprite.scale.set(0.44, 0.44, 1);
      headSprite.visible = false;
      shootingStarsGroup.add(headSprite);

      shootingStars.push({
        active: false,
        age: 0,
        duration: 1.0,
        trailLength: 3.4,
        origin: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        positions,
        geo,
        mat,
        line,
        headMat,
        headSprite,
      });
    }

    let nextMeteorTimer = 0.65;
    const spawnShootingStar = () => {
      const slot = shootingStars.find((m) => !m.active) || shootingStars[0];
      const side = Math.random() < 0.5 ? -1 : 1;
      slot.origin.set(
        side * (5.2 + Math.random() * 6.8),
        2.2 + Math.random() * 5.2,
        -10.0 - Math.random() * 8.5,
      );
      const speed = 13.5 + Math.random() * 5.5;
      const angle = side > 0 ? Math.PI + (0.26 + Math.random() * 0.4) : -(0.26 + Math.random() * 0.4);
      slot.velocity.set(
        Math.cos(angle) * speed,
        -Math.abs(Math.sin(angle)) * speed * 0.66 - 2.1,
        (Math.random() - 0.5) * 2.5,
      );
      slot.age = 0;
      slot.duration = 1.1 + Math.random() * 0.4;
      slot.trailLength = 3.8 + Math.random() * 1.6;
      slot.active = true;
      slot.line.visible = !reducedMotionRef.current;
      slot.headSprite.visible = !reducedMotionRef.current;
    };

    // Moving small faceted rocky asteroids drifting across the deep background
    const asteroidCount = isCompactPhone ? 20 : 28;
    const asteroidConfigs = generateBackgroundAsteroids(asteroidCount, 909);
    const asteroidGeo = new THREE.IcosahedronGeometry(1, 1);
    sculptAsteroidVertices(asteroidGeo.attributes.position.array as Float32Array, 42);
    asteroidGeo.computeVertexNormals();
    const asteroidBumpTex = createAsteroidBumpTexture();
    const asteroidMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.1,
      bumpMap: asteroidBumpTex,
      bumpScale: 0.09,
      flatShading: true,
      emissive: new THREE.Color(0x0b1526),
      emissiveIntensity: 0.24,
    });
    const asteroidMesh = new THREE.InstancedMesh(asteroidGeo, asteroidMat, asteroidCount);
    asteroidMesh.frustumCulled = false;
    for (let i = 0; i < asteroidCount; i++) {
      const cfg = asteroidConfigs[i];
      _asteroidDummy.position.set(cfg.x, cfg.y, cfg.z);
      _asteroidDummy.rotation.set(cfg.rx, cfg.ry, cfg.rz);
      _asteroidDummy.scale.set(
        cfg.scale * cfg.stretchX,
        cfg.scale * cfg.stretchY,
        cfg.scale * cfg.stretchZ,
      );
      _asteroidDummy.updateMatrix();
      asteroidMesh.setMatrixAt(i, _asteroidDummy.matrix);
      asteroidMesh.setColorAt(i, _asteroidTint.setHex(cfg.tintHex));
    }
    asteroidMesh.instanceMatrix.needsUpdate = true;
    if (asteroidMesh.instanceColor) {
      asteroidMesh.instanceColor.needsUpdate = true;
    }
    scene.add(asteroidMesh);

    // Main morphing particle cloud
    const initialShape = shapes[modeRef.current];
    const particleGeo = new THREE.BufferGeometry();
    const posA = new Float32Array(initialShape.positions);
    const posB = new Float32Array(initialShape.positions);
    const intA = new Float32Array(initialShape.intensity);
    const intB = new Float32Array(initialShape.intensity);
    const randAttr = new Float32Array(particleBudget * 3);
    for (let i = 0; i < particleBudget; i++) {
      randAttr[i * 3] = Math.random();
      randAttr[i * 3 + 1] = Math.random();
      randAttr[i * 3 + 2] = Math.random();
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(posA, 3));
    particleGeo.setAttribute('aTarget', new THREE.BufferAttribute(posB, 3));
    particleGeo.setAttribute('aIntensityA', new THREE.BufferAttribute(intA, 1));
    particleGeo.setAttribute('aIntensityB', new THREE.BufferAttribute(intB, 1));
    particleGeo.setAttribute('aRandom', new THREE.BufferAttribute(randAttr, 3));
    particleGeo.setDrawRange(0, particleBudget);

    const initialPalette =
      COLOR_PALETTES.find((p) => p.id === paletteRef.current) || COLOR_PALETTES[0];

    const particleMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 1.0 },
        uSplit: { value: 0.0 },
        uGrow: { value: 1.0 },
        uBurst: { value: 0.0 },
        uPixelRatio: { value: pixelRatio },
        uCameraDist: { value: camera.position.length() },
        uMotionScale: { value: reducedMotionRef.current ? 0.0 : 1.0 },
        uDensityScale: { value: isCompactPhone ? 0.54 : 0.88 },
        uPrimaryColor: { value: new THREE.Color(...initialPalette.primary) },
        uSecondaryColor: { value: new THREE.Color(...initialPalette.secondary) },
        uCoreColor: { value: new THREE.Color(...initialPalette.core) },
        uPointerBoost: { value: 0.0 },
        uSearchBoost: { value: 0.0 },
      },
      vertexShader: `
        attribute vec3 aTarget;
        attribute float aIntensityA;
        attribute float aIntensityB;
        attribute vec3 aRandom;

        uniform float uTime;
        uniform float uMorph;
        uniform float uSplit;
        uniform float uGrow;
        uniform float uBurst;
        uniform float uPixelRatio;
        uniform float uCameraDist;
        uniform float uMotionScale;
        uniform float uPointerBoost;
        uniform float uSearchBoost;

        varying float vIntensity;
        varying float vMixSeed;
        varying float vGrowAlpha;
        varying float vDepthFade;

        void main() {
          float eased = smoothstep(0.0, 1.0, uMorph);
          vec3 basePos = mix(position, aTarget, eased);
          float baseInt = mix(aIntensityA, aIntensityB, eased);

          // Silky orbital swirl during 3-second mode transitions
          float morphArc = sin(eased * 3.14159265);
          vec3 swirlAxis = cross(vec3(0.0, 1.0, 0.0), basePos + vec3(0.001, 0.0, 0.001));
          float swirlLen = length(swirlAxis);
          if (swirlLen > 0.0001) {
            basePos += (swirlAxis / swirlLen) * (morphArc * 0.45 * uMotionScale);
          }

          // Gentle relaxing breathing + subtle organic drift
          float breathScale = 1.0 + 0.013 * sin(uTime * 0.68) * uMotionScale;
          float driftPhase = uTime * 0.62 + aRandom.x * 6.2831;
          vec3 organicOffset = vec3(
            sin(driftPhase + basePos.y * 1.5),
            cos(driftPhase * 0.85 + basePos.x * 1.4),
            sin(driftPhase * 1.05 + basePos.z * 1.5)
          ) * ((0.018 + uPointerBoost * 0.014) * uMotionScale);

          vec3 splitDir = normalize(basePos + vec3(0.0001, 0.0002, 0.0001));
          float hemiPush = sign(basePos.z + 0.0001) * 1.15;
          vec3 splitOffset = (splitDir * (1.25 + aRandom.y * 1.8) + vec3(0.0, 0.0, hemiPush)) * uSplit;

          float burstArc = sin(clamp(uBurst, 0.0, 1.0) * 3.14159);
          vec3 burstOffset = splitDir * (burstArc * (0.9 + aRandom.z * 1.35) * uMotionScale);

          vec3 finalPos = basePos * breathScale + organicOffset + splitOffset + burstOffset;

          float distNorm = clamp(length(basePos) / 4.8, 0.0, 1.0);
          float growGate = smoothstep(distNorm - 0.14, distNorm + 0.04, uGrow * 1.16);
          vGrowAlpha = mix(0.04, 1.0, growGate);
          finalPos *= mix(0.28, 1.0, growGate);

          vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float viewZ = max(1.2, -mvPosition.z);
          float depthNorm = clamp((uCameraDist - viewZ) / 4.6 + 0.5, 0.0, 1.0);
          vDepthFade = mix(0.24, 1.22, smoothstep(0.0, 1.0, depthNorm));
          float depthSize = mix(0.62, 1.28, depthNorm);

          // Traveling cosmic/synaptic shimmer wave across all 5 shapes
          float waveVal = 0.5 + 0.5 * sin(basePos.x * 1.12 - basePos.y * 0.72 - uTime * 1.32 * uMotionScale + aRandom.z * 1.4);
          float synapticBoost = pow(waveVal, 3.0) * 0.24 * uMotionScale;
          float pulse = 0.88 + 0.12 * sin((uTime * 1.3 * uMotionScale) + aRandom.z * 12.0);
          vIntensity = clamp(baseInt * pulse + synapticBoost + morphArc * 0.28 + uSearchBoost * 0.22 + uBurst * 0.45, 0.18, 1.38);
          vMixSeed = aRandom.y;

          float baseSize = mix(15.0, 31.0, baseInt) * (0.76 + aRandom.x * 0.5) * (1.0 + uBurst * 0.32 * uMotionScale);
          gl_PointSize = (baseSize * depthSize * uPixelRatio) / viewZ;
        }
      `,
      fragmentShader: `
        uniform vec3 uPrimaryColor;
        uniform vec3 uSecondaryColor;
        uniform vec3 uCoreColor;
        uniform float uDensityScale;

        varying float vIntensity;
        varying float vMixSeed;
        varying float vGrowAlpha;
        varying float vDepthFade;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float dist = length(uv) * 2.0;
          if (dist > 1.0) discard;

          // Brighter, sharper Gaussian core with soft glow halo (no flat solid-white center)
          float sharpCore = exp(-dist * dist * 13.5);
          float softGlow = exp(-dist * dist * 3.1) * (1.0 - smoothstep(0.76, 1.0, dist));

          vec3 tint = mix(uPrimaryColor, uSecondaryColor, vMixSeed);
          vec3 highlightTint = mix(tint * 1.28, uCoreColor, 0.42);
          vec3 col = mix(tint * 1.12, highlightTint, sharpCore * 0.72);
          col = min(col, vec3(0.94));

          float shapeAlpha = clamp(sharpCore * 0.74 + softGlow * 0.44, 0.0, 0.92);
          float alpha = shapeAlpha * (0.42 + vIntensity * 0.62) * vDepthFade * vGrowAlpha * uDensityScale;

          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particleCloud = new THREE.Points(particleGeo, particleMat);
    universeGroup.add(particleCloud);

    // Subtle neural connection filaments so the 3D shape stays crisp
    const edgePositions = new Float32Array(NEURAL_EDGE_COUNT * 2 * 3);
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.042,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const neuralLines = new THREE.LineSegments(edgeGeo, edgeMat);
    universeGroup.add(neuralLines);

    const updateNeuralEdges = (
      shapeA: ReturnType<typeof buildAllUniverseShapes>[UniverseMode],
      shapeB: ReturnType<typeof buildAllUniverseShapes>[UniverseMode],
      morphFactor: number,
      splitFactor: number,
    ) => {
      const posAttr = edgeGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const edges = shapeB.edgeIndices;

      for (let i = 0; i < NEURAL_EDGE_COUNT; i++) {
        const idxA = edges[i * 2];
        const idxB = edges[i * 2 + 1];

        for (let end = 0; end < 2; end++) {
          const pIdx = end === 0 ? idxA : idxB;
          const ax = shapeA.positions[pIdx * 3];
          const ay = shapeA.positions[pIdx * 3 + 1];
          const az = shapeA.positions[pIdx * 3 + 2];

          const bx = shapeB.positions[pIdx * 3];
          const by = shapeB.positions[pIdx * 3 + 1];
          const bz = shapeB.positions[pIdx * 3 + 2];

          let x = ax + (bx - ax) * morphFactor;
          let y = ay + (by - ay) * morphFactor;
          let z = az + (bz - az) * morphFactor;

          if (splitFactor > 0.001) {
            const len = Math.sqrt(x * x + y * y + z * z) || 1;
            x += (x / len) * 1.4 * splitFactor;
            y += (y / len) * 1.4 * splitFactor;
            z += ((z / len) * 1.4 + Math.sign(z || 1) * 1.1) * splitFactor;
          }

          const outOffset = (i * 2 + end) * 3;
          arr[outOffset] = x;
          arr[outOffset + 1] = y;
          arr[outOffset + 2] = z;
        }
      }
      posAttr.needsUpdate = true;
    };

    // Faded background orbital lines that frame space softly without competing with the shape
    const ringGroup = new THREE.Group();
    universeGroup.add(ringGroup);

    const ringConfigs = [
      { radius: 3.45, tube: 0.0028, tiltX: 0.95, tiltY: 0.3, color: 0x38bdf8, opacity: 0.075 },
      { radius: 3.95, tube: 0.0024, tiltX: -0.62, tiltY: 0.78, color: 0x818cf8, opacity: 0.055 },
      { radius: 4.45, tube: 0.0022, tiltX: 0.38, tiltY: -0.95, color: 0x60a5fa, opacity: 0.042 },
    ];
    const orbitalRings: THREE.Mesh[] = [];
    ringConfigs.forEach((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 8, 140);
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(cfg.tiltX, cfg.tiltY, 0);
      ringGroup.add(mesh);
      orbitalRings.push(mesh);
    });

    // Oracle cosmic astrolabe star core + counter-rotating gyroscope rings (visible in Oracle mode)
    const oracleGroup = new THREE.Group();
    oracleGroup.visible = modeRef.current === 'oracle';
    universeGroup.add(oracleGroup);

    const oracleStarMat = new THREE.SpriteMaterial({
      map: starCoreTex,
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const oracleStarSprite = new THREE.Sprite(oracleStarMat);
    oracleStarSprite.scale.set(2.35, 2.35, 1);
    oracleGroup.add(oracleStarSprite);

    const oracleHaloMat = new THREE.SpriteMaterial({
      map: nebulaTex,
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const oracleHaloSprite = new THREE.Sprite(oracleHaloMat);
    oracleHaloSprite.scale.set(4.8, 4.8, 1);
    oracleGroup.add(oracleHaloSprite);

    const oracleGyroConfigs = [
      { radius: 1.59, tube: 0.0036, tiltX: 0.58, tiltY: -0.35, speedX: 0.0, speedY: 0.24, speedZ: 0.14, baseOpacity: 0.34 },
      { radius: 2.94, tube: 0.0044, tiltX: 0.34, tiltY: 0.18, speedX: 0.16, speedY: -0.22, speedZ: 0.08, baseOpacity: 0.3 },
      { radius: 3.34, tube: 0.0044, tiltX: -0.52, tiltY: -0.34, speedX: -0.14, speedY: 0.18, speedZ: -0.12, baseOpacity: 0.26 },
      { radius: 3.74, tube: 0.0042, tiltX: 0.86, tiltY: 0.44, speedX: 0.12, speedY: -0.15, speedZ: 0.16, baseOpacity: 0.22 },
    ];
    const oracleGyroRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; cfg: (typeof oracleGyroConfigs)[number] }[] = [];
    oracleGyroConfigs.forEach((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 8, 140);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: cfg.baseOpacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(cfg.tiltX, cfg.tiltY, 0);
      oracleGroup.add(mesh);
      oracleGyroRings.push({ mesh, mat, cfg });
    });

    // Black hole event horizon core + Fresnel photon rim halo (visible in Singularity mode)
    const eventHorizonGeo = new THREE.SphereGeometry(1.13, 40, 40);
    const eventHorizonMat = new THREE.MeshBasicMaterial({ color: 0x010205 });
    const eventHorizonMesh = new THREE.Mesh(eventHorizonGeo, eventHorizonMat);
    eventHorizonMesh.scale.setScalar(0.001);
    eventHorizonMesh.visible = false;
    universeGroup.add(eventHorizonMesh);

    const photonRimGeo = new THREE.SphereGeometry(1.22, 40, 40);
    const photonRimMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0x7dd3fc) },
        uOpacity: { value: 0.0 },
      },
      vertexShader: `
        varying vec3 vNormalDir;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormalDir = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormalDir;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(1.0 - max(0.0, dot(vNormalDir, vViewDir)), 3.8);
          gl_FragColor = vec4(uColor, fresnel * uOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const photonRimMesh = new THREE.Mesh(photonRimGeo, photonRimMat);
    photonRimMesh.visible = false;
    universeGroup.add(photonRimMesh);

    // Radial warp-speed light streaks flaring smoothly during mode morphs (matching reference transitions)
    const WARP_STREAK_COUNT = 120;
    const warpPositions = new Float32Array(WARP_STREAK_COUNT * 2 * 3);
    for (let wIdx = 0; wIdx < WARP_STREAK_COUNT; wIdx++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const dx = Math.sin(phi) * Math.cos(theta);
      const dy = Math.cos(phi);
      const dz = Math.sin(phi) * Math.sin(theta);
      const rInner = 1.4 + Math.random() * 2.2;
      const rOuter = rInner + 2.6 + Math.random() * 4.5;
      warpPositions[wIdx * 6] = dx * rInner;
      warpPositions[wIdx * 6 + 1] = dy * rInner;
      warpPositions[wIdx * 6 + 2] = dz * rInner;
      warpPositions[wIdx * 6 + 3] = dx * rOuter;
      warpPositions[wIdx * 6 + 4] = dy * rOuter;
      warpPositions[wIdx * 6 + 5] = dz * rOuter;
    }
    const warpGeo = new THREE.BufferGeometry();
    warpGeo.setAttribute('position', new THREE.BufferAttribute(warpPositions, 3));
    const warpMat = new THREE.LineBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const warpLines = new THREE.LineSegments(warpGeo, warpMat);
    warpLines.visible = false;
    universeGroup.add(warpLines);

    let prevMode: UniverseMode = modeRef.current;
    let nextMode: UniverseMode = modeRef.current;
    let morphProgress = 1.0;
    let splitValue = splitRef.current ? 1.0 : 0.0;
    let eventHorizonScale = modeRef.current === 'singularity' ? 1.0 : 0.0;
    let oracleScale = modeRef.current === 'oracle' ? 1.0 : 0.0;

    updateNeuralEdges(shapes[prevMode], shapes[nextMode], 1.0, splitValue);

    triggerShapeSwapRef.current = (targetMode: UniverseMode) => {
      const currA = particleGeo.attributes.position as THREE.BufferAttribute;
      const currB = particleGeo.attributes.aTarget as THREE.BufferAttribute;
      const arrA = currA.array as Float32Array;
      const arrB = currB.array as Float32Array;

      const curIntA = particleGeo.attributes.aIntensityA as THREE.BufferAttribute;
      const curIntB = particleGeo.attributes.aIntensityB as THREE.BufferAttribute;
      const intArrA = curIntA.array as Float32Array;
      const intArrB = curIntB.array as Float32Array;

      const s = morphProgress * morphProgress * (3 - 2 * morphProgress);
      for (let i = 0; i < arrA.length; i++) {
        arrA[i] = arrA[i] + (arrB[i] - arrA[i]) * s;
      }
      for (let i = 0; i < intArrA.length; i++) {
        intArrA[i] = intArrA[i] + (intArrB[i] - intArrA[i]) * s;
      }

      const targetShape = shapes[targetMode];
      arrB.set(targetShape.positions);
      intArrB.set(targetShape.intensity);

      currA.needsUpdate = true;
      currB.needsUpdate = true;
      curIntA.needsUpdate = true;
      curIntB.needsUpdate = true;

      prevMode = nextMode;
      nextMode = targetMode;
      morphProgress = 0.0;
    };

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    let pointerBoost = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerTarget.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerTarget.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerBoost = 1.0;
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      controls.target.set(w < 768 ? 0 : -0.68, 0.04, 0);
      controls.update();
      const nextPr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextPr);
      renderer.setSize(w, h);
      renderer.domElement.setAttribute('data-dpr', String(nextPr));
      if (composer) {
        composer.setSize(w, h);
      }
      if (bloomPass) {
        bloomPass.resolution.set(w, h);
      }
      particleMat.uniforms.uPixelRatio.value = nextPr;
      starMat.uniforms.uPixelRatio.value = nextPr;
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let isDisposed = false;

    const afterDraw = (cb: () => void) => {
      if (isDisposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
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

    let lastTime = performance.now();
    const startTime = lastTime;

    // Adaptive FPS particle governor
    let activeParticleRatio = 1.0;
    let frameDeltaEwmaMs = 16.6;
    let lastAdaptTime = lastTime;

    const updateProjectedCallouts = (w: number, h: number) => {
      const currentAnchors = anchorsRef.current;
      const splitExpand = 1 + splitValue * 0.42;

      _centerProj.set(0, 0, 0).applyMatrix4(universeGroup.matrixWorld).project(camera);
      const shapeCx = (_centerProj.x * 0.5 + 0.5) * w;
      const shapeCy = (-_centerProj.y * 0.5 + 0.5) * h;

      const activeBoxes: CalloutBox[] = [];
      const cardMap: Record<string, HTMLButtonElement> = {};
      const lineMap: Record<string, SVGLineElement | null> = {};
      const dotMap: Record<string, SVGCircleElement | null> = {};

      const minX = w < 768 ? 8 : 316;
      const maxX = w < 768 ? w - 8 : w - 14;
      const minY = w < 768 ? 104 : 70;
      const maxY = w < 768 ? h - 82 : h - 110;

      const shapeWorldRadiusMap: Record<UniverseMode, number> = {
        cortex: 2.75,
        andromeda: 4.15,
        genome: 3.75,
        oracle: 3.95,
        singularity: 4.1,
      };
      const worldR = (shapeWorldRadiusMap[modeRef.current] ?? 3.2) * (1 + splitValue * 0.25);
      const focalPx = (h * 0.5) / Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const projectedR = (worldR / Math.max(1.5, camera.position.length())) * focalPx;

      const shapeRx = w < 768
        ? Math.min(w * 0.34, projectedR * 0.72)
        : Math.min((maxX - minX) * 0.4, projectedR * 0.98);
      const shapeRy = w < 768
        ? Math.min((maxY - minY) * 0.31, projectedR * 0.78)
        : Math.min((maxY - minY) * 0.41, projectedR * 0.92);

      for (let i = 0; i < currentAnchors.length; i++) {
        const anchor = currentAnchors[i];
        const cardEl = calloutRefs.current[anchor.id];
        const lineEl = lineRefs.current[anchor.id];
        const dotEl = dotRefs.current[anchor.id];
        if (!cardEl) continue;

        _projVec.set(
          anchor.localPos[0] * splitExpand,
          anchor.localPos[1] * splitExpand,
          anchor.localPos[2] * splitExpand,
        );
        _projVec.applyMatrix4(universeGroup.matrixWorld);
        _projVec.project(camera);

        const inFront = _projVec.z < 1.0 && _projVec.z > -1.0;
        if (!inFront || growWaveRef.current < 0.35) {
          cardEl.style.opacity = '0';
          cardEl.style.pointerEvents = 'none';
          if (lineEl) lineEl.style.opacity = '0';
          if (dotEl) dotEl.style.opacity = '0';
          continue;
        }

        const anchorX = (_projVec.x * 0.5 + 0.5) * w;
        const anchorY = (-_projVec.y * 0.5 + 0.5) * h;

        // Radial push vector outward from shape center so labels stay outside the 3D silhouette
        let radX = anchorX - shapeCx;
        let radY = anchorY - shapeCy;
        const radLen = Math.hypot(radX, radY) || 1;
        radX /= radLen;
        radY /= radLen;

        const boxW = Math.max(96, cardEl.offsetWidth || (w < 768 ? 132 : 172));
        const boxH = Math.max(30, cardEl.offsetHeight || 36);

        activeBoxes.push({
          id: anchor.id,
          anchorX,
          anchorY,
          x: shapeCx + radX * (shapeRx + boxW * 0.5 + (w < 768 ? 14 : 26)),
          y: shapeCy + radY * (shapeRy + boxH * 0.5 + (w < 768 ? 12 : 22)),
          width: boxW,
          height: boxH,
        });
        cardMap[anchor.id] = cardEl;
        lineMap[anchor.id] = lineEl;
        dotMap[anchor.id] = dotEl;
      }

      resolveCalloutOverlaps(
        activeBoxes,
        { minX, maxX, minY, maxY },
        12,
        { cx: shapeCx, cy: shapeCy, rx: shapeRx, ry: shapeRy },
      );

      for (let i = 0; i < activeBoxes.length; i++) {
        const box = activeBoxes[i];
        const cardEl = cardMap[box.id];
        const lineEl = lineMap[box.id];
        const dotEl = dotMap[box.id];

        cardEl.style.transform = `translate3d(${box.x.toFixed(1)}px, ${box.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        cardEl.style.opacity = '1';
        cardEl.style.pointerEvents = 'auto';

        if (lineEl) {
          lineEl.setAttribute('x1', box.anchorX.toFixed(1));
          lineEl.setAttribute('y1', box.anchorY.toFixed(1));
          lineEl.setAttribute('x2', box.x.toFixed(1));
          lineEl.setAttribute('y2', box.y.toFixed(1));
          lineEl.style.opacity = '0.4';
        }
        if (dotEl) {
          dotEl.setAttribute('cx', box.anchorX.toFixed(1));
          dotEl.setAttribute('cy', box.anchorY.toFixed(1));
          dotEl.style.opacity = '0.8';
        }
      }
    };

    const tick = () => {
      if (isDisposed) return;

      const now = performance.now();
      const rawDtMs = now - lastTime;
      const dt = Math.min(rawDtMs / 1000, 0.1);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;
      const isReduced = reducedMotionRef.current;
      const motionScale = isReduced ? 0.0 : 1.0;

      // Adaptive frame-rate particle scaling on GPU devices
      if (!isSoftwareGl && rawDtMs > 0 && rawDtMs < 250) {
        frameDeltaEwmaMs = frameDeltaEwmaMs * 0.9 + rawDtMs * 0.1;
        if (now - lastAdaptTime > 1600) {
          let changed = false;
          if (frameDeltaEwmaMs > 25.5 && activeParticleRatio > 0.42) {
            activeParticleRatio = Math.max(0.4, activeParticleRatio - 0.14);
            changed = true;
          } else if (frameDeltaEwmaMs < 18.2 && activeParticleRatio < 1.0) {
            activeParticleRatio = Math.min(1.0, activeParticleRatio + 0.08);
            changed = true;
          }
          if (changed) {
            lastAdaptTime = now;
            const activeCount = Math.floor(particleBudget * activeParticleRatio);
            particleGeo.setDrawRange(0, activeCount);
            edgeGeo.setDrawRange(0, Math.floor(NEURAL_EDGE_COUNT * 2 * activeParticleRatio));
            renderer.domElement.setAttribute('data-active-particles', String(activeCount));
          }
        }
      }

      // Smooth 3-second morph transition between shapes (fast & calm under reduced motion)
      if (morphProgress < 1.0) {
        const morphStep = isReduced ? dt * 3.0 : dt / 3.0;
        morphProgress = Math.min(1.0, morphProgress + morphStep);
        const eased = morphProgress * morphProgress * (3 - 2 * morphProgress);
        particleMat.uniforms.uMorph.value = eased;
        updateNeuralEdges(shapes[prevMode], shapes[nextMode], eased, splitValue);
      }

      const splitTarget = splitRef.current ? 1.0 : 0.0;
      const prevSplit = splitValue;
      splitValue = THREE.MathUtils.damp(splitValue, splitTarget, 4.5, dt);
      particleMat.uniforms.uSplit.value = splitValue;
      if (Math.abs(splitValue - prevSplit) > 0.002) {
        const eased = morphProgress * morphProgress * (3 - 2 * morphProgress);
        updateNeuralEdges(shapes[prevMode], shapes[nextMode], eased, splitValue);
      }

      if (growWaveRef.current < 1.0) {
        const growSpeed = burstWaveRef.current > 0.05 ? 1.1 : 0.42;
        growWaveRef.current = Math.min(1.0, growWaveRef.current + dt * growSpeed);
      }
      particleMat.uniforms.uGrow.value = growWaveRef.current;

      if (burstWaveRef.current > 0.001) {
        burstWaveRef.current = THREE.MathUtils.damp(burstWaveRef.current, 0.0, 2.7, dt);
      } else {
        burstWaveRef.current = 0.0;
      }
      particleMat.uniforms.uBurst.value = burstWaveRef.current;

      const activePal =
        COLOR_PALETTES.find((p) => p.id === paletteRef.current) || COLOR_PALETTES[0];
      _targetColorA.setRGB(...activePal.primary);
      _targetColorB.setRGB(...activePal.secondary);
      _targetColorCore.setRGB(...activePal.core);
      (particleMat.uniforms.uPrimaryColor.value as THREE.Color).lerp(
        _targetColorA,
        Math.min(1, dt * 4),
      );
      (particleMat.uniforms.uSecondaryColor.value as THREE.Color).lerp(
        _targetColorB,
        Math.min(1, dt * 4),
      );
      (particleMat.uniforms.uCoreColor.value as THREE.Color).lerp(
        _targetColorCore,
        Math.min(1, dt * 4),
      );
      edgeMat.color.lerp(_targetColorA, Math.min(1, dt * 4));
      (photonRimMat.uniforms.uColor.value as THREE.Color).lerp(_targetColorA, Math.min(1, dt * 4));
      oracleStarMat.color.lerp(_targetColorCore, Math.min(1, dt * 4));
      oracleHaloMat.color.lerp(_targetColorA, Math.min(1, dt * 4));
      for (let g = 0; g < oracleGyroRings.length; g++) {
        oracleGyroRings[g].mat.color.lerp(g % 2 === 0 ? _targetColorCore : _targetColorA, Math.min(1, dt * 4));
      }

      const isSingularity = modeRef.current === 'singularity';
      const targetHorizon = isSingularity ? 1.0 : 0.0;
      eventHorizonScale = THREE.MathUtils.damp(eventHorizonScale, targetHorizon, 5.0, dt);
      if (eventHorizonScale > 0.02) {
        eventHorizonMesh.visible = true;
        eventHorizonMesh.scale.setScalar(eventHorizonScale);
        photonRimMesh.visible = true;
        photonRimMesh.scale.setScalar(eventHorizonScale);
        photonRimMat.uniforms.uOpacity.value = eventHorizonScale * 0.72;
      } else {
        eventHorizonMesh.visible = false;
        photonRimMesh.visible = false;
      }

      const isOracle = modeRef.current === 'oracle';
      oracleScale = THREE.MathUtils.damp(oracleScale, isOracle ? 1.0 : 0.0, 4.5, dt);
      if (oracleScale > 0.02) {
        oracleGroup.visible = true;
        const oracleExpand = 0.68 + 0.32 * oracleScale;
        oracleGroup.scale.setScalar(oracleExpand * (1 + splitValue * 0.2));
        const starPulse = 1 + 0.09 * Math.sin(elapsed * 2.2) * motionScale;
        oracleStarSprite.scale.set(2.35 * starPulse, 2.35 * starPulse, 1);
        oracleStarMat.opacity = oracleScale * 0.92;
        oracleHaloMat.opacity = oracleScale * 0.54;
        for (let g = 0; g < oracleGyroRings.length; g++) {
          const ring = oracleGyroRings[g];
          ring.mat.opacity = ring.cfg.baseOpacity * oracleScale;
          ring.mesh.rotation.x += dt * ring.cfg.speedX * motionScale;
          ring.mesh.rotation.y += dt * ring.cfg.speedY * motionScale;
          ring.mesh.rotation.z += dt * ring.cfg.speedZ * motionScale;
        }
      } else {
        oracleGroup.visible = false;
      }

      edgeMat.opacity = THREE.MathUtils.damp(
        edgeMat.opacity,
        (isSingularity
          ? 0.02
          : modeRef.current === 'cortex' || isOracle
            ? 0.088
            : 0.058) +
          burstWaveRef.current * 0.08 * motionScale,
        5.0,
        dt,
      );

      // Radial warp streaks during morphs & Enter burst
      const morphArcFade = morphProgress < 1.0 ? Math.sin(morphProgress * Math.PI) : 0.0;
      const targetWarp = Math.max(morphArcFade * 0.36, burstWaveRef.current * 0.42) * motionScale;
      warpMat.opacity = THREE.MathUtils.damp(warpMat.opacity, targetWarp, 6.0, dt);
      warpLines.visible = warpMat.opacity > 0.01;
      if (warpLines.visible) {
        warpLines.rotation.z += dt * 0.45 * motionScale;
        const warpScale = 1.0 + morphArcFade * 0.42;
        warpLines.scale.setScalar(warpScale);
      }

      const hasSearch = searchRef.current.trim().length > 0 ? 1.0 : 0.0;
      particleMat.uniforms.uSearchBoost.value = THREE.MathUtils.damp(
        particleMat.uniforms.uSearchBoost.value,
        hasSearch,
        6.0,
        dt,
      );

      if (isUserDragging) {
        spinEaseFactor = THREE.MathUtils.damp(spinEaseFactor, 0.0, 9.0, dt);
      } else if (now - lastDragEndTime > 650) {
        spinEaseFactor = THREE.MathUtils.damp(spinEaseFactor, 1.0, 1.35, dt);
      }

      pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pointerTarget.x, 2.8, dt);
      pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pointerTarget.y, 2.8, dt);
      pointerBoost = THREE.MathUtils.damp(pointerBoost, 0, 2.5, dt);
      particleMat.uniforms.uPointerBoost.value = pointerBoost;

      // Slow, relaxing cosmic rotation across all shapes
      const idleSpinRate = 0.046 * spinEaseFactor + burstWaveRef.current * 0.24;
      universeGroup.rotation.y += dt * idleSpinRate * motionScale;
      universeGroup.rotation.x = THREE.MathUtils.damp(
        universeGroup.rotation.x,
        pointerCurrent.y * 0.1 * motionScale,
        2.8,
        dt,
      );
      universeGroup.rotation.z = THREE.MathUtils.damp(
        universeGroup.rotation.z,
        -pointerCurrent.x * 0.055 * motionScale,
        2.8,
        dt,
      );

      const ringPulse = 1 + burstWaveRef.current * 0.08 * motionScale;
      ringGroup.scale.setScalar(ringPulse);

      orbitalRings[0].rotation.z += dt * 0.05 * motionScale;
      orbitalRings[1].rotation.x += dt * 0.04 * motionScale;
      orbitalRings[2].rotation.y -= dt * 0.045 * motionScale;
      stars.rotation.y += dt * 0.004 * motionScale;
      stars.rotation.x += dt * 0.0018 * motionScale;

      // Advance drifting background rocky asteroids
      if (motionScale > 0) {
        for (let a = 0; a < asteroidCount; a++) {
          const rock = asteroidConfigs[a];
          stepBackgroundAsteroid(rock, dt, motionScale);
          _asteroidDummy.position.set(rock.x, rock.y, rock.z);
          _asteroidDummy.rotation.set(rock.rx, rock.ry, rock.rz);
          _asteroidDummy.scale.set(
            rock.scale * rock.stretchX,
            rock.scale * rock.stretchY,
            rock.scale * rock.stretchZ,
          );
          _asteroidDummy.updateMatrix();
          asteroidMesh.setMatrixAt(a, _asteroidDummy.matrix);
        }
        asteroidMesh.instanceMatrix.needsUpdate = true;
      }

      // Update shooting stars with crisp comet heads & fading trails every 2–4 seconds across every view
      shootingStarsGroup.visible = !isReduced;
      if (!isReduced) {
        nextMeteorTimer -= dt;
        if (nextMeteorTimer <= 0) {
          spawnShootingStar();
          nextMeteorTimer = 2.0 + Math.random() * 2.0; // Strictly every 2–4 seconds
        }

        for (let m = 0; m < shootingStars.length; m++) {
          const slot = shootingStars[m];
          if (!slot.active) continue;
          slot.age += dt;
          const life = slot.age / slot.duration;
          if (life >= 1.0) {
            slot.active = false;
            slot.line.visible = false;
            slot.headSprite.visible = false;
            continue;
          }

          const velLen = slot.velocity.length() || 1;
          const dirX = slot.velocity.x / velLen;
          const dirY = slot.velocity.y / velLen;
          const dirZ = slot.velocity.z / velLen;

          const headX = slot.origin.x + slot.velocity.x * slot.age;
          const headY = slot.origin.y + slot.velocity.y * slot.age;
          const headZ = slot.origin.z + slot.velocity.z * slot.age;

          for (let s = 0; s < SHOOTING_STAR_SEGMENTS; s++) {
            const backDist = (1 - s / (SHOOTING_STAR_SEGMENTS - 1)) * slot.trailLength;
            slot.positions[s * 3] = headX - dirX * backDist;
            slot.positions[s * 3 + 1] = headY - dirY * backDist;
            slot.positions[s * 3 + 2] = headZ - dirZ * backDist;
          }
          (slot.geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
          const fade = Math.sin(Math.PI * life) * (1.0 - life * 0.15);
          slot.mat.uniforms.uFade.value = fade;
          (slot.mat.uniforms.uHeadColor.value as THREE.Color).lerp(_targetColorCore, Math.min(1, dt * 6));
          (slot.mat.uniforms.uTailColor.value as THREE.Color).lerp(_targetColorB, Math.min(1, dt * 6));
          slot.headSprite.position.set(headX, headY, headZ);
          slot.headMat.color.copy(_targetColorCore);
          slot.headMat.opacity = fade * 0.95;
        }
      }

      particleMat.uniforms.uTime.value = elapsed;
      particleMat.uniforms.uMotionScale.value = motionScale;
      particleMat.uniforms.uCameraDist.value = camera.position.length();
      starMat.uniforms.uTime.value = elapsed;
      starMat.uniforms.uMotionScale.value = motionScale;

      controls.update();
      universeGroup.updateMatrixWorld();

      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      updateProjectedCallouts(cw, ch);

      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('end', handleControlEnd);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      controls.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      shootingStars.forEach((slot) => {
        slot.geo.dispose();
        slot.mat.dispose();
        slot.headMat.dispose();
      });
      starCoreTex.dispose();
      asteroidGeo.dispose();
      asteroidMat.dispose();
      asteroidBumpTex.dispose();
      nebulaTex.dispose();
      nebulaMat.dispose();
      oracleStarMat.dispose();
      oracleHaloMat.dispose();
      oracleGyroRings.forEach(({ mesh, mat }) => {
        mesh.geometry.dispose();
        mat.dispose();
      });
      eventHorizonGeo.dispose();
      eventHorizonMat.dispose();
      photonRimGeo.dispose();
      photonRimMat.dispose();
      warpGeo.dispose();
      warpMat.dispose();
      orbitalRings.forEach((m) => {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
      composer?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [calloutRefs, lineRefs, dotRefs]);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#02040a]">
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D NITHINVERSE particle universe"
      />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#02040a]/90 text-center p-6">
          <div className="cosmic-panel rounded-xl p-6 max-w-sm">
            <p className="font-display text-lg text-sky-200">WebGL Context Paused</p>
            <p className="mt-2 text-sm text-slate-400">
              Graphics acceleration was temporarily reclaimed by your browser. Reload to restore the 3D universe.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
