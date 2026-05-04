/**
 * Mercedes-Benz Showroom 2026
 * 3D Viewer Module — Three.js
 */

class MB3DViewer {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.carGroup = null;
        this.autoRotate = false;
        this.lightsOn = false;
        this.exploded = false;
        this.wireframe = false;
        this.animationId = null;
    }

    init(canvas, model) {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050505);
        this.scene.fog = new THREE.Fog(0x050505, 10, 50);

        // Camera
        const container = canvas.parentElement;
        this.camera = new THREE.PerspectiveCamera(
            45,
            container.clientWidth / container.clientHeight,
            0.1,
            100
        );
        this.camera.position.set(6, 4, 8);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;

        // Controls — FREE CAMERA
        this.controls = new THREE.OrbitControls(this.camera, canvas);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 3;
        this.controls.maxDistance = 20;
        this.controls.maxPolarAngle = Math.PI / 2 - 0.05;
        this.controls.enablePan = true;
        this.controls.panSpeed = 0.8;
        this.controls.rotateSpeed = 0.6;
        this.controls.zoomSpeed = 1.2;
        this.controls.target.set(0, 0.8, 0);

        // Lighting — Studio Setup
        this.setupLighting();

        // Build Car
        this.buildCar(model);

        // Floor
        this.buildFloor();

        // Start animation
        this.animate();
    }

    setupLighting() {
        // Ambient
        const ambient = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambient);

        // Key light
        const keyLight = new THREE.DirectionalLight(0xffffff, 2);
        keyLight.position.set(5, 10, 5);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 2048;
        keyLight.shadow.mapSize.height = 2048;
        keyLight.shadow.camera.near = 0.1;
        keyLight.shadow.camera.far = 50;
        keyLight.shadow.bias = -0.001;
        this.scene.add(keyLight);

        // Fill light
        const fillLight = new THREE.DirectionalLight(0x88ccff, 0.5);
        fillLight.position.set(-5, 5, -5);
        this.scene.add(fillLight);

        // Rim light
        const rimLight = new THREE.SpotLight(0xffaa44, 1);
        rimLight.position.set(0, 5, -10);
        rimLight.lookAt(0, 0, 0);
        this.scene.add(rimLight);

        // Bottom light
        const bottomLight = new THREE.PointLight(0x0044ff, 0.3);
        bottomLight.position.set(0, -2, 0);
        this.scene.add(bottomLight);
    }

    buildCar(model) {
        this.carGroup = new THREE.Group();
        const isSUV = model.category.includes('suv');
        const isCoupe = model.category.includes('coupe');
        const baseColor = new THREE.Color(model.colors[0]);

        // Materials
        const bodyMat = new THREE.MeshPhysicalMaterial({
            color: baseColor,
            metalness: 0.6,
            roughness: 0.2,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
            envMapIntensity: 1.5
        });

        const glassMat = new THREE.MeshPhysicalMaterial({
            color: 0x111111,
            metalness: 0.9,
            roughness: 0.05,
            transparent: true,
            opacity: 0.7,
            transmission: 0.2
        });

        const chromeMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            metalness: 1.0,
            roughness: 0.1
        });

        const rubberMat = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            roughness: 0.9
        });

        const glowMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0xffffff,
            emissiveIntensity: 0.5
        });

        const redGlowMat = new THREE.MeshStandardMaterial({
            color: 0xff0000,
            emissive: 0xff0000,
            emissiveIntensity: 0.3
        });

        // Dimensions
        const bodyWidth = isSUV ? 2.0 : (isCoupe ? 1.9 : 1.85);
        const bodyHeight = isSUV ? 1.5 : (isCoupe ? 1.15 : 1.25);
        const bodyLength = 4.6;

        // Main body
        const bodyGeo = new THREE.BoxGeometry(bodyLength, bodyHeight, bodyWidth);
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = bodyHeight / 2 + 0.3;
        body.castShadow = true;
        body.receiveShadow = true;
        this.carGroup.add(body);

        // Hood
        const hoodGeo = new THREE.BoxGeometry(1.2, 0.1, bodyWidth * 0.9);
        const hood = new THREE.Mesh(hoodGeo, bodyMat);
        hood.position.set(1.8, bodyHeight + 0.35, 0);
        hood.rotation.z = -0.08;
        this.carGroup.add(hood);

        // Trunk
        const trunkGeo = new THREE.BoxGeometry(0.8, 0.15, bodyWidth * 0.9);
        const trunk = new THREE.Mesh(trunkGeo, bodyMat);
        trunk.position.set(-1.9, bodyHeight + 0.32, 0);
        trunk.rotation.z = 0.05;
        this.carGroup.add(trunk);

        // Cabin
        const cabinWidth = bodyWidth * 0.82;
        const cabinLength = isSUV ? 2.4 : 2.6;
        const cabinHeight = isSUV ? 0.7 : 0.65;
        const cabinGeo = new THREE.BoxGeometry(cabinLength, cabinHeight, cabinWidth);
        const cabin = new THREE.Mesh(cabinGeo, glassMat);
        cabin.position.set(-0.1, bodyHeight + 0.3 + cabinHeight / 2 + 0.1, 0);
        this.carGroup.add(cabin);

        // Roof
        const roofGeo = new THREE.BoxGeometry(cabinLength - 0.1, 0.05, cabinWidth - 0.05);
        const roof = new THREE.Mesh(roofGeo, bodyMat);
        roof.position.copy(cabin.position);
        roof.position.y += cabinHeight / 2 + 0.025;
        this.carGroup.add(roof);

        // Wheel arches
        [-1.4, 1.4].forEach(x => {
            const archGeo = new THREE.CylinderGeometry(0.5, 0.5, bodyWidth + 0.1, 32, 1, false, 0, Math.PI);
            const arch = new THREE.Mesh(archGeo, bodyMat);
            arch.rotation.z = Math.PI / 2;
            arch.position.set(x, 0.5, 0);
            this.carGroup.add(arch);
        });

        // Wheels
        const wheelRadius = isSUV ? 0.38 : 0.35;
        const wheelWidth = 0.28;
        const wheelPositions = [
            [-1.5, wheelRadius, bodyWidth / 2 - 0.05],
            [1.5, wheelRadius, bodyWidth / 2 - 0.05],
            [-1.5, wheelRadius, -bodyWidth / 2 + 0.05],
            [1.5, wheelRadius, -bodyWidth / 2 + 0.05]
        ];

        wheelPositions.forEach(pos => {
            const wheelGroup = new THREE.Group();

            // Tire
            const tireGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 32);
            const tire = new THREE.Mesh(tireGeo, rubberMat);
            tire.rotation.x = Math.PI / 2;
            tire.castShadow = true;
            wheelGroup.add(tire);

            // Rim
            const rimGeo = new THREE.CylinderGeometry(wheelRadius * 0.65, wheelRadius * 0.65, wheelWidth + 0.02, 16);
            const rim = new THREE.Mesh(rimGeo, chromeMat);
            rim.rotation.x = Math.PI / 2;
            wheelGroup.add(rim);

            // Spokes
            for (let i = 0; i < 5; i++) {
                const spokeGeo = new THREE.BoxGeometry(0.04, wheelRadius * 0.6, 0.02);
                const spoke = new THREE.Mesh(spokeGeo, chromeMat);
                spoke.rotation.z = (i / 5) * Math.PI * 2;
                spoke.position.z = pos[2] > 0 ? wheelWidth / 2 + 0.01 : -wheelWidth / 2 - 0.01;
                wheelGroup.add(spoke);
            }

            // Brake disc
            const brakeGeo = new THREE.CylinderGeometry(wheelRadius * 0.5, wheelRadius * 0.5, 0.02, 32);
            const brake = new THREE.Mesh(brakeGeo, new THREE.MeshStandardMaterial({
                color: 0x888888,
                metalness: 0.8,
                roughness: 0.4
            }));
            brake.rotation.x = Math.PI / 2;
            wheelGroup.add(brake);

            wheelGroup.position.set(...pos);
            this.carGroup.add(wheelGroup);
        });

        // Grill
        const grillWidth = bodyWidth * 0.7;
        const grillGeo = new THREE.BoxGeometry(0.08, 0.5, grillWidth);
        const grill = new THREE.Mesh(grillGeo, chromeMat);
        grill.position.set(bodyLength / 2 + 0.04, 0.9, 0);
        this.carGroup.add(grill);

        // Grill slats
        for (let i = -3; i <= 3; i++) {
            const slatGeo = new THREE.BoxGeometry(0.09, 0.02, grillWidth - 0.1);
            const slat = new THREE.Mesh(slatGeo, new THREE.MeshStandardMaterial({
                color: 0x222222,
                metalness: 0.9
            }));
            slat.position.set(bodyLength / 2 + 0.04, 0.75 + i * 0.06, 0);
            this.carGroup.add(slat);
        }

        // Mercedes star
        const starGeo = new THREE.CircleGeometry(0.12, 3);
        const star = new THREE.Mesh(starGeo, chromeMat);
        star.position.set(bodyLength / 2 + 0.09, 1.15, 0);
        this.carGroup.add(star);

        // Headlights with beams
        [-0.35, 0.35].forEach(z => {
            const lightGeo = new THREE.BoxGeometry(0.15, 0.18, 0.35);
            const light = new THREE.Mesh(lightGeo, glowMat);
            light.position.set(bodyLength / 2 + 0.02, 0.95, z);
            light.name = 'headlight';
            this.carGroup.add(light);

            // Light beam
            const beamGeo = new THREE.ConeGeometry(0.3, 3, 32, 1, true);
            const beamMat = new THREE.MeshBasicMaterial({
                color: 0xffffaa,
                transparent: true,
                opacity: 0,
                side: THREE.DoubleSide
            });
            const beam = new THREE.Mesh(beamGeo, beamMat);
            beam.rotation.z = -Math.PI / 2;
            beam.position.set(bodyLength / 2 + 1.5, 0.95, z);
            beam.name = 'beam';
            this.carGroup.add(beam);
        });

        // Taillights
        [-0.4, 0.4].forEach(z => {
            const tailGeo = new THREE.BoxGeometry(0.1, 0.15, 0.3);
            const tail = new THREE.Mesh(tailGeo, redGlowMat);
            tail.position.set(-bodyLength / 2 - 0.02, 1.0, z);
            this.carGroup.add(tail);
        });

        // Side mirrors
        [-1, 1].forEach(side => {
            const mirrorGeo = new THREE.BoxGeometry(0.15, 0.12, 0.08);
            const mirror = new THREE.Mesh(mirrorGeo, bodyMat);
            mirror.position.set(0.8, bodyHeight + 0.4, side * (bodyWidth / 2 + 0.1));
            this.carGroup.add(mirror);

            const mirrorGlassGeo = new THREE.BoxGeometry(0.08, 0.1, 0.06);
            const mirrorGlass = new THREE.Mesh(mirrorGlassGeo, glassMat);
            mirrorGlass.position.set(0.8, bodyHeight + 0.4, side * (bodyWidth / 2 + 0.14));
            this.carGroup.add(mirrorGlass);
        });

        // Door handles
        [-0.6, 0.6].forEach(x => {
            const handleGeo = new THREE.BoxGeometry(0.2, 0.03, 0.04);
            const handle = new THREE.Mesh(handleGeo, chromeMat);
            handle.position.set(x, bodyHeight * 0.7 + 0.3, bodyWidth / 2 + 0.02);
            this.carGroup.add(handle);
        });

        // Exhaust pipes
        if (!model.category.includes('electric')) {
            [-0.25, 0.25].forEach(z => {
                const exhaustGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.15, 16);
                const exhaust = new THREE.Mesh(exhaustGeo, chromeMat);
                exhaust.rotation.z = Math.PI / 2;
                exhaust.position.set(-bodyLength / 2 - 0.08, 0.4, z);
                this.carGroup.add(exhaust);
            });
        }

        this.scene.add(this.carGroup);
    }

    buildFloor() {
        // Floor
        const floorGeo = new THREE.CircleGeometry(15, 64);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x0a0a0a,
            metalness: 0.3,
            roughness: 0.4
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        // Grid
        const grid = new THREE.GridHelper(30, 30, 0x222222, 0x111111);
        grid.position.y = 0.01;
        this.scene.add(grid);
    }

    animate() {
        if (!this.scene) return;
        this.animationId = requestAnimationFrame(() => this.animate());

        if (this.autoRotate && this.carGroup) {
            this.carGroup.rotation.y += 0.003;
        }

        if (this.controls) {
            this.controls.update();
        }

        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }

    updateColor(color) {
        if (this.carGroup) {
            this.carGroup.traverse(child => {
                if (child.isMesh && child.material && child.material.color &&
                    !child.name?.includes('light') && !child.name?.includes('beam') &&
                    child.material.metalness > 0.3) {
                    child.material.color.set(color);
                }
            });
        }
    }

    resetCamera() {
        this.camera.position.set(6, 4, 8);
        this.controls.target.set(0, 0.8, 0);
        this.controls.update();
        if (this.carGroup) this.carGroup.rotation.y = 0;
    }

    toggleAutoRotate() {
        this.autoRotate = !this.autoRotate;
        return this.autoRotate;
    }

    toggleWireframe() {
        this.wireframe = !this.wireframe;
        if (this.carGroup) {
            this.carGroup.traverse(child => {
                if (child.isMesh && child.material) {
                    child.material.wireframe = this.wireframe;
                }
            });
        }
        return this.wireframe;
    }

    toggleLights() {
        this.lightsOn = !this.lightsOn;
        if (this.carGroup) {
            this.carGroup.traverse(child => {
                if (child.name === 'headlight') {
                    child.material.emissiveIntensity = this.lightsOn ? 2 : 0.5;
                }
                if (child.name === 'beam') {
                    child.material.opacity = this.lightsOn ? 0.15 : 0;
                }
            });
        }
        return this.lightsOn;
    }

    toggleExplode() {
        this.exploded = !this.exploded;
        if (!this.carGroup) return this.exploded;

        const bodyParts = this.carGroup.children.filter(c =>
            c.geometry && (c.geometry.type === 'BoxGeometry' || c.geometry.type === 'CylinderGeometry')
        );

        bodyParts.forEach((part, i) => {
            const originalY = part.userData.originalY || part.position.y;
            if (!part.userData.originalY) part.userData.originalY = originalY;

            if (typeof gsap !== 'undefined') {
                gsap.to(part.position, {
                    y: this.exploded ? originalY + (i % 2 === 0 ? 1.5 : -0.5) : originalY,
                    duration: 1,
                    ease: 'power2.inOut'
                });
            } else {
                part.position.y = this.exploded ? originalY + (i % 2 === 0 ? 1.5 : -0.5) : originalY;
            }
        });

        return this.exploded;
    }

    resize(width, height) {
        if (this.camera && this.renderer) {
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(width, height);
        }
    }

    dispose() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.renderer) {
            this.renderer.dispose();
        }
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.carGroup = null;
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MB3DViewer };
}
