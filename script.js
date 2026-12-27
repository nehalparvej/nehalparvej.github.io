
const THREE_CDN =
  "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js";

function startPlanet() {
  const container = document.querySelector(".hero-visual");

  if (!container || !window.THREE) {
    console.error("Planet container or Three.js not found!");
    return;
  }

  if (container.querySelector(".planet-canvas")) return;

  const width = container.clientWidth;
  const height = container.clientHeight;

  if (!width || !height) {
    console.error("Hero container has no size!");
    return;
  }

  // SCENE
  const scene = new THREE.Scene();

  // CAMERA
  const camera = new THREE.PerspectiveCamera(
    45,
    width / height,
    0.1,
    100
  );

  camera.position.z = 6;

  // RENDERER
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.setSize(width, height);
  renderer.domElement.className = "planet-canvas";

  Object.assign(renderer.domElement.style, {
    position: "absolute",
    top: "0",
    left: "0",
    width: "100%",
    height: "100%",
    zIndex: "1",
    pointerEvents: "none"
  });

  container.style.position = "relative";
  container.prepend(renderer.domElement);

  // PLANET
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 64, 64),
    new THREE.MeshPhongMaterial({
      color: 0x176bff,
      shininess: 70,
      specular: 0x7777ff
    })
  );

  scene.add(planet);

  // ROTATING GRID
  const globeGrid = new THREE.Mesh(
    new THREE.SphereGeometry(1.56, 24, 16),
    new THREE.MeshBasicMaterial({
      color: 0x8eeaff,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    })
  );

  planet.add(globeGrid);

  // ATMOSPHERE
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.68, 64, 64),
    new THREE.MeshBasicMaterial({
      color: 0x397dff,
      transparent: true,
      opacity: 0.16,
      side: THREE.BackSide
    })
  );

  scene.add(atmosphere);

  // FIRST NEON RING
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.25, 0.025, 8, 160),
    new THREE.MeshBasicMaterial({
      color: 0x00d9ff
    })
  );

  ring.rotation.x = 1.15;
  ring.rotation.y = 0.25;

  scene.add(ring);

  // SECOND NEON RING
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.015, 8, 160),
    new THREE.MeshBasicMaterial({
      color: 0x9b5cff
    })
  );

  ring2.rotation.x = 1.3;
  ring2.rotation.y = -0.4;

  scene.add(ring2);

  // LIGHTS
  scene.add(
    new THREE.AmbientLight(0xffffff, 0.7)
  );

  const blueLight = new THREE.PointLight(
    0x66aaff,
    2.5
  );

  blueLight.position.set(4, 3, 5);
  scene.add(blueLight);

  const purpleLight = new THREE.PointLight(
    0x8b42ff,
    1.5
  );

  purpleLight.position.set(-4, -2, 3);
  scene.add(purpleLight);

  // STARS
  const starPositions = [];

  for (let i = 0; i < 1200; i++) {
    starPositions.push(
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 8
    );
  }

  const starGeometry = new THREE.BufferGeometry();

  starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      starPositions,
      3
    )
  );

  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: 0x9ccaff,
      size: 0.025,
      transparent: true,
      opacity: 0.8
    })
  );

  scene.add(stars);

  // PROFILE PHOTO ABOVE PLANET
  const photo = container.querySelector(".profile-photo");

  if (photo) {
    photo.style.position = "relative";
    photo.style.zIndex = "3";
  }

  // ANIMATION
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    // Planet rotation
    planet.rotation.y = elapsed * 0.7;
    planet.rotation.x = Math.sin(elapsed * 0.25) * 0.15;

    // Atmosphere
    atmosphere.rotation.y = elapsed * 0.7;

    // Rings
    ring.rotation.z = elapsed * 0.25;
    ring2.rotation.z = -elapsed * 0.18;

    // Stars
    stars.rotation.y = elapsed * 0.025;

    renderer.render(scene, camera);
  }

  animate();

  console.log("3D Planet animation started!");

  // RESPONSIVE RESIZE
  window.addEventListener("resize", () => {
    const newWidth = container.clientWidth;
    const newHeight = container.clientHeight;

    if (!newWidth || !newHeight) return;

    camera.aspect = newWidth / newHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(newWidth, newHeight);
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

  script.onerror = () => {
    console.error("Three.js failed to load!");
  };

  document.head.appendChild(script);
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    loadThreeJS
  );
} else {
  loadThreeJS();
}
