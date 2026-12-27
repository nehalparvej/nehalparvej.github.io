

/* =====================================
   PARVEJ MOLLA - 3D SPACE PORTFOLIO
   Three.js Rotating Planet
===================================== */

(function () {
    const hero = document.querySelector(".hero-visual");

    if (!hero) return;

    // Canvas for 3D universe
    const canvas = document.createElement("canvas");
    canvas.id = "planet-canvas";

    Object.assign(canvas.style, {
        position: "absolute",
        inset: "0",
        width: "100%",
        height: "100%",
        zIndex: "1",
        pointerEvents: "none"
    });

    hero.prepend(canvas);

    // Layer arrangement
    const orbitElements = hero.querySelectorAll(".orbit");
    orbitElements.forEach(el => el.style.zIndex = "2");

    const photo = hero.querySelector(".profile-container");
    if (photo) photo.style.zIndex = "3";

    const label = hero.querySelector(".floating-label");
    if (label) label.style.zIndex = "4";

    // Load Three.js
    const threeScript = document.createElement("script");
    threeScript.src =
        "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js";

    threeScript.onload = startPlanet;
    threeScript.onerror = () => {
        console.error("Three.js could not be loaded.");
    };

    document.head.appendChild(threeScript);

    function startPlanet() {
        if (!window.THREE) return;

        const THREE = window.THREE;

        // Scene
        const scene = new THREE.Scene();

        // Camera
        const camera = new THREE.PerspectiveCamera(
            45,
            1,
            0.1,
            100
        );

        camera.position.z = 6.5;

        // Renderer
        const renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            alpha: true,
            antialias: true
        });

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 2)
        );

        renderer.setClearColor(0x000000, 0);

        // Planet texture
        const textureCanvas = document.createElement("canvas");
        textureCanvas.width = 1024;
        textureCanvas.height = 512;

        const ctx = textureCanvas.getContext("2d");

        const gradient = ctx.createLinearGradient(
            0, 0, 1024, 512
        );

        gradient.addColorStop(0, "#071b55");
        gradient.addColorStop(0.3, "#087dbd");
        gradient.addColorStop(0.55, "#42218e");
        gradient.addColorStop(0.8, "#101c60");
        gradient.addColorStop(1, "#050b2b");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1024, 512);

        // Planet surface bands
        for (let i = 0; i < 90; i++) {
            ctx.fillStyle = i % 2 === 0
                ? "rgba(100,229,255,0.10)"
                : "rgba(165,107,255,0.12)";

            ctx.fillRect(
                0,
                Math.random() * 512,
                1024,
                Math.random() * 12 + 2
            );
        }

        // Surface glowing details
        for (let i = 0; i < 160; i++) {
            ctx.beginPath();
            ctx.fillStyle = "rgba(150,220,255,0.22)";
            ctx.arc(
                Math.random() * 1024,
                Math.random() * 512,
                Math.random() * 3,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }

        const planetTexture = new THREE.CanvasTexture(
            textureCanvas
        );

        // Planet
        const planetGeometry = new THREE.SphereGeometry(
            2.2,
            96,
            96
        );

        const planetMaterial = new THREE.MeshStandardMaterial({
            map: planetTexture,
            roughness: 0.85,
            metalness: 0.12,
            emissive: new THREE.Color("#102b65"),
            emissiveIntensity: 0.3
        });

        const planet = new THREE.Mesh(
            planetGeometry,
            planetMaterial
        );

        scene.add(planet);

        // Planet atmosphere
        const atmosphereGeometry = new THREE.SphereGeometry(
            2.25,
            64,
            64
        );

        const atmosphereMaterial = new THREE.MeshBasicMaterial({
            color: 0x268bff,
            transparent: true,
            opacity: 0.13,
            side: THREE.BackSide
        });

        const atmosphere = new THREE.Mesh(
            atmosphereGeometry,
            atmosphereMaterial
        );

        scene.add(atmosphere);

        // Saturn style rings
        const ringGeometry = new THREE.RingGeometry(
            2.65,
            3.7,
            128
        );

        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0x8b9dff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.72
        });

        const rings = new THREE.Mesh(
            ringGeometry,
            ringMaterial
        );

        rings.rotation.x = 1.15;
        rings.rotation.y = 0.15;

        scene.add(rings);

        // Extra neon ring
        const neonRingGeometry = new THREE.RingGeometry(
            3.0,
            3.05,
            128
        );

        const neonRingMaterial = new THREE.MeshBasicMaterial({
            color: 0x64e5ff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.9
        });

        const neonRing = new THREE.Mesh(
            neonRingGeometry,
            neonRingMaterial
        );

        neonRing.rotation.copy(rings.rotation);
        scene.add(neonRing);

        // Lighting
        const ambientLight = new THREE.AmbientLight(
            0xffffff,
            1.5
        );

        scene.add(ambientLight);

        const blueLight = new THREE.PointLight(
            0x64e5ff,
            80
        );

        blueLight.position.set(-4, 3, 5);
        scene.add(blueLight);

        const purpleLight = new THREE.PointLight(
            0xa56bff,
            60
        );

        purpleLight.position.set(4, -3, 2);
        scene.add(purpleLight);

        // Star particles
        const starCount = 1800;
        const starPositions = new Float32Array(
            starCount * 3
        );

        for (let i = 0; i < starCount; i++) {
            starPositions[i * 3] =
                (Math.random() - 0.5) * 18;

            starPositions[i * 3 + 1] =
                (Math.random() - 0.5) * 18;

            starPositions[i * 3 + 2] =
                (Math.random() - 0.5) * 12 - 2;
        }

        const starGeometry = new THREE.BufferGeometry();

        starGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(starPositions, 3)
        );

        const starMaterial = new THREE.PointsMaterial({
            color: 0x9deaff,
            size: 0.025,
            transparent: true,
            opacity: 0.85
        });

        const stars = new THREE.Points(
            starGeometry,
            starMaterial
        );

        scene.add(stars);

        // Mouse interaction
        let mouseX = 0;
        let mouseY = 0;

        hero.addEventListener("mousemove", function (event) {
            const rect = hero.getBoundingClientRect();

            mouseX =
                ((event.clientX - rect.left) / rect.width - 0.5)
                * 0.5;

            mouseY =
                ((event.clientY - rect.top) / rect.height - 0.5)
                * 0.5;
        });

        hero.addEventListener("mouseleave", function () {
            mouseX = 0;
            mouseY = 0;
        });

        // Resize
        function resizePlanet() {
            const width = hero.clientWidth;
            const height = hero.clientHeight;

            if (!width || !height) return;

            renderer.setSize(width, height, false);

            camera.aspect = width / height;
            camera.updateProjectionMatrix();
        }

        resizePlanet();

        window.addEventListener("resize", resizePlanet);

        // Animation
        const clock = new THREE.Clock();

        function animate() {
            requestAnimationFrame(animate);

            const elapsed = clock.getElapsedTime();

            planet.rotation.y = elapsed * 0.12;
            planet.rotation.x = 0.08;

            rings.rotation.z = elapsed * 0.035;
            neonRing.rotation.z = -elapsed * 0.045;

            stars.rotation.y = elapsed * 0.008;

            planet.rotation.y +=
                (mouseX * 0.25) * 0.02;

            camera.position.x +=
                (mouseX * 0.5 - camera.position.x) * 0.02;

            camera.position.y +=
                (-mouseY * 0.5 - camera.position.y) * 0.02;

            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
        }

        animate();

        console.log("Parvej Molla 3D Planet is running!");
    }
})();
