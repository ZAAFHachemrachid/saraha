/* =========================================================
   3D Drone — X8 Coaxial Quadrotor
   Faithful reconstruction of the SolidWorks design
   from the mémoire (Sara Boukhira, 2024-2025)
   ========================================================= */

(function () {
  const stage = document.getElementById('drone-stage');
  if (!stage || !window.THREE) return;

  const canvas = document.getElementById('drone-canvas');
  const THREE = window.THREE;

  // ---- Scene ----
  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = new THREE.Fog(0x0c1018, 12, 40);

  const w = stage.clientWidth, h = stage.clientHeight;
  const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 200);
  camera.position.set(6, 3.5, 8.5);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // ---- Lights ----
  const ambient = new THREE.AmbientLight(0x6680b0, 0.35);
  scene.add(ambient);

  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(8, 12, 6);
  key.castShadow = true;
  key.shadow.mapSize.width = 1024;
  key.shadow.mapSize.height = 1024;
  key.shadow.camera.left = -8; key.shadow.camera.right = 8;
  key.shadow.camera.top = 8; key.shadow.camera.bottom = -8;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x5ee0d6, 0.85);
  rim.position.set(-6, 4, -8);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0x4a7fff, 0.4);
  fill.position.set(-3, -2, 5);
  scene.add(fill);

  const top = new THREE.PointLight(0xffffff, 0.6, 20);
  top.position.set(0, 6, 0);
  scene.add(top);

  // ---- Ground plane (subtle) ----
  const groundGeo = new THREE.CircleGeometry(8, 64);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x0c1018,
    roughness: 0.85,
    metalness: 0.2,
    transparent: true,
    opacity: 0.6
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.4;
  ground.receiveShadow = true;
  scene.add(ground);

  // grid lines on ground
  const grid = new THREE.GridHelper(12, 24, 0x5ee0d6, 0x1a2230);
  grid.position.y = -1.39;
  grid.material.opacity = 0.18;
  grid.material.transparent = true;
  scene.add(grid);

  // ---- Materials ----
  const matBody = new THREE.MeshStandardMaterial({
    color: 0xf2f4f8,
    roughness: 0.35,
    metalness: 0.18,
    envMapIntensity: 1.2
  });

  const matBodyDark = new THREE.MeshStandardMaterial({
    color: 0x252b3a,
    roughness: 0.5,
    metalness: 0.4
  });

  const matArm = new THREE.MeshStandardMaterial({
    color: 0x8a96b0,
    roughness: 0.4,
    metalness: 0.7
  });

  const matMotorMount = new THREE.MeshStandardMaterial({  // yellow supports
    color: 0xf5c447,
    roughness: 0.45,
    metalness: 0.3
  });

  const matLeg = new THREE.MeshStandardMaterial({  // pink/purple landing gear
    color: 0xc89bd1,
    roughness: 0.4,
    metalness: 0.45
  });

  const matMotor = new THREE.MeshStandardMaterial({
    color: 0x1a1d24,
    roughness: 0.3,
    metalness: 0.85
  });

  const matMotorBell = new THREE.MeshStandardMaterial({
    color: 0xc0c4cc,
    roughness: 0.25,
    metalness: 0.95
  });

  const matProp = new THREE.MeshStandardMaterial({
    color: 0x0d0f15,
    roughness: 0.45,
    metalness: 0.25,
    side: THREE.DoubleSide
  });

  const matAccent = new THREE.MeshStandardMaterial({
    color: 0x5ee0d6,
    emissive: 0x5ee0d6,
    emissiveIntensity: 0.6,
    roughness: 0.4,
    metalness: 0.5
  });

  const matGreenBrace = new THREE.MeshStandardMaterial({
    color: 0x6dd47a,
    roughness: 0.45,
    metalness: 0.35
  });

  const matRedBrace = new THREE.MeshStandardMaterial({
    color: 0xe06a6a,
    roughness: 0.5,
    metalness: 0.3
  });

  // ---- DRONE GROUP ----
  const drone = new THREE.Group();
  scene.add(drone);

  // ===== CENTRAL FUSELAGE =====
  // Main capsule body (looks like a streamlined pod from the SolidWorks render)
  const fuselageGroup = new THREE.Group();

  // Top hump (canopy) — elongated capsule
  const canopy = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.55, 0.9, 12, 24),
    matBody
  );
  canopy.rotation.z = Math.PI / 2;
  canopy.scale.set(1, 1, 0.85);
  canopy.position.y = 0.18;
  canopy.castShadow = true;
  fuselageGroup.add(canopy);

  // Lower belly — cylindrical pod for water/foam tank
  const belly = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.5, 0.55, 32),
    matBody
  );
  belly.position.y = -0.4;
  belly.castShadow = true;
  fuselageGroup.add(belly);

  // belly bottom dome
  const bellyDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    matBody
  );
  bellyDome.position.y = -0.68;
  bellyDome.castShadow = true;
  fuselageGroup.add(bellyDome);

  // Central cross-shaped frame (the structural plate)
  const centralPlate = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.06, 0.42),
    matRedBrace
  );
  centralPlate.castShadow = true;
  fuselageGroup.add(centralPlate);

  const centralPlate2 = centralPlate.clone();
  centralPlate2.rotation.y = Math.PI / 2;
  fuselageGroup.add(centralPlate2);

  // Green accent bracing (visible in the SolidWorks render)
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const brace = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.04, 0.12),
      matGreenBrace
    );
    brace.position.set(Math.cos(angle) * 0.45, 0.02, Math.sin(angle) * 0.45);
    brace.rotation.y = -angle;
    brace.castShadow = true;
    fuselageGroup.add(brace);
  }

  drone.add(fuselageGroup);

  // ===== ARMS + ROTORS (4 arms × 2 motors each = X8 coaxial) =====
  const armLength = 2.1;
  const armRadius = 0.075;
  const armGroup = new THREE.Group();

  const propGroups = []; // store for animation

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const armUnit = new THREE.Group();

    // ---- Carbon arm (tube) ----
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(armRadius, armRadius, armLength, 16),
      matArm
    );
    arm.rotation.z = Math.PI / 2;
    arm.position.x = armLength / 2;
    arm.castShadow = true;
    armUnit.add(arm);

    // ---- Yellow motor mount (the trapezoid supports visible in the model) ----
    const mountSupport = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.42, 0.18),
      matMotorMount
    );
    mountSupport.position.set(armLength - 0.3, -0.2, 0);
    mountSupport.castShadow = true;
    armUnit.add(mountSupport);

    // ---- Vertical motor shaft (connects upper + lower props) ----
    const motorShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.85, 16),
      matMotor
    );
    motorShaft.position.set(armLength, 0, 0);
    motorShaft.castShadow = true;
    armUnit.add(motorShaft);

    // ---- UPPER MOTOR ----
    const upperMotor = new THREE.Group();
    const upperBell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.18, 0.18, 24),
      matMotorBell
    );
    upperMotor.add(upperBell);
    const upperBellTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.16, 0.08, 24),
      matMotor
    );
    upperBellTop.position.y = 0.12;
    upperMotor.add(upperBellTop);
    upperMotor.position.set(armLength, 0.42, 0);
    upperMotor.castShadow = true;
    armUnit.add(upperMotor);

    // ---- UPPER PROPELLER (CW or CCW alternating) ----
    const upperProp = createPropeller(matProp);
    upperProp.position.set(armLength, 0.55, 0);
    propGroups.push({ group: upperProp, dir: i % 2 === 0 ? 1 : -1 });
    armUnit.add(upperProp);

    // ---- LOWER MOTOR ----
    const lowerMotor = new THREE.Group();
    const lowerBell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.18, 0.18, 24),
      matMotorBell
    );
    lowerMotor.add(lowerBell);
    const lowerBellBottom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.05, 0.08, 24),
      matMotor
    );
    lowerBellBottom.position.y = -0.12;
    lowerMotor.add(lowerBellBottom);
    lowerMotor.position.set(armLength, -0.42, 0);
    lowerMotor.castShadow = true;
    armUnit.add(lowerMotor);

    // ---- LOWER PROPELLER (counter-rotating) ----
    const lowerProp = createPropeller(matProp);
    lowerProp.position.set(armLength, -0.55, 0);
    propGroups.push({ group: lowerProp, dir: i % 2 === 0 ? -1 : 1 });
    armUnit.add(lowerProp);

    // ---- Pink landing leg ----
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 1.05, 12),
      matLeg
    );
    leg.position.set(armLength * 0.55, -0.7, 0);
    leg.rotation.z = 0.18;
    leg.castShadow = true;
    armUnit.add(leg);

    // foot pad
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.04, 12),
      matMotor
    );
    foot.position.set(armLength * 0.55 + 0.18, -1.21, 0);
    armUnit.add(foot);

    // accent ring on motor mount (the cyan glow)
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.012, 8, 32),
      matAccent
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(armLength, 0, 0);
    armUnit.add(ring);

    // rotate the whole arm assembly to its position (cruciform — 45° offset)
    armUnit.rotation.y = -angle + Math.PI / 2;
    armGroup.add(armUnit);
  }

  drone.add(armGroup);

  // ===== TETHER CABLE (subtle line going down) =====
  const tetherPoints = [];
  for (let t = 0; t <= 1; t += 0.05) {
    tetherPoints.push(new THREE.Vector3(
      Math.sin(t * 1.5) * 0.05,
      -0.7 - t * 4.2,
      Math.cos(t * 1.5) * 0.05
    ));
  }
  const tetherCurve = new THREE.CatmullRomCurve3(tetherPoints);
  const tetherGeo = new THREE.TubeGeometry(tetherCurve, 32, 0.018, 8, false);
  const tetherMat = new THREE.MeshStandardMaterial({
    color: 0x3a4258,
    roughness: 0.7,
    metalness: 0.3
  });
  const tether = new THREE.Mesh(tetherGeo, tetherMat);
  drone.add(tether);

  // ---- Helper: propeller ----
  function createPropeller(material) {
    const group = new THREE.Group();
    // hub
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12),
      matMotor
    );
    group.add(hub);
    // 2 blades
    for (let b = 0; b < 2; b++) {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.012, 0.13),
        material
      );
      blade.rotation.y = b * Math.PI;
      // give blade a slight pitch (twist)
      const bladeGroup = new THREE.Group();
      bladeGroup.add(blade);
      bladeGroup.rotation.y = b * Math.PI;
      // pitch: rotate blade around its long axis
      blade.rotation.x = 0.12;
      group.add(bladeGroup);
    }
    return group;
  }

  // ===== Initial pose =====
  drone.rotation.y = Math.PI / 6;
  drone.position.y = 0.2;

  // ===== Custom Orbit Controls (no external dep) =====
  const orbit = {
    target: new THREE.Vector3(0, 0, 0),
    radius: 14,
    theta: 0.6,    // azimuth (around Y)
    phi: 1.05,     // polar from +Y
    minPhi: 0.25,
    maxPhi: Math.PI - 0.3,
    minRadius: 6,
    maxRadius: 24,
    autoRotate: true,
    autoSpeed: 0.0014,
    rotating: false,
    lastX: 0, lastY: 0,
    velTheta: 0, velPhi: 0,
    damping: 0.92
  };

  function applyCamera() {
    camera.position.x = orbit.target.x + orbit.radius * Math.sin(orbit.phi) * Math.cos(orbit.theta);
    camera.position.y = orbit.target.y + orbit.radius * Math.cos(orbit.phi);
    camera.position.z = orbit.target.z + orbit.radius * Math.sin(orbit.phi) * Math.sin(orbit.theta);
    camera.lookAt(orbit.target);
  }
  applyCamera();

  // mouse / touch handlers
  function onDown(e) {
    orbit.rotating = true;
    orbit.autoRotate = false;
    const p = e.touches ? e.touches[0] : e;
    orbit.lastX = p.clientX;
    orbit.lastY = p.clientY;
  }
  function onMove(e) {
    if (!orbit.rotating) return;
    const p = e.touches ? e.touches[0] : e;
    const dx = p.clientX - orbit.lastX;
    const dy = p.clientY - orbit.lastY;
    orbit.lastX = p.clientX;
    orbit.lastY = p.clientY;
    orbit.velTheta = -dx * 0.005;
    orbit.velPhi = -dy * 0.005;
  }
  function onUp() { orbit.rotating = false; }
  function onWheel(e) {
    e.preventDefault();
    orbit.radius = Math.max(orbit.minRadius, Math.min(orbit.maxRadius, orbit.radius + e.deltaY * 0.012));
  }

  canvas.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  canvas.addEventListener('touchstart', onDown, { passive: true });
  canvas.addEventListener('touchmove', onMove, { passive: true });
  canvas.addEventListener('touchend', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  // ===== UI controls =====
  const btnAuto = document.getElementById('drone-btn-auto');
  const btnReset = document.getElementById('drone-btn-reset');
  const btnAxisX = document.getElementById('drone-btn-x');
  const btnAxisY = document.getElementById('drone-btn-y');
  const btnAxisZ = document.getElementById('drone-btn-z');
  const btnTop = document.getElementById('drone-btn-top');

  if (btnAuto) btnAuto.addEventListener('click', () => {
    orbit.autoRotate = !orbit.autoRotate;
    btnAuto.classList.toggle('active', orbit.autoRotate);
  });
  if (btnReset) btnReset.addEventListener('click', () => {
    orbit.theta = 0.6; orbit.phi = 1.05; orbit.radius = 14;
    orbit.autoRotate = true;
    if (btnAuto) btnAuto.classList.add('active');
  });
  if (btnAxisX) btnAxisX.addEventListener('click', () => {
    orbit.theta = 0; orbit.phi = Math.PI / 2; orbit.autoRotate = false;
    if (btnAuto) btnAuto.classList.remove('active');
  });
  if (btnAxisY) btnAxisY.addEventListener('click', () => {
    orbit.theta = Math.PI / 2; orbit.phi = Math.PI / 2; orbit.autoRotate = false;
    if (btnAuto) btnAuto.classList.remove('active');
  });
  if (btnAxisZ) btnAxisZ.addEventListener('click', () => {
    orbit.theta = 0.6; orbit.phi = 1.05; orbit.autoRotate = false;
    if (btnAuto) btnAuto.classList.remove('active');
  });
  if (btnTop) btnTop.addEventListener('click', () => {
    orbit.theta = 0.6; orbit.phi = 0.3; orbit.autoRotate = false;
    if (btnAuto) btnAuto.classList.remove('active');
  });

  // axis readout
  const elTheta = document.querySelector('[data-readout="theta"]');
  const elPhi = document.querySelector('[data-readout="phi"]');
  const elZoom = document.querySelector('[data-readout="zoom"]');

  // ===== Animation loop =====
  let lastT = performance.now();
  function loop(t) {
    const dt = Math.min(50, t - lastT);
    lastT = t;

    // orbit damping
    if (orbit.rotating || Math.abs(orbit.velTheta) > 0.0001 || Math.abs(orbit.velPhi) > 0.0001) {
      orbit.theta += orbit.velTheta;
      orbit.phi += orbit.velPhi;
      orbit.phi = Math.max(orbit.minPhi, Math.min(orbit.maxPhi, orbit.phi));
      orbit.velTheta *= orbit.damping;
      orbit.velPhi *= orbit.damping;
    }

    if (orbit.autoRotate && !orbit.rotating) {
      orbit.theta += orbit.autoSpeed * dt;
    }

    applyCamera();

    // animate propellers
    propGroups.forEach((p) => {
      p.group.rotation.y += p.dir * dt * 0.06;
    });

    // subtle hover oscillation
    drone.position.y = 0.2 + Math.sin(t * 0.0008) * 0.06;

    // readouts
    if (elTheta) elTheta.textContent = (((orbit.theta * 180 / Math.PI) % 360 + 360) % 360).toFixed(1) + '°';
    if (elPhi) elPhi.textContent = (orbit.phi * 180 / Math.PI).toFixed(1) + '°';
    if (elZoom) elZoom.textContent = orbit.radius.toFixed(1) + 'm';

    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ===== Resize =====
  function onResize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

})();
