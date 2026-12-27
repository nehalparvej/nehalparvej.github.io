
(function () {
    function startPlanet() {
        const container = document.querySelector(".hero-visual");
        if (!container || !window.THREE) return;

        const THREE = window.THREE;
        const old = container.querySelector(".planet-canvas");
        if (old) old.remove();

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            42,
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
        renderer.domElement.className = "planet-canvas";
        renderer.domElement.style.cssText =
            "position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;";

        container.prepend(renderer.domElement);

        const earthGroup = new THREE.Group();
        scene.add(earthGroup);

        // Earth surface texture
        const mapCanvas = document.createElement("canvas");
        mapCanvas.width = 2048;
        mapCanvas.height = 1024;
        const ctx = mapCanvas.getContext("2d");

        const ocean = ctx.createLinearGradient(0, 0, 0, 1024);
        ocean.addColorStop(0, "#063c80");
        ocean.addColorStop(0.5, "#087bc4");
        ocean.addColorStop(1, "#031e58");
        ctx.fillStyle = ocean;
        ctx.fillRect(0, 0, 2048, 1024);

        // Ocean details
        for (let i = 0; i < 5000; i++) {
            const x = Math.random() * 2048;
            const y = Math.random() * 1024;
            ctx.fillStyle = "rgba(90,190,255,0.08)";
            ctx.fillRect(x, y, Math.random() * 5 + 1, 1);
        }

        // Continents
        const continents = [
            [[180,200],[250,130],[340,145],[410,210],[390,290],[320,340],[300,430],[240,390],[190,310]],
            [[340,480],[420,500],[455,610],[410,780],[350,700],[320,570]],
            [[800,160],[920,120],[1040,160],[1100,240],[1030,300],[930,270],[860,340],[790,250]],
            [[910,350],[1020,340],[1090,420],[1060,560],[1000,720],[930,640],[880,480]],
            [[1190,150],[1320,120],[1460,180],[1510,280],[1420,340],[1320,300],[1240,240]],
            [[1430,440],[1520,450],[1580,540],[1530,630],[1460,600]],
            [[1650,760],[1750,780],[1720,850],[1640,830]]
        ];

        continents.forEach(points => {
            ctx.beginPath();
            points.forEach((p, i) => {
                if (i === 0) ctx.moveTo(p[0], p[1]);
                else ctx.lineTo(p[0], p[1]);
            });
            ctx.closePath();

            const landGradient = ctx.createLinearGradient(0, 100, 0, 850);
            landGradient.addColorStop(0, "#a6d879");
            landGradient.addColorStop(0.5, "#3d9b50");
            landGradient.addColorStop(1, "#8b9c43");

            ctx.fillStyle = landGradient;
            ctx.fill();

            ctx.strokeStyle = "rgba(190,230,150,0.35)";
            ctx.lineWidth = 5;
            ctx.stroke();
        });

        // Cloud patterns
        for (let i = 0; i < 700; i++) {
            const x = Math.random() * 2048;
            const y = Math.random() * 1024;
            ctx.fillStyle = "rgba(255,255,255,0.10)";
            ctx.beginPath();
            ctx.ellipse(x, y, Math.random() * 35 + 8, Math.random() * 7 + 2, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(mapCanvas);
        texture.colorSpace = THREE.SRGBColorSpace;

        const earth = new THREE.Mesh(
            new THREE.SphereGeometry(1.8, 128, 128),
            new THREE.MeshPhongMaterial({
                map: texture,
                shininess: 35
            })
        );

        earthGroup.add(earth);

        // Atmosphere
        const atmosphere = new THREE.Mesh(
            new THREE.SphereGeometry(1.88, 96, 96),
            new THREE.MeshBasicMaterial({
                color: 0x37aaff,
                transparent: true,
                opacity: 0.18,
                side: THREE.BackSide
            })
        );
        earthGroup.add(atmosphere);

        // Lights
        scene.add(new THREE.AmbientLight(0xffffff, 0.8));

        const sunlight = new THREE.DirectionalLight(0xffffff, 2.5);
        sunlight.position.set(5, 4, 5);
        scene.add(sunlight);

        // Neon rings
        const ring1 = new THREE.Mesh(
            new THREE.TorusGeometry(2.25, 0.014, 8, 180),
            new THREE.MeshBasicMaterial({
                color: 0x25dfff,
                transparent: true,
                opacity: 0.8
            })
        );

        const ring2 = new THREE.Mesh(
            new THREE.TorusGeometry(2.48, 0.009, 8, 180),
            new THREE.MeshBasicMaterial({
                color: 0xa56bff,
                transparent: true,
                opacity: 0.7
            })
        );

        ring1.rotation.set(1.1, 0.2, 0.1);
        ring2.rotation.set(0.8, 0.5, 0.4);
        scene.add(ring1, ring2);

        // Stars
        const starGeometry = new THREE.BufferGeometry();
        const starPositions = [];

        for (let i = 0; i < 500; i++) {
            starPositions.push(
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 8 - 2
            );
        }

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

        function animate() {
            requestAnimationFrame(animate);

            earth.rotation.y += 0.0025;
            ring1.rotation.z += 0.001;
            ring2.rotation.z -= 0.0008;
            stars.rotation.y += 0.0001;

            renderer.render(scene, camera);
        }

        animate();

        window.addEventListener("resize", () => {
            const w = container.clientWidth;
            const h = container.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        });
    }

    function loadThree() {
        if (window.THREE) {
            startPlanet();
            return;
        }

        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.128.0/three.min.js";
        script.onload = startPlanet;
        document.head.appendChild(script);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", loadThree);
    } else {
        loadThree();
    }
})();
