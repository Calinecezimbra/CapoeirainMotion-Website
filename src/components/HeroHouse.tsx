import { useEffect, useRef } from "react";
import * as THREE from "three";

const FLOOR_COLORS = [0x0a2463, 0x0d2f78, 0x123a8c, 0x17479c];

interface HeroHouseProps {
  activeFloor: number | null;
  labels: [string, string, string, string];
  onFloor: (floor: number) => void;
}

export function HeroHouse({ activeFloor, labels, onFloor }: HeroHouseProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(activeFloor);
  const onFloorRef = useRef(onFloor);

  useEffect(() => {
    activeRef.current = activeFloor;
    onFloorRef.current = onFloor;
  }, [activeFloor, onFloor]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
    camera.position.set(7.4, 4.6, 8.2);
    camera.lookAt(0, 1.7, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xd7e6ff, 0.72));
    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(4, 8, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x00a8ff, 0.55);
    rim.position.set(-6, 3, -4);
    scene.add(rim);

    const house = new THREE.Group();
    scene.add(house);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(3.5, 3.7, 0.12, 48),
      new THREE.MeshStandardMaterial({ color: 0x041338, roughness: 0.6, metalness: 0.2 }),
    );
    base.position.y = -0.08;
    house.add(base);

    const floors: THREE.Mesh[] = [];
    const edgeMats: THREE.LineBasicMaterial[] = [];
    for (let i = 0; i < 4; i += 1) {
      const geometry = new THREE.BoxGeometry(3.15, 0.78, 2.35);
      const material = new THREE.MeshStandardMaterial({
        color: FLOOR_COLORS[i],
        roughness: 0.38,
        metalness: 0.18,
        transparent: true,
        opacity: 0.94,
      });
      const floor = new THREE.Mesh(geometry, material);
      floor.position.y = 0.42 + i * 0.86;
      floor.userData.floor = i;
      const edgeMat = new THREE.LineBasicMaterial({ color: 0x7fd4ff, transparent: true, opacity: 0.7 });
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry), edgeMat);
      floor.add(edges);
      edgeMats.push(edgeMat);

      const glass = new THREE.MeshPhysicalMaterial({
        color: 0xf4f8ff,
        transparent: true,
        opacity: 0.28,
        roughness: 0.08,
        metalness: 0,
        transmission: 0.35,
        thickness: 0.2,
      });
      for (const x of [-0.85, 0, 0.85]) {
        const windowMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.38), glass);
        windowMesh.position.set(x, 0.02, 1.19);
        floor.add(windowMesh);
      }
      const door = new THREE.Mesh(
        new THREE.PlaneGeometry(0.38, 0.58),
        new THREE.MeshStandardMaterial({ color: 0x00a8ff, roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.55 }),
      );
      if (i === 0) {
        door.position.set(0, -0.08, 1.2);
        floor.add(door);
      }
      house.add(floor);
      floors.push(floor);
    }

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(2.35, 1.15, 4),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.34,
        roughness: 0.12,
        transmission: 0.45,
        thickness: 0.4,
      }),
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 3.96;
    house.add(roof);
    const roofEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.ConeGeometry(2.35, 1.15, 4)),
      new THREE.LineBasicMaterial({ color: 0x00a8ff, transparent: true, opacity: 0.8 }),
    );
    roofEdges.rotation.y = Math.PI / 4;
    roofEdges.position.y = 3.96;
    house.add(roofEdges);

    const pointer = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    let tiltX = 0;
    let tiltY = 0;
    let orbit = 0.35;
    let frame = 0;
    let disposed = false;

    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    const setPointer = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      pointer.set(x, y);
      tiltY = x * 0.28;
      tiltX = y * 0.12;
    };

    const onPointerMove = (event: PointerEvent) => setPointer(event);
    const onPointerLeave = () => {
      tiltX = 0;
      tiltY = 0;
    };
    const onClick = (event: PointerEvent) => {
      setPointer(event);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(floors, false);
      const floor = hits[0]?.object.userData.floor;
      if (typeof floor === "number") onFloorRef.current(floor);
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("click", onClick);

    const tick = () => {
      if (disposed) return;
      orbit += 0.0032;
      house.rotation.y += (orbit + tiltY - house.rotation.y) * 0.045;
      house.rotation.x += (tiltX - house.rotation.x) * 0.06;
      const selected = activeRef.current;
      floors.forEach((floor, index) => {
        const material = floor.material as THREE.MeshStandardMaterial;
        const on = selected === index;
        material.emissive = new THREE.Color(on ? 0x00a8ff : 0x000000);
        material.emissiveIntensity = on ? 0.28 : 0;
        edgeMats[index].color.set(on ? 0x00a8ff : 0x7fd4ff);
        edgeMats[index].opacity = on ? 1 : 0.62;
        floor.position.x += ((on ? 0.12 : 0) - floor.position.x) * 0.08;
      });
      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("click", onClick);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          const material = object.material;
          if (Array.isArray(material)) material.forEach((item) => item.dispose());
          else material.dispose();
        }
      });
    };
  }, []);

  return (
    <div className="hero-stage">
      <div ref={mountRef} className="hero-canvas" />
      <div className="floor-pills" role="group">
        {labels.map((label, index) => (
          <button
            key={label}
            type="button"
            className={activeFloor === index ? "floor-pill is-on" : "floor-pill"}
            onClick={() => onFloor(index)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
