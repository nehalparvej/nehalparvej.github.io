
const THREE_CDN =
  "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js";

function startPlanet() {
  const container = document.querySelector(".hero-visual");
  if (!container || !window.THREE) return;

  // Prevent duplicate canvas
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
    top: "0",
    left: "0",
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
      shininess: 35,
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

  // Planet ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.25, 0.025, 8, 160),
    new THREE.MeshBasicMaterial({
      color: 0x00d9ff,
      transparent: true,
      opacity: 0.85
    })
  );

  ring.rotation.x = 1.15;
  ring.rotation.y = 0.25;
  scene.add(ring);

  // Second ring
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.012, 8, 160),
    new THREE.MeshBasicMaterial({
      color: 0x9b5cff,
      transparent: true,
      opacity: 0.65
    })
  );

  ring2.rotation.x = 1.3;
  ring2.rotation.y = -0.4;
  scene.add(ring2);

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));

  const light = new THREE.PointLight(0x66aaff, 2.5);
  light.position.set(4, 3, 5);
  scene.add(light);

  const purpleLight = new THREE.PointLight(0x8b42ff, 1.5);
  purpleLight.position.set(-4, -2, 3);
  scene.add(purpleLight);

  // Stars
  const starGeometry = new THREE.BufferGeometry();
  const starPositions = [];

  for (let i = 0; i < 1000; i++) {
    starPositions.push(
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 8
    );
  }

  starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starPositions, 3)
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

  // Keep profile photo above the planet
  const photo = container.querySelector(".profile-photo");
  if (photo) {
    photo.style.position = "relative";
    photo.style.zIndex = "3";
  }

  // Animation
  function animate() {
    requestAnimationFrame(animate);

    planet.rotation.y += 0.003;
    planet.rotation.x += 0.0008;

    ring.rotation.z += 0.0015;
    ring2.rotation.z -= 0.001;

    stars.rotation.y += 0.0002;

    renderer.render(scene, camera);
  }

  animate();

  // Responsive
  window.addEventListener("resize", () => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
}

// Load Three.js
const threeScript = document.createElement("script");
threeScript.src = THREE_CDN;

threeScript.onload = startPlanet;

threeScript.onerror = () => {
  console.error("Three.js could not be loaded.");
};

document.head.appendChild(threeScript);
