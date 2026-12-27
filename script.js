
const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js";

function startPlanet() {
  const container = document.querySelector(".hero-visual");
  if (!container || !window.THREE) return;
  if (container.querySelector(".planet-canvas")) return;

  const w = container.clientWidth;
  const h = container.clientHeight;
  if (!w || !h) return;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.z = 6.5;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.domElement.className = "planet-canvas";

  Object.assign(renderer.domElement.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    zIndex: "1",
    pointerEvents: "none"
  });

  container.style.position = "relative";
  container.prepend(renderer.domElement);

  // Earth surface texture
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  const ocean = ctx.createLinearGradient(0, 0, 0, 512);
  ocean.addColorStop(0, "#06346c");
  ocean.addColorStop(0.5, "#087bc9");
  ocean.addColorStop(1, "#041d50");
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 1024, 512);

  // Recognizable continent-like land shapes
  const landShapes = [
    [[90,85],[145,55],[205,70],[235,115],[205,155],[175,180],[155,225],[125,205],[105,155]],
    [[205,225],[250,240],[270,290],[240,365],[215,410],[185,355],[175,295]],
    [[390,75],[440,55],[500,75],[535,115],[505,150],[465,160],[430,130]],
    [[425,180],[475,165],[520,205],[515,270],[480,340],[450,315],[425,255]],
    [[590,65],[650,50],[710,75],[755,105],[735,145],[680,155],[640,125],[605,145],[570,110]],
    [[690,185],[735,175],[780,215],[765,275],[725,320],[685,270]],
    [[830,105],[890,85],[945,115],[925,160],[875,180],[840,145]]
  ];

  landShapes.forEach(points => {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    points.slice(1).forEach(p => ctx.lineTo(p[0], p[1]));
    ctx.closePath();

    const green = ctx.createLinearGradient(0, 40, 0, 420);
    green.addColorStop(0, "#b5ed82");
    green.addColorStop(1, "#267642");

    ctx.fillStyle = green;
    ctx.fill();
    ctx.strokeStyle = "#d0f5a0";
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  // Latitude and longitude
  ctx.strokeStyle = "rgba(150,220,255,0.28)";
  ctx.lineWidth = 2;

  for (let x = 0; x <= 1024; x += 85) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.encoding = THREE.sRGBEncoding;

  // Rotating Earth group
  const earthGroup = new THREE.Group();
  scene.add(earthGroup);

  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1.75, 96, 96),
    new THREE.MeshPhongMaterial({
      map: texture,
      shininess: 40,
      specular: 0x88bbff
    })
  );

  earthGroup.add(earth);

  // Atmosphere
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.83, 64, 64),
    new THREE.MeshBasicMaterial({
      color: 0x259cff,
      transparent: true,
      opacity: 0.18,
      side: THREE.BackSide
    })
  );
  earthGroup.add(atmosphere);

  // Neon rings
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.25, 0.025, 8, 160),
    new THREE.MeshBasicMaterial({ color: 0x00eaff })
  );
  ring.rotation.x = 1.15;
  scene.add(ring);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.018, 8, 160),
    new THREE.MeshBasicMaterial({ color: 0xa56bff })
  );
  ring2.rotation.x = 1.3;
  scene.add(ring2);

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.8));

  const light = new THREE.PointLight(0xffffff, 2.5);
  light.position.set(4, 3, 5);
  scene.add(light);

  // Stars
  const starPositions = [];
  for (let i = 0; i < 1000; i++) {
    starPositions.push(
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 8
    );
  }

  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starPositions, 3)
  );

  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.025
    })
  );
  scene.add(stars);

  // Keep profile photo in front
  const profile = container.querySelector(".profile-container");
  if (profile) {
    profile.style.position = "relative";
    profile.style.zIndex = "3";
  }

  // Animation
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Clearly visible Earth rotation
    earthGroup.rotation.y = t * 0.75;
    earthGroup.rotation.x = 0.12;

    ring.rotation.z = t * 0.20;
    ring2.rotation.z = -t * 0.15;
    stars.rotation.y = t * 0.02;

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener("resize", () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
}

function loadPlanet() {
  if (window.THREE) {
    startPlanet();
    return;
  }

  const script = document.createElement("script");
  script.src = THREE_CDN;
  script.onload = startPlanet;
  script.onerror = () => console.error("Three.js loading failed");
  document.head.appendChild(script);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", loadPlanet);
} else {
  loadPlanet();
}
