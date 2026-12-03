/* game.js - Ultimate Street Racing 3D Core Engine, Tracks, Cars, Modes, Garage & Progression */

(function () {
  'use strict';

  // ==================== CATALOG DATA ====================
  const CAR_CATALOG = [
    {
      id: 'apex_gtr', name: 'Apex GT-R', category: 'Sports Cars', price: 0,
      topSpeed: 74, accel: 72, handling: 78, braking: 75, nitroPower: 70,
      defaultColor: '#ff4500', style: 'sports'
    },
    {
      id: 'vortex_rs', name: 'Vortex Coupe RS', category: 'Sports Cars', price: 3500,
      topSpeed: 79, accel: 78, handling: 82, braking: 80, nitroPower: 76,
      defaultColor: '#00c8ff', style: 'sports'
    },
    {
      id: 'hellhound_v8', name: 'Ironclad V8 Hellhound', category: 'Muscle Cars', price: 5000,
      topSpeed: 82, accel: 85, handling: 68, braking: 72, nitroPower: 84,
      defaultColor: '#ffb703', style: 'muscle'
    },
    {
      id: 'dominator_ss', name: 'Dominator SS', category: 'Muscle Cars', price: 7500,
      topSpeed: 85, accel: 88, handling: 72, braking: 75, nitroPower: 86,
      defaultColor: '#d90429', style: 'muscle'
    },
    {
      id: 'solaris_f8', name: 'Solaris F8 Spider', category: 'Supercars', price: 12000,
      topSpeed: 90, accel: 89, handling: 88, braking: 87, nitroPower: 88,
      defaultColor: '#ff5500', style: 'supercar'
    },
    {
      id: 'valkyrie_aero', name: 'Valkyrie Aero', category: 'Supercars', price: 16500,
      topSpeed: 93, accel: 91, handling: 90, braking: 90, nitroPower: 90,
      defaultColor: '#1ee38b', style: 'supercar'
    },
    {
      id: 'circuit_gt3', name: 'Circuit Pro LM-GT3', category: 'Racing Cars', price: 22000,
      topSpeed: 94, accel: 93, handling: 96, braking: 96, nitroPower: 92,
      defaultColor: '#f8fafc', style: 'race'
    },
    {
      id: 'phantom_x900', name: 'Phantom X-900 Hyper', category: 'Hypercars', price: 35000,
      topSpeed: 100, accel: 98, handling: 95, braking: 96, nitroPower: 100,
      defaultColor: '#8b5cf6', style: 'hyper'
    }
  ];

  const PAINT_SWATCHES = [
    '#ff4500', '#00c8ff', '#e11d48', '#ffb703', '#1ee38b',
    '#f8fafc', '#1e293b', '#8b5cf6', '#ec4899', '#94a3b8'
  ];

  const WHEEL_STYLES = [
    { id: 0, name: '5-Spoke Sport', price: 0, color: '#cbd5e1' },
    { id: 1, name: 'Multi-Spoke Mesh', price: 600, color: '#e2e8f0' },
    { id: 2, name: 'Deep-Dish Carbon', price: 1100, color: '#334155' },
    { id: 3, name: 'Aero Turbine', price: 1600, color: '#00e5ff' },
    { id: 4, name: 'Gold Forged Pro', price: 2400, color: '#fbbf24' }
  ];

  const TRACK_CATALOG = [
    {
      id: 'city_highway', name: 'Modern City Highway', price: 0, laps: 3, roadWidth: 20,
      env: 'city', desc: 'High-speed urban expressway lined with skyscrapers, gantries & sweeping ramps.',
      goldTime: 56,
      points: [
        [0, 0, 0], [0, 0, 150], [45, 2, 280], [160, 5, 340], [290, 3, 270],
        [330, 0, 130], [260, -2, -10], [290, 0, -160], [210, 4, -270],
        [70, 2, -250], [-20, 0, -140]
      ]
    },
    {
      id: 'mountain_roads', name: 'Mountain Roads', price: 0, laps: 3, roadWidth: 17,
      env: 'mountain', desc: 'Alpine switchbacks, dramatic elevation climbs, pine forests & cliff guardrails.',
      goldTime: 64,
      points: [
        [0, 0, 0], [10, 4, 140], [95, 14, 240], [220, 24, 210], [280, 18, 90],
        [200, 10, -20], [270, 15, -140], [180, 22, -260], [50, 12, -240], [-35, 4, -120]
      ]
    },
    {
      id: 'desert_highway', name: 'Desert Highway', price: 2500, laps: 3, roadWidth: 21,
      env: 'desert', desc: 'Scorching red-rock canyon straights, giant mesas & flat-out top-speed bends.',
      goldTime: 54,
      points: [
        [0, 0, 0], [0, 0, 180], [90, 3, 320], [250, 6, 330], [360, 2, 190],
        [340, 0, 10], [230, -2, -120], [250, 2, -270], [110, 4, -310], [-20, 1, -170]
      ]
    },
    {
      id: 'forest_track', name: 'Forest Racing Track', price: 4000, laps: 3, roadWidth: 17,
      env: 'forest', desc: 'Technical emerald woodland circuit with flowing S-curves & dense tree canopy.',
      goldTime: 60,
      points: [
        [0, 0, 0], [25, 1, 135], [110, 4, 210], [180, 2, 140], [250, 6, 200],
        [310, 3, 60], [240, 0, -60], [260, 3, -190], [140, 5, -240], [40, 2, -150]
      ]
    },
    {
      id: 'night_city', name: 'Night City', price: 6000, laps: 3, roadWidth: 20,
      env: 'nightcity', desc: 'Neon-lit midnight downtown boulevard, glowing billboards & tight chicanes.',
      goldTime: 58, forceNight: true,
      points: [
        [0, 0, 0], [0, 0, 160], [70, 0, 270], [190, 2, 260], [260, 0, 150],
        [200, 0, 30], [270, 0, -90], [190, 2, -230], [60, 0, -240], [-30, 0, -130]
      ]
    },
    {
      id: 'coastal_road', name: 'Coastal Road', price: 8500, laps: 3, roadWidth: 19,
      env: 'coastal', desc: 'Oceanfront cliff highway with palm trees, bridges & shimmering sea horizon.',
      goldTime: 59,
      points: [
        [0, 2, 0], [15, 3, 170], [100, 6, 290], [230, 8, 290], [330, 4, 160],
        [300, 2, 10], [210, 5, -120], [210, 6, -260], [80, 3, -270], [-20, 2, -140]
      ]
    }
  ];

  const GAME_MODES = [
    { id: 'career', name: 'Career Mode', tag: 'STAGE PROGRESSION', desc: 'Beat 5 rival racers across 3 laps to advance Career Stages & unlock big coin payouts.' },
    { id: 'free', name: 'Free Drive', tag: 'OPEN PRACTICE', desc: 'Cruise at your own pace, test upgrades, pull huge drifts & earn drift coins.' },
    { id: 'timetrial', name: 'Time Trial', tag: 'BEAT THE CLOCK', desc: 'Solo hot-lap challenge against Gold target times to set new Best Lap Records.' },
    { id: 'traffic', name: 'Traffic Racing', tag: 'HIGHWAY WEAVING', desc: 'Dodge dense 3D traffic vehicles at top speed. Chain Near-Miss combos for bonus cash!' },
    { id: 'championship', name: 'Championship', tag: '3-RACE CUP', desc: 'Compete in a 3-track Championship Cup for points, podium glory & grand prize coins.' },
    { id: 'endless', name: 'Endless Highway', tag: 'SURVIVAL RUN', desc: 'Non-stop high-speed highway run with escalating traffic waves & nitro refills.' }
  ];

  const ACHIEVEMENTS_LIST = [
    { id: 'first_race', title: 'Rookie Debut', desc: 'Complete your first race.', reward: 500 },
    { id: 'first_win', title: 'Podium Champion', desc: 'Win 1st place in Career or Championship.', reward: 1200 },
    { id: 'speed_250', title: 'Velocity 250', desc: 'Reach 250 KM/H in any car.', reward: 800 },
    { id: 'speed_320', title: 'Hyper Sonic', desc: 'Exceed 320 KM/H using Nitro.', reward: 2000 },
    { id: 'drift_king', title: 'Sideways Legend', desc: 'Score 1,000+ drift points in one session.', reward: 1000 },
    { id: 'near_miss_5', title: 'Thread the Needle', desc: 'Pull 5 Near Misses in Traffic or Endless.', reward: 1000 },
    { id: 'tuner', title: 'Master Mechanic', desc: 'Purchase any performance upgrade.', reward: 600 },
    { id: 'collector_3', title: 'Garage Collector', desc: 'Own 3 or more cars.', reward: 1500 }
  ];

  // ==================== SAVE SYSTEM ====================
  const SAVE_KEY = 'usr3d_save_v1';
  const defaultSave = () => ({
    coins: 2500,
    xp: 0,
    level: 1,
    careerStage: 1,
    selectedCarId: 'apex_gtr',
    ownedCars: ['apex_gtr'],
    carConfigs: {
      apex_gtr: { color: '#ff4500', wheelStyle: 0, upgrades: { engine: 0, tires: 0, brakes: 0, nitro: 0 } }
    },
    selectedTrackId: 'city_highway',
    unlockedTracks: ['city_highway', 'mountain_roads'],
    selectedMode: 'career',
    timeOfDay: 'day',
    graphics: 'medium',
    soundOn: true,
    musicOn: true,
    gyroOn: false,
    bestLaps: {},
    endlessBestDist: 0,
    achievements: []
  });

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultSave(), parsed);
    } catch (_) {
      return defaultSave();
    }
  }

  let save = loadSave();
  function persistSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) {}
  }

  function getCarConfig(carId) {
    if (!save.carConfigs[carId]) {
      const spec = CAR_CATALOG.find(c => c.id === carId) || CAR_CATALOG[0];
      save.carConfigs[carId] = {
        color: spec.defaultColor,
        wheelStyle: 0,
        upgrades: { engine: 0, tires: 0, brakes: 0, nitro: 0 }
      };
    }
    return save.carConfigs[carId];
  }

  // ==================== PROCEDURAL TEXTURES ====================
  function createAsphaltTexture(isNight) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    ctx.fillStyle = isNight ? '#161b26' : '#252a34';
    ctx.fillRect(0, 0, 512, 512);

    // Asphalt grain
    for (let i = 0; i < 4500; i++) {
      const v = Math.floor(Math.random() * 32) + (isNight ? 18 : 30);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }

    // Outer shoulder solid lines
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(14, 0, 10, 512);
    ctx.fillRect(488, 0, 10, 512);

    // Center dashed yellow/white double or lane lines
    ctx.fillStyle = '#fbbf24';
    for (let y = 0; y < 512; y += 64) {
      ctx.fillRect(252, y + 8, 8, 36);
    }

    // Side lane dashes
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let y = 0; y < 512; y += 64) {
      ctx.fillRect(132, y + 10, 6, 30);
      ctx.fillRect(374, y + 10, 6, 30);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  function createCheckerTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d');
    const sz = 16;
    for (let y = 0; y < 64; y += sz) {
      for (let x = 0; x < 256; x += sz) {
        ctx.fillStyle = ((x / sz + y / sz) % 2 === 0) ? '#ffffff' : '#111827';
        ctx.fillRect(x, y, sz, sz);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createBuildingTexture(isNight, accentHex) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = isNight ? '#0d1322' : '#334155';
    ctx.fillRect(0, 0, 128, 256);

    for (let y = 12; y < 244; y += 16) {
      for (let x = 10; x < 118; x += 18) {
        const lit = isNight ? Math.random() > 0.35 : Math.random() > 0.2;
        if (lit) {
          ctx.fillStyle = isNight
            ? (Math.random() > 0.85 ? accentHex : '#fde68a')
            : '#93c5fd';
        } else {
          ctx.fillStyle = isNight ? '#111827' : '#1e293b';
        }
        ctx.fillRect(x, y, 10, 9);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // ==================== 3D CAR MESH BUILDER ====================
  function buildCarMesh(spec, config, isTraffic = false, isNight = false) {
    const root = new THREE.Group();
    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const paintColor = new THREE.Color(config.color || spec.defaultColor);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: paintColor,
      metalness: 0.68,
      roughness: 0.24
    });
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x151922,
      metalness: 0.4,
      roughness: 0.55
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      metalness: 0.9,
      roughness: 0.1
    });
    const headLightMat = new THREE.MeshBasicMaterial({ color: 0xfff8e7 });
    const brakeMat = new THREE.MeshBasicMaterial({ color: 0x990011 });

    // Lower sculpted chassis
    const lowerGeo = new THREE.BoxGeometry(1.94, 0.46, 4.35);
    const lowerMesh = new THREE.Mesh(lowerGeo, bodyMat);
    lowerMesh.position.y = 0.44;
    lowerMesh.castShadow = true;
    lowerMesh.receiveShadow = true;
    bodyPivot.add(lowerMesh);

    // Front sloped hood nose
    const noseGeo = new THREE.BoxGeometry(1.86, 0.28, 1.35);
    const noseMesh = new THREE.Mesh(noseGeo, bodyMat);
    noseMesh.position.set(0, 0.52, 1.45);
    noseMesh.rotation.x = 0.12;
    noseMesh.castShadow = true;
    bodyPivot.add(noseMesh);

    // Front carbon splitter & side skirts
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.08, 4.48), carbonMat);
    splitter.position.y = 0.2;
    bodyPivot.add(splitter);

    // Cabin canopy
    const cabinLen = spec.style === 'muscle' ? 1.95 : (spec.style === 'hyper' ? 1.7 : 1.85);
    const cabinH = isTraffic ? 0.58 : 0.44;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.54, cabinH, cabinLen), glassMat);
    cabin.position.set(0, 0.67 + cabinH * 0.45, -0.15);
    cabin.castShadow = true;
    bodyPivot.add(cabin);

    // Painted roof cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.07, cabinLen * 0.68), bodyMat);
    roof.position.set(0, 0.68 + cabinH * 0.88, -0.2);
    bodyPivot.add(roof);

    // Style-specific aero parts
    if (!isTraffic) {
      if (spec.style === 'muscle') {
        // Supercharger hood scoop
        const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.72), carbonMat);
        scoop.position.set(0, 0.74, 1.25);
        bodyPivot.add(scoop);
      }
      if (spec.style === 'supercar' || spec.style === 'hyper' || spec.style === 'race' || spec.style === 'sports') {
        // Rear GT Wing
        const wingWidth = spec.style === 'race' || spec.style === 'hyper' ? 2.04 : 1.86;
        const wingH = spec.style === 'race' ? 1.06 : 0.94;
        const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(wingWidth, 0.06, 0.34), carbonMat);
        wingBlade.position.set(0, wingH, -2.02);
        wingBlade.rotation.x = -0.14;
        wingBlade.castShadow = true;
        bodyPivot.add(wingBlade);

        const strutGeo = new THREE.BoxGeometry(0.06, 0.28, 0.18);
        const sL = new THREE.Mesh(strutGeo, carbonMat);
        sL.position.set(-0.55, wingH - 0.14, -1.98);
        const sR = new THREE.Mesh(strutGeo, carbonMat);
        sR.position.set(0.55, wingH - 0.14, -1.98);
        bodyPivot.add(sL, sR);
      }
    }

    // Headlights
    const hlGeo = new THREE.BoxGeometry(0.38, 0.1, 0.08);
    const hlL = new THREE.Mesh(hlGeo, headLightMat);
    hlL.position.set(-0.66, 0.5, 2.18);
    const hlR = new THREE.Mesh(hlGeo, headLightMat);
    hlR.position.set(0.66, 0.5, 2.18);
    bodyPivot.add(hlL, hlR);

    // Volumetric headlight beams at night
    let beamGroup = null;
    if (!isTraffic) {
      beamGroup = new THREE.Group();
      const coneGeo = new THREE.ConeGeometry(1.9, 13, 12, 1, true);
      const coneMat = new THREE.MeshBasicMaterial({
        color: 0xeef7ff,
        transparent: true,
        opacity: isNight ? 0.16 : 0.0,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const beamL = new THREE.Mesh(coneGeo, coneMat);
      beamL.rotation.x = -Math.PI / 2 + 0.06;
      beamL.position.set(-0.65, 0.45, 8.6);
      const beamR = new THREE.Mesh(coneGeo, coneMat);
      beamR.rotation.x = -Math.PI / 2 + 0.06;
      beamR.position.set(0.65, 0.45, 8.6);
      beamGroup.add(beamL, beamR);
      bodyPivot.add(beamGroup);
    }

    // Brake Lights
    const blGeo = new THREE.BoxGeometry(0.46, 0.11, 0.08);
    const blL = new THREE.Mesh(blGeo, brakeMat);
    blL.position.set(-0.64, 0.54, -2.18);
    const blR = new THREE.Mesh(blGeo, brakeMat);
    blR.position.set(0.64, 0.54, -2.18);
    bodyPivot.add(blL, blR);

    // Dual Exhaust + Nitro Flames
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.9
    });
    const flameGeo = new THREE.ConeGeometry(0.14, 0.95, 8);
    flameGeo.rotateX(-Math.PI / 2);
    const flameL = new THREE.Mesh(flameGeo, flameMat);
    flameL.position.set(-0.48, 0.28, -2.65);
    flameL.visible = false;
    const flameR = new THREE.Mesh(flameGeo, flameMat);
    flameR.position.set(0.48, 0.28, -2.65);
    flameR.visible = false;
    bodyPivot.add(flameL, flameR);

    // 4 Rotating Wheels with Steering Pivots & Rim Styles
    const wheelRadius = 0.36;
    const wheelWidth = 0.28;
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85, metalness: 0.1 });
    const wStyle = WHEEL_STYLES[config.wheelStyle || 0] || WHEEL_STYLES[0];
    const rimMat = new THREE.MeshStandardMaterial({ color: wStyle.color, metalness: 0.88, roughness: 0.2 });

    const wheelCoords = [
      [-0.96, wheelRadius, 1.38, true],
      [0.96, wheelRadius, 1.38, true],
      [-0.98, wheelRadius, -1.38, false],
      [0.98, wheelRadius, -1.38, false]
    ];

    const wheels = [];
    const frontPivots = [];

    for (const [wx, wy, wz, isFront] of wheelCoords) {
      const steerPivot = new THREE.Group();
      steerPivot.position.set(wx, wy, wz);
      root.add(steerPivot);
      if (isFront) frontPivots.push(steerPivot);

      const spinGroup = new THREE.Group();
      steerPivot.add(spinGroup);

      const tireGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 18);
      tireGeo.rotateZ(Math.PI / 2);
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.castShadow = true;
      spinGroup.add(tire);

      const rimGeo = new THREE.CylinderGeometry(wheelRadius * 0.64, wheelRadius * 0.64, wheelWidth + 0.02, 12);
      rimGeo.rotateZ(Math.PI / 2);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      spinGroup.add(rim);

      // Spoke bar detail so wheel rotation is super visible!
      const spokeCount = wStyle.id === 1 ? 6 : 3;
      for (let s = 0; s < spokeCount; s++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(wheelWidth + 0.04, 0.055, wheelRadius * 1.15), carbonMat);
        spoke.rotation.x = (s * Math.PI) / spokeCount;
        spinGroup.add(spoke);
      }

      wheels.push(spinGroup);
    }

    return {
      root,
      bodyPivot,
      bodyMat,
      brakeMat,
      flameL,
      flameR,
      beamGroup,
      wheels,
      frontPivots
    };
  }

  // ==================== MAIN GAME CONTROLLER ====================
  class UltimateStreetRacingGame {
    constructor() {
      this.audio = new RacingAudioEngine();
      this.controls = new InputController({
        onUserInteract: () => this.audio.init(),
        onCameraToggle: () => this.cycleCamera(),
        onPauseToggle: () => {
          if (this.state === 'racing') this.pauseRace();
          else if (this.state === 'paused') this.resumeRace();
        }
      });

      this.state = 'home'; // home, cars, garage, tracks, modes, settings, racing, paused, results
      this.previewCarId = save.selectedCarId;
      this.activeCategory = 'All';
      this.cameraMode = 0; // 0: Dynamic Chase, 1: Far Chase, 2: Hood Cam, 3: Bumper Cam

      // Orbit drag for Home & Garage 3D showcase
      this.orbitAngle = 0.65;
      this.orbitDragging = false;
      this.orbitLastX = 0;

      // Three.js core
      this.container = document.getElementById('canvas-container');
      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.container.appendChild(this.renderer.domElement);

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.3, 1400);

      this.worldGroup = new THREE.Group();
      this.scene.add(this.worldGroup);

      // Lighting
      this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.85);
      this.scene.add(this.hemiLight);
      this.sunLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
      this.sunLight.position.set(80, 140, 60);
      this.scene.add(this.sunLight);

      // Gameplay entities
      this.spline = null;
      this.playerPhysics = null;
      this.playerMesh = null;
      this.aiRacers = [];
      this.trafficCars = [];
      this.particles = [];
      this.oceanMesh = null;

      // Race session telemetry
      this.raceTime = 0;
      this.countdownTimer = 0;
      this.raceStarted = false;
      this.driftScoreSession = 0;
      this.nearMissCount = 0;
      this.topSpeedSession = 0;
      this.championshipRound = 0;
      this.championshipScore = 0;
      this.endlessCheckDist = 0;

      this.applyGraphicsSettings();
      this._bindUI();
      this._bindOrbitControls();
      this._setupShowcaseStage();
      this._refreshTopbar();
      this._refreshHomeSummary();

      window.addEventListener('resize', () => this._onResize());
      this._onResize();

      this.lastTime = performance.now();
      requestAnimationFrame((t) => this._loop(t));
    }

    applyGraphicsSettings() {
      const tier = save.graphics || 'medium';
      const dpr = window.devicePixelRatio || 1;
      const ratioMap = {
        low: 0.65,
        medium: 0.85,
        high: 1.0,
        ultra: Math.min(dpr, 1.75)
      };
      this.renderer.setPixelRatio(ratioMap[tier] || 0.85);

      const useShadows = tier === 'high' || tier === 'ultra';
      this.renderer.shadowMap.enabled = useShadows;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.sunLight.castShadow = useShadows;
      if (useShadows) {
        const sSize = tier === 'ultra' ? 2048 : 1024;
        this.sunLight.shadow.mapSize.set(sSize, sSize);
        this.sunLight.shadow.camera.near = 10;
        this.sunLight.shadow.camera.far = 360;
        const d = 110;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
      }
      this._onResize();
    }

    _onResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / Math.max(1, h);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    // ==================== SHOWCASE STAGE (HOME / SELECT CAR / GARAGE) ====================
    _clearWorld() {
      while (this.worldGroup.children.length > 0) {
        this.worldGroup.remove(this.worldGroup.children[0]);
      }
      this.aiRacers = [];
      this.trafficCars = [];
      this.particles = [];
      this.oceanMesh = null;
    }

    _setupShowcaseStage() {
      this._clearWorld();
      const isNight = true;
      this.scene.background = new THREE.Color(0x060b16);
      this.scene.fog = new THREE.FogExp2(0x060b16, 0.016);
      this.hemiLight.intensity = 0.7;
      this.sunLight.intensity = 1.4;
      this.sunLight.position.set(12, 22, 14);

      // Glossy turntable floor
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(42, 48),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.65 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      this.worldGroup.add(floor);

      // Neon turntable ring
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(3.4, 3.65, 64),
        new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.02;
      this.worldGroup.add(ring);

      const outerRing = new THREE.Mesh(
        new THREE.RingGeometry(5.6, 5.7, 64),
        new THREE.MeshBasicMaterial({ color: 0xff5500, side: THREE.DoubleSide })
      );
      outerRing.rotation.x = -Math.PI / 2;
      outerRing.position.y = 0.02;
      this.worldGroup.add(outerRing);

      // Studio light pillars
      const pillarGeo = new THREE.BoxGeometry(0.3, 9, 0.3);
      const pillarMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
      const stripMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(pillarGeo, pillarMat);
        p.position.set(Math.cos(a) * 14, 4.5, Math.sin(a) * 14);
        this.worldGroup.add(p);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 7, 0.1), stripMat);
        strip.position.set(Math.cos(a) * 13.8, 4.5, Math.sin(a) * 13.8);
        this.worldGroup.add(strip);
      }

      this._spawnShowcaseCar(this.previewCarId || save.selectedCarId);
    }

    _spawnShowcaseCar(carId) {
      if (this.showcaseCar) {
        this.worldGroup.remove(this.showcaseCar.root);
      }
      const spec = CAR_CATALOG.find(c => c.id === carId) || CAR_CATALOG[0];
      const cfg = getCarConfig(spec.id);
      this.showcaseCar = buildCarMesh(spec, cfg, false, true);
      this.showcaseCar.root.position.set(0, 0, 0);
      this.worldGroup.add(this.showcaseCar.root);
    }

    _bindOrbitControls() {
      const dom = this.renderer.domElement;
      dom.addEventListener('pointerdown', (e) => {
        if (this.state === 'home' || this.state === 'cars' || this.state === 'garage') {
          this.orbitDragging = true;
          this.orbitLastX = e.clientX;
        }
      });
      window.addEventListener('pointermove', (e) => {
        if (!this.orbitDragging) return;
        const dx = e.clientX - this.orbitLastX;
        this.orbitLastX = e.clientX;
        this.orbitAngle -= dx * 0.008;
      });
      window.addEventListener('pointerup', () => { this.orbitDragging = false; });
      window.addEventListener('pointercancel', () => { this.orbitDragging = false; });
    }

    // ==================== 3D RACE TRACK ENVIRONMENT BUILDER ====================
    _buildTrackEnvironment(trackSpec) {
      this._clearWorld();
      const isNight = trackSpec.forceNight || save.timeOfDay === 'night';
      this.spline = new TrackSpline(trackSpec.points, trackSpec.roadWidth, true);

      // Sky & Fog colors per environment + Day/Night
      const skyColors = {
        city: isNight ? 0x070b18 : 0x7dd3fc,
        mountain: isNight ? 0x08101f : 0x93c5fd,
        desert: isNight ? 0x160d18 : 0xfdba74,
        forest: isNight ? 0x051210 : 0x86efac,
        nightcity: 0x050714,
        coastal: isNight ? 0x061224 : 0x38bdf8
      };
      const groundColors = {
        city: isNight ? 0x0b101b : 0x334155,
        mountain: isNight ? 0x0f1722 : 0x3f6212,
        desert: isNight ? 0x261710 : 0xd97706,
        forest: isNight ? 0x071a12 : 0x15803d,
        nightcity: 0x090d1a,
        coastal: isNight ? 0x0b1c2c : 0xc2b280
      };

      const bgCol = skyColors[trackSpec.env] || 0x7dd3fc;
      this.scene.background = new THREE.Color(bgCol);
      const fogDensity = save.graphics === 'low' ? 0.0032 : 0.0019;
      this.scene.fog = new THREE.FogExp2(bgCol, fogDensity);

      if (isNight) {
        this.hemiLight.color.setHex(0x475569);
        this.hemiLight.groundColor.setHex(0x0f172a);
        this.hemiLight.intensity = 0.62;
        this.sunLight.color.setHex(0x93c5fd);
        this.sunLight.intensity = 0.65;
      } else {
        this.hemiLight.color.setHex(0xe0f2fe);
        this.hemiLight.groundColor.setHex(0x475569);
        this.hemiLight.intensity = 0.9;
        this.sunLight.color.setHex(0xfffbeb);
        this.sunLight.intensity = 1.45;
      }

      // Ground plane
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(2400, 2400),
        new THREE.MeshStandardMaterial({ color: groundColors[trackSpec.env] || 0x334155, roughness: 0.95 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(140, -1.2, 20);
      ground.receiveShadow = true;
      this.worldGroup.add(ground);

      // Ocean water plane for Coastal Road
      if (trackSpec.env === 'coastal') {
        this.oceanMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(2400, 2400),
          new THREE.MeshStandardMaterial({
            color: isNight ? 0x082f49 : 0x0284c7,
            roughness: 0.18,
            metalness: 0.65
          })
        );
        this.oceanMesh.rotation.x = -Math.PI / 2;
        this.oceanMesh.position.set(520, -0.4, 20);
        this.worldGroup.add(this.oceanMesh);
      }

      // Build continuous 3D Road Ribbon + Roadside Barriers
      this._buildRoadMesh(isNight);
      this._buildStartFinishGantry(isNight);
      this._buildCloudsAndMountains(trackSpec.env, isNight);
      this._buildTracksideScenery(trackSpec.env, isNight);
    }

    _buildRoadMesh(isNight) {
      const samples = this.spline.samples;
      const n = samples.length;
      const positions = [];
      const normals = [];
      const uvs = [];
      const indices = [];

      const leftBarVerts = [];
      const rightBarVerts = [];

      for (let i = 0; i <= n; i++) {
        const s = samples[i % n];
        const hw = s.width * 0.5;
        const leftPt = s.pos.clone().addScaledVector(s.right, -hw);
        const rightPt = s.pos.clone().addScaledVector(s.right, hw);

        positions.push(leftPt.x, leftPt.y + 0.04, leftPt.z);
        positions.push(rightPt.x, rightPt.y + 0.04, rightPt.z);

        normals.push(0, 1, 0, 0, 1, 0);
        const vCoord = (i / n) * 90;
        uvs.push(0, vCoord, 1, vCoord);

        leftBarVerts.push(leftPt);
        rightBarVerts.push(rightPt);

        if (i < n) {
          const base = i * 2;
          indices.push(base, base + 1, base + 2);
          indices.push(base + 1, base + 3, base + 2);
        }
      }

      const roadGeo = new THREE.BufferGeometry();
      roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      roadGeo.setIndex(indices);
      roadGeo.computeVertexNormals();

      const roadMat = new THREE.MeshStandardMaterial({
        map: createAsphaltTexture(isNight),
        roughness: isNight ? 0.35 : 0.75,
        metalness: isNight ? 0.25 : 0.08
      });
      const roadMesh = new THREE.Mesh(roadGeo, roadMat);
      roadMesh.receiveShadow = true;
      this.worldGroup.add(roadMesh);

      // Build continuous Left & Right Guardrail Ribbons
      const buildBarrierRibbon = (pts, sign) => {
        const bPos = [];
        const bIdx = [];
        for (let i = 0; i <= n; i++) {
          const s = samples[i % n];
          const basePt = pts[i].clone().addScaledVector(s.right, sign * 0.45);
          bPos.push(basePt.x, basePt.y - 0.1, basePt.z);
          bPos.push(basePt.x, basePt.y + 0.85, basePt.z);
          if (i < n) {
            const b = i * 2;
            bIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
          }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
        geo.setIndex(bIdx);
        geo.computeVertexNormals();
        const mat = new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          metalness: 0.6,
          roughness: 0.4,
          side: THREE.DoubleSide
        });
        const m = new THREE.Mesh(geo, mat);
        this.worldGroup.add(m);
      };

      buildBarrierRibbon(leftBarVerts, -1);
      buildBarrierRibbon(rightBarVerts, 1);
    }

    _buildStartFinishGantry(isNight) {
      const s = this.spline.getSample(0);
      const g = new THREE.Group();
      g.position.copy(s.pos);
      g.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);

      // Checkerboard line on asphalt
      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(s.width, 3.2),
        new THREE.MeshBasicMaterial({ map: createCheckerTexture() })
      );
      line.rotation.x = -Math.PI / 2;
      line.position.y = 0.08;
      g.add(line);

      // Overhead Start/Finish Arch
      const postMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7.5, 0.8), postMat);
      postL.position.set(-s.width * 0.52, 3.75, 0);
      const postR = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7.5, 0.8), postMat);
      postR.position.set(s.width * 0.52, 3.75, 0);
      const banner = new THREE.Mesh(
        new THREE.BoxGeometry(s.width + 1.5, 1.5, 1.0),
        new THREE.MeshStandardMaterial({
          map: createCheckerTexture(),
          emissive: isNight ? 0x222222 : 0x000000
        })
      );
      banner.position.set(0, 7.2, 0);
      g.add(postL, postR, banner);
      this.worldGroup.add(g);
    }

    _buildCloudsAndMountains(env, isNight) {
      // Distant Mountain Ring
      const mtnCount = save.graphics === 'low' ? 14 : 26;
      const mtnColor = env === 'desert' ? (isNight ? 0x3b1f1a : 0xb45309) : (isNight ? 0x111827 : 0x475569);
      const mtnMat = new THREE.MeshStandardMaterial({ color: mtnColor, roughness: 0.95 });

      for (let i = 0; i < mtnCount; i++) {
        const a = (i / mtnCount) * Math.PI * 2;
        const dist = 520 + (i % 3) * 90;
        const h = 75 + (i % 5) * 32;
        const r = 65 + (i % 4) * 24;
        const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mtnMat);
        peak.position.set(140 + Math.cos(a) * dist, h * 0.42 - 5, 20 + Math.sin(a) * dist);
        this.worldGroup.add(peak);
      }

      // 3D Clouds
      const cloudCount = save.graphics === 'low' ? 8 : 18;
      const cloudMat = new THREE.MeshBasicMaterial({
        color: isNight ? 0x1e293b : 0xffffff,
        transparent: true,
        opacity: isNight ? 0.35 : 0.85
      });
      for (let i = 0; i < cloudCount; i++) {
        const cg = new THREE.Group();
        const a = (i / cloudCount) * Math.PI * 2;
        const r = 240 + (i % 4) * 95;
        cg.position.set(140 + Math.cos(a) * r, 95 + (i % 3) * 22, 20 + Math.sin(a) * r);
        for (let p = 0; p < 3; p++) {
          const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(12 + p * 3, 0), cloudMat);
          puff.position.set(p * 11 - 11, (p % 2) * 3, 0);
          puff.scale.set(1.4, 0.65, 1.0);
          cg.add(puff);
        }
        this.worldGroup.add(cg);
      }
    }

    _buildTracksideScenery(env, isNight) {
      const samples = this.spline.samples;
      const step = save.graphics === 'low' ? 14 : (save.graphics === 'medium' ? 10 : 7);

      const cityTex = createBuildingTexture(isNight, '#00e5ff');
      const neonTex = createBuildingTexture(isNight, '#f43f5e');
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 });
      const lampBulbMat = new THREE.MeshBasicMaterial({ color: isNight ? 0xfef08a : 0xe2e8f0 });
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
      const pineMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x064e3b : 0x15803d, roughness: 0.85 });
      const cactusMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 });

      for (let i = 0; i < samples.length; i += step) {
        const s = samples[i];
        const hw = s.width * 0.5;

        // Streetlights on alternating sides
        if (i % (step * 2) === 0) {
          for (const side of [-1, 1]) {
            const pPos = s.pos.clone().addScaledVector(s.right, side * (hw + 1.4));
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6.2, 6), poleMat);
            pole.position.set(pPos.x, pPos.y + 3.1, pPos.z);
            this.worldGroup.add(pole);

            const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 0.14), poleMat);
            arm.position.set(pPos.x - s.right.x * side * 0.7, pPos.y + 6.1, pPos.z - s.right.z * side * 0.7);
            arm.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);
            this.worldGroup.add(arm);

            const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.3), lampBulbMat);
            bulb.position.set(pPos.x - s.right.x * side * 1.3, pPos.y + 6.0, pPos.z - s.right.z * side * 1.3);
            this.worldGroup.add(bulb);
          }
        }

        // Environment-specific props outside barriers
        for (const side of [-1, 1]) {
          const offset = hw + 8 + ((i * 7 + (side > 0 ? 5 : 2)) % 14);
          const propPos = s.pos.clone().addScaledVector(s.right, side * offset);

          // Skip props on ocean side of coastal road
          if (env === 'coastal' && propPos.x > 260 && side > 0) continue;

          if (env === 'city' || env === 'nightcity') {
            if (i % (step * 2) === 0) {
              const bh = 22 + ((i * 13) % 44);
              const bw = 10 + (i % 7);
              const bMesh = new THREE.Mesh(
                new THREE.BoxGeometry(bw, bh, bw),
                new THREE.MeshStandardMaterial({
                  map: (i % 3 === 0) ? neonTex : cityTex,
                  roughness: 0.5
                })
              );
              bMesh.position.set(propPos.x, propPos.y + bh * 0.5 - 2, propPos.z);
              this.worldGroup.add(bMesh);
            } else {
              // Urban tree
              this._addTree(propPos, trunkMat, pineMat, 0.8);
            }
          } else if (env === 'forest' || env === 'mountain') {
            this._addTree(propPos, trunkMat, pineMat, 1.15);
          } else if (env === 'desert') {
            if (i % (step * 3) === 0) {
              // Red rock mesa
              const mh = 12 + (i % 18);
              const mesa = new THREE.Mesh(
                new THREE.CylinderGeometry(5, 11, mh, 6),
                new THREE.MeshStandardMaterial({ color: isNight ? 0x451a03 : 0xb45309, roughness: 0.95 })
              );
              mesa.position.set(propPos.x, propPos.y + mh * 0.5 - 2, propPos.z);
              this.worldGroup.add(mesa);
            } else {
              // Cactus
              const cBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 3.6, 6), cactusMat);
              cBody.position.set(propPos.x, propPos.y + 1.8, propPos.z);
              this.worldGroup.add(cBody);
            }
          } else if (env === 'coastal') {
            // Palm Tree
            const palmTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 6.5, 6), trunkMat);
            palmTrunk.position.set(propPos.x, propPos.y + 3.2, propPos.z);
            palmTrunk.rotation.z = side * 0.1;
            const fronds = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.4, 6), pineMat);
            fronds.position.set(propPos.x - side * 0.3, propPos.y + 6.5, propPos.z);
            this.worldGroup.add(palmTrunk, fronds);
          }
        }
      }
    }

    _addTree(pos, trunkMat, foliageMat, scale = 1) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * scale, 0.38 * scale, 3.0 * scale, 6), trunkMat);
      trunk.position.set(pos.x, pos.y + 1.4 * scale, pos.z);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(2.1 * scale, 6.2 * scale, 7), foliageMat);
      crown.position.set(pos.x, pos.y + 5.2 * scale, pos.z);
      this.worldGroup.add(trunk, crown);
    }

    // ==================== START RACE SESSION ====================
    startRace(modeOverride = null) {
      if (modeOverride) save.selectedMode = modeOverride;
      const trackSpec = TRACK_CATALOG.find(t => t.id === save.selectedTrackId) || TRACK_CATALOG[0];
      const carSpec = CAR_CATALOG.find(c => c.id === save.selectedCarId) || CAR_CATALOG[0];
      const cfg = getCarConfig(carSpec.id);
      const isNight = trackSpec.forceNight || save.timeOfDay === 'night';

      this._buildTrackEnvironment(trackSpec);

      // Player Physics & Mesh
      this.playerPhysics = new VehiclePhysics(carSpec, cfg.upgrades);
      this.playerPhysics.resetAtTrack(this.spline, 0, -2.5);
      this.playerMesh = buildCarMesh(carSpec, cfg, false, isNight);
      this.worldGroup.add(this.playerMesh.root);

      // Spawn AI Opponents for Career / Championship
      const mode = save.selectedMode;
      if (mode === 'career' || mode === 'championship') {
        const aiCount = 5;
        for (let i = 0; i < aiCount; i++) {
          const aiSpec = CAR_CATALOG[(i + 1) % CAR_CATALOG.length];
          const aiCfg = { color: PAINT_SWATCHES[(i + 2) % PAINT_SWATCHES.length], wheelStyle: i % 4, upgrades: { engine: Math.min(4, save.careerStage - 1), tires: 1, brakes: 1, nitro: 1 } };
          const aiPhys = new VehiclePhysics(aiSpec, aiCfg.upgrades);
          const gridRow = Math.floor((i + 1) / 2);
          const gridLat = (i % 2 === 0 ? 2.5 : -2.5);
          const startIdx = (this.spline.sampleCount - gridRow * 4 - 3) % this.spline.sampleCount;
          aiPhys.resetAtTrack(this.spline, startIdx, gridLat);
          aiPhys.totalProgress = -gridRow * 10;

          const aiMesh = buildCarMesh(aiSpec, aiCfg, false, isNight);
          this.worldGroup.add(aiMesh.root);

          this.aiRacers.push({
            phys: aiPhys,
            mesh: aiMesh,
            targetLane: gridLat,
            skill: 0.78 + (save.careerStage - 1) * 0.04 + (i * 0.035),
            passedHalf: false
          });
        }
      }

      // Spawn Traffic Vehicles for Traffic Racing, Endless Highway, or light traffic in Free Drive
      if (mode === 'traffic' || mode === 'endless' || mode === 'free') {
        const tCount = mode === 'free' ? 8 : 22;
        const trafficColors = ['#cbd5e1', '#475569', '#3b82f6', '#eab308', '#ef4444', '#10b981'];
        for (let i = 0; i < tCount; i++) {
          const idx = Math.floor(((i + 1) / (tCount + 1)) * this.spline.sampleCount);
          const lane = (i % 3 - 1) * 4.5;
          const s = this.spline.getSample(idx);
          const tCfg = { color: trafficColors[i % trafficColors.length], wheelStyle: 0 };
          const tMesh = buildCarMesh({ style: 'sports' }, tCfg, true, isNight);
          this.worldGroup.add(tMesh.root);

          this.trafficCars.push({
            mesh: tMesh,
            pos: s.pos.clone().addScaledVector(s.right, lane),
            vel: new THREE.Vector3(),
            heading: Math.atan2(s.tangent.x, s.tangent.z),
            trackIndex: idx,
            lane,
            speed: 18 + (i % 4) * 4.5,
            halfWidth: 1.02,
            halfLength: 2.25,
            nearMissed: false
          });
        }
      }

      // Reset session telemetry
      this.raceTime = 0;
      this.driftScoreSession = 0;
      this.nearMissCount = 0;
      this.topSpeedSession = 0;
      this.endlessCheckDist = 0;
      this.raceStarted = false;
      this.countdownTimer = mode === 'free' ? 0 : 3.2;

      this.currentTrackSpec = trackSpec;
      this._initMiniMap(trackSpec);
      this._setScreen('hud');
      this.state = 'racing';
      this.audio.init();
      this.audio.setRacingActive(true);
      this._updateHudLabelsForMode();

      if (this.countdownTimer <= 0) {
        this.raceStarted = true;
        this._showBanner('FREE DRIVE — CRUISE & DRIFT!');
      } else {
        this._runCountdownBeep = 4;
      }
    }

    _updateHudLabelsForMode() {
      const m = save.selectedMode;
      const posBox = document.getElementById('hud-pos-box');
      const lapLabel = document.getElementById('hud-lap-label');
      const lapVal = document.getElementById('hud-lap');

      if (m === 'career' || m === 'championship') {
        posBox.style.display = 'block';
        lapLabel.textContent = 'LAP';
        lapVal.textContent = `1 / ${this.currentTrackSpec.laps}`;
      } else if (m === 'timetrial') {
        posBox.style.display = 'none';
        lapLabel.textContent = 'TARGET';
        lapVal.textContent = this._formatTime(this.currentTrackSpec.goldTime);
      } else if (m === 'traffic') {
        posBox.style.display = 'none';
        lapLabel.textContent = 'NEAR MISS';
        lapVal.textContent = '0';
      } else if (m === 'endless') {
        posBox.style.display = 'none';
        lapLabel.textContent = 'DISTANCE';
        lapVal.textContent = '0.00 KM';
      } else {
        posBox.style.display = 'none';
        lapLabel.textContent = 'DRIFT PTS';
        lapVal.textContent = '0';
      }
    }

    // ==================== MINI-MAP ====================
    _initMiniMap() {
      const canvas = document.getElementById('minimap-canvas');
      if (!canvas || !this.spline) return;
      this.minimapCtx = canvas.getContext('2d');
      const samples = this.spline.samples;
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const s of samples) {
        if (s.pos.x < minX) minX = s.pos.x;
        if (s.pos.x > maxX) maxX = s.pos.x;
        if (s.pos.z < minZ) minZ = s.pos.z;
        if (s.pos.z > maxZ) maxZ = s.pos.z;
      }
      const pad = 16;
      const span = Math.max(maxX - minX, maxZ - minZ) || 1;
      const scale = (canvas.width - pad * 2) / span;
      this.mapBounds = {
        minX, minZ, scale,
        offX: (canvas.width - (maxX - minX) * scale) * 0.5,
        offY: (canvas.height - (maxZ - minZ) * scale) * 0.5
      };
    }

    _drawMiniMap() {
      const ctx = this.minimapCtx;
      if (!ctx || !this.mapBounds || !this.spline) return;
      const w = ctx.canvas.width;
      const h = ctx.canvas.height;
      ctx.clearRect(0, 0, w, h);

      const { minX, minZ, scale, offX, offY } = this.mapBounds;
      const tx = (x) => offX + (x - minX) * scale;
      const ty = (z) => offY + (z - minZ) * scale;

      ctx.strokeStyle = 'rgba(255,255,255,0.38)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      this.spline.samples.forEach((s, idx) => {
        if (idx % 4 !== 0) return;
        const px = tx(s.pos.x);
        const py = ty(s.pos.z);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.stroke();

      // AI dots
      ctx.fillStyle = '#00e5ff';
      for (const ai of this.aiRacers) {
        ctx.beginPath();
        ctx.arc(tx(ai.phys.pos.x), ty(ai.phys.pos.z), 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Player dot
      if (this.playerPhysics) {
        ctx.fillStyle = '#ff5500';
        ctx.beginPath();
        ctx.arc(tx(this.playerPhysics.pos.x), ty(this.playerPhysics.pos.z), 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }

    // ==================== PARTICLES (SMOKE & SPARKS) ====================
    _spawnParticle(pos, color, size, life, velY = 1.2) {
      const maxP = save.graphics === 'low' ? 18 : 55;
      if (this.particles.length >= maxP) return;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(size, size, size),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 })
      );
      mesh.position.copy(pos);
      this.worldGroup.add(mesh);
      this.particles.push({ mesh, life, maxLife: life, velY });
    }

    _updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.worldGroup.remove(p.mesh);
          this.particles.splice(i, 1);
        } else {
          p.mesh.position.y += p.velY * dt;
          p.mesh.scale.addScalar(dt * 1.6);
          p.mesh.material.opacity = (p.life / p.maxLife) * 0.7;
        }
      }
    }

    // ==================== GAME LOOP ====================
    _loop(now) {
      requestAnimationFrame((t) => this._loop(t));
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;

      if (this.state === 'home' || this.state === 'cars' || this.state === 'garage') {
        this._updateShowcaseCamera(dt);
      } else if (this.state === 'racing') {
        this._updateRace(dt);
      }

      this.renderer.render(this.scene, this.camera);
    }

    _updateShowcaseCamera(dt) {
      if (!this.orbitDragging) {
        this.orbitAngle += dt * 0.28;
      }
      const dist = this.state === 'garage' ? 5.9 : 6.4;
      const offsetX = this.state === 'home' ? -1.4 : 0;
      this.camera.position.set(
        Math.sin(this.orbitAngle) * dist + offsetX,
        2.15,
        Math.cos(this.orbitAngle) * dist
      );
      this.camera.lookAt(offsetX * 0.4, 0.75, 0);
      this.camera.fov = 52;
      this.camera.updateProjectionMatrix();
    }

    _updateRace(dt) {
      // Countdown handling
      if (!this.raceStarted) {
        this.countdownTimer -= dt;
        const overlay = document.getElementById('countdown-overlay');
        const txt = document.getElementById('countdown-text');
        overlay.classList.remove('hidden');

        const sec = Math.ceil(this.countdownTimer);
        if (sec > 0) {
          txt.textContent = String(sec);
          if (this._runCountdownBeep !== sec) {
            this._runCountdownBeep = sec;
            this.audio.playCountdown(false);
          }
        } else {
          txt.textContent = 'GO!';
          this.audio.playCountdown(true);
          this.raceStarted = true;
          setTimeout(() => overlay.classList.add('hidden'), 650);
        }
        this._syncCarMesh(this.playerMesh, this.playerPhysics);
        for (const ai of this.aiRacers) this._syncCarMesh(ai.mesh, ai.phys);
        this._updateRaceCamera(dt);
        return;
      }

      this.raceTime += dt;
      const input = this.controls.getInput();
      const prevLap = this.playerPhysics.lap;

      // 1. Step Player Physics
      this.playerPhysics.step(
        dt,
        input,
        this.spline,
        (impact) => this._onPlayerCollision(impact),
        (pts) => { this.driftScoreSession += pts; }
      );

      if (this.playerPhysics.kmh > this.topSpeedSession) {
        this.topSpeedSession = this.playerPhysics.kmh;
      }

      // Check Lap completion
      if (this.playerPhysics.lap > prevLap) {
        this.audio.playLapChime();
        const mode = save.selectedMode;
        if (mode === 'timetrial') {
          this._finishRace();
          return;
        } else if ((mode === 'career' || mode === 'championship') && this.playerPhysics.lap > this.currentTrackSpec.laps) {
          this._finishRace();
          return;
        } else {
          this._showBanner(`LAP ${this.playerPhysics.lap}!`);
        }
      }

      // Drift smoke particles
      if (this.playerPhysics.isDrifting && Math.random() < 0.65) {
        const rearPos = this.playerPhysics.pos.clone();
        rearPos.x -= Math.sin(this.playerPhysics.heading) * 1.5;
        rearPos.z -= Math.cos(this.playerPhysics.heading) * 1.5;
        rearPos.y += 0.25;
        this._spawnParticle(rearPos, 0xd1d5db, 0.42, 0.45);
      }

      // 2. Step AI Racers
      for (const ai of this.aiRacers) {
        this._stepAI(ai, dt);
        this.playerPhysics.resolveVehicleCollision(ai.phys, false, (imp) => this._onPlayerCollision(imp));
        this._syncCarMesh(ai.mesh, ai.phys);
      }

      // 3. Step Traffic Cars
      for (const tc of this.trafficCars) {
        this._stepTraffic(tc, dt);
        this.playerPhysics.resolveVehicleCollision(tc, true, (imp) => this._onPlayerCollision(imp));

        // Near-miss bonus check
        const d = this.playerPhysics.pos.distanceTo(tc.pos);
        if (d < 3.5 && d > 2.2 && this.playerPhysics.kmh > 105 && !tc.nearMissed) {
          tc.nearMissed = true;
          this.nearMissCount++;
          save.coins += 50;
          persistSave();
          this._showBanner('NEAR MISS! +50 COINS');
        } else if (d > 14) {
          tc.nearMissed = false;
        }
      }

      // 4. Endless Highway milestone rewards
      if (save.selectedMode === 'endless') {
        const distKm = Math.max(0, this.playerPhysics.totalProgress / 1000);
        if (distKm - this.endlessCheckDist >= 0.5) {
          this.endlessCheckDist += 0.5;
          this.playerPhysics.nitro = Math.min(100, this.playerPhysics.nitro + 35);
          save.coins += 120;
          this._showBanner(`${distKm.toFixed(1)} KM CHECKPOINT! +120 COINS`);
        }
      }

      // 5. Sync visual car mesh, audio, particles, ocean shimmer, camera & HUD
      this._syncCarMesh(this.playerMesh, this.playerPhysics);
      this._updateParticles(dt);

      if (this.oceanMesh) {
        this.oceanMesh.position.y = -0.45 + Math.sin(this.raceTime * 1.8) * 0.15;
      }

      const speedRatio = Math.min(1, this.playerPhysics.speed / this.playerPhysics.maxSpeedMs);
      this.audio.updateVehicle(
        Math.min(1, (this.playerPhysics.rpm - 1000) / 7200),
        input.gas,
        speedRatio,
        this.playerPhysics.driftIntensity,
        this.playerPhysics.nitroActive,
        this.playerPhysics.braking
      );

      this._updateRaceCamera(dt);
      this._updateRacingHUD();
      this._drawMiniMap();
    }

    _stepAI(ai, dt) {
      const lookAheadIdx = (ai.phys.trackIndex + 12) % this.spline.sampleCount;
      const targetSample = this.spline.getSample(lookAheadIdx);
      const targetPos = targetSample.pos.clone().addScaledVector(targetSample.right, ai.targetLane);

      const dx = targetPos.x - ai.phys.pos.x;
      const dz = targetPos.z - ai.phys.pos.z;
      const desiredYaw = Math.atan2(dx, dz);
      let diff = desiredYaw - ai.phys.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      const steer = Math.max(-1, Math.min(1, diff * 2.4));
      // Slow slightly on sharp corners
      const cornerFactor = Math.abs(diff) > 0.35 ? 0.65 : ai.skill;
      const rubberBand = ai.phys.totalProgress < this.playerPhysics.totalProgress - 45 ? 1.0 : cornerFactor;

      ai.phys.step(dt, {
        gas: rubberBand,
        brake: Math.abs(diff) > 0.58 && ai.phys.kmh > 130 ? 0.6 : 0,
        steer,
        nitro: ai.phys.totalProgress < this.playerPhysics.totalProgress - 75 && ai.phys.nitro > 30,
        handbrake: false
      }, this.spline);
    }

    _stepTraffic(tc, dt) {
      const nextIdx = (tc.trackIndex + 4) % this.spline.sampleCount;
      const s = this.spline.getSample(nextIdx);
      const target = s.pos.clone().addScaledVector(s.right, tc.lane);
      const dx = target.x - tc.pos.x;
      const dz = target.z - tc.pos.z;
      const dist = Math.hypot(dx, dz) || 1;
      tc.heading = Math.atan2(dx, dz);
      tc.vel.set((dx / dist) * tc.speed, 0, (dz / dist) * tc.speed);
      tc.pos.x += tc.vel.x * dt;
      tc.pos.z += tc.vel.z * dt;
      tc.pos.y = s.pos.y;
      const proj = this.spline.projectPoint(tc.pos.x, tc.pos.z, tc.trackIndex);
      tc.trackIndex = proj.index;

      tc.mesh.root.position.copy(tc.pos);
      tc.mesh.root.rotation.y = tc.heading;
      for (const w of tc.mesh.wheels) w.rotation.x += (tc.speed / 0.36) * dt;
    }

    _syncCarMesh(meshObj, phys) {
      meshObj.root.position.copy(phys.pos);
      meshObj.root.rotation.y = phys.heading;

      meshObj.bodyPivot.rotation.x = phys.pitch;
      meshObj.bodyPivot.rotation.z = phys.roll;

      for (const p of meshObj.frontPivots) {
        p.rotation.y = phys.steerAngle;
      }
      for (const w of meshObj.wheels) {
        w.rotation.x = phys.wheelSpin;
      }

      // Brake lights
      meshObj.brakeMat.color.setHex(phys.braking ? 0xff1e38 : 0x66000c);

      // Nitro exhaust flames
      meshObj.flameL.visible = phys.nitroActive;
      meshObj.flameR.visible = phys.nitroActive;
      if (phys.nitroActive) {
        const flicker = 0.8 + Math.random() * 0.5;
        meshObj.flameL.scale.set(1, 1, flicker);
        meshObj.flameR.scale.set(1, 1, flicker);
      }
    }

    _onPlayerCollision(intensity) {
      this.audio.playCollision(intensity);
      const dmg = document.getElementById('damage-overlay');
      dmg.style.opacity = String(Math.min(0.9, intensity));
      setTimeout(() => { dmg.style.opacity = '0'; }, 180);

      // Sparks
      for (let i = 0; i < 4; i++) {
        this._spawnParticle(
          this.playerPhysics.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.5, 0.5, (Math.random() - 0.5) * 1.5)),
          0xfbbf24,
          0.18,
          0.3,
          2.6
        );
      }
    }

    cycleCamera() {
      this.cameraMode = (this.cameraMode + 1) % 4;
      const names = ['CHASE CAM', 'FAR CHASE', 'HOOD CAM', 'BUMPER CAM'];
      this._showToast(names[this.cameraMode]);
    }

    _updateRaceCamera(dt) {
      const p = this.playerPhysics;
      const fwdX = Math.sin(p.heading);
      const fwdZ = Math.cos(p.heading);

      let camDist = 7.2;
      let camHeight = 2.75;
      let lookAhead = 7.0;

      if (this.cameraMode === 1) { camDist = 10.2; camHeight = 3.9; }
      else if (this.cameraMode === 2) { camDist = -0.3; camHeight = 1.38; lookAhead = 18; }
      else if (this.cameraMode === 3) { camDist = -2.1; camHeight = 0.78; lookAhead = 22; }

      const speedPush = (p.speed / p.maxSpeedMs) * (this.cameraMode < 2 ? 1.4 : 0);
      const targetCamPos = new THREE.Vector3(
        p.pos.x - fwdX * (camDist + speedPush),
        p.pos.y + camHeight,
        p.pos.z - fwdZ * (camDist + speedPush)
      );

      this.camera.position.lerp(targetCamPos, Math.min(1, dt * (this.cameraMode >= 2 ? 25 : 10)));
      this.camera.lookAt(
        p.pos.x + fwdX * lookAhead,
        p.pos.y + (this.cameraMode >= 2 ? 1.0 : 1.15),
        p.pos.z + fwdZ * lookAhead
      );

      // Speed-based FOV warp
      const targetFov = 60 + (p.speed / p.maxSpeedMs) * 16 + (p.nitroActive ? 8 : 0);
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 8);
      this.camera.updateProjectionMatrix();

      // Nitro screen vignette
      document.getElementById('nitro-overlay').style.opacity = p.nitroActive ? '1' : '0';
    }

    _updateRacingHUD() {
      const p = this.playerPhysics;
      document.getElementById('hud-speed').textContent = String(p.kmh);
      document.getElementById('hud-gear').textContent = String(p.gear);
      document.getElementById('hud-rpm-fill').style.width = `${Math.min(100, (p.rpm / 8500) * 100)}%`;
      document.getElementById('hud-nitro-fill').style.width = `${Math.round(p.nitro)}%`;
      document.getElementById('hud-timer').textContent = this._formatTime(this.raceTime);

      const m = save.selectedMode;
      if (m === 'career' || m === 'championship') {
        let rank = 1;
        for (const ai of this.aiRacers) {
          if (ai.phys.totalProgress > p.totalProgress) rank++;
        }
        document.getElementById('hud-position').innerHTML = `${rank}<small>/${this.aiRacers.length + 1}</small>`;
        document.getElementById('hud-lap').textContent = `${Math.min(p.lap, this.currentTrackSpec.laps)} / ${this.currentTrackSpec.laps}`;
        this.currentRank = rank;
      } else if (m === 'traffic') {
        document.getElementById('hud-lap').textContent = String(this.nearMissCount);
      } else if (m === 'endless') {
        document.getElementById('hud-lap').textContent = `${(Math.max(0, p.totalProgress) / 1000).toFixed(2)} KM`;
      } else if (m === 'free') {
        document.getElementById('hud-lap').textContent = String(Math.round(this.driftScoreSession));
      }
    }

    // ==================== PAUSE & RACE COMPLETION ====================
    pauseRace() {
      if (this.state !== 'racing') return;
      this.state = 'paused';
      this.audio.setRacingActive(false);
      this.controls.resetTouch();
      document.getElementById('btn-pause-sound').textContent = `SOUND: ${save.soundOn ? 'ON' : 'OFF'}`;
      document.getElementById('btn-pause-gyro').textContent = `GYRO: ${save.gyroOn ? 'ON' : 'OFF'}`;
      const isOpenMode = ['free', 'traffic', 'endless'].includes(save.selectedMode);
      document.getElementById('btn-finish-run').classList.toggle('hidden', !isOpenMode);
      document.getElementById('modal-pause').classList.remove('hidden');
    }

    resumeRace() {
      if (this.state !== 'paused') return;
      document.getElementById('modal-pause').classList.add('hidden');
      this.state = 'racing';
      this.audio.setRacingActive(true);
      this.lastTime = performance.now();
    }

    _finishRace() {
      this.state = 'results';
      this.audio.setRacingActive(false);
      this.controls.resetTouch();
      document.getElementById('nitro-overlay').style.opacity = '0';

      const m = save.selectedMode;
      const rank = this.currentRank || 1;
      let earnedCoins = 300;
      let earnedXp = 150;
      let title = 'SESSION COMPLETE';
      let badge = 'FINISH!';

      if (m === 'career' || m === 'championship') {
        const prizeTable = [0, 1500, 950, 650, 400, 250, 150];
        earnedCoins = (prizeTable[rank] || 200) + Math.round(this.driftScoreSession * 0.25);
        earnedXp = (7 - rank) * 80;
        title = rank === 1 ? '1ST PLACE VICTORY!' : `FINISHED #${rank}`;
        badge = rank <= 3 ? 'PODIUM FINISH' : 'RACE COMPLETE';
        if (m === 'career' && rank <= 2 && save.careerStage < 6) {
          save.careerStage++;
        }
        if (m === 'championship') {
          this.championshipScore += (7 - rank) * 5;
          this.championshipRound++;
        }
      } else if (m === 'timetrial') {
        const prevBest = save.bestLaps[this.currentTrackSpec.id];
        if (!prevBest || this.raceTime < prevBest) {
          save.bestLaps[this.currentTrackSpec.id] = this.raceTime;
          badge = 'NEW TRACK RECORD!';
        }
        const beatGold = this.raceTime <= this.currentTrackSpec.goldTime;
        earnedCoins = beatGold ? 1400 : 650;
        earnedXp = beatGold ? 300 : 140;
        title = beatGold ? 'GOLD TARGET CLEARED!' : 'TIME TRIAL COMPLETE';
      } else if (m === 'traffic') {
        earnedCoins = 250 + this.nearMissCount * 60 + Math.round(this.driftScoreSession * 0.2);
        earnedXp = 120 + this.nearMissCount * 25;
        title = `${this.nearMissCount} NEAR MISSES!`;
      } else if (m === 'endless') {
        const km = Math.max(0, this.playerPhysics.totalProgress / 1000);
        if (km > (save.endlessBestDist || 0)) save.endlessBestDist = km;
        earnedCoins = Math.round(km * 350);
        earnedXp = Math.round(km * 120);
        title = `${km.toFixed(2)} KM RUN`;
      } else {
        earnedCoins = 150 + Math.round(this.driftScoreSession * 0.35);
        earnedXp = 100;
      }

      save.coins += earnedCoins;
      save.xp += earnedXp;
      save.level = Math.max(1, Math.floor(save.xp / 500) + 1);

      // Check Achievements
      this._grantAchievement('first_race');
      if ((m === 'career' || m === 'championship') && rank === 1) this._grantAchievement('first_win');
      if (this.topSpeedSession >= 250) this._grantAchievement('speed_250');
      if (this.topSpeedSession >= 320) this._grantAchievement('speed_320');
      if (this.driftScoreSession >= 1000) this._grantAchievement('drift_king');
      if (this.nearMissCount >= 5) this._grantAchievement('near_miss_5');
      if (save.ownedCars.length >= 3) this._grantAchievement('collector_3');

      persistSave();
      this._refreshTopbar();

      document.getElementById('res-badge').textContent = badge;
      document.getElementById('res-title').textContent = title;
      document.getElementById('res-coins').textContent = String(earnedCoins);
      document.getElementById('res-xp').textContent = String(earnedXp);
      document.getElementById('res-stats').innerHTML = `
        <div class="res-row"><span>RACE TIME</span><b>${this._formatTime(this.raceTime)}</b></div>
        <div class="res-row"><span>TOP SPEED</span><b>${this.topSpeedSession} KM/H</b></div>
        <div class="res-row"><span>DRIFT POINTS</span><b>${Math.round(this.driftScoreSession)}</b></div>
      `;
      document.getElementById('modal-results').classList.remove('hidden');
    }

    _grantAchievement(id) {
      if (save.achievements.includes(id)) return;
      const ach = ACHIEVEMENTS_LIST.find(a => a.id === id);
      if (!ach) return;
      save.achievements.push(id);
      save.coins += ach.reward;
      this._showToast(`🏆 Achievement: ${ach.title} (+${ach.reward} Coins)`);
    }

    // ==================== UI & SCREENS ====================
    _setScreen(name) {
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      const target = document.getElementById(`screen-${name}`);
      if (target) target.classList.add('active');

      const topbar = document.getElementById('menu-topbar');
      topbar.style.display = (name === 'hud') ? 'none' : 'flex';
    }

    _refreshTopbar() {
      document.getElementById('hud-coins').textContent = save.coins.toLocaleString();
      document.getElementById('hud-xp').textContent = `${save.xp.toLocaleString()} XP`;
      const titles = ['ROOKIE', 'STREET RACER', 'PRO DRIFTER', 'APEX MASTER', 'STREET LEGEND'];
      const rankTitle = titles[Math.min(titles.length - 1, Math.floor((save.level - 1) / 2))];
      document.getElementById('player-level-badge').textContent = `LVL ${save.level} • ${rankTitle}`;
    }

    _refreshHomeSummary() {
      const car = CAR_CATALOG.find(c => c.id === save.selectedCarId) || CAR_CATALOG[0];
      const trk = TRACK_CATALOG.find(t => t.id === save.selectedTrackId) || TRACK_CATALOG[0];
      const mod = GAME_MODES.find(m => m.id === save.selectedMode) || GAME_MODES[0];
      document.getElementById('home-car-name').textContent = car.name;
      document.getElementById('home-track-name').textContent = trk.name;
      document.getElementById('home-mode-name').textContent = mod.name;
    }

    _bindUI() {
      // Global click sound
      document.body.addEventListener('click', (e) => {
        if (e.target.closest('button')) this.audio.playClick();
      });

      // Home navigation
      document.getElementById('btn-play-game').onclick = () => this.startRace();
      document.getElementById('btn-select-car').onclick = () => this._openSelectCar();
      document.getElementById('btn-garage').onclick = () => this._openGarage(save.selectedCarId);
      document.getElementById('btn-select-track').onclick = () => this._openTracks();
      document.getElementById('btn-game-modes').onclick = () => this._openModes();
      document.getElementById('btn-settings').onclick = () => this._openSettings();
      document.getElementById('btn-exit').onclick = () => {
        if (window.AndroidBridge && typeof window.AndroidBridge.exitApp === 'function') {
          window.AndroidBridge.exitApp();
        } else {
          this._showToast('Thanks for playing Ultimate Street Racing 3D!');
        }
      };

      // Back buttons
      document.querySelectorAll('.btn-back').forEach(btn => {
        btn.onclick = () => {
          this.state = 'home';
          this.previewCarId = save.selectedCarId;
          this._spawnShowcaseCar(save.selectedCarId);
          this._refreshHomeSummary();
          this._setScreen('home');
        };
      });

      // HUD Buttons
      document.getElementById('btn-hud-cam').onclick = () => this.cycleCamera();
      document.getElementById('btn-hud-pause').onclick = () => this.pauseRace();

      // Pause Modal
      document.getElementById('btn-resume').onclick = () => this.resumeRace();
      document.getElementById('btn-finish-run').onclick = () => {
        document.getElementById('modal-pause').classList.add('hidden');
        this._finishRace();
      };
      document.getElementById('btn-restart').onclick = () => {
        document.getElementById('modal-pause').classList.add('hidden');
        this.startRace();
      };
      document.getElementById('btn-quit-race').onclick = () => {
        document.getElementById('modal-pause').classList.add('hidden');
        this._returnToMainMenu();
      };
      document.getElementById('btn-pause-sound').onclick = () => {
        save.soundOn = !save.soundOn;
        save.musicOn = save.soundOn;
        this.audio.setSettings(save.soundOn, save.musicOn);
        persistSave();
        document.getElementById('btn-pause-sound').textContent = `SOUND: ${save.soundOn ? 'ON' : 'OFF'}`;
      };
      document.getElementById('btn-pause-gyro').onclick = () => {
        save.gyroOn = !save.gyroOn;
        this.controls.setGyroEnabled(save.gyroOn);
        persistSave();
        document.getElementById('btn-pause-gyro').textContent = `GYRO: ${save.gyroOn ? 'ON' : 'OFF'}`;
      };

      // Results Modal
      document.getElementById('btn-res-next').onclick = () => {
        document.getElementById('modal-results').classList.add('hidden');
        if (save.selectedMode === 'championship' && this.championshipRound < 3) {
          const nextTrack = TRACK_CATALOG[this.championshipRound % TRACK_CATALOG.length];
          save.selectedTrackId = nextTrack.id;
        }
        this.startRace();
      };
      document.getElementById('btn-res-menu').onclick = () => {
        document.getElementById('modal-results').classList.add('hidden');
        this._returnToMainMenu();
      };

      // Settings Tabs & Controls
      document.querySelectorAll('.s-tab').forEach(tab => {
        tab.onclick = () => {
          document.querySelectorAll('.s-tab, .s-tab-content').forEach(el => el.classList.remove('active'));
          tab.classList.add('active');
          document.getElementById(`stab-${tab.dataset.stab}`).classList.add('active');
        };
      });

      document.querySelectorAll('#gfx-quality-group button').forEach(btn => {
        btn.onclick = () => {
          save.graphics = btn.dataset.gfx;
          persistSave();
          this.applyGraphicsSettings();
          this._renderSettingsUI();
          this._showToast(`Graphics set to ${save.graphics.toUpperCase()}`);
        };
      });

      document.getElementById('toggle-sound').onclick = () => {
        save.soundOn = !save.soundOn;
        this.audio.setSettings(save.soundOn, save.musicOn);
        persistSave();
        this._renderSettingsUI();
      };
      document.getElementById('toggle-music').onclick = () => {
        save.musicOn = !save.musicOn;
        this.audio.setSettings(save.soundOn, save.musicOn);
        persistSave();
        this._renderSettingsUI();
      };
      document.getElementById('toggle-gyro').onclick = () => {
        save.gyroOn = !save.gyroOn;
        this.controls.setGyroEnabled(save.gyroOn);
        persistSave();
        this._renderSettingsUI();
      };
      document.getElementById('btn-reset-save').onclick = () => {
        save = defaultSave();
        persistSave();
        this._refreshTopbar();
        this._refreshHomeSummary();
        this._renderSettingsUI();
        this._spawnShowcaseCar(save.selectedCarId);
        this._showToast('Progress reset to default');
      };

      // Garage Tabs
      document.querySelectorAll('.g-tab').forEach(tab => {
        tab.onclick = () => {
          document.querySelectorAll('.g-tab, .g-tab-content').forEach(el => el.classList.remove('active'));
          tab.classList.add('active');
          document.getElementById(`garage-tab-${tab.dataset.gtab}`).classList.add('active');
        };
      });
      document.getElementById('btn-garage-race').onclick = () => this.startRace();

      // Day/Night toggle
      document.getElementById('btn-time-day').onclick = () => {
        save.timeOfDay = 'day';
        persistSave();
        this._renderTracksUI();
      };
      document.getElementById('btn-time-night').onclick = () => {
        save.timeOfDay = 'night';
        persistSave();
        this._renderTracksUI();
      };

      // Initial audio/gyro sync
      this.audio.setSettings(save.soundOn, save.musicOn);
      this.controls.setGyroEnabled(save.gyroOn);
    }

    _returnToMainMenu() {
      this.state = 'home';
      this.audio.setRacingActive(false);
      this._setupShowcaseStage();
      this._refreshTopbar();
      this._refreshHomeSummary();
      this._setScreen('home');
    }

    // ==================== SELECT CAR SCREEN ====================
    _openSelectCar() {
      this.state = 'cars';
      this.previewCarId = save.selectedCarId;
      this._setScreen('cars');
      this._renderCarsUI();
    }

    _renderCarsUI() {
      const categories = ['All', 'Sports Cars', 'Muscle Cars', 'Supercars', 'Racing Cars', 'Hypercars'];
      const tabsEl = document.getElementById('car-category-tabs');
      tabsEl.innerHTML = '';
      for (const cat of categories) {
        const b = document.createElement('button');
        b.className = `cat-tab ${this.activeCategory === cat ? 'active' : ''}`;
        b.textContent = cat.toUpperCase();
        b.onclick = () => {
          this.activeCategory = cat;
          this._renderCarsUI();
        };
        tabsEl.appendChild(b);
      }

      const list = CAR_CATALOG.filter(c => this.activeCategory === 'All' || c.category === this.activeCategory);
      if (!list.find(c => c.id === this.previewCarId)) {
        this.previewCarId = list[0].id;
      }

      const spec = CAR_CATALOG.find(c => c.id === this.previewCarId);
      const owned = save.ownedCars.includes(spec.id);
      this._spawnShowcaseCar(spec.id);

      document.getElementById('car-detail-cat').textContent = spec.category.toUpperCase();
      document.getElementById('car-detail-name').textContent = spec.name;
      document.getElementById('car-detail-stats').innerHTML = `
        <div class="spec-chip">SPEED <b>${spec.topSpeed}</b></div>
        <div class="spec-chip">ACCEL <b>${spec.accel}</b></div>
        <div class="spec-chip">GRIP <b>${spec.handling}</b></div>
        <div class="spec-chip">NITRO <b>${spec.nitroPower}</b></div>
      `;

      const actionBtn = document.getElementById('btn-car-action');
      const garageBtn = document.getElementById('btn-car-to-garage');
      if (owned) {
        actionBtn.textContent = save.selectedCarId === spec.id ? 'SELECTED ✓' : 'SELECT RIDE';
        actionBtn.onclick = () => {
          save.selectedCarId = spec.id;
          persistSave();
          this._renderCarsUI();
          this._showToast(`${spec.name} selected!`);
        };
        garageBtn.style.display = 'inline-flex';
        garageBtn.onclick = () => {
          save.selectedCarId = spec.id;
          persistSave();
          this._openGarage(spec.id);
        };
      } else {
        actionBtn.textContent = `UNLOCK ◈ ${spec.price.toLocaleString()}`;
        actionBtn.onclick = () => {
          if (save.coins >= spec.price) {
            save.coins -= spec.price;
            save.ownedCars.push(spec.id);
            save.selectedCarId = spec.id;
            if (save.ownedCars.length >= 3) this._grantAchievement('collector_3');
            persistSave();
            this._refreshTopbar();
            this._renderCarsUI();
            this._showToast(`Unlocked ${spec.name}!`);
          } else {
            this._showToast('Not enough coins! Win races to earn more.');
          }
        };
        garageBtn.style.display = 'none';
      }

      const scroller = document.getElementById('car-cards-list');
      scroller.innerHTML = '';
      for (const c of list) {
        const isOwned = save.ownedCars.includes(c.id);
        const card = document.createElement('div');
        card.className = `car-card ${c.id === this.previewCarId ? 'active' : ''}`;
        card.innerHTML = `
          <div class="car-card-top"><span>${c.category.split(' ')[0].toUpperCase()}</span><span>★ ${c.topSpeed}</span></div>
          <div class="car-card-name">${c.name}</div>
          <div class="car-card-price ${isOwned ? 'owned' : ''}">${isOwned ? (save.selectedCarId === c.id ? 'ACTIVE' : 'OWNED') : '◈ ' + c.price.toLocaleString()}</div>
        `;
        card.onclick = () => {
          this.previewCarId = c.id;
          this._renderCarsUI();
        };
        scroller.appendChild(card);
      }
    }

    // ==================== 3D GARAGE SCREEN ====================
    _openGarage(carId) {
      this.state = 'garage';
      this.previewCarId = carId || save.selectedCarId;
      this._setScreen('garage');
      this._renderGarageUI();
    }

    _renderGarageUI() {
      const spec = CAR_CATALOG.find(c => c.id === this.previewCarId) || CAR_CATALOG[0];
      const cfg = getCarConfig(spec.id);
      this._spawnShowcaseCar(spec.id);
      document.getElementById('garage-car-title').textContent = spec.name;

      // Paint Swatches
      const paintWrap = document.getElementById('garage-colors');
      paintWrap.innerHTML = '';
      for (const hex of PAINT_SWATCHES) {
        const sw = document.createElement('button');
        sw.className = `swatch ${cfg.color === hex ? 'active' : ''}`;
        sw.style.background = hex;
        sw.onclick = () => {
          cfg.color = hex;
          persistSave();
          this._renderGarageUI();
        };
        paintWrap.appendChild(sw);
      }

      // Wheels
      const wheelWrap = document.getElementById('garage-wheels');
      wheelWrap.innerHTML = '';
      for (const w of WHEEL_STYLES) {
        const wb = document.createElement('button');
        wb.className = `wheel-btn ${cfg.wheelStyle === w.id ? 'active' : ''}`;
        wb.innerHTML = `<div>${w.name}</div><small style="color:var(--gold)">${w.price === 0 ? 'STOCK' : '◈ ' + w.price}</small>`;
        wb.onclick = () => {
          if (w.price > 0 && cfg.wheelStyle !== w.id) {
            if (save.coins < w.price) {
              this._showToast('Need more coins for these rims!');
              return;
            }
            save.coins -= w.price;
            this._refreshTopbar();
          }
          cfg.wheelStyle = w.id;
          persistSave();
          this._renderGarageUI();
        };
        wheelWrap.appendChild(wb);
      }

      // Performance Upgrades
      const upgWrap = document.getElementById('garage-upgrades');
      upgWrap.innerHTML = '';
      const upgMeta = [
        { key: 'engine', label: 'Twin-Turbo Engine', baseCost: 650 },
        { key: 'tires', label: 'Racing Slick Tires', baseCost: 550 },
        { key: 'brakes', label: 'Carbon Ceramic Brakes', baseCost: 500 },
        { key: 'nitro', label: 'N₂O Injection System', baseCost: 600 }
      ];
      for (const u of upgMeta) {
        const lvl = cfg.upgrades[u.key] || 0;
        const cost = u.baseCost * (lvl + 1);
        const row = document.createElement('div');
        row.className = 'upgrade-row';
        let pips = '';
        for (let p = 0; p < 5; p++) pips += `<div class="pip ${p < lvl ? 'filled' : ''}"></div>`;
        row.innerHTML = `
          <div class="upgrade-meta">
            <b>${u.label} (Lv.${lvl}/5)</b>
            <div class="upgrade-pips">${pips}</div>
          </div>
          <button class="btn-upgrade" ${lvl >= 5 ? 'disabled' : ''}>${lvl >= 5 ? 'MAX' : '◈ ' + cost}</button>
        `;
        row.querySelector('button').onclick = () => {
          if (lvl >= 5) return;
          if (save.coins < cost) {
            this._showToast('Not enough coins for upgrade!');
            return;
          }
          save.coins -= cost;
          cfg.upgrades[u.key] = lvl + 1;
          this._grantAchievement('tuner');
          persistSave();
          this._refreshTopbar();
          this._renderGarageUI();
          this._showToast(`${u.label} upgraded to Lv.${lvl + 1}!`);
        };
        upgWrap.appendChild(row);
      }

      // Live Stat Bars
      const e = cfg.upgrades.engine || 0;
      const t = cfg.upgrades.tires || 0;
      const b = cfg.upgrades.brakes || 0;
      const n = cfg.upgrades.nitro || 0;
      const stats = [
        ['TOP SPEED', Math.min(100, spec.topSpeed + e * 3)],
        ['ACCEL', Math.min(100, spec.accel + e * 3)],
        ['HANDLING', Math.min(100, spec.handling + t * 3)],
        ['BRAKING', Math.min(100, spec.braking + b * 3)],
        ['NITRO', Math.min(100, spec.nitroPower + n * 3)]
      ];
      document.getElementById('garage-stat-bars').innerHTML = stats.map(([k, v]) => `
        <div class="stat-bar-row">
          <span>${k}</span>
          <div class="stat-track"><div class="stat-fill" style="width:${v}%"></div></div>
          <b>${v}</b>
        </div>
      `).join('');
    }

    // ==================== TRACKS & MODES SCREENS ====================
    _openTracks() {
      this.state = 'tracks';
      this._setScreen('tracks');
      this._renderTracksUI();
    }

    _renderTracksUI() {
      document.getElementById('btn-time-day').classList.toggle('active', save.timeOfDay === 'day');
      document.getElementById('btn-time-night').classList.toggle('active', save.timeOfDay === 'night');

      const grid = document.getElementById('tracks-grid');
      grid.innerHTML = '';
      for (const tr of TRACK_CATALOG) {
        const unlocked = save.unlockedTracks.includes(tr.id);
        const best = save.bestLaps[tr.id] ? this._formatTime(save.bestLaps[tr.id]) : '--:--.--';
        const card = document.createElement('div');
        card.className = `select-card ${save.selectedTrackId === tr.id ? 'active' : ''}`;
        card.innerHTML = `
          <div>
            <div class="card-tag">${tr.laps} LAPS • BEST ${best}</div>
            <h3>${tr.name}</h3>
            <p>${tr.desc}</p>
          </div>
          <button class="${unlocked ? (save.selectedTrackId === tr.id ? 'btn-primary' : 'btn-glass') : 'btn-glass'}">
            ${unlocked ? (save.selectedTrackId === tr.id ? 'SELECTED ✓' : 'SELECT TRACK') : 'UNLOCK ◈ ' + tr.price.toLocaleString()}
          </button>
        `;
        card.querySelector('button').onclick = () => {
          if (unlocked) {
            save.selectedTrackId = tr.id;
            persistSave();
            this._renderTracksUI();
          } else if (save.coins >= tr.price) {
            save.coins -= tr.price;
            save.unlockedTracks.push(tr.id);
            save.selectedTrackId = tr.id;
            persistSave();
            this._refreshTopbar();
            this._renderTracksUI();
            this._showToast(`Unlocked ${tr.name}!`);
          } else {
            this._showToast('Earn more coins to unlock this track!');
          }
        };
        grid.appendChild(card);
      }
    }

    _openModes() {
      this.state = 'modes';
      this._setScreen('modes');
      document.getElementById('career-progress-label').textContent = `CAREER STAGE ${save.careerStage}/6`;
      const grid = document.getElementById('modes-grid');
      grid.innerHTML = '';
      for (const gm of GAME_MODES) {
        const card = document.createElement('div');
        card.className = `select-card ${save.selectedMode === gm.id ? 'active' : ''}`;
        card.innerHTML = `
          <div>
            <div class="card-tag">${gm.tag}</div>
            <h3>${gm.name}</h3>
            <p>${gm.desc}</p>
          </div>
          <button class="${save.selectedMode === gm.id ? 'btn-primary' : 'btn-glass'}">PLAY ${gm.name.toUpperCase()} ▶</button>
        `;
        card.querySelector('button').onclick = () => {
          save.selectedMode = gm.id;
          if (gm.id === 'championship') {
            this.championshipRound = 0;
            this.championshipScore = 0;
          }
          persistSave();
          this.startRace(gm.id);
        };
        grid.appendChild(card);
      }
    }

    // ==================== SETTINGS & ACHIEVEMENTS ====================
    _openSettings() {
      this.state = 'settings';
      this._setScreen('settings');
      this._renderSettingsUI();
    }

    _renderSettingsUI() {
      document.querySelectorAll('#gfx-quality-group button').forEach(b => {
        b.classList.toggle('active', b.dataset.gfx === save.graphics);
      });
      const snd = document.getElementById('toggle-sound');
      snd.classList.toggle('on', save.soundOn);
      snd.textContent = save.soundOn ? 'ON' : 'OFF';

      const mus = document.getElementById('toggle-music');
      mus.classList.toggle('on', save.musicOn);
      mus.textContent = save.musicOn ? 'ON' : 'OFF';

      const gyr = document.getElementById('toggle-gyro');
      gyr.classList.toggle('on', save.gyroOn);
      gyr.textContent = save.gyroOn ? 'ON' : 'OFF';

      // Render Achievements
      document.getElementById('stab-achievements').innerHTML = ACHIEVEMENTS_LIST.map(a => {
        const ok = save.achievements.includes(a.id);
        return `
          <div class="ach-card ${ok ? 'unlocked' : ''}">
            <div class="card-tag">${ok ? '✓ UNLOCKED' : 'LOCKED'} • ◈ ${a.reward}</div>
            <h4>${a.title}</h4>
            <p>${a.desc}</p>
          </div>
        `;
      }).join('');

      // Render Lap Records
      document.getElementById('stab-records').innerHTML = TRACK_CATALOG.map(t => {
        const best = save.bestLaps[t.id] ? this._formatTime(save.bestLaps[t.id]) : 'NO RECORD';
        return `
          <div class="setting-card">
            <div class="card-tag">GOLD TARGET: ${this._formatTime(t.goldTime)}</div>
            <h4>${t.name}</h4>
            <div class="hud-val mono">${best}</div>
          </div>
        `;
      }).join('') + `
        <div class="setting-card">
          <div class="card-tag">ENDLESS HIGHWAY</div>
          <h4>Best Survival Distance</h4>
          <div class="hud-val mono">${(save.endlessBestDist || 0).toFixed(2)} KM</div>
        </div>
      `;
    }

    // ==================== HELPERS ====================
    _formatTime(sec) {
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      const cs = Math.floor((sec * 100) % 100);
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
    }

    _showBanner(msg) {
      const el = document.getElementById('hud-event-banner');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(this._bannerTimer);
      this._bannerTimer = setTimeout(() => el.classList.remove('show'), 2200);
    }

    _showToast(msg) {
      const el = document.getElementById('toast-msg');
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.game = new UltimateStreetRacingGame();
  });
})();
