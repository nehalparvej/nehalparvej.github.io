
const THREE_CDN =
  "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js";

function startPlanet() {
  const container = document.querySelector(".hero-visual");
  if (!container || !window.THREE) return;
  if (container.querySelector(".planet-canvas")) return;

  const width = container.clientWidth;
  const height = container.clientHeight;
  if (!width || !height) return;

  // SCENE
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    45, width / height, 0.1, 100
  );
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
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

  // EARTH TEXTURE
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;

  const ctx = canvas.getContext("2d");

  // Ocean
  const ocean = ctx.createLinearGradient(0, 0, 0, 512);
  ocean.addColorStop(0, "#062d68");
  ocean.addColorStop(0.5, "#0878c9");
  ocean.addColorStop(1, "#031b50");

  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 1024, 512);

  // Continents
  const continents = [
    [[80,90],[130,55],[190,65],[225,110],[205,145],[175,165],[155,220],[125,205],[110,160],[75,140]],
    [[200,220],[245,235],[260,290],[235,355],[215,410],[185,365],[175,305]],
    [[390,85],[450,55],[505,70],[535,110],[510,150],[470,165],[435,140]],
    [[430,180],[490,170],[530,210],[520,275],[490,330],[455,310],[425,250]],
    [[580,75],[650,55],[720,75],[760,110],[740,150],[690,155],[650,125],[610,145],[575,115]],
    [[690,190],[735,180],[780,215],[760,280],[720,315],[680,275]],
    [[830,100],[900,85],[945,120],[925,165],[875,175],[840,145]]
  ];

  continents.forEach(points => {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);

    points.slice(1).forEach(point => {
      ctx.lineTo(point[0], point[1]);
    });

    ctx.closePath();

    const land = ctx.createLinearGradient(0, 50, 0, 420);
    land.addColorStop(0, "#9bdd70");
    land.addColorStop(1, "#287b42");

    ctx.fillStyle = land;
    ctx.fill();

    ctx.strokeStyle = "#b4ee88";
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  // Latitude and longitude lines
  ctx.strokeStyle = "rgba(150,220,255,0.35)";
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

  const earthTexture = new THREE.CanvasTexture(canvas);
  earthTexture.encoding = THREE.sRGBEncoding;

  // EARTH
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 96, 96),
    new THREE.MeshPhongMaterial({
      map: earthTexture,
      shininess: 45,
      specular: 0x88bbff
    })
  );

  scene.add(planet);

  // ATMOSPHERE
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.68, 64, 64),
    new THREE.MeshBasicMaterial({
      color: 0x299cff,
      transparent: true,
      opacity: 0.2,
      side: THREE.BackSide
    })
  );

  scene.add(atmosphere);

  // NEON ORBIT RINGS
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.025, 8, 160),
    new THREE.MeshBasicMaterial({ color: 0x00eaff })
  );

  ring.rotation.x = 1.15;
  ring.rotation.y = 0.25;
  scene.add(ring);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.5, 0.015, 8, 160),
    new THREE.MeshBasicMaterial({ color: 0x9b5cff })
  );

  ring2.rotation.x = 1.3;
  ring2.rotation.y = -0.4;
  scene.add(ring2);

  // LIGHTS
  scene.add(new THREE.AmbientLight(0xffffff, 0.8));

  const light = new THREE.PointLight(0xffffff, 2.5);
  light.position.set(4, 3, 5);
  scene.add(light);

  // STARS
  const positions = [];

  for (let i = 0; i < 1200; i++) {
    positions.push(
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 8
    );
  }

  const starGeometry = new THREE.BufferGeometry();

  starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );

  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.025
    })
  );

  scene.add(stars);

  // PROFILE PHOTO
  const photo = container.querySelector(".profile-photo");

  if (photo) {
    photo.style.position = "relative";
    photo.style.zIndex = "3";
  }

  // CLEAR VISIBLE ROTATION
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const t = clock.getElapsedTime();

    // Earth rotates visibly
    planet.rotation.y = t * 0.8;

    // Slight tilt
    planet.rotation.x = 0.12;

    // Atmosphere follows Earth
    atmosphere.rotation.y = t * 0.8;

    // Orbit rings rotate
    ring.rotation.z = t * 0.22;
    ring2.rotation.z = -t * 0.16;

    // Stars move slowly
    stars.rotation.y = t * 0.02;

    renderer.render(scene, camera);
  }

  animate();

  console.log("Earth is rotating!");

  // RESPONSIVE
  window.addEventListener("resize", () => {
    const w = container.clientWidth;
    const h = container.clientHeight;

    if (!w || !h) return;

    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

// LOAD THREE.JS
function loadThreeJS() {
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
  document.addEventListener("DOMContentLoaded", loadThreeJS);
} else {
  loadThreeJS();
}
