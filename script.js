
(function () {
    "use strict";

    if (window.__portfolioEffectsInitialized) return;
    window.__portfolioEffectsInitialized = true;

    /* =====================================
       1. FLOATING SPACE PARTICLES
       ===================================== */

    function createSpaceParticles() {
        if (document.querySelector(".space-particles")) return;

        const layer = document.createElement("div");
        layer.className = "space-particles";

        Object.assign(layer.style, {
            position: "fixed",
            inset: "0",
            overflow: "hidden",
            pointerEvents: "none",
            zIndex: "0"
        });

        const style = document.createElement("style");

        style.textContent = `
            @keyframes particleFloat {
                0% {
                    transform: translate3d(0, 0, 0);
                    opacity: 0.2;
                }
                50% {
                    transform: translate3d(25px, -45px, 0);
                    opacity: 0.9;
                }
                100% {
                    transform: translate3d(-15px, -100px, 0);
                    opacity: 0.2;
                }
            }

            .space-particles span {
                will-change: transform, opacity;
            }

            @media (prefers-reduced-motion: reduce) {
                .space-particles span {
                    animation: none !important;
                }
            }
        `;

        document.head.appendChild(style);

        for (let i = 0; i < 45; i++) {
            const particle = document.createElement("span");

            const size = Math.random() * 3 + 1;
            const duration = Math.random() * 15 + 10;
            const color = i % 2 === 0 ? "#64e5ff" : "#a56bff";

            Object.assign(particle.style, {
                position: "absolute",
                left: Math.random() * 100 + "%",
                top: Math.random() * 100 + "%",
                width: size + "px",
                height: size + "px",
                borderRadius: "50%",
                background: color,
                boxShadow: `0 0 10px ${color}`,
                opacity: String(Math.random() * 0.6 + 0.2),
                animation: `particleFloat ${duration}s linear infinite`,
                animationDelay: -Math.random() * duration + "s"
            });

            layer.appendChild(particle);
        }

        document.body.prepend(layer);
    }

    /* =====================================
       2. THREE.JS EARTH
       ===================================== */

    function startPlanet() {
        const container = document.querySelector(".hero-visual");

        if (!container || !window.THREE) return;

        const THREE = window.THREE;

        if (container.clientWidth === 0 || container.clientHeight === 0) {
            return;
        }

        const oldCanvas = container.querySelector(".planet-canvas");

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

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(container.clientWidth, container.clientHeight);

        renderer.domElement.className = "planet-canvas";

        renderer.domElement.style.cssText =
            "position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;";

        container.prepend(renderer.domElement);

        /* Earth Group */

        const earthGroup = new THREE.Group();
        scene.add(earthGroup);

        /* Earth Texture */

        const canvas = document.createElement("canvas");

        canvas.width = 1024;
        canvas.height = 512;

        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#0877c9";
        ctx.fillRect(0, 0, 1024, 512);

        ctx.fillStyle = "#55bd72";

        function land(points) {
            ctx.beginPath();

            points.forEach((p, i) => {
                if (i === 0) {
                    ctx.moveTo(p[0], p[1]);
                } else {
                    ctx.lineTo(p[0], p[1]);
                }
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

        /* Texture Grid */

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

        // Compatible with Three.js 0.128.0
        texture.encoding = THREE.sRGBEncoding;

        /* Earth Mesh */

        const earth = new THREE.Mesh(
            new THREE.SphereGeometry(1.8, 96, 96),
            new THREE.MeshPhongMaterial({
                map: texture,
                shininess: 25
            })
        );

        earthGroup.add(earth);

        /* Atmosphere */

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

        /* Lighting */

        scene.add(new THREE.AmbientLight(0xffffff, 1.2));

        const sun = new THREE.DirectionalLight(0xffffff, 2);

        sun.position.set(5, 3, 5);

        scene.add(sun);

        /* Neon Orbit Rings */

        const ring1 = new THREE.Mesh(
            new THREE.TorusGeometry(2.25, 0.012, 8, 160),
            new THREE.MeshBasicMaterial({
                color: 0x27dfff,
                transparent: true,
                opacity: 0.7
            })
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

        /* Animation */

        let animationId;

        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        function animate() {
            animationId = requestAnimationFrame(animate);

            if (!reduceMotion) {
                earth.rotation.y += 0.008;
                ring1.rotation.z += 0.0015;
                ring2.rotation.z -= 0.001;
            }

            renderer.render(scene, camera);
        }

        animate();

        /* Resize */

        function resizePlanet() {
            const width = container.clientWidth;
            const height = container.clientHeight;

            if (!width || !height) return;

            camera.aspect = width / height;
            camera.updateProjectionMatrix();

            renderer.setSize(width, height);
        }

        window.addEventListener("resize", resizePlanet);
    }

    /* =====================================
       3. LOAD THREE.JS
       ===================================== */

    function loadThree() {
        createSpaceParticles();

        if (window.THREE) {
            startPlanet();
            return;
        }

        const existingScript = document.querySelector(
            'script[src*="three.min.js"]'
        );

        if (existingScript) {
            existingScript.addEventListener("load", startPlanet, {
                once: true
            });
            return;
        }

        const script = document.createElement("script");

        script.src =
            "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.128.0/three.min.js";

        script.onload = startPlanet;

        script.onerror = function () {
            console.error("Three.js failed to load.");
        };

        document.head.appendChild(script);
    }

    /* =====================================
       4. INITIALIZE
       ===================================== */

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", loadThree, {
            once: true
        });
    } else {
        loadThree();
    }

})();
