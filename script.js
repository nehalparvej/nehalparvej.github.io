
const THREE_CDN =
  "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js";

function startPlanet() {
  const container = document.querySelector(".hero-visual");

  if (!container || !window.THREE) return;
  if (container.querySelector(".planet-canvas")) return;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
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

  // Planet
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 64, 64),
    new THREE.MeshPhongMaterial({
      color: 0x176bff,
      shininess: 40,
      specular: 0x7777ff
    })
  );

  scene.add(planet);

  // Atmosphere
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.67, 64, 64),
    new THREE.MeshBasicMaterial({
      color: 0x397dff,
      transparent: true,
      opacity: 0.13,
      side: THREE.BackSide
    })
  );

  scene.add(atmosphere);

  // Rings
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.25, 0.025, 8, 160),
    new THREE.MeshBasicMaterial({
      color: 0x00d9ff
    })
  );

  ring.rotation.x = 1.15;
  ring.rotation.y = 0.25;
  scene.add(ring);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.012, 8, 160),
    new THREE.MeshBasicMaterial({
      color: 0x9b5cff
    })
  );

  ring2.rotation.x = 1.3;
  ring2.rotation.y = -0.4;
  scene.add(ring2);

  // Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));

  const light = new THREE.PointLight(0x66aaff, 2.5);
  light.position.set(4, 3, 5);
  scene.add(light);

  const purpleLight = new THREE.PointLight(0x8b42ff, 1.5);
  purpleLight.position.set(-4, -2, 3);
  scene.add(purpleLight);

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
      color: 0x9ccaff,
      size: 0.025
    })
  );

  scene.add(stars);

  // Keep photo above planet
  const photo = container.querySelector(".profile-photo");

  if (photo) {
    photo.style.position = "relative";
    photo.style.zIndex = "3";
  }

  // Animation using elapsed time
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    planet.rotation.y = elapsed * 0.35;
    planet.rotation.x = elapsed * 0.08;

    atmosphere.rotation.y = elapsed * 0.35;

    ring.rotation.z = elapsed * 0.12;
    ring2.rotation.z = -elapsed * 0.08;

    stars.rotation.y = elapsed * 0.015;

    renderer.render(scene, camera);
  }

  animate();

  // Resize
  window.addEventListener("resize", () => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
}

// Load Three.js only once
if (!window.THREE) {
  const script = document.createElement("script");

  script.src = THREE_CDN;
  script.onload = startPlanet;
  script.onerror = () => console.error("Three.js loading failed.");

  document.head.appendChild(script);
} else {
  startPlanet();
}
