
(() => {
    const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js";

    function loadThree(callback) {
        if (window.THREE) {
            callback();
            return;
        }

        const script = document.createElement("script");
        script.src = THREE_URL;
        script.onload = callback;
        script.onerror = () => console.error("Three.js could not load.");
        document.head.appendChild(script);
    }

    function startEarth() {
        const container = document.querySelector(".hero-visual");
        if (!container || !window.THREE) return;

        const oldCanvas = document.querySelector("#planet-canvas");
        if (oldCanvas) oldCanvas.remove();

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            45,
            container.clientWidth / container.clientHeight,
            0.1,
            100
        );
        camera.position.z = 7;

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.domElement.id = "planet-canvas";
        renderer.domElement.style.position = "absolute";
        renderer.domElement.style.inset = "0";
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.zIndex = "1";
        renderer.domElement.style.pointerEvents = "none";

        container.style.position = "relative";
        container.insertBefore(renderer.domElement, container.firstChild);

        // Earth texture
        const canvas = document.createElement("canvas");
        canvas.width = 2048;
        canvas.height = 1024;

        const ctx = canvas.getContext("2d");

        const ocean = ctx.createLinearGradient(0, 0, 0, 1024);
        ocean.addColorStop(0, "#061b45");
        ocean.addColorStop(0.5, "#0875bd");
        ocean.addColorStop(1, "#041532");

        ctx.fillStyle = ocean;
        ctx.fillRect(0, 0, 2048, 1024);

        // Ocean details
        for (let i = 0; i < 2500; i++) {
            const x = Math.random() * 2048;
            const y = Math.random() * 1024;
            ctx.fillStyle = "rgba(80,190,255,0.13)";
            ctx.fillRect(x, y, Math.random() * 5 + 1, 2);
        }

        // Continents
        const continents = [
            [[180,180],[280,120],[390,150],[440,240],[390,320],[350,420],[270,390],[220,300]],
            [[390,440],[470,470],[500,580],[460,740],[400,850],[350,700],[360,550]],
            [[850,150],[970,110],[1100,150],[1160,230],[1080,300],[990,280],[900,330],[820,250]],
            [[940,330],[1040,350],[1080,470],[1040,620],[980,760],[910,620],[880,480]],
            [[1200,180],[1330,130],[1460,190],[1500,290],[1410,350],[1300,320]],
            [[1450,500],[1580,450],[1690,520],[1640,650],[1530,710],[1440,620]],
            [[1750,250],[1830,230],[1900,300],[1850,380],[1770,350]]
        ];

        continents.forEach(points => {
            ctx.beginPath();
            points.forEach((p, i) => {
                if (i === 0) ctx.moveTo(p[0], p[1]);
                else ctx.lineTo(p[0], p[1]);
            });
            ctx.closePath();

            const land = ctx.createLinearGradient(0, 100, 0, 900);
            land.addColorStop(0, "#b8e58b");
            land.addColorStop(0.5, "#38a96c");
            land.addColorStop(1, "#176b4c");

            ctx.fillStyle = land;
            ctx.fill();

            ctx.strokeStyle = "rgba(190,255,170,0.5)";
            ctx.lineWidth = 5;
            ctx.stroke();
        });

        // Clouds
        for (let i = 0; i < 500; i++) {
            ctx.beginPath();
            ctx.arc(
                Math.random() * 2048,
                Math.random() * 1024,
                Math.random() * 18 + 3,
                0,
                Math.PI * 2
            );
            ctx.fillStyle = "rgba(255,255,255,0.12)";
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;

        // Earth group
        const earthGroup = new THREE.Group();
        scene.add(earthGroup);

        const earthGeometry = new THREE.SphereGeometry(1.75, 96, 96);

        const earthMaterial = new THREE.MeshPhongMaterial({
            map: texture,
            shininess: 25,
            specular: new THREE.Color("#4599ff")
        });

        const earth = new THREE.Mesh(earthGeometry, earthMaterial);
        earthGroup.add(earth);

        // Atmosphere
        const atmosphere = new THREE.Mesh(
            new THREE.SphereGeometry(1.85, 64, 64),
            new THREE.MeshBasicMaterial({
                color: 0x36aaff,
                transparent: true,
                opacity: 0.13,
                side: THREE.BackSide
            })
        );
        earthGroup.add(atmosphere);

        // Outer glow
        const glow = new THREE.Mesh(
            new THREE.SphereGeometry(1.95, 64, 64),
            new THREE.MeshBasicMaterial({
                color: 0x168bff,
                transparent: true,
                opacity: 0.07,
                side: THREE.BackSide
            })
        );
        earthGroup.add(glow);

        // Saturn style rings
        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(2.35, 0.025, 8, 160),
            new THREE.MeshBasicMaterial({
                color: 0x54dfff,
                transparent: true,
                opacity: 0.8
            })
        );
        ring.rotation.x = 1.25;
        ring.rotation.y = 0.15;
        earthGroup.add(ring);

        const ring2 = new THREE.Mesh(
            new THREE.TorusGeometry(2.55, 0.012, 8, 160),
            new THREE.MeshBasicMaterial({
                color: 0x8b6cff,
                transparent: true,
                opacity: 0.65
            })
        );
        ring2.rotation.x = 1.25;
        ring2.rotation.y = 0.15;
        earthGroup.add(ring2);

        // Lighting
        scene.add(new THREE.AmbientLight(0xffffff, 1.5));

        const sunLight = new THREE.DirectionalLight(0xffffff, 3);
        sunLight.position.set(5, 3, 5);
        scene.add(sunLight);

        const blueLight = new THREE.PointLight(0x168bff, 2);
        blueLight.position.set(-4, -2, 3);
        scene.add(blueLight);

        // Stars
        const starPositions = [];

        for (let i = 0; i < 1800; i++) {
            starPositions.push(
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 10 - 2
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
                size: 0.018,
                transparent: true,
                opacity: 0.85
            })
        );
        scene.add(stars);

        // Mouse interaction
        let mouseX = 0;
        let mouseY = 0;

        container.addEventListener("mousemove", event => {
            const rect = container.getBoundingClientRect();
            mouseX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.3;
            mouseY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.2;
        });

        // Animation
        const clock = new THREE.Clock();

        function animate() {
            requestAnimationFrame(animate);

            const elapsed = clock.getElapsedTime();

            earth.rotation.y = elapsed * 0.12;
            earthGroup.rotation.y += (mouseX - earthGroup.rotation.y) * 0.015;
            earthGroup.rotation.x += (-mouseY - earthGroup.rotation.x) * 0.015;

            ring.rotation.z = elapsed * 0.04;
            ring2.rotation.z = -elapsed * 0.025;
            stars.rotation.y = elapsed * 0.008;

            renderer.render(scene, camera);
        }

        animate();

        // Responsive resize
        window.addEventListener("resize", () => {
            const width = container.clientWidth;
            const height = container.clientHeight;

            if (!width || !height) return;

            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        });
    }

    loadThree(startEarth);
})();
