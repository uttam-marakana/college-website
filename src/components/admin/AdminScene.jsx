import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

// Lightweight decorative scene for the admin overview. It does not carry data or controls.
export default function AdminScene() {
  const host = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const element = host.current;
    if (!element) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.z = 6.2;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      element.classList.add("admin-scene-fallback");
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    element.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);
    scene.add(new THREE.AmbientLight(0xffffff, 2));
    const keyLight = new THREE.PointLight(0xff795d, 25, 12);
    keyLight.position.set(3, 3, 4);
    scene.add(keyLight);

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.05, 2),
      new THREE.MeshStandardMaterial({
        color: 0xe94832,
        roughness: 0.34,
        metalness: 0.18,
        flatShading: true,
      }),
    );
    group.add(core);
    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.11, 1),
      new THREE.MeshBasicMaterial({
        color: 0xffc2a9,
        wireframe: true,
        transparent: true,
        opacity: 0.48,
      }),
    );
    group.add(wire);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.45, 0.012, 8, 96),
      new THREE.MeshBasicMaterial({
        color: 0xdd281e,
        transparent: true,
        opacity: 0.58,
      }),
    );
    ring.rotation.set(0.8, 0.3, -0.45);
    group.add(ring);

    const resize = () => {
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();

    let frame;
    const draw = () => {
      if (!reduceMotion) {
        group.rotation.y += 0.004;
        group.rotation.x = Math.sin(performance.now() * 0.00045) * 0.08;
        ring.rotation.z += 0.0015;
      }
      renderer.render(scene, camera);
      if (!reduceMotion) frame = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (Array.isArray(object.material))
          object.material.forEach((material) => material.dispose());
        else object.material?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduceMotion]);

  return <div ref={host} className="admin-scene" aria-hidden="true" />;
}
