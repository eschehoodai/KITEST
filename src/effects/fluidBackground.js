// ═══════════════════════════════════════════
// Fluid Background Effect
// Three.js WebGL shader-based fluid simulation
// ═══════════════════════════════════════════

import * as THREE from 'three';

import fluidVert from '../shaders/fluid.vert?raw';
import fluidFrag from '../shaders/fluid.frag?raw';

export default class FluidBackground {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: 0.5, y: 0.5 };
    this.targetMouse = { x: 0.5, y: 0.5 };
    this.mouseInfluence = 0;
    this.targetInfluence = 0;

    this._initScene();
    this._initEvents();
    this._animate();
  }

  _initScene() {
    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x05070A, 1);

    // Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    this.camera.position.z = 1;

    // Shader Material
    this.uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseInfluence: { value: 0.0 },
    };

    this.material = new THREE.ShaderMaterial({
      vertexShader: fluidVert,
      fragmentShader: fluidFrag,
      uniforms: this.uniforms,
      depthWrite: false,
      depthTest: false,
    });

    // Full-screen quad
    const geometry = new THREE.PlaneGeometry(2, 2);
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.scene.add(this.mesh);
  }

  _initEvents() {
    // Mouse move — smooth follow
    window.addEventListener('mousemove', (e) => {
      this.targetMouse.x = e.clientX / window.innerWidth;
      this.targetMouse.y = 1.0 - (e.clientY / window.innerHeight);
      this.targetInfluence = 1.0;
    });

    // Touch move
    window.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      if (touch) {
        this.targetMouse.x = touch.clientX / window.innerWidth;
        this.targetMouse.y = 1.0 - (touch.clientY / window.innerHeight);
        this.targetInfluence = 1.0;
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      this.targetInfluence = 0.4;
    });

    // Mouse leave → fade influence
    window.addEventListener('mouseleave', () => {
      this.targetInfluence = 0.2;
    });

    // Resize
    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.renderer.setSize(w, h);
      this.uniforms.uResolution.value.set(w, h);
    });
  }

  _animate() {
    // Smooth mouse interpolation
    this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.08;
    this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.08;
    this.mouseInfluence += (this.targetInfluence - this.mouseInfluence) * 0.05;

    this.uniforms.uTime.value += 0.01;
    this.uniforms.uMouse.value.set(this.mouse.x, this.mouse.y);
    this.uniforms.uMouseInfluence.value = this.mouseInfluence;

    this.renderer.render(this.scene, this.camera);
    this.animationId = requestAnimationFrame(() => this._animate());
  }

  dispose() {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.renderer.dispose();
    this.material.dispose();
    this.mesh.geometry.dispose();
  }
}