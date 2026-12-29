/* ==========================================================================
   world3d.js — Original Real-Time 3D Vertex-Morphing Holographic Sculpture
   6 Mathematical 3D Art Forms · Drag-to-Spin Inertia · 4 Chameleon Palettes
   Zero Clone Elements · High-FPS Capped DPR (<= 1.35) · Three.js r128
   ========================================================================== */
(function () {
  'use strict';

  var SHAPE_LABELS = [
    '3D Form 01 \u00B7 Harmonic Torus Knot',
    '3D Form 02 \u00B7 Fibonacci Wave Sphere',
    '3D Form 03 \u00B7 Layered Architectural Prism',
    '3D Form 04 \u00B7 Double-Helix Neural Synapse',
    '3D Form 05 \u00B7 Ascending Spiral Crown',
    '3D Form 06 \u00B7 Resonant Water-Ripple Halo'
  ];

  var PALETTE_COLORS = {
    emerald: {
      dark:  { c1: '#34d399', c2: '#2dd4bf', core: '#10b981' },
      light: { c1: '#059669', c2: '#0d9488', core: '#047857' }
    },
    sapphire: {
      dark:  { c1: '#38bdf8', c2: '#818cf8', core: '#0284c7' },
      light: { c1: '#0284c7', c2: '#4f46e5', core: '#0369a1' }
    },
    amethyst: {
      dark:  { c1: '#c084fc', c2: '#60a5fa', core: '#9333ea' },
      light: { c1: '#7c3aed', c2: '#2563eb', core: '#6d28d9' }
    },
    rose: {
      dark:  { c1: '#fb7185', c2: '#fcd34d', core: '#e11d48' },
      light: { c1: '#e11d48', c2: '#d97706', core: '#be123c' }
    }
  };

  var canvas = document.getElementById('morphCanvas');
  if (!canvas || typeof THREE === 'undefined') {
    window.MorphWorld = {
      syncPalette: function () {},
      toggle3D: function () { return false; },
      setShape: function () {},
      labels: SHAPE_LABELS
    };
    return;
  }

  var enabled = true;
  var activeShape = 0;
  var currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  var currentPalette = document.documentElement.getAttribute('data-palette') || 'emerald';

  // Renderer — transparent alpha so CSS soothing surfaces & glows blend cleanly
  var renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 10.6);

  // Soft studio lighting for inner crystalline core & orbital rings
  var ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(ambientLight);

  var keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
  keyLight.position.set(5, 7, 8);
  scene.add(keyLight);

  var rimLight = new THREE.PointLight(0x34d399, 1.6, 25);
  rimLight.position.set(-5, -3, 5);
  scene.add(rimLight);

  // Procedural soft circular glow sprite for crisp, luminous particles
  function makeGlowSprite() {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.32, 'rgba(255,255,255,0.82)');
    g.addColorStop(0.7, 'rgba(255,255,255,0.18)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    var tex = new THREE.CanvasTexture(c);
    return tex;
  }

  var glowTex = makeGlowSprite();

  // =========================================================================
  // Precompute 6 Mathematically Distinct 3D Parametric Vertex Targets
  // =========================================================================
  var N = 1680; // Divisible by 4, 6, 8, 12 for clean multi-strand topology
  var shapes = [];
  for (var s = 0; s < 6; s++) {
    shapes.push(new Float32Array(N * 3));
  }

  // Shape 0: Harmonic Torus Knot (p=3, q=4 woven 8-strand luminous ribbon)
  (function buildTorusKnot(arr) {
    var strands = 8;
    var perStrand = N / strands;
    for (var st = 0; st < strands; st++) {
      var strandAngle = (st / strands) * Math.PI * 2;
      for (var j = 0; j < perStrand; j++) {
        var idx = (st * perStrand + j) * 3;
        var t = (j / perStrand) * Math.PI * 2;
        var p = 3, q = 4;
        var r = 1.65 + 0.58 * Math.cos(q * t);
        var cx = r * Math.cos(p * t);
        var cy = r * Math.sin(p * t);
        var cz = 0.72 * Math.sin(q * t);
        // Ribbon thickness around centerline
        var tube = 0.22;
        arr[idx]     = cx + tube * Math.cos(strandAngle + t * 3) * Math.cos(p * t);
        arr[idx + 1] = cy + tube * Math.cos(strandAngle + t * 3) * Math.sin(p * t);
        arr[idx + 2] = cz + tube * Math.sin(strandAngle + t * 3);
      }
    }
  })(shapes[0]);

  // Shape 1: Fibonacci Wave Sphere (Phyllotaxis organic wave shell)
  (function buildFibonacciSphere(arr) {
    var golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var idx = i * 3;
      var y = 1 - (i / (N - 1)) * 2;
      var radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      var theta = golden * i;
      var wave = 2.25 + 0.28 * Math.sin(theta * 3 + y * 5.5);
      arr[idx]     = Math.cos(theta) * radiusAtY * wave;
      arr[idx + 1] = y * wave;
      arr[idx + 2] = Math.sin(theta) * radiusAtY * wave;
    }
  })(shapes[1]);

  // Shape 2: Layered Architectural Prism (6 geometric hexagonal & lattice tiers)
  (function buildArchitecturalPrism(arr) {
    var tiers = 6;
    var perTier = N / tiers;
    for (var tr = 0; tr < tiers; tr++) {
      var yLevel = -1.95 + (tr / (tiers - 1)) * 3.9;
      var tierRadius = 2.35 - Math.abs(yLevel) * 0.34;
      var twist = tr * 0.32;
      for (var j = 0; j < perTier; j++) {
        var idx = (tr * perTier + j) * 3;
        var u = (j / perTier) * Math.PI * 2;
        // Hexagonal rounded polygon profile
        var sides = 6;
        var sector = (Math.PI * 2) / sides;
        var localA = (u % sector) - sector * 0.5;
        var polyR = (tierRadius * Math.cos(sector * 0.5)) / Math.cos(localA);
        arr[idx]     = polyR * Math.cos(u + twist);
        arr[idx + 1] = yLevel + 0.12 * Math.sin(u * 6);
        arr[idx + 2] = polyR * Math.sin(u + twist);
      }
    }
  })(shapes[2]);

  // Shape 3: Double-Helix Neural Synapse (2 intertwined helices + synapse rungs)
  (function buildNeuralHelix(arr) {
    var strandCount = Math.floor(N * 0.7);
    var half = Math.floor(strandCount / 2);
    for (var i = 0; i < half; i++) {
      var f = i / half;
      var y = -2.55 + f * 5.1;
      var angle = f * Math.PI * 5.5;
      var rad = 1.55 + 0.15 * Math.sin(f * Math.PI * 3);
      var spread = ((i % 4) - 1.5) * 0.06;

      var i1 = i * 3;
      arr[i1]     = (rad + spread) * Math.cos(angle);
      arr[i1 + 1] = y;
      arr[i1 + 2] = (rad + spread) * Math.sin(angle);

      var i2 = (half + i) * 3;
      arr[i2]     = (rad + spread) * Math.cos(angle + Math.PI);
      arr[i2 + 1] = y;
      arr[i2 + 2] = (rad + spread) * Math.sin(angle + Math.PI);
    }
    // Cross-bridge neural synapse rungs
    var rem = N - half * 2;
    var rungs = 28;
    for (var k = 0; k < rem; k++) {
      var idx = (half * 2 + k) * 3;
      var rungIdx = k % rungs;
      var bridgePos = ((Math.floor(k / rungs) / Math.ceil(rem / rungs)) * 2) - 1;
      var fy = (rungIdx + 0.5) / rungs;
      var yy = -2.45 + fy * 4.9;
      var ang = fy * Math.PI * 5.5;
      var rMax = 1.52;
      arr[idx]     = bridgePos * rMax * Math.cos(ang);
      arr[idx + 1] = yy;
      arr[idx + 2] = bridgePos * rMax * Math.sin(ang);
    }
  })(shapes[3]);

  // Shape 4: Ascending Spiral Crown (Golden conical vortex + floating halo)
  (function buildSpiralCrown(arr) {
    var arms = 6;
    var perArm = N / arms;
    for (var a = 0; a < arms; a++) {
      var baseAng = (a / arms) * Math.PI * 2;
      for (var j = 0; j < perArm; j++) {
        var idx = (a * perArm + j) * 3;
        var f = j / (perArm - 1);
        var y = -2.3 + f * 4.5;
        var radius = 0.42 + Math.pow(f, 0.78) * 2.15;
        var theta = baseAng + f * Math.PI * 3.4;
        arr[idx]     = radius * Math.cos(theta);
        arr[idx + 1] = y;
        arr[idx + 2] = radius * Math.sin(theta);
      }
    }
  })(shapes[4]);

  // Shape 5: Resonant Water-Ripple Halo (Concentric standing-wave acoustic rings)
  (function buildRippleHalo(arr) {
    var rings = 10;
    var perRing = N / rings;
    for (var rIdx = 0; rIdx < rings; rIdx++) {
      var rf = (rIdx + 1) / rings;
      var rad = 0.45 + rf * 2.35;
      var zWave = Math.cos(rf * Math.PI * 3.5) * 0.55;
      for (var j = 0; j < perRing; j++) {
        var idx = (rIdx * perRing + j) * 3;
        var a = (j / perRing) * Math.PI * 2;
        var harmonic = 0.16 * Math.sin(a * 5 + rIdx * 0.8);
        arr[idx]     = rad * Math.cos(a);
        arr[idx + 1] = rad * Math.sin(a) * 0.88;
        arr[idx + 2] = zWave + harmonic;
      }
    }
  })(shapes[5]);

  // =========================================================================
  // Build Morphing Sculpture Hierarchy
  // =========================================================================
  var sculptureGroup = new THREE.Group();
  scene.add(sculptureGroup);

  var currentPositions = new Float32Array(shapes[0]);
  var colorArray = new Float32Array(N * 3);
  var mixWeights = new Float32Array(N);
  for (var m = 0; m < N; m++) {
    mixWeights[m] = 0.5 + 0.5 * Math.sin((m / N) * Math.PI * 8);
  }

  var particleGeo = new THREE.BufferGeometry();
  var posAttr = new THREE.BufferAttribute(currentPositions, 3);
  var colAttr = new THREE.BufferAttribute(colorArray, 3);
  particleGeo.setAttribute('position', posAttr);
  particleGeo.setAttribute('color', colAttr);

  var particleMat = new THREE.PointsMaterial({
    size: 0.115,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  var particlePoints = new THREE.Points(particleGeo, particleMat);
  sculptureGroup.add(particlePoints);

  // Connected Silk Filaments sharing the live morphing vertex positions!
  var lineIndices = [];
  for (var li = 0; li < N - 1; li++) {
    if ((li + 1) % 35 !== 0) {
      lineIndices.push(li, li + 1);
    }
    if (li + 70 < N && li % 3 === 0) {
      lineIndices.push(li, li + 70);
    }
  }
  var filamentGeo = new THREE.BufferGeometry();
  filamentGeo.setAttribute('position', posAttr);
  filamentGeo.setAttribute('color', colAttr);
  filamentGeo.setIndex(lineIndices);

  var filamentMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  var filamentMesh = new THREE.LineSegments(filamentGeo, filamentMat);
  sculptureGroup.add(filamentMesh);

  // Inner Faceted Jewel Core + Gyroscopic Orbital Rings
  var coreGroup = new THREE.Group();
  sculptureGroup.add(coreGroup);

  var jewelGeo = new THREE.IcosahedronGeometry(0.68, 1);
  var jewelMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.72,
    flatShading: true,
    transparent: true,
    opacity: 0.86
  });
  var jewelMesh = new THREE.Mesh(jewelGeo, jewelMat);
  coreGroup.add(jewelMesh);

  var cageGeo = new THREE.IcosahedronGeometry(0.92, 1);
  var cageMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    wireframe: true,
    transparent: true,
    opacity: 0.32
  });
  var cageMesh = new THREE.Mesh(cageGeo, cageMat);
  coreGroup.add(cageMesh);

  var ring1Geo = new THREE.TorusGeometry(1.42, 0.012, 12, 96);
  var ringMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.36
  });
  var ring1 = new THREE.Mesh(ring1Geo, ringMat);
  ring1.rotation.x = Math.PI * 0.36;
  coreGroup.add(ring1);

  var ring2Geo = new THREE.TorusGeometry(1.78, 0.01, 12, 96);
  var ring2 = new THREE.Mesh(ring2Geo, ringMat);
  ring2.rotation.y = Math.PI * 0.42;
  ring2.rotation.x = -Math.PI * 0.2;
  coreGroup.add(ring2);

  // Subtle Wide-Viewport Ambient Atelier Motes (200 gentle parallax particles)
  var MOTE_COUNT = 180;
  var motePos = new Float32Array(MOTE_COUNT * 3);
  for (var mi = 0; mi < MOTE_COUNT; mi++) {
    motePos[mi * 3]     = (Math.random() - 0.5) * 22;
    motePos[mi * 3 + 1] = (Math.random() - 0.5) * 14;
    motePos[mi * 3 + 2] = -2 - Math.random() * 7;
  }
  var moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  var moteMat = new THREE.PointsMaterial({
    size: 0.07,
    map: glowTex,
    color: 0x34d399,
    transparent: true,
    opacity: 0.38,
    depthWrite: false
  });
  var ambientMotes = new THREE.Points(moteGeo, moteMat);
  scene.add(ambientMotes);

  // =========================================================================
  // Palette & Light/Dark Theme Synchronization
  // =========================================================================
  var targetPrimary = new THREE.Color('#34d399');
  var targetSecondary = new THREE.Color('#2dd4bf');
  var livePrimary = new THREE.Color('#34d399');
  var liveSecondary = new THREE.Color('#2dd4bf');
  var colorsDirty = true;

  function applyVertexColors(cA, cB) {
    for (var i = 0; i < N; i++) {
      var w = mixWeights[i];
      var i3 = i * 3;
      colorArray[i3]     = cA.r * w + cB.r * (1 - w);
      colorArray[i3 + 1] = cA.g * w + cB.g * (1 - w);
      colorArray[i3 + 2] = cA.b * w + cB.b * (1 - w);
    }
    colAttr.needsUpdate = true;
  }

  function syncPalette(theme, palette) {
    currentTheme = theme === 'light' ? 'light' : 'dark';
    currentPalette = PALETTE_COLORS[palette] ? palette : 'emerald';
    var entry = PALETTE_COLORS[currentPalette][currentTheme];

    targetPrimary.set(entry.c1);
    targetSecondary.set(entry.c2);
    colorsDirty = true;

    var isLight = currentTheme === 'light';
    particleMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
    particleMat.opacity = isLight ? 0.85 : 0.94;
    particleMat.size = isLight ? 0.105 : 0.118;

    filamentMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
    filamentMat.opacity = isLight ? 0.18 : 0.21;

    jewelMat.color.set(entry.core);
    jewelMat.emissive.set(entry.c1);
    jewelMat.emissiveIntensity = isLight ? 0.18 : 0.36;
    jewelMat.opacity = isLight ? 0.78 : 0.86;

    cageMat.color.set(entry.c1);
    cageMat.opacity = isLight ? 0.35 : 0.3;
    ringMat.color.set(entry.c2);
    ringMat.opacity = isLight ? 0.36 : 0.34;
    moteMat.color.set(entry.c1);
    moteMat.opacity = isLight ? 0.26 : 0.38;
    rimLight.color.set(entry.c1);
  }

  syncPalette(currentTheme, currentPalette);
  livePrimary.copy(targetPrimary);
  liveSecondary.copy(targetSecondary);
  applyVertexColors(livePrimary, liveSecondary);

  // =========================================================================
  // Interactive Mouse / Touch Drag-to-Spin Inertia + Hover Parallax
  // =========================================================================
  var isDragging = false;
  var prevX = 0;
  var prevY = 0;
  var rotVelX = 0;
  var rotVelY = 0.0038;
  var hoverX = 0;
  var hoverY = 0;

  function isInteractiveTarget(el) {
    if (!el || !el.closest) return false;
    return Boolean(
      el.closest('a, button, input, textarea, select, label, iframe, .vision-dock, .top-strip, .study-drawer, .modal-dialog, .ai-popover')
    );
  }

  window.addEventListener('pointerdown', function (e) {
    if (!enabled || isInteractiveTarget(e.target)) return;
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  }, { passive: true });

  window.addEventListener('pointermove', function (e) {
    hoverX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    hoverY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;

    if (!isDragging) return;
    var dx = e.clientX - prevX;
    var dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    rotVelY = dx * 0.0055;
    rotVelX = dy * 0.0055;
  }, { passive: true });

  window.addEventListener('pointerup', function () {
    isDragging = false;
  }, { passive: true });

  window.addEventListener('pointercancel', function () {
    isDragging = false;
  }, { passive: true });

  // =========================================================================
  // Responsive Positioning Across Scroll Chapters
  // =========================================================================
  var DESKTOP_X_OFFSETS = [2.65, -2.95, 2.85, -2.75, 2.75, 0.0];
  var DESKTOP_Y_OFFSETS = [0.15, -0.1, 0.12, -0.05, 0.1, 0.25];
  var targetGroupX = 2.65;
  var targetGroupY = 0.15;
  var targetScale = 1.0;

  function updateLayoutTargets() {
    var w = window.innerWidth;
    if (w <= 1024) {
      targetGroupX = 0;
      targetGroupY = activeShape === 0 ? -0.35 : 0.0;
      targetScale = w <= 680 ? 0.72 : 0.84;
    } else {
      targetGroupX = DESKTOP_X_OFFSETS[activeShape] !== undefined ? DESKTOP_X_OFFSETS[activeShape] : 2.5;
      targetGroupY = DESKTOP_Y_OFFSETS[activeShape] !== undefined ? DESKTOP_Y_OFFSETS[activeShape] : 0.0;
      targetScale = activeShape === 0 ? 1.04 : 0.92;
    }
  }
  updateLayoutTargets();
  sculptureGroup.position.set(targetGroupX, targetGroupY, 0);
  sculptureGroup.scale.setScalar(targetScale);

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    updateLayoutTargets();
  });

  // Pause rendering when browser tab is hidden to save battery/GPU
  var tabHidden = false;
  document.addEventListener('visibilitychange', function () {
    tabHidden = document.hidden;
  });

  // =========================================================================
  // Main 60-FPS Animation & Vertex Morph Loop
  // =========================================================================
  var clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!enabled || tabHidden) return;

    var t = clock.getElapsedTime();
    var targetArr = shapes[activeShape] || shapes[0];

    // Smooth palette color transition (safe for Three.js r128)
    if (colorsDirty) {
      livePrimary.lerp(targetPrimary, 0.09);
      liveSecondary.lerp(targetSecondary, 0.09);
      applyVertexColors(livePrimary, liveSecondary);
      var diff =
        Math.abs(livePrimary.r - targetPrimary.r) +
        Math.abs(livePrimary.g - targetPrimary.g) +
        Math.abs(livePrimary.b - targetPrimary.b) +
        Math.abs(liveSecondary.r - targetSecondary.r) +
        Math.abs(liveSecondary.g - targetSecondary.g) +
        Math.abs(liveSecondary.b - targetSecondary.b);
      if (diff < 0.004) {
        livePrimary.copy(targetPrimary);
        liveSecondary.copy(targetSecondary);
        applyVertexColors(livePrimary, liveSecondary);
        colorsDirty = false;
      }
    }

    // Real-time vertex interpolation + gentle organic breathing wave
    var morphLerp = 0.068;
    for (var i = 0; i < N; i++) {
      var i3 = i * 3;
      var breathe = 1 + 0.025 * Math.sin(t * 1.7 + i * 0.015);
      var tx = targetArr[i3] * breathe;
      var ty = targetArr[i3 + 1] * breathe;
      var tz = targetArr[i3 + 2] * breathe;

      currentPositions[i3]     += (tx - currentPositions[i3]) * morphLerp;
      currentPositions[i3 + 1] += (ty - currentPositions[i3 + 1]) * morphLerp;
      currentPositions[i3 + 2] += (tz - currentPositions[i3 + 2]) * morphLerp;
    }
    posAttr.needsUpdate = true;

    // Group spatial glide + subtle mouse parallax
    sculptureGroup.position.x += (targetGroupX + hoverX * 0.22 - sculptureGroup.position.x) * 0.045;
    sculptureGroup.position.y += (targetGroupY - hoverY * 0.18 + Math.sin(t * 0.9) * 0.08 - sculptureGroup.position.y) * 0.045;
    var nextScale = sculptureGroup.scale.x + (targetScale - sculptureGroup.scale.x) * 0.05;
    sculptureGroup.scale.setScalar(nextScale);

    // Drag inertia + gentle continuous spin
    sculptureGroup.rotation.y += rotVelY;
    sculptureGroup.rotation.x += rotVelX;
    if (!isDragging) {
      rotVelY += (0.0036 - rotVelY) * 0.04;
      rotVelX += (Math.sin(t * 0.45) * 0.0008 - rotVelX) * 0.05;
    }

    // Inner jewel & gyro rings counter-rotation
    jewelMesh.rotation.y = -t * 0.45;
    jewelMesh.rotation.x = t * 0.28;
    cageMesh.rotation.y = t * 0.32;
    ring1.rotation.z = t * 0.5;
    ring2.rotation.z = -t * 0.38;

    ambientMotes.rotation.y = t * 0.025 + hoverX * 0.05;
    ambientMotes.rotation.x = -hoverY * 0.04;

    renderer.render(scene, camera);
  }

  animate();

  // Public API for app.js
  window.MorphWorld = {
    labels: SHAPE_LABELS,
    syncPalette: syncPalette,
    setShape: function (idx) {
      var n = Number(idx);
      if (!isNaN(n) && n >= 0 && n < shapes.length) {
        activeShape = n;
        updateLayoutTargets();
      }
    },
    toggle3D: function () {
      enabled = !enabled;
      return enabled;
    }
  };
})();
