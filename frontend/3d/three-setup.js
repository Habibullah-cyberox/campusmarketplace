/**
 * Three.js Setup for Campus Marketplace
 * Interactive 3D Hero Scene with Floating Campus Objects
 */

export class ThreeHero {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    this.options = {
      enableParticles: options.enableParticles !== false,
      enableMouseParallax: options.enableMouseParallax !== false,
      particleCount: options.particleCount || 1000,
      objectCount: options.objectCount || 8,
      ...options
    };

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.objects = [];
    this.particles = null;
    this.mouse = { x: 0, y: 0 };
    this.targetMouse = { x: 0, y: 0 };
    this.animationId = null;
    this.isVisible = true;
    this.isMobile = window.innerWidth < 768;
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!this.container) {
      console.warn(`ThreeHero: Container #${containerId} not found`);
      return;
    }

    this.init();
  }

  init() {
    if (this.isMobile || this.prefersReducedMotion) {
      this.initFallback();
      return;
    }

    this.setupScene();
    this.setupCamera();
    this.setupRenderer();
    this.createObjects();
    if (this.options.enableParticles) this.createParticles();
    this.setupLights();
    this.setupEventListeners();
    this.animate();

    // Handle visibility change
    document.addEventListener('visibilitychange', () => {
      this.isVisible = !document.hidden;
    });
  }

  initFallback() {
    // CSS-based fallback for mobile/low-power devices
    this.container.innerHTML = `
      <div class="hero-fallback">
        <div class="fallback-objects">
          <div class="fallback-object obj-1" style="--i: 0"><i class="fa-solid fa-book"></i></div>
          <div class="fallback-object obj-2" style="--i: 1"><i class="fa-solid fa-laptop"></i></div>
          <div class="fallback-object obj-3" style="--i: 2"><i class="fa-solid fa-backpack"></i></div>
          <div class="fallback-object obj-4" style="--i: 3"><i class="fa-solid fa-tag"></i></div>
          <div class="fallback-object obj-5" style="--i: 4"><i class="fa-solid fa-bag-shopping"></i></div>
          <div class="fallback-object obj-6" style="--i: 5"><i class="fa-solid fa-graduation-cap"></i></div>
          <div class="fallback-object obj-7" style="--i: 6"><i class="fa-solid fa-headphones"></i></div>
          <div class="fallback-object obj-8" style="--i: 7"><i class="fa-solid fa-flask"></i></div>
        </div>
      </div>
    `;

    // Add CSS animation styles if not already added
    if (!document.getElementById('fallback-3d-styles')) {
      const style = document.createElement('style');
      style.id = 'fallback-3d-styles';
      style.textContent = `
        .hero-fallback {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }
        .fallback-objects {
          position: absolute;
          inset: 0;
        }
        .fallback-object {
          position: absolute;
          width: 80px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, rgba(255,61,129,0.15), rgba(139,61,255,0.15));
          border: 1px solid rgba(139,61,255,0.2);
          border-radius: 20px;
          backdrop-filter: blur(10px);
          color: #ff3d81;
          font-size: 2rem;
          animation: floatFallback 8s ease-in-out infinite;
          animation-delay: calc(var(--i) * 1s);
          opacity: 0.8;
        }
        .fallback-object:nth-child(odd) { animation-direction: reverse; }
        @keyframes floatFallback {
          0%, 100% { transform: translate(0, 0) rotate(0deg) scale(1); }
          25% { transform: translate(30px, -40px) rotate(5deg) scale(1.05); }
          50% { transform: translate(-20px, 30px) rotate(-3deg) scale(0.95); }
          75% { transform: translate(-40px, -20px) rotate(8deg) scale(1.02); }
        }
        .obj-1 { top: 15%; left: 10%; }
        .obj-2 { top: 20%; right: 15%; }
        .obj-3 { top: 50%; left: 5%; }
        .obj-4 { top: 60%; right: 10%; }
        .obj-5 { bottom: 20%; left: 15%; }
        .obj-6 { bottom: 15%; right: 20%; }
        .obj-7 { top: 35%; left: 50%; }
        .obj-8 { bottom: 30%; left: 50%; }
        @media (max-width: 768px) {
          .fallback-object { width: 60px; height: 60px; font-size: 1.5rem; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  setupScene() {
    this.scene = new THREE.Scene();
  }

  setupCamera() {
    const aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 1000);
    this.camera.position.set(0, 0, 30);
  }

  setupRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.physicallyCorrectLights = true;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.container.appendChild(this.renderer.domElement);
  }

  createObjects() {
    const geometries = [
      () => new THREE.BoxGeometry(2, 2.5, 0.5), // Book
      () => new THREE.BoxGeometry(3, 0.3, 2), // Laptop base
      () => new THREE.CylinderGeometry(1.5, 1.5, 3, 8), // Backpack
      () => new THREE.ConeGeometry(1, 2, 4), // Price tag
      () => new THREE.TorusGeometry(1.2, 0.4, 8, 16), // Shopping bag handle
      () => new THREE.ConeGeometry(1.5, 2, 4), // Graduation cap
      () => new THREE.SphereGeometry(1, 16, 16), // Headphones
      () => new THREE.CylinderGeometry(0.8, 1.2, 2.5, 8), // Flask
    ];

    const materials = [
      new THREE.MeshPhysicalMaterial({
        color: 0xff3d81,
        metalness: 0.1,
        roughness: 0.3,
        transmission: 0.1,
        thickness: 0.5,
        clearcoat: 0.5,
        clearcoatRoughness: 0.1
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x1a1a2e,
        metalness: 0.8,
        roughness: 0.2,
        clearcoat: 1,
        clearcoatRoughness: 0
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x8b3dff,
        metalness: 0.1,
        roughness: 0.4,
        clearcoat: 0.3
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b,
        metalness: 0.1,
        roughness: 0.3,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.2
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x22d3ee,
        metalness: 0.1,
        roughness: 0.2,
        transmission: 0.3,
        thickness: 0.5,
        clearcoat: 1
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x1a1a2e,
        metalness: 0.1,
        roughness: 0.3,
        clearcoat: 0.5
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xff3d81,
        metalness: 0.2,
        roughness: 0.3
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x22d3ee,
        metalness: 0.1,
        roughness: 0.2,
        transmission: 0.5,
        thickness: 1,
        clearcoat: 1
      })
    ];

    for (let i = 0; i < this.options.objectCount; i++) {
      const geometry = geometries[i % geometries.length]();
      const material = materials[i % materials.length].clone();

      const mesh = new THREE.Mesh(geometry, material);

      // Random position in a sphere around center
      const radius = 12 + Math.random() * 8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      mesh.position.set(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta) - 2,
        radius * Math.cos(phi)
      );

      // Random rotation
      mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );

      // Animation properties
      mesh.userData = {
        basePosition: mesh.position.clone(),
        baseRotation: mesh.rotation.clone(),
        floatSpeed: 0.2 + Math.random() * 0.3,
        floatOffset: Math.random() * Math.PI * 2,
        rotateSpeed: (0.0005 + Math.random() * 0.001) * (Math.random() > 0.5 ? 1 : -1),
        parallaxFactor: 0.5 + Math.random() * 0.5
      };

      this.objects.push(mesh);
      this.scene.add(mesh);
    }
  }

  createParticles() {
    const count = this.options.particleCount;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const alphas = new Float32Array(count);

    const color1 = new THREE.Color(0xff3d81);
    const color2 = new THREE.Color(0x8b3dff);
    const color3 = new THREE.Color(0x22d3ee);

    for (let i = 0; i < count; i++) {
      const radius = 15 + Math.random() * 25;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) - 5;
      positions[i * 3 + 2] = radius * Math.cos(phi);

      sizes[i] = 0.5 + Math.random() * 2;

      const colorMix = Math.random();
      let color;
      if (colorMix < 0.4) color = color1;
      else if (colorMix < 0.7) color = color2;
      else color = color3;

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      alphas[i] = 0.1 + Math.random() * 0.4;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));

    const particleMaterial = new THREE.PointsMaterial({
      size: 1,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.particles = new THREE.Points(geometry, particleMaterial);
    this.scene.add(this.particles);
  }

  setupLights() {
    // Ambient light
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambient);

    // Main directional light
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    this.scene.add(dirLight);

    // Rim light
    const rimLight = new THREE.DirectionalLight(0xff3d81, 0.3);
    rimLight.position.set(-10, 10, -10);
    this.scene.add(rimLight);

    // Fill light
    const fillLight = new THREE.DirectionalLight(0x8b3dff, 0.2);
    fillLight.position.set(0, -10, 10);
    this.scene.add(fillLight);

    // Point lights for glow
    const pointLight1 = new THREE.PointLight(0xff3d81, 0.5, 30);
    pointLight1.position.set(10, 5, 10);
    this.scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x8b3dff, 0.5, 30);
    pointLight2.position.set(-10, 5, -10);
    this.scene.add(pointLight2);

    const pointLight3 = new THREE.PointLight(0x22d3ee, 0.3, 30);
    pointLight3.position.set(0, -10, 10);
    this.scene.add(pointLight3);
  }

  setupEventListeners() {
    // Mouse move for parallax
    if (this.options.enableMouseParallax) {
      document.addEventListener('mousemove', (e) => {
        this.targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      });
    }

    // Resize
    window.addEventListener('resize', () => this.onResize());

    // Pause when tab hidden
    document.addEventListener('visibilitychange', () => {
      this.isVisible = !document.hidden;
    });
  }

  onResize() {
    if (!this.renderer || !this.camera) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate() {
    if (!this.isVisible) {
      this.animationId = requestAnimationFrame(() => this.animate());
      return;
    }

    const time = performance.now() * 0.001;

    // Smooth mouse follow
    this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.05;
    this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.05;

    // Animate objects
    this.objects.forEach((obj, i) => {
      const data = obj.userData;

      // Floating animation
      obj.position.y = data.basePosition.y + Math.sin(time * data.floatSpeed + data.floatOffset) * 1.5;
      obj.position.x = data.basePosition.x + Math.cos(time * data.floatSpeed * 0.7 + data.floatOffset) * 0.8;

      // Rotation
      obj.rotation.x = data.baseRotation.x + time * data.rotateSpeed;
      obj.rotation.y = data.baseRotation.y + time * data.rotateSpeed * 1.3;
      obj.rotation.z = data.baseRotation.z + time * data.rotateSpeed * 0.5;

      // Mouse parallax
      if (this.options.enableMouseParallax) {
        obj.position.x += this.mouse.x * data.parallaxFactor * 2;
        obj.position.y += this.mouse.y * data.parallaxFactor * 2;
      }
    });

    // Animate particles
    if (this.particles) {
      this.particles.rotation.y = time * 0.005;
      this.particles.rotation.x = Math.sin(time * 0.1) * 0.05;

      const positions = this.particles.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(time * 0.5 + i) * 0.002;
      }
      this.particles.geometry.attributes.position.needsUpdate = true;
    }

    // Camera subtle movement
    this.camera.position.x = this.mouse.x * 1.5;
    this.camera.position.y = this.mouse.y * 1.5 + 0.5;
    this.camera.lookAt(0, -2, 0);

    this.renderer.render(this.scene, this.camera);
    this.animationId = requestAnimationFrame(() => this.animate());
  }

  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
    }

    if (this.scene) {
      this.scene.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach(m => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
    }

    this.objects = [];
    this.particles = null;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
  }

  pause() {
    this.isVisible = false;
  }

  resume() {
    this.isVisible = true;
  }
}

// Auto-initialize if container exists
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('hero-canvas-container');
  if (container && typeof THREE !== 'undefined') {
    window.threeHero = new ThreeHero('hero-canvas-container', {
      enableParticles: true,
      enableMouseParallax: true,
      particleCount: 800,
      objectCount: 8
    });
  }
});