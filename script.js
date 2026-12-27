
(function () {
    function startPlanet() {
        const container = document.querySelector(".hero-visual");

        if (!container || !window.THREE) return;

        const oldCanvas = container.querySelector(".planet-canvas");
        if (oldCanvas) oldCanvas.remove();

        const THREE = window.THREE;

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
        renderer.domElement.className = "planet-canvas";
        renderer.domElement.style.cssText =
            "position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;";

        container.prepend(renderer.domElement);

        // Earth group
        const earthGroup = new THREE.Group();
        scene.add(earthGroup);

        // Earth texture
        const canvas = document.createElement("canvas");
        canvas.width = 1024;
        canvas.height = 512;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#0877c9";
        ctx.fillRect(0, 0, 1024, 512);

        // Continents
        ctx.fillStyle = "#55bd72";

        function land(points) {
            ctx.beginPath();
            points.forEach((p, i) => {
                if (i === 0) ctx.moveTo(p[0], p[1]);
                else ctx.lineTo(p[0], p[1]);
            });
            ctx.closePath();
            ctx.fill();
        }

        land([[100,130],[150,80],[220,90],[260,140],[230,190],[190,220],[170,290],[130,250],[110,190]]);
        land([[230,280],[280,300],[300,370],[270,450],[230,400],[210,330]]);
        land([[440,100],[500,70],[570,100],[600,160],[550,190],[500,170],[460,220],[420,160]]);
        land([[490,220],[550,210],[600,260],[580,340],[540,420],[500,370],[470,290]]);
        land([[650,100],[730,80],[810,130],[850,190],[800,220],[740,190],[690,160]]);
        land([[760,260],[820,270],[850,330],[810,380],[770,340]]);
        land([[900,390],[950,400],[940,440],[900,430]]);

        // Texture grid
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 1;

        for (let x = 0; x <= 1024; x += 64) {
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
        texture.colorSpace = THREE.SRGBColorSpace;

        const earth = new THREE.Mesh(
            new THREE.SphereGeometry(1.8, 96, 96),
            new THREE.MeshPhongMaterial({
                map: texture,
                shininess: 25
            })
        );

        earthGroup.add(earth);

        // Atmosphere
        const atmosphere = new THREE.Mesh(
            new THREE.SphereGeometry(1.9, 64, 64),
            new THREE.MeshBasicMaterial({
                color: 0x36bfff,
                transparent: true,
                opacity: 0.12,
                side: THREE.BackSide
            })
        );

        earthGroup.add(atmosphere);

        // Lighting
        scene.add(new THREE.AmbientLight(0xffffff, 1.2));

        const sun = new THREE.DirectionalLight(0xffffff, 2);
        sun.position.set(5, 3, 5);
        scene.add(sun);

        // Neon orbit rings
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0x27dfff,
            transparent: true,
            opacity: 0.7
        });

        const ring1 = new THREE.Mesh(
            new THREE.TorusGeometry(2.25, 0.012, 8, 160),
            ringMaterial
        );

        const ring2 = new THREE.Mesh(
            new THREE.TorusGeometry(2.5, 0.009, 8, 160),
            new THREE.MeshBasicMaterial({
                color: 0xa56bff,
                transparent: true,
                opacity: 0.6
            })
        );

        ring1.rotation.x = 1.1;
        ring2.rotation.x = 0.8;
        ring2.rotation.y = 0.5;

        scene.add(ring1, ring2);

        // Animation
        function animate() {
            requestAnimationFrame(animate);

            earth.rotation.y += 0.008;
            ring1.rotation.z += 0.0015;
            ring2.rotation.z -= 0.001;

            renderer.render(scene, camera);
        }

        animate();

        // Resize
        window.addEventListener("resize", function () {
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
        script.onerror = function () {
            console.error("Three.js failed to load.");
        };

        document.head.appendChild(script);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", loadThree);
    } else {
        loadThree();
    }
})();
