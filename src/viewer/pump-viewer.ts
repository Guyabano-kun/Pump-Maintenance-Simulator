import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ComponentId } from "../core/domain";

export class PumpViewer {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  private readonly renderer: THREE.WebGLRenderer;
  private readonly controls: OrbitControls;
  private readonly componentGroups = new Map<ComponentId, THREE.Group>();
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private selected: ComponentId | null = null;
  private exploded = false;
  private readonly onSelect: (id: ComponentId | null) => void;

  constructor(private readonly host: HTMLElement, onSelect: (id: ComponentId | null) => void) {
    this.onSelect = onSelect;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(this.renderer.domElement);

    this.camera.position.set(7, 5, 8);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.scene.background = new THREE.Color("#111b24");
    this.scene.add(new THREE.HemisphereLight(0xddeeff, 0x26313a, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.5);
    key.position.set(5, 8, 6);
    key.castShadow = true;
    this.scene.add(key);
    this.scene.add(new THREE.GridHelper(14, 28, 0x344653, 0x263640));
    this.buildPump();
    this.renderer.domElement.addEventListener("pointerdown", this.handlePointer);
    window.addEventListener("resize", this.resize);
    this.resize();
    this.animate();
  }

  private material(color: string, metalness = 0.55): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.38 });
  }

  private addPart(id: ComponentId, geometry: THREE.BufferGeometry, color: string, position: THREE.Vector3): void {
    const group = new THREE.Group();
    group.name = id;
    // Pump shaft axis is represented along Z; Three.js cylinders are Y-aligned by default.
    geometry.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geometry, this.material(color));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    group.position.copy(position);
    group.userData.componentId = id;
    this.componentGroups.set(id, group);
    this.scene.add(group);
  }

  private buildPump(): void {
    this.addPart("barrel", new THREE.CylinderGeometry(1.05, 1.05, 3.8, 48, 1, false), "#647b8c", new THREE.Vector3(0, 0, 0));
    this.addPart("suction-nozzle", new THREE.CylinderGeometry(0.34, 0.34, 1.35, 32), "#8ba0ad", new THREE.Vector3(-1.2, -0.05, 1.35));
    this.componentGroups.get("suction-nozzle")!.rotation.y = Math.PI / 2;
    this.addPart("discharge-nozzle", new THREE.CylinderGeometry(0.34, 0.34, 1.35, 32), "#8ba0ad", new THREE.Vector3(1.2, 0.05, -1.35));
    this.componentGroups.get("discharge-nozzle")!.rotation.y = Math.PI / 2;
    this.addPart("cartridge", new THREE.CylinderGeometry(0.73, 0.73, 3.2, 40), "#b5c3cb", new THREE.Vector3(0, 0, 0));
    this.addPart("shaft", new THREE.CylinderGeometry(0.09, 0.09, 5.0, 20), "#d6dce0", new THREE.Vector3(0, 0, 0));
    this.addPart("impeller-stack", new THREE.CylinderGeometry(0.62, 0.62, 1.7, 32), "#c18b48", new THREE.Vector3(0, 0, 0));
    this.addPart("bearing-housing", new THREE.CylinderGeometry(0.65, 0.65, 0.65, 32), "#526b7b", new THREE.Vector3(0, 0, 2.35));
    this.addPart("mechanical-seal", new THREE.CylinderGeometry(0.42, 0.42, 0.48, 32), "#b7a17d", new THREE.Vector3(0, 0, 2.85));
    this.addPart("coupling", new THREE.CylinderGeometry(0.38, 0.38, 0.55, 32), "#c4a56b", new THREE.Vector3(0, 0, 3.55));
    this.addPart("motor", new THREE.CylinderGeometry(0.7, 0.7, 1.8, 32), "#3e657e", new THREE.Vector3(0, 0, 4.7));
  }

  setExploded(value: boolean): void {
    this.exploded = value;
    const offsets: Partial<Record<ComponentId, number>> = {
      "cartridge": 0.5, "shaft": 0.9, "impeller-stack": 1.35,
      "bearing-housing": 1.5, "mechanical-seal": 1.9, "coupling": 2.25, "motor": 2.7
    };
    for (const [id, group] of this.componentGroups) {
      const base = id === "barrel" ? 0 : id === "suction-nozzle" ? 1.35 : id === "discharge-nozzle" ? -1.35 : id === "bearing-housing" ? 2.35 : id === "mechanical-seal" ? 2.85 : id === "coupling" ? 3.55 : id === "motor" ? 4.7 : 0;
      const delta = this.exploded ? (offsets[id] ?? 0) : 0;
      group.position.z = base + delta;
    }
  }

  private handlePointer = (event: PointerEvent): void => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const objects = [...this.componentGroups.values()].flatMap(group => group.children);
    const hit = this.raycaster.intersectObjects(objects, false)[0];
    const id = hit?.object.parent?.userData.componentId as ComponentId | undefined;
    this.selected = id ?? null;
    this.onSelect(this.selected);
    this.updateHighlight();
  };

  private updateHighlight(): void {
    for (const [id, group] of this.componentGroups) {
      const material = (group.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
      material.emissive.set(id === this.selected ? "#284d62" : "#000000");
    }
  }

  private resize = (): void => {
    const width = Math.max(1, this.host.clientWidth);
    const height = Math.max(1, this.host.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private animate = (): void => {
    requestAnimationFrame(this.animate);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };
}