import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const isoVertexShader = `
  varying vec3 vPosition;
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const isoFragmentShader = `
  uniform vec3 uEdgeColor;
  uniform float uEdgeThickness;
  uniform float uBaseOpacity;
  uniform float uTime;
  uniform float uHovered;
  varying vec3 vPosition;
  varying vec2 vUv;
  varying vec3 vNormal;

  float edgeFactor(vec3 p) {
    vec3 a3 = smoothstep(vec3(0.0), vec3(uEdgeThickness), p);
    return min(min(a3.x, a3.y), a3.z);
  }

  void main() {
    vec3 f = fract(vPosition * 2.0);
    float edge = edgeFactor(f);
    vec3 edgeColorMix = mix(vec3(1.0, 1.0, 1.0), uEdgeColor, 0.5);
    vec4 finalEdgeColor = vec4(edgeColorMix, 1.0);
    float baseAlpha = uBaseOpacity;
    if (uHovered > 0.5) {
      baseAlpha = 0.9;
    }
    vec4 baseColor = vec4(uEdgeColor, baseAlpha);
    gl_FragColor = mix(finalEdgeColor, baseColor, edge);
    #include <colorspace_fragment>
  }
`;

export default function IsometricHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    meshes: THREE.Mesh[];
    raycaster: THREE.Raycaster;
    pointer: THREE.Vector2;
    animId: number;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const gridCols = 10;
    const spacing = 1.5;
    const gridSize = gridCols * spacing;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0A0A0A");

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 20, 20);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const meshes: THREE.Mesh[] = [];

    for (let i = 0; i < 100; i++) {
      const material = new THREE.ShaderMaterial({
        vertexShader: isoVertexShader,
        fragmentShader: isoFragmentShader,
        uniforms: {
          uEdgeColor: { value: new THREE.Color("#00E5A0") },
          uEdgeThickness: { value: 0.03 },
          uBaseOpacity: { value: 0.3 },
          uTime: { value: 0 },
          uHovered: { value: 0.0 },
        },
        transparent: true,
      });

      const mesh = new THREE.Mesh(geometry, material);
      const col = i % gridCols;
      const row = Math.floor(i / gridCols);
      mesh.position.set(
        (col * spacing) - (gridSize / 2) + (spacing / 2),
        0,
        (row * spacing) - (gridSize / 2) + (spacing / 2)
      );
      mesh.userData.originalY = mesh.position.y;
      mesh.userData.index = i;
      scene.add(mesh);
      meshes.push(mesh);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    sceneRef.current = { scene, camera, renderer, meshes, raycaster, pointer, animId: 0 };

    // Hover interaction
    const onPointerMove = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(scene.children);
      if (intersects.length > 0) {
        triggerRipple(intersects[0].object as THREE.Mesh);
      }
    };

    const triggerRipple = (object: THREE.Mesh) => {
      const idx = object.userData.index as number;
      const col = idx % gridCols;
      const row = Math.floor(idx / gridCols);
      meshes.forEach((mesh, i) => {
        const c = i % gridCols;
        const r = Math.floor(i / gridCols);
        const d = Math.sqrt(Math.pow(col - c, 2) + Math.pow(row - r, 2));
        if (d <= 1) {
          gsap.to(mesh.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.4, ease: "power3.out", delay: d * 0.05 });
          gsap.to(mesh.scale, { x: 1, y: 1, z: 1, duration: 0.4, ease: "power3.out", delay: d * 0.05 + 0.4 });
        }
      });
    };

    window.addEventListener("pointermove", onPointerMove);

    // Scroll-driven camera flip
    const heroTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: ".hero-section",
        start: "top top",
        end: "+=300vh",
        pin: true,
        scrub: 2.0,
      },
    });

    heroTimeline.to(camera.position, { x: 0, y: 3.5, z: 8, duration: 1, ease: "power1.inOut" }, 0);
    heroTimeline.to(".hero-text-overlay", { opacity: 0, duration: 0.2 }, 0);

    // Render loop
    const animate = () => {
      sceneRef.current!.animId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(sceneRef.current?.animId ?? 0);
      heroTimeline.kill();
      ScrollTrigger.getAll().forEach((t) => t.kill());
      renderer.dispose();
      geometry.dispose();
      meshes.forEach((m) => (m.material as THREE.ShaderMaterial).dispose());
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-[1]"
      style={{ pointerEvents: "auto" }}
    />
  );
}
